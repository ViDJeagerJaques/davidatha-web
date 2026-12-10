import { createHash, randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, ListObjectsV2Command, PutObjectCommand, type S3Client } from "@aws-sdk/client-s3";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Client } from "pg";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@aws-sdk/s3-request-presigner", () => ({
  getSignedUrl: async (_client: unknown, cmd: { input: { Bucket: string; Key: string } }, opts: { expiresIn: number }) =>
    `https://presigned.invalid/${cmd.input.Bucket}/${cmd.input.Key}?ttl=${opts.expiresIn}`,
}));
import { contentItems, mediaUsageBuckets, projects, websiteSettings } from "../../src/db/schema";
import {
  AccountingInconsistencyError,
  dailyScopeKey,
  GLOBAL_MEDIA_SCOPE,
  reconcileExpiredMediaReservations,
  releaseReservedBytes,
} from "../../src/lib/server/media-quota";
import {
  attachOrReplaceContentMedia,
  authorizeMediaUpload,
  finalizeMediaUpload,
  reconcileAndCleanupOrphanMedia,
  resolveMediaDelivery,
} from "../../src/lib/server/media-service";
import { POC_BUDGET_LIMITS, type R2Config } from "../../src/lib/server/r2-storage";
import { grantAuthFixture } from "./auth-test-grants";
import { disposablePostgres } from "./postgres";

const pgBin = process.env.TASK010_PG_BIN;

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Buffer {
  const typeBytes = Buffer.from(type, "ascii");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.byteLength, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBytes, data])), 0);
  return Buffer.concat([len, typeBytes, data, crcBuf]);
}

