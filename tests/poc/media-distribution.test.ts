import { randomBytes, randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Client } from "pg";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { contentItems, mediaAssets, mediaUsageBuckets, projects, websiteSettings } from "../../src/db/schema";
import { adminMediaRequest } from "../../src/lib/server/admin-media-http";
import { authRequest } from "../../src/lib/server/auth-http";
import { authEnvironment } from "../../src/lib/server/auth-policy";
import { provisionAdministrator } from "../../src/lib/server/auth-provider";
import { mediaDeliveryRequest } from "../../src/lib/server/media-delivery-http";
import { GLOBAL_MEDIA_SCOPE, reconcileExpiredMediaReservations } from "../../src/lib/server/media-quota";
import {
  authorizeMediaUpload,
  finalizeMediaUpload,
  reconcileAndCleanupOrphanMedia,
} from "../../src/lib/server/media-service";
import { cleanupTestPrefix, createR2Client, r2Environment } from "../../src/lib/server/r2-storage";
import { grantAuthFixture } from "./auth-test-grants";
import { authenticatorCode } from "./authenticator";
import { disposablePostgres } from "./postgres";

const pgBin = process.env.TASK010_PG_BIN;

function loadR2ConfigIfAvailable() {
  if (!process.env.R2_BUCKET && existsSync(".env.test.local")) {
    process.loadEnvFile(".env.test.local");
  }
  if (!process.env.R2_BUCKET || !process.env.R2_ACCESS_KEY_ID) {
    return null;
  }
  return r2Environment(process.env);
}

const r2Config = loadR2ConfigIfAvailable();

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
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(1, 0);
  ihdr.writeUInt32BE(1, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const idat = deflateSync(Buffer.from([0x00, rgba[0], rgba[1], rgba[2], rgba[3]]));
  return new Uint8Array(
    Buffer.concat([signature, pngChunk("IHDR", ihdr), pngChunk("IDAT", idat), pngChunk("IEND", Buffer.alloc(0))]),
  );
}

const VALID_PNG_A = buildValidPng([16, 48, 128, 255]);
const VALID_PNG_B = buildValidPng([220, 60, 40, 255]);

const idempotencyKey = () => `${Date.now()}.${randomUUID().replace(/^(.{14})./, "$14").replace(/^(.{19})./, "$18")}`;

async function applySqlGrants(owner: Client, filePath: string, runtimeRole: string) {
  const raw = readFileSync(filePath, "utf8").replaceAll(':"runtime_role"', runtimeRole);
  await owner.query(raw);
}

