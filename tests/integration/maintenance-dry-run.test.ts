import type { S3Client } from "@aws-sdk/client-s3";
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { promisify } from "node:util";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client, escapeIdentifier } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  contentItems,
  contentMedia,
  mediaAssets,
  mediaUsageBuckets,
  projects,
} from "../../src/db/schema";
import { validateDatabaseUrl } from "../../src/lib/server/environment";
import { GLOBAL_MEDIA_SCOPE } from "../../src/lib/server/media-quota";
import { reconcileAndCleanupOrphanMedia } from "../../src/lib/server/media-service";
import { runMaintenanceDryRun } from "../../src/lib/server/maintenance-retention";
import { r2Environment } from "../../src/lib/server/r2-storage";
import { grantAuthFixture } from "../poc/auth-test-grants";
import { disposablePostgres } from "../poc/postgres";

vi.mock("server-only", () => ({}));

const pgBin = process.env.TASK010_PG_BIN;
const disposableCI = process.env.CI === "true" && process.env.CI_DISPOSABLE_DB === "true";

describe.skipIf(!pgBin && !disposableCI)("TASK-057 OD-04 Maintenance dry-run on disposable PostgreSQL", () => {
  let cluster: Awaited<ReturnType<typeof disposablePostgres>> | undefined;
  let owner: Client;
  let runtime: Client;
  let runtimeRole: string;
  let runtimeUrl: string;

  beforeAll(async () => {
    if (pgBin) {
      cluster = await disposablePostgres(pgBin);
      const fixture = await cluster.provision("test");
      owner = fixture.owner;
      runtime = fixture.login();
      runtimeRole = fixture.runtime;
      runtimeUrl = `postgresql://${encodeURIComponent(runtime.user!)}:${encodeURIComponent(String(runtime.password))}@${runtime.host}:${runtime.port}/${runtime.database}`;
      await owner.connect();
      await migrate(drizzle(owner), { migrationsFolder: "./drizzle" });
      await grantAuthFixture(fixture);
      for (const file of [
        "scripts/cms-runtime-grants.sql",
        "scripts/media-runtime-grants.sql",
        "scripts/profile-runtime-grants.sql",
        "scripts/project-runtime-grants.sql",
      ]) {
        const sqlText = await readFile(file, "utf8");
        await owner.query(sqlText.replaceAll(':"runtime_role"', escapeIdentifier(runtimeRole)));
      }
    } else {
      if (process.env.VERCEL_ENV) throw new Error("Cloud targets disabled");
      for (const key of ["APP_ENV", "DATABASE_URL", "DATABASE_RUNTIME_URL"]) delete process.env[key];
      process.loadEnvFile(".env.test.local");
      owner = new Client({ connectionString: validateDatabaseUrl(process.env.DATABASE_URL, "test") });
      runtime = new Client({ connectionString: validateDatabaseUrl(process.env.DATABASE_RUNTIME_URL, "test", "runtime") });
      runtimeUrl = validateDatabaseUrl(process.env.DATABASE_RUNTIME_URL, "test", "runtime");
      runtimeRole = "davidatha_test_runtime";
      await owner.connect();
      await migrate(drizzle(owner), { migrationsFolder: "./drizzle" });
      for (const file of [
        "scripts/cms-runtime-grants.sql",
        "scripts/media-runtime-grants.sql",
        "scripts/profile-runtime-grants.sql",
        "scripts/project-runtime-grants.sql",
      ]) {
        const sqlText = await readFile(file, "utf8");
        await owner.query(sqlText.replaceAll(':"runtime_role"', escapeIdentifier(runtimeRole)));
      }
      await owner.query(`
        DELETE FROM profile_certificates;
        DELETE FROM profile_social_links;
        DELETE FROM profile_contact_methods;
        DELETE FROM profiles;
        DELETE FROM now_activities;
        DELETE FROM project_technologies;
        DELETE FROM repository_references;
        DELETE FROM projects;
        DELETE FROM content_media;
        DELETE FROM content_items;
        DELETE FROM media_assets;
        DELETE FROM media_usage_buckets;
      `);
    }
    await runtime.connect();
  }, 45_000);

  afterAll(async () => {
    if (!pgBin && owner) {
      await owner
        .query(`
          DELETE FROM profile_certificates;
          DELETE FROM profile_social_links;
          DELETE FROM profile_contact_methods;
          DELETE FROM profiles;
          DELETE FROM now_activities;
          DELETE FROM project_technologies;
          DELETE FROM repository_references;
          DELETE FROM projects;
          DELETE FROM content_media;
          DELETE FROM content_items;
          DELETE FROM media_assets;
          DELETE FROM media_usage_buckets;
        `)
        .catch(() => undefined);
    }
    await runtime?.end().catch(() => undefined);
    await owner?.end().catch(() => undefined);
    await cluster?.close().catch(() => undefined);
  });

  it("classifies Trash, Orphan, Staging, and Backup candidates per OD-04 fail-closed without mutating or deleting any row", async () => {
    const ownerDb = drizzle(owner);
    const runtimeDb = drizzle(runtime);
    const now = new Date("2026-12-10T12:00:00.000Z");
    const daysAgo = (d: number) => new Date(now.getTime() - d * 86_400_000);
    const hoursAgo = (h: number) => new Date(now.getTime() - h * 3_600_000);

    const projectId = randomUUID();
    const trashYoungId = randomUUID();
    const trashOldId = randomUUID();

    const verifiedRefId = randomUUID();
    const verifiedUnrefId = randomUUID();
    const orphanRefId = randomUUID();
    const orphanYoungId = randomUUID();
    const orphanOldId = randomUUID();
    const stagingYoungId = randomUUID();
    const stagingExpiredId = randomUUID();
    const stagingAmbiguousId = randomUUID();

    await ownerDb.transaction(async (tx) => {
      await tx.insert(contentItems).values([
        {
          id: projectId,
          kind: "project",
          slug: "active-ref-project",
          title: "Active Project",
          publicationStatus: "published",
          visibility: "public",
          publishedAt: daysAgo(10),
        },
        {
          id: trashYoungId,
          kind: "project",
          slug: "trash-young",
          title: "Trash 5d",
          publicationStatus: "trash",
          visibility: "private",
          trashedAt: daysAgo(5),
        },
        {
          id: trashOldId,
          kind: "project",
          slug: "trash-old",
          title: "Trash 35d",
          publicationStatus: "trash",
          visibility: "private",
          trashedAt: daysAgo(35),
        },
      ]);
      await tx.insert(projects).values([
        { id: projectId, summary: "Active", contribution: "Owner" },
        { id: trashYoungId, summary: "Trash 5d", contribution: "Owner" },
        { id: trashOldId, summary: "Trash 35d", contribution: "Owner" },
      ]);
    });

    await ownerDb.insert(mediaAssets).values([
      {
        id: verifiedRefId,
        stagingKey: `staging/${verifiedRefId}/1`,
        objectKey: `final/${verifiedRefId}/v1-${"a".repeat(64)}.png`,
        mimeType: "image/png",
        sizeBytes: 1000,
        reservedBytes: 0,
        sha256: "a".repeat(64),
        visibility: "public",
        distributionAllowed: true,
        verificationStatus: "verified",
        grantExpiresAt: daysAgo(1),
        createdAt: daysAgo(20),
        updatedAt: daysAgo(20),
      },
      {
        id: verifiedUnrefId,
        stagingKey: `staging/${verifiedUnrefId}/1b`,
        objectKey: `final/${verifiedUnrefId}/v1-${"d".repeat(64)}.png`,
        mimeType: "image/png",
        sizeBytes: 600,
        reservedBytes: 0,
        sha256: "d".repeat(64),
        visibility: "private",
        distributionAllowed: false,
        verificationStatus: "verified",
        grantExpiresAt: daysAgo(15),
        createdAt: daysAgo(15),
        updatedAt: daysAgo(15),
      },
      {
        id: orphanRefId,
        stagingKey: `staging/${orphanRefId}/2`,
        objectKey: `final/${orphanRefId}/v1-${"b".repeat(64)}.png`,
        mimeType: "image/png",
        sizeBytes: 500,
        reservedBytes: 0,
        sha256: "b".repeat(64),
        visibility: "private",
        distributionAllowed: false,
        verificationStatus: "orphan",
        grantExpiresAt: daysAgo(10),
        createdAt: daysAgo(10),
        updatedAt: daysAgo(10),
      },
      {
        id: orphanYoungId,
        stagingKey: `staging/${orphanYoungId}/3`,
        objectKey: null,
        mimeType: "image/png",
        sizeBytes: 300,
        reservedBytes: 0,
        sha256: null,
        visibility: "private",
        distributionAllowed: false,
        verificationStatus: "orphan",
        grantExpiresAt: daysAgo(2),
        createdAt: daysAgo(2),
        updatedAt: daysAgo(2),
      },
      {
        id: orphanOldId,
        stagingKey: `staging/${orphanOldId}/4`,
        objectKey: null,
        mimeType: "image/png",
        sizeBytes: 400,
        reservedBytes: 0,
        sha256: null,
        visibility: "private",
        distributionAllowed: false,
        verificationStatus: "orphan",
        grantExpiresAt: daysAgo(9),
        createdAt: daysAgo(9),
        updatedAt: daysAgo(9),
      },
      {
        id: stagingYoungId,
        stagingKey: `staging/${stagingYoungId}/5`,
        objectKey: null,
        mimeType: "image/png",
        sizeBytes: 250,
        reservedBytes: 250,
        sha256: null,
        visibility: "private",
        distributionAllowed: false,
        verificationStatus: "pending",
        grantExpiresAt: new Date(now.getTime() + 300_000),
        createdAt: hoursAgo(2),
        updatedAt: hoursAgo(2),
      },
      {
        id: stagingExpiredId,
        stagingKey: `staging/${stagingExpiredId}/6`,
        objectKey: null,
        mimeType: "image/png",
        sizeBytes: 350,
        reservedBytes: 350,
        sha256: null,
        visibility: "private",
        distributionAllowed: false,
        verificationStatus: "pending",
        grantExpiresAt: hoursAgo(25),
        createdAt: hoursAgo(30),
        updatedAt: hoursAgo(30),
      },
      {
        id: stagingAmbiguousId,
        stagingKey: `staging/${stagingAmbiguousId}/7`,
        objectKey: `final/${stagingAmbiguousId}/v1-${"c".repeat(64)}.png`,
        mimeType: "image/png",
        sizeBytes: 450,
        reservedBytes: 450,
        sha256: "c".repeat(64),
        visibility: "private",
        distributionAllowed: false,
        verificationStatus: "pending",
        grantExpiresAt: hoursAgo(30),
        createdAt: hoursAgo(30),
        updatedAt: hoursAgo(30),
      },
    ]);

    await ownerDb.insert(contentMedia).values([
      { contentId: projectId, mediaId: verifiedRefId, purpose: "attachment" },
      { contentId: projectId, mediaId: orphanRefId, purpose: "attachment" },
    ]);

    await ownerDb
      .insert(mediaUsageBuckets)
      .values({ scopeKey: GLOBAL_MEDIA_SCOPE, usedBytes: 2800, reservedBytes: 1050 })
      .onConflictDoUpdate({
        target: mediaUsageBuckets.scopeKey,
        set: { usedBytes: 2800, reservedBytes: 1050 },
      });

    const report = await runMaintenanceDryRun({
      db: runtimeDb,
      environment: "test",
      now,
      snapshots: [
        { backupId: "b1", createdAt: "2026-12-06T02:00:00Z", verified: true },
        { backupId: "b2", createdAt: "2026-12-07T02:00:00Z", verified: true },
        { backupId: "b3", createdAt: "2026-12-08T02:00:00Z", verified: true },
        { backupId: "b4", createdAt: "2026-12-09T02:00:00Z", verified: true },
        { backupId: "b5-partial", createdAt: "2026-12-10T02:00:00Z", verified: false },
      ],
      ledgerEntries: [{ backupId: "b4", cutOffAt: "2026-12-09T02:00:00Z", outcome: "success" }],
      operationalLogLines: ['{"backupId":"b4","operation":"backup","outcome":"success"}'],
    });

    expect(report.destructiveActionsExecuted).toBe(0);
    expect(report.quotaReconciliation.consistent).toBe(true);
    expect(report.ledgerAndLogs.operationalLogsRedacted).toBe(true);

    // Trash: >= 30d eligible, < 30d not eligible
    expect(report.trashCandidates.find((c) => c.id === trashYoungId)?.eligible).toBe(false);
    expect(report.trashCandidates.find((c) => c.id === trashOldId)?.eligible).toBe(true);

    // Media: referenced verified stays IN_USE_REFERENCED; unreferenced verified surfaces as VERIFIED_UNREFERENCED_REVIEW
    expect(report.mediaCandidates.find((c) => c.id === verifiedRefId)).toMatchObject({
      eligible: false,
      reason: "IN_USE_REFERENCED",
      referenceCount: 1,
    });
    expect(report.mediaCandidates.find((c) => c.id === verifiedUnrefId)).toMatchObject({
      eligible: false,
      reason: "VERIFIED_UNREFERENCED_REVIEW",
      referenceCount: 0,
      ageDays: 15,
    });
    expect(report.mediaCandidates.find((c) => c.id === orphanRefId)).toMatchObject({
      eligible: false,
      reason: "ORPHAN_STILL_REFERENCED_FAIL_CLOSED",
      referenceCount: 1,
    });
    expect(report.mediaCandidates.find((c) => c.id === orphanYoungId)?.eligible).toBe(false);
    expect(report.mediaCandidates.find((c) => c.id === orphanOldId)?.eligible).toBe(true);

    // Staging: young not eligible, expired >= 24h eligible, ambiguous objectKey fail-closed
    expect(report.mediaCandidates.find((c) => c.id === stagingYoungId)?.eligible).toBe(false);
    expect(report.mediaCandidates.find((c) => c.id === stagingExpiredId)?.eligible).toBe(true);
    expect(report.mediaCandidates.find((c) => c.id === stagingAmbiguousId)).toMatchObject({
      eligible: false,
      reason: "STAGING_AMBIGUOUS_FINAL_KEY_FAIL_CLOSED",
    });

    // Backup: 3 newest verified kept (b4, b3, b2); b5-partial excluded; b1 eligible
    expect(report.backupRetention.keepIds).toEqual(["b4", "b3", "b2"]);
    expect(report.backupRetention.eligibleForManualDeleteIds).toEqual(["b1"]);

    // Verify ZERO rows deleted in DB
    const [mediaCount] = await ownerDb.select({ total: sql<number>`count(*)::int` }).from(mediaAssets);
    const [contentCount] = await ownerDb.select({ total: sql<number>`count(*)::int` }).from(contentItems);
    expect(Number(mediaCount?.total)).toBe(8);
    expect(Number(contentCount?.total)).toBe(3);

    // Verify backup-ledger.jsonl secret/presigned-URL detection
    const leakyLedgerReport = await runMaintenanceDryRun({
      db: runtimeDb,
      environment: "test",
      now,
      ledgerEntries: [
        {
          backupId: "b4",
          cutOffAt: "2026-12-09T02:00:00Z",
          outcome: "failed",
          reason: "https://r2.example/obj?X-Amz-Signature=deadbeef",
        },
      ],
    });
    expect(leakyLedgerReport.ledgerAndLogs.operationalLogsRedacted).toBe(false);

    // Verify reconcileAndCleanupOrphanMedia enforces 7-day age gate and 4-table reference check
    const deletedR2Keys: string[] = [];
    const r2Stub = {
      async send(command: { constructor?: { name?: string }; input?: { Key?: string } }) {
        if (command?.constructor?.name === "ListObjectsV2Command") {
          return { Contents: [] };
        }
        if (command?.constructor?.name === "DeleteObjectCommand" && command.input?.Key) {
          deletedR2Keys.push(command.input.Key);
        }
        return {};
      },
    } as unknown as S3Client;
    const r2Config = r2Environment({
      APP_ENV: "test",
      R2_ACCOUNT_ID: "a".repeat(32),
      R2_ACCESS_KEY_ID: "test-access-key",
      R2_SECRET_ACCESS_KEY: "test-secret-key",
      R2_BUCKET: "davidatha-test",
    });
    const cleanupResult = await reconcileAndCleanupOrphanMedia({
      db: runtimeDb,
      r2Client: r2Stub,
      r2Config,
      actorUserId: "admin-1",
      requestId: "task057-7d-gate",
      now,
    });
    // Only orphanOldId (>= 7d, 0 refs) is cleaned; orphanYoungId (< 7d) and orphanRefId (referenced) are preserved!
    expect(cleanupResult.cleanedCount).toBe(1);
    expect(deletedR2Keys).toEqual([`staging/${orphanOldId}/4`]);

    // Verify scripts/maintenance-dry-run.mjs CLI runs cleanly with runtime role & zero mutations
    const execFileAsync = promisify(execFile);
    const cliOut = await execFileAsync(
      process.execPath,
      [
        "--conditions=react-server",
        "scripts/maintenance-dry-run.mjs",
        "--env=test",
        "--skip-env-file=true",
        "--allow-disposable=true",
        `--database-url=${runtimeUrl}`,
      ],
      { env: { ...process.env, APP_ENV: "test", VERCEL_ENV: "" } },
    );
    const cliReport = JSON.parse(cliOut.stdout) as { destructiveActionsExecuted: number; environment: string };
    expect(cliReport.environment).toBe("test");
    expect(cliReport.destructiveActionsExecuted).toBe(0);
  }, 45_000);
});