function buildValidPng(rgba: [number, number, number, number]): Uint8Array {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(1, 0);
  ihdr.writeUInt32BE(1, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const idat = deflateSync(Buffer.from([0x00, rgba[0], rgba[1], rgba[2], rgba[3]]));
  return new Uint8Array(Buffer.concat([sig, pngChunk("IHDR", ihdr), pngChunk("IDAT", idat), pngChunk("IEND", Buffer.alloc(0))]));
}

const VALID_PNG_A = buildValidPng([16, 48, 128, 255]);
const VALID_PNG_B = buildValidPng([220, 60, 40, 255]);
const idempotencyKey = () => `${Date.now()}.${randomUUID().replace(/^(.{14})./, "$14").replace(/^(.{19})./, "$18")}`;

function createInMemoryS3Stub() {
  const store = new Map<string, Uint8Array>();
  let failDelete = false;
  const client = {
    send: async (cmd: unknown) => {
      if (cmd instanceof HeadObjectCommand) {
        const obj = store.get(cmd.input.Key!);
        if (!obj) throw Object.assign(new Error("NotFound"), { $metadata: { httpStatusCode: 404 } });
        return { ContentLength: obj.byteLength };
      }
      if (cmd instanceof GetObjectCommand) {
        const obj = store.get(cmd.input.Key!);
        if (!obj) throw Object.assign(new Error("NoSuchKey"), { $metadata: { httpStatusCode: 404 } });
        return {
          Body: {
            transformToWebStream: () =>
              new ReadableStream<Uint8Array>({
                start(controller) {
                  controller.enqueue(obj);
                  controller.close();
                },
              }),
          },
        };
      }
      if (cmd instanceof PutObjectCommand) {
        const key = cmd.input.Key!;
        if (cmd.input.IfNoneMatch === "*" && store.has(key)) {
          throw Object.assign(new Error("PreconditionFailed"), { $metadata: { httpStatusCode: 412 } });
        }
        store.set(key, new Uint8Array(cmd.input.Body as Uint8Array));
        return {};
      }
      if (cmd instanceof ListObjectsV2Command) {
        const prefix = cmd.input.Prefix ?? "";
        const Contents = [...store.keys()].filter((k) => k.startsWith(prefix)).map((Key) => ({ Key }));
        return { Contents, IsTruncated: false };
      }
      if (cmd instanceof DeleteObjectCommand) {
        if (failDelete) throw new Error("Simulated R2 delete error");
        store.delete(cmd.input.Key!);
        return {};
      }
      throw new Error("Unsupported S3 stub command");
    },
    destroy: () => {},
  } as unknown as S3Client;

  return {
    client,
    store,
    setFailDelete: (v: boolean) => {
      failDelete = v;
    },
  };
}

async function applySqlGrants(owner: Client, filePath: string, runtimeRole: string) {
  const raw = readFileSync(filePath, "utf8").replaceAll(':"runtime_role"', runtimeRole);
  await owner.query(raw);
}

const r2Config: R2Config = {
  environment: "test",
  accountId: "a".repeat(32),
  accessKeyId: "test-key",
  secretAccessKey: "test-secret",
  bucket: "davidatha-dev",
  endpoint: `https://${"a".repeat(32)}.r2.cloudflarestorage.com`,
};

describe.skipIf(!pgBin)("TASK-020 F-01..F-10 regression tests on disposable PostgreSQL", () => {
  it("verifies F-01..F-10 guarantees atomically without hitting external R2", async () => {
    const cluster = await disposablePostgres(pgBin!);
    const clients: Client[] = [];
    try {
      const fixture = await cluster.provision("test");
      const runtimeA = fixture.login();
      const runtimeB = fixture.login();
      const operator = fixture.operatorLogin();
      clients.push(fixture.owner, runtimeA, runtimeB, operator);

      await fixture.owner.connect();
      await migrate(drizzle(fixture.owner), { migrationsFolder: "./drizzle" });
      await grantAuthFixture(fixture);
      await applySqlGrants(fixture.owner, "scripts/cms-runtime-grants.sql", fixture.runtime);
      await applySqlGrants(fixture.owner, "scripts/media-runtime-grants.sql", fixture.runtime);
      await applySqlGrants(fixture.owner, "scripts/profile-runtime-grants.sql", fixture.runtime);
      await applySqlGrants(fixture.owner, "scripts/project-runtime-grants.sql", fixture.runtime);
      await Promise.all([runtimeA.connect(), runtimeB.connect(), operator.connect()]);

      process.env.CMS_IDEMPOTENCY_HMAC_KEY = randomBytes(32).toString("hex");
      const dbA = drizzle(runtimeA);
      const dbB = drizzle(runtimeB);
      const ownerDb = drizzle(fixture.owner);
      const stub = createInMemoryS3Stub();
      const now = new Date();

      // F-01: Upload authorization replay reuses exact stagingKey and caps TTL to remaining expiry
      const authKey = idempotencyKey();
      const auth1 = await authorizeMediaUpload({
        db: dbA,
        r2Client: stub.client,
        r2Config,
        actorUserId: "admin-1",
        idempotencyKey: authKey,
        mimeType: "image/png",
        sizeBytes: VALID_PNG_A.byteLength,
        requestId: "r-1",
        limits: POC_BUDGET_LIMITS,
        now,
      });
      expect(auth1.ok).toBe(true);
      if (!auth1.ok) throw new Error("Expected auth1 ok");

      const later = new Date(now.getTime() + 120 * 1000);
      const authReplay = await authorizeMediaUpload({
        db: dbB,
        r2Client: stub.client,
        r2Config,
        actorUserId: "admin-1",
        idempotencyKey: authKey,
        mimeType: "image/png",
        sizeBytes: VALID_PNG_A.byteLength,
        requestId: "r-2",
        limits: POC_BUDGET_LIMITS,
        now: later,
      });
      expect(authReplay.ok).toBe(true);
      if (!authReplay.ok) throw new Error("Expected authReplay ok");
      expect(new URL(authReplay.data.uploadUrl).pathname).toBe(new URL(auth1.data.uploadUrl).pathname);
      expect(authReplay.data.expiresInSeconds).toBeLessThanOrEqual(180);

      // Put valid PNG into staging
      const stagingKey = new URL(auth1.data.uploadUrl).pathname.replace(`/${r2Config.bucket}/`, "");
      stub.store.set(stagingKey, VALID_PNG_A);

      // F-04: DB rollback after R2 PutObject -> retry reconciles existing finalKey & succeeds
      const finKey = idempotencyKey();
      const failedFin = await finalizeMediaUpload({
        db: dbA,
        r2Client: stub.client,
        r2Config,
        actorUserId: "admin-1",
        idempotencyKey: finKey,
        assetId: auth1.data.assetId,
        distributionAllowed: true,
        visibility: "unlisted",
        requestId: "r-fin-fail",
        limits: POC_BUDGET_LIMITS,
        onBeforeDbCommit: async () => {
          throw new Error("Simulated DB commit rollback");
        },
        now: later,
      });
      expect(failedFin.ok).toBe(false);

      const retriedFin = await finalizeMediaUpload({
        db: dbB,
        r2Client: stub.client,
        r2Config,
        actorUserId: "admin-1",
        idempotencyKey: finKey,
        assetId: auth1.data.assetId,
        distributionAllowed: true,
        visibility: "unlisted",
        requestId: "r-fin-retry",
        limits: POC_BUDGET_LIMITS,
        now: later,
      });
      expect(retriedFin.ok).toBe(true);

      // F-02: Finalize idempotency rejects mismatched inputs or different actor/key even on verified asset
      const mismatchReplay = await finalizeMediaUpload({
        db: dbA,
        r2Client: stub.client,
        r2Config,
        actorUserId: "admin-1",
        idempotencyKey: finKey,
        assetId: auth1.data.assetId,
        distributionAllowed: false,
        visibility: "unlisted",
        requestId: "r-fin-mismatch",
        limits: POC_BUDGET_LIMITS,
        now: later,
      });
      expect(mismatchReplay).toEqual({ ok: false, code: "CONFLICT", status: 409 });

      const diffKeyReplay = await finalizeMediaUpload({
        db: dbA,
        r2Client: stub.client,
        r2Config,
        actorUserId: "admin-1",
        idempotencyKey: idempotencyKey(),
        assetId: auth1.data.assetId,
        distributionAllowed: true,
        visibility: "unlisted",
        requestId: "r-fin-diffkey",
        limits: POC_BUDGET_LIMITS,
        now: later,
      });
      expect(diffKeyReplay).toEqual({ ok: false, code: "CONFLICT", status: 409 });

      // F-06: Attachment replay returns persisted attachmentId & singleton cover cardinality is enforced
      const projectRow = await ownerDb.transaction(async (tx) => {
        const [created] = await tx
          .insert(contentItems)
          .values({ kind: "project", title: "P", slug: "p-media", publicationStatus: "published", visibility: "public", publishedAt: now })
          .returning({ id: contentItems.id });
        await tx.insert(projects).values({ id: created.id, summary: "S", contribution: "C" });
        return created;
      });

      const attachKey = idempotencyKey();
      const att1 = await attachOrReplaceContentMedia({
        db: dbA,
        actorUserId: "admin-1",
        idempotencyKey: attachKey,
        mode: "attach",
        contentId: projectRow.id,
        mediaId: auth1.data.assetId,
        purpose: "cover",
        requestId: "r-att-1",
      });
      const attReplay = await attachOrReplaceContentMedia({
        db: dbB,
        actorUserId: "admin-1",
        idempotencyKey: attachKey,
        mode: "attach",
        contentId: projectRow.id,
        mediaId: auth1.data.assetId,
        purpose: "cover",
        requestId: "r-att-2",
      });
      expect(att1.ok && attReplay.ok).toBe(true);
      if (att1.ok && attReplay.ok) {
        expect(attReplay.data.attachmentId).toBe(att1.data.attachmentId);
        expect(attReplay.data.attachmentId.length).toBeGreaterThan(0);
      }

      // Duplicate singleton cover attach with new key is rejected
      const dupCover = await attachOrReplaceContentMedia({
        db: dbA,
        actorUserId: "admin-1",
        idempotencyKey: idempotencyKey(),
        mode: "attach",
        contentId: projectRow.id,
        mediaId: auth1.data.assetId,
        purpose: "cover",
        requestId: "r-att-dup",
      });
      expect(dupCover).toEqual({ ok: false, code: "CONFLICT", status: 409 });

      // F-03: ALG-010 rejects unlisted media without matching contentId/directContextValid, and rejects distributionHold
      expect(
        await resolveMediaDelivery({
          db: dbA,
          r2Client: stub.client,
          r2Config,
          mode: "public",
          assetId: auth1.data.assetId,
          contentId: null,
          directContextValid: false,
          requestId: "r-del-1",
        }),
      ).toEqual({ ok: false, status: 404, code: "NOT_FOUND" });
      expect(
        await resolveMediaDelivery({
          db: dbA,
          r2Client: stub.client,
          r2Config,
          mode: "public",
          assetId: auth1.data.assetId,
          contentId: projectRow.id,
          directContextValid: true,
          distributionHold: true,
          requestId: "r-del-2",
        }),
      ).toEqual({ ok: false, status: 404, code: "NOT_FOUND" });
      const allowedDel = await resolveMediaDelivery({
        db: dbA,
        r2Client: stub.client,
        r2Config,
        mode: "public",
        assetId: auth1.data.assetId,
        contentId: projectRow.id,
        directContextValid: true,
        distributionHold: false,
        requestId: "r-del-3",
      });
      expect(allowedDel.ok).toBe(true);

      // Item 2: Unknown distributionHold fails closed until authoritative website_settings policy state is set
      expect(
        await resolveMediaDelivery({
          db: dbA,
          r2Client: stub.client,
          r2Config,
          mode: "public",
          assetId: auth1.data.assetId,
          contentId: projectRow.id,
          directContextValid: true,
          requestId: "r-del-unknown-hold",
        }),
      ).toEqual({ ok: false, status: 404, code: "NOT_FOUND" });

      await ownerDb
        .insert(websiteSettings)
        .values({ settingKey: "distribution_hold", value: { active: true } });
      expect(
        await resolveMediaDelivery({
          db: dbA,
          r2Client: stub.client,
          r2Config,
          mode: "public",
          assetId: auth1.data.assetId,
          contentId: projectRow.id,
          directContextValid: true,
          requestId: "r-del-active-hold",
        }),
      ).toEqual({ ok: false, status: 404, code: "NOT_FOUND" });

      await ownerDb
        .update(websiteSettings)
        .set({ value: { active: false } })
        .where(eq(websiteSettings.settingKey, "distribution_hold"));
      expect(
        (await resolveMediaDelivery({
          db: dbA,
          r2Client: stub.client,
          r2Config,
          mode: "public",
          assetId: auth1.data.assetId,
          contentId: projectRow.id,
          directContextValid: true,
          requestId: "r-del-cleared-hold",
        })).ok,
      ).toBe(true);

      // F-08: Uploading bytes exceeding reserved size is rejected
      const smallAuth = await authorizeMediaUpload({
        db: dbA,
        r2Client: stub.client,
        r2Config,
        actorUserId: "admin-1",
        idempotencyKey: idempotencyKey(),
        mimeType: "image/png",
        sizeBytes: 10,
        requestId: "r-small",
        limits: POC_BUDGET_LIMITS,
        now,
      });
      if (!smallAuth.ok) throw new Error("Expected smallAuth ok");
      const smallStaging = new URL(smallAuth.data.uploadUrl).pathname.replace(`/${r2Config.bucket}/`, "");
      stub.store.set(smallStaging, VALID_PNG_B);
      const oversizeFin = await finalizeMediaUpload({
        db: dbA,
        r2Client: stub.client,
        r2Config,
        actorUserId: "admin-1",
        idempotencyKey: idempotencyKey(),
        assetId: smallAuth.data.assetId,
        distributionAllowed: true,
        requestId: "r-small-fin",
        limits: POC_BUDGET_LIMITS,
        now,
      });
      expect(oversizeFin).toEqual({ ok: false, code: "INVALID_FILE", status: 400 });

      // F-10 & F-05: Expired upload grant is rejected, reconciled once under concurrency, and underflow throws
      const expAuth = await authorizeMediaUpload({
        db: dbA,
        r2Client: stub.client,
        r2Config,
        actorUserId: "admin-1",
        idempotencyKey: idempotencyKey(),
        mimeType: "image/png",
        sizeBytes: VALID_PNG_B.byteLength,
        requestId: "r-exp",
        limits: POC_BUDGET_LIMITS,
        now,
      });
      if (!expAuth.ok) throw new Error("Expected expAuth ok");
      const expiredAt = new Date(now.getTime() + 6 * 60 * 1000);
      const [expFin, rec1, rec2] = await Promise.all([
        finalizeMediaUpload({
          db: dbA,
          r2Client: stub.client,
          r2Config,
          actorUserId: "admin-1",
          idempotencyKey: idempotencyKey(),
          assetId: expAuth.data.assetId,
          distributionAllowed: true,
          requestId: "r-exp-fin",
          limits: POC_BUDGET_LIMITS,
          now: expiredAt,
        }),
        reconcileExpiredMediaReservations(dbA, expiredAt),
        reconcileExpiredMediaReservations(dbB, expiredAt),
      ]);
      expect(expFin.ok).toBe(false);
      expect(rec1 + rec2).toBeLessThanOrEqual(1);
      await expect(
        dbA.transaction(async (tx) => releaseReservedBytes(tx, 999999, expiredAt)),
      ).rejects.toBeInstanceOf(AccountingInconsistencyError);

      // F-04 & F-07: Orphan final object after DB rollback is discovered & cleaned, and delete errors are reported accurately
      const orphanAuth = await authorizeMediaUpload({
        db: dbA,
        r2Client: stub.client,
        r2Config,
        actorUserId: "admin-1",
        idempotencyKey: idempotencyKey(),
        mimeType: "image/png",
        sizeBytes: VALID_PNG_B.byteLength,
        requestId: "r-orph",
        limits: POC_BUDGET_LIMITS,
        now,
      });
      if (!orphanAuth.ok) throw new Error("Expected orphanAuth ok");
      const orphanStaging = new URL(orphanAuth.data.uploadUrl).pathname.replace(`/${r2Config.bucket}/`, "");
      stub.store.set(orphanStaging, VALID_PNG_B);
      await finalizeMediaUpload({
        db: dbA,
        r2Client: stub.client,
        r2Config,
        actorUserId: "admin-1",
        idempotencyKey: idempotencyKey(),
        assetId: orphanAuth.data.assetId,
        distributionAllowed: true,
        requestId: "r-orph-fail",
        limits: POC_BUDGET_LIMITS,
        onBeforeDbCommit: async () => {
          throw new Error("DB fail leaving orphan final object");
        },
        now,
      });
      const expectedOrphanFinalKey = `final/${orphanAuth.data.assetId}/v1-${createHash("sha256").update(VALID_PNG_B).digest("hex")}`;
      expect(stub.store.has(expectedOrphanFinalKey)).toBe(true);

      await reconcileExpiredMediaReservations(dbA, expiredAt);
      const orphanEligibleAt = new Date(Math.max(Date.now(), expiredAt.getTime()) + 8 * 86_400_000);
      const youngCleanup = await reconcileAndCleanupOrphanMedia({
        db: dbA,
        r2Client: stub.client,
        r2Config,
        actorUserId: "admin-1",
        requestId: "r-clean-young",
        now: expiredAt,
      });
      expect(youngCleanup.cleanedCount).toBe(0);
      expect(stub.store.has(expectedOrphanFinalKey)).toBe(true);

      stub.setFailDelete(true);
      const failedCleanup = await reconcileAndCleanupOrphanMedia({
        db: dbA,
        r2Client: stub.client,
        r2Config,
        actorUserId: "admin-1",
        requestId: "r-clean-fail",
        now: orphanEligibleAt,
      });
      expect(failedCleanup.cleanupFailures.length).toBeGreaterThan(0);
      expect(stub.store.has(expectedOrphanFinalKey)).toBe(true);

      // Item 3: Stray orphan final object on a verified asset is cleaned without removing active objectKey
      stub.setFailDelete(false);
      const strayFinalKey = `final/${auth1.data.assetId}/v99-${"0".repeat(64)}`;
      stub.store.set(strayFinalKey, VALID_PNG_B);

      // Item 4: Lock is acquired BEFORE external deletion; locked orphan row is skipped without R2 delete
      await runtimeB.query("BEGIN");
      await runtimeB.query("SELECT id FROM media_assets WHERE id = $1::uuid FOR UPDATE", [orphanAuth.data.assetId]);
      const skippedCleanup = await reconcileAndCleanupOrphanMedia({
        db: dbA,
        r2Client: stub.client,
        r2Config,
        actorUserId: "admin-1",
        requestId: "r-clean-locked",
        now: orphanEligibleAt,
      });
      expect(stub.store.has(expectedOrphanFinalKey)).toBe(true);
      expect(skippedCleanup.cleanupFailures).toEqual([]);
      await runtimeB.query("COMMIT");

      const [okCleanup1, okCleanup2] = await Promise.all([
        reconcileAndCleanupOrphanMedia({
          db: dbA,
          r2Client: stub.client,
          r2Config,
          actorUserId: "admin-1",
          requestId: "r-clean-1",
          now: orphanEligibleAt,
        }),
        reconcileAndCleanupOrphanMedia({
          db: dbB,
          r2Client: stub.client,
          r2Config,
          actorUserId: "admin-1",
          requestId: "r-clean-2",
          now: orphanEligibleAt,
        }),
      ]);
      expect(okCleanup1.cleanupFailures).toEqual([]);
      expect(okCleanup2.cleanupFailures).toEqual([]);
      expect(stub.store.has(expectedOrphanFinalKey)).toBe(false);
      expect(stub.store.has(strayFinalKey)).toBe(false);
      expect(stub.store.has(`final/${auth1.data.assetId}/v1-${createHash("sha256").update(VALID_PNG_A).digest("hex")}`)).toBe(true);

      const [dailyBucket] = await dbA
        .select()
        .from(mediaUsageBuckets)
        .where(eq(mediaUsageBuckets.scopeKey, dailyScopeKey(now)));
      expect((dailyBucket?.classAOps ?? 0) > 0 && (dailyBucket?.classBOps ?? 0) > 0).toBe(true);
      const [globalBucket] = await dbA
        .select()
        .from(mediaUsageBuckets)
        .where(eq(mediaUsageBuckets.scopeKey, GLOBAL_MEDIA_SCOPE));
      expect(globalBucket?.reservedBytes).toBe(0);
      expect(globalBucket?.usedBytes).toBe(VALID_PNG_A.byteLength);
    } finally {
      await Promise.allSettled(clients.map((c) => c.end()));
      await cluster.close();
    }
  }, 60000);
});