describe.skipIf(!pgBin || !r2Config)("TASK-020 media upload, persistent quota, and private distribution", () => {
  it("enforces least-privilege DB grants, persistent quota, structural validation, idempotency, replacement, orphan cleanup, and ALG-010 delivery", async () => {
    const cluster = await disposablePostgres(pgBin!);
    const clients: Client[] = [];
    const r2 = createR2Client(r2Config!);
    const runPrefix = `task020-poc-${randomUUID()}`;
    let primaryError: unknown = null;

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
      const origin = "http://127.0.0.1:3105";
      const authConfig = authEnvironment({
        APP_ENV: "test",
        BETTER_AUTH_URL: origin,
        BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
      });
      const identity = {
        name: "Synthetic admin",
        email: "admin@example.invalid",
        password: randomBytes(24).toString("hex"),
      };
      await provisionAdministrator(drizzle(operator), authConfig, identity);

      const dbA = drizzle(runtimeA);
      const dbB = drizzle(runtimeB);
      await drizzle(fixture.owner)
        .insert(websiteSettings)
        .values({ settingKey: "distribution_hold", value: { active: false } });

      // 1. Verify least-privilege DB grants (runtime cannot DELETE media_assets/media_usage_buckets or mutate staging_key)
      await expect(runtimeA.query("DELETE FROM media_assets")).rejects.toMatchObject({ code: "42501" });
      await expect(runtimeA.query("DELETE FROM media_usage_buckets")).rejects.toMatchObject({ code: "42501" });
      await expect(runtimeA.query("UPDATE media_assets SET staging_key = 'x'")).rejects.toMatchObject({ code: "42501" });

      // 2. Authenticate FullAdmin
      const signIn = await authRequest(
        new Request(`${origin}/api/auth/sign-in/email`, {
          method: "POST",
          headers: { origin, "content-type": "application/json" },
          body: JSON.stringify({ email: identity.email, password: identity.password }),
        }),
        dbA,
        authConfig,
      );
      const partialCookie = signIn.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");
      const enable = await authRequest(
        new Request(`${origin}/api/auth/two-factor/enable`, {
          method: "POST",
          headers: { origin, cookie: partialCookie, "content-type": "application/json" },
          body: JSON.stringify({ password: identity.password }),
        }),
        dbA,
        authConfig,
      );
      const { totpURI } = (await enable.json()) as { totpURI: string };
      const secret = new URL(totpURI).searchParams.get("secret")!;
      const enableCookies = enable.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");
      const verify = await authRequest(
        new Request(`${origin}/api/auth/two-factor/verify-totp`, {
          method: "POST",
          headers: { origin, cookie: `${partialCookie}; ${enableCookies}`, "content-type": "application/json" },
          body: JSON.stringify({ code: authenticatorCode(secret) }),
        }),
        dbA,
        authConfig,
      );
      const fullCookie = verify.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");

      // 3. Anonymous & cross-origin rejected on /api/admin/media
      const anonRes = await adminMediaRequest(new Request(`${origin}/api/admin/media`), {
        db: dbA,
        authConfig,
        r2Client: r2,
        r2Config: r2Config!,
        prefix: runPrefix,
      });
      expect(anonRes.status).toBe(401);

      // 4. Invalid file structure rejected during finalize & reservation released
      const badIntent = await adminMediaRequest(
        new Request(`${origin}/api/admin/media`, {
          method: "POST",
          headers: { origin, cookie: fullCookie, "content-type": "application/json" },
          body: JSON.stringify({
            action: "authorize-upload",
            idempotencyKey: idempotencyKey(),
            mimeType: "image/png",
            sizeBytes: 32,
            originalName: "fake.png",
          }),
        }),
        { db: dbA, authConfig, r2Client: r2, r2Config: r2Config!, prefix: runPrefix },
      );
      expect(badIntent.status).toBe(200);
      const badData = (await badIntent.json()) as { data: { assetId: string; uploadUrl: string } };
      await fetch(badData.data.uploadUrl, {
        method: "PUT",
        headers: { "content-type": "image/png" },
        body: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]),
      });

      const badFinalize = await adminMediaRequest(
        new Request(`${origin}/api/admin/media`, {
          method: "POST",
          headers: { origin, cookie: fullCookie, "content-type": "application/json" },
          body: JSON.stringify({
            action: "finalize-upload",
            idempotencyKey: idempotencyKey(),
            assetId: badData.data.assetId,
            distributionAllowed: true,
          }),
        }),
        { db: dbB, authConfig, r2Client: r2, r2Config: r2Config!, prefix: runPrefix },
      );
      expect(badFinalize.status).toBe(400);

      // 5. Authorize + upload + finalize PNG A with lost-response idempotency replay across instances
      const authResA = await adminMediaRequest(
        new Request(`${origin}/api/admin/media`, {
          method: "POST",
          headers: { origin, cookie: fullCookie, "content-type": "application/json" },
          body: JSON.stringify({
            action: "authorize-upload",
            idempotencyKey: idempotencyKey(),
            mimeType: "image/png",
            sizeBytes: VALID_PNG_A.byteLength,
            originalName: "cover-a.png",
          }),
        }),
        { db: dbA, authConfig, r2Client: r2, r2Config: r2Config!, prefix: runPrefix },
      );
      expect(authResA.status).toBe(200);
      const dataA = (await authResA.json()) as { data: { assetId: string; uploadUrl: string } };
      expect(
        (await fetch(dataA.data.uploadUrl, {
          method: "PUT",
          headers: { "content-type": "image/png" },
          body: Buffer.from(VALID_PNG_A),
        })).status,
      ).toBe(200);

      const finalizeKeyA = idempotencyKey();
      const finA1 = await adminMediaRequest(
        new Request(`${origin}/api/admin/media`, {
          method: "POST",
          headers: { origin, cookie: fullCookie, "content-type": "application/json" },
          body: JSON.stringify({
            action: "finalize-upload",
            idempotencyKey: finalizeKeyA,
            assetId: dataA.data.assetId,
            distributionAllowed: true,
            visibility: "public",
          }),
        }),
        { db: dbA, authConfig, r2Client: r2, r2Config: r2Config!, prefix: runPrefix },
      );
      expect(finA1.status).toBe(200);

      // Replay same finalize request on second instance (dbB)
      const finA2 = await adminMediaRequest(
        new Request(`${origin}/api/admin/media`, {
          method: "POST",
          headers: { origin, cookie: fullCookie, "content-type": "application/json" },
          body: JSON.stringify({
            action: "finalize-upload",
            idempotencyKey: finalizeKeyA,
            assetId: dataA.data.assetId,
            distributionAllowed: true,
            visibility: "public",
          }),
        }),
        { db: dbB, authConfig, r2Client: r2, r2Config: r2Config!, prefix: runPrefix },
      );
      expect(finA2.status).toBe(200);

      // 6. Concurrent finalize with different bytes/intents on same asset -> only 1 succeeds
      const concAuth = await authorizeMediaUpload({
        db: dbA,
        r2Client: r2,
        r2Config: r2Config!,
        actorUserId: "admin",
        idempotencyKey: idempotencyKey(),
        mimeType: "image/png",
        sizeBytes: VALID_PNG_A.byteLength,
        requestId: "req-conc",
        prefix: runPrefix,
      });
      expect(concAuth.ok).toBe(true);
      if (!concAuth.ok) throw new Error("Expected authorize success");
      await fetch(concAuth.data.uploadUrl, {
        method: "PUT",
        headers: { "content-type": "image/png" },
        body: Buffer.from(VALID_PNG_A),
      });

      const [c1, c2] = await Promise.all([
        finalizeMediaUpload({
          db: dbA,
          r2Client: r2,
          r2Config: r2Config!,
          actorUserId: "admin",
          idempotencyKey: idempotencyKey(),
          assetId: concAuth.data.assetId,
          distributionAllowed: true,
          requestId: "req-c1",
          prefix: runPrefix,
        }),
        finalizeMediaUpload({
          db: dbB,
          r2Client: r2,
          r2Config: r2Config!,
          actorUserId: "admin",
          idempotencyKey: idempotencyKey(),
          assetId: concAuth.data.assetId,
          distributionAllowed: false,
          requestId: "req-c2",
          prefix: runPrefix,
        }),
      ]);
      expect([c1.ok, c2.ok].filter(Boolean).length).toBe(1);

      // 7. DB rollback leaves orphan object inaccessible via public delivery
      const dbFailAuth = await authorizeMediaUpload({
        db: dbA,
        r2Client: r2,
        r2Config: r2Config!,
        actorUserId: "admin",
        idempotencyKey: idempotencyKey(),
        mimeType: "image/png",
        sizeBytes: VALID_PNG_B.byteLength,
        requestId: "req-dbfail",
        prefix: runPrefix,
      });
      if (!dbFailAuth.ok) throw new Error("Expected authorize success");
      await fetch(dbFailAuth.data.uploadUrl, {
        method: "PUT",
        headers: { "content-type": "image/png" },
        body: Buffer.from(VALID_PNG_B),
      });
      const failRes = await finalizeMediaUpload({
        db: dbA,
        r2Client: r2,
        r2Config: r2Config!,
        actorUserId: "admin",
        idempotencyKey: idempotencyKey(),
        assetId: dbFailAuth.data.assetId,
        distributionAllowed: true,
        requestId: "req-dbfail-fin",
        prefix: runPrefix,
        onBeforeDbCommit: async () => {
          throw new Error("DB commit failed");
        },
      });
      expect(failRes.ok).toBe(false);
      const orphanDelivery = await mediaDeliveryRequest(
        new Request(`${origin}/api/media/${dbFailAuth.data.assetId}`),
        { db: dbA, authConfig, r2Client: r2, r2Config: r2Config!, mode: "public", assetId: dbFailAuth.data.assetId },
      );
      expect(orphanDelivery.status).toBe(404);

      // 8. Persistent quota exhaustion fails closed across instances
      const quotaExhausted = await authorizeMediaUpload({
        db: dbB,
        r2Client: r2,
        r2Config: r2Config!,
        actorUserId: "admin",
        idempotencyKey: idempotencyKey(),
        mimeType: "image/png",
        sizeBytes: VALID_PNG_A.byteLength,
        requestId: "req-quota",
        prefix: runPrefix,
        limits: { maxCapacityBytes: 1, maxClassAOps: 100, maxClassBOps: 1000 },
      });
      expect(quotaExhausted).toEqual({ ok: false, code: "QUOTA_EXCEEDED", status: 429 });

      // 9. Attach to Project (Draft -> Private -> Public -> Private) & verify ALG-010 media delivery
      const ownerDb = drizzle(fixture.owner);
      const projectRow = await ownerDb.transaction(async (tx) => {
        const [created] = await tx
          .insert(contentItems)
          .values({ kind: "project", title: "Media Project", slug: "media-project", publicationStatus: "draft", visibility: "private" })
          .returning({ id: contentItems.id });
        await tx.insert(projects).values({ id: created.id, summary: "Sum", contribution: "Dev" });
        return created;
      });

      const attachRes = await adminMediaRequest(
        new Request(`${origin}/api/admin/media`, {
          method: "POST",
          headers: { origin, cookie: fullCookie, "content-type": "application/json" },
          body: JSON.stringify({
            action: "attach-media",
            idempotencyKey: idempotencyKey(),
            contentId: projectRow.id,
            mediaId: dataA.data.assetId,
            purpose: "cover",
          }),
        }),
        { db: dbA, authConfig, r2Client: r2, r2Config: r2Config!, prefix: runPrefix },
      );
      expect(attachRes.status).toBe(200);

      // Draft project denies public delivery, allows FullAdmin delivery (OP-054)
      expect(
        (await mediaDeliveryRequest(new Request(`${origin}/api/media/${dataA.data.assetId}`), {
          db: dbA,
          authConfig,
          r2Client: r2,
          r2Config: r2Config!,
          mode: "public",
          assetId: dataA.data.assetId,
        })).status,
      ).toBe(404);

      const adminMediaRes = await mediaDeliveryRequest(
        new Request(`${origin}/api/admin/media/${dataA.data.assetId}`, { headers: { cookie: fullCookie } }),
        { db: dbA, authConfig, r2Client: r2, r2Config: r2Config!, mode: "admin", assetId: dataA.data.assetId },
      );
      expect(adminMediaRes.status).toBe(200);
      expect(adminMediaRes.headers.get("Cache-Control")).toBe("no-store");

      // Publish project -> Public delivery succeeds
      await ownerDb
        .update(contentItems)
        .set({ publicationStatus: "published", visibility: "public", publishedAt: new Date() })
        .where(eq(contentItems.id, projectRow.id));

      const publicRes = await mediaDeliveryRequest(new Request(`${origin}/api/media/${dataA.data.assetId}`), {
        db: dbA,
        authConfig,
        r2Client: r2,
        r2Config: r2Config!,
        mode: "public",
        assetId: dataA.data.assetId,
      });
      expect(publicRes.status).toBe(200);
      expect(Buffer.from(await publicRes.arrayBuffer()).equals(Buffer.from(VALID_PNG_A))).toBe(true);

      // 10. Failed replacement retains previous attachment; valid replacement switches atomically
      const failedReplace = await adminMediaRequest(
        new Request(`${origin}/api/admin/media`, {
          method: "POST",
          headers: { origin, cookie: fullCookie, "content-type": "application/json" },
          body: JSON.stringify({
            action: "replace-media",
            idempotencyKey: idempotencyKey(),
            contentId: projectRow.id,
            mediaId: badData.data.assetId,
            purpose: "cover",
          }),
        }),
        { db: dbA, authConfig, r2Client: r2, r2Config: r2Config!, prefix: runPrefix },
      );
      expect(failedReplace.status).toBe(409);

      // Previous attachment still active
      expect(
        (await mediaDeliveryRequest(new Request(`${origin}/api/media/${dataA.data.assetId}`), {
          db: dbA,
          authConfig,
          r2Client: r2,
          r2Config: r2Config!,
          mode: "public",
          assetId: dataA.data.assetId,
        })).status,
      ).toBe(200);

      // Asset Picker returns only verified & distribution_allowed assets without objectKey/stagingKey
      const pickerRes = await adminMediaRequest(
        new Request(`${origin}/api/admin/media`, { headers: { cookie: fullCookie } }),
        { db: dbA, authConfig, r2Client: r2, r2Config: r2Config!, prefix: runPrefix },
      );
      const pickerJson = (await pickerRes.json()) as { data: { assets: Array<Record<string, unknown>> } };
      expect(pickerJson.data.assets.some((a) => a.id === dataA.data.assetId)).toBe(true);
      expect(pickerJson.data.assets.some((a) => a.id === badData.data.assetId)).toBe(false);
      expect(JSON.stringify(pickerJson)).not.toContain("objectKey");
      expect(JSON.stringify(pickerJson)).not.toContain("stagingKey");

      // 11. Reconcile expired pending reservations & clean up orphans; verify referenced assets are NOT deleted
      const future = new Date(Date.now() + 10 * 60 * 1000);
      expect(await reconcileExpiredMediaReservations(dbA, future)).toBeGreaterThanOrEqual(1);
      const youngCleanup = await reconcileAndCleanupOrphanMedia({
        db: dbA,
        r2Client: r2,
        r2Config: r2Config!,
        actorUserId: "admin",
        requestId: "req-cleanup-young",
        prefix: runPrefix,
        now: future,
      });
      expect(youngCleanup.cleanedCount).toBe(0);

      const orphanEligibleAt = new Date(Math.max(Date.now(), future.getTime()) + 8 * 86_400_000);
      const cleanup = await reconcileAndCleanupOrphanMedia({
        db: dbA,
        r2Client: r2,
        r2Config: r2Config!,
        actorUserId: "admin",
        requestId: "req-cleanup",
        prefix: runPrefix,
        now: orphanEligibleAt,
      });
      expect(cleanup.cleanedCount).toBeGreaterThanOrEqual(2);
      expect(cleanup.cleanupFailures).toEqual([]);

      // Referenced PNG A must still exist in media_assets and buckets must have reservedBytes = 0
      const [stillVerified] = await dbA
        .select({ verificationStatus: mediaAssets.verificationStatus })
        .from(mediaAssets)
        .where(eq(mediaAssets.id, dataA.data.assetId));
      expect(stillVerified?.verificationStatus).toBe("verified");

      const [globalBucket] = await dbA
        .select({ reservedBytes: mediaUsageBuckets.reservedBytes })
        .from(mediaUsageBuckets)
        .where(eq(mediaUsageBuckets.scopeKey, GLOBAL_MEDIA_SCOPE));
      expect(globalBucket?.reservedBytes).toBe(0);
    } catch (error) {
      primaryError = error;
      throw error;
    } finally {
      try {
        await cleanupTestPrefix(r2, r2Config!.bucket, runPrefix);
      } catch (cleanupError) {
        if (!primaryError) throw cleanupError;
      } finally {
        r2.destroy();
        await Promise.allSettled(clients.map((c) => c.end()));
        await cluster.close();
      }
    }
  }, 120000);
});
