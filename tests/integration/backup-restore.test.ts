import { execFile } from "node:child_process";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { promisify } from "node:util";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client, escapeIdentifier } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { session, verification } from "../../src/db/auth-schema";
import {
  auditLogs,
  mediaAssets,
  mediaUsageBuckets,
  websiteSettings,
} from "../../src/db/schema";
import { adminBackupRequest } from "../../src/lib/server/admin-backup-http";
import { authRequest } from "../../src/lib/server/auth-http";
import { authEnvironment } from "../../src/lib/server/auth-policy";
import { provisionAdministrator } from "../../src/lib/server/auth-provider";
import {
  BACKUP_ARCHIVE_FILENAME,
  BACKUP_HMAC_FILENAME,
  BACKUP_LEDGER_FILENAME,
  BACKUP_MANIFEST_FILENAME,
  BACKUP_OPERATIONS_LOG_FILENAME,
  BackupServiceError,
  createVerifiedBackupSnapshot,
  loadBackupKeysFromEnv,
  readBackupLedger,
  restoreBackupToIsolatedTarget,
  verifyBackupPackage,
} from "../../src/lib/server/backup-service";
import { validateDatabaseUrl } from "../../src/lib/server/environment";
import { GLOBAL_MEDIA_SCOPE } from "../../src/lib/server/media-quota";
import { createProjectDraft } from "../../src/lib/server/project-service";
import { grantAuthFixture } from "../poc/auth-test-grants";
import { authenticatorCode } from "../poc/authenticator";
import { cmsKey } from "../poc/cms-key";
import { disposablePostgres } from "../poc/postgres";

vi.mock("server-only", () => ({}));

const pgBin = process.env.TASK010_PG_BIN;
const disposableCI = process.env.CI === "true" && process.env.CI_DISPOSABLE_DB === "true";

describe.skipIf(!pgBin && !disposableCI)("TASK-027 Backup & Disaster Recovery integration on disposable PostgreSQL", () => {
  let cluster: Awaited<ReturnType<typeof disposablePostgres>> | undefined;
  let fixture: Awaited<ReturnType<Awaited<ReturnType<typeof disposablePostgres>>["provision"]>> | undefined;
  let owner: Client;
  let runtime: Client;
  let operator: Client;
  let ownerUrl: string;
  let runtimeRole: string;
  let tmpBackupRoot: string;

  beforeAll(async () => {
    tmpBackupRoot = mkdtempSync(path.join(os.tmpdir(), "davidatha-task027-"));

    if (pgBin) {
      cluster = await disposablePostgres(pgBin);
      fixture = await cluster.provision("test");
      owner = fixture.owner;
      runtime = fixture.login();
      operator = fixture.operatorLogin();
      runtimeRole = fixture.runtime;
      ownerUrl = `postgresql://${encodeURIComponent(owner.user!)}:${encodeURIComponent(String(owner.password))}@${owner.host}:${owner.port}/${owner.database}`;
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
      ownerUrl = validateDatabaseUrl(process.env.DATABASE_URL, "test");
      owner = new Client({ connectionString: ownerUrl });
      runtime = new Client({ connectionString: validateDatabaseUrl(process.env.DATABASE_RUNTIME_URL, "test", "runtime") });
      operator = owner;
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
        GRANT UPDATE (two_factor_enabled, updated_at) ON "user" TO ${escapeIdentifier(runtimeRole)};
        GRANT SELECT ON "user", account TO ${escapeIdentifier(runtimeRole)};
        GRANT UPDATE (password, updated_at) ON account TO ${escapeIdentifier(runtimeRole)};
        GRANT SELECT, INSERT, DELETE ON session TO ${escapeIdentifier(runtimeRole)};
        GRANT UPDATE (second_factor_at) ON session TO ${escapeIdentifier(runtimeRole)};
        GRANT SELECT, INSERT, UPDATE, DELETE ON verification TO ${escapeIdentifier(runtimeRole)};
        GRANT SELECT, INSERT, UPDATE ON two_factor TO ${escapeIdentifier(runtimeRole)};
        GRANT SELECT, INSERT, UPDATE, DELETE ON rate_limit TO ${escapeIdentifier(runtimeRole)};
        GRANT SELECT, INSERT ON audit_logs TO ${escapeIdentifier(runtimeRole)};
        GRANT SELECT, INSERT, UPDATE ON website_settings TO ${escapeIdentifier(runtimeRole)};
      `);
      await owner.query(`
        DELETE FROM project_technologies;
        DELETE FROM repository_references;
        DELETE FROM projects;
        DELETE FROM content_media;
        DELETE FROM content_items;
        DELETE FROM media_assets;
        DELETE FROM media_usage_buckets;
        DELETE FROM cms_mutation_results;
        DELETE FROM website_settings;
        DELETE FROM auth_recovery_event;
        DELETE FROM two_factor;
        DELETE FROM session;
        DELETE FROM account;
        DELETE FROM "user";
        DELETE FROM rate_limit;
      `);
    }
    await runtime.connect();
    if (operator !== owner) await operator.connect();
  }, 45_000);

  afterAll(async () => {
    if (tmpBackupRoot) {
      rmSync(tmpBackupRoot, { recursive: true, force: true });
    }
    if (!pgBin && owner) {
      await owner
        .query(`
          DELETE FROM project_technologies;
          DELETE FROM repository_references;
          DELETE FROM projects;
          DELETE FROM content_media;
          DELETE FROM content_items;
          DELETE FROM media_assets;
          DELETE FROM media_usage_buckets;
          DELETE FROM cms_mutation_results;
          DELETE FROM website_settings;
          DELETE FROM auth_recovery_event;
          DELETE FROM two_factor;
          DELETE FROM session;
          DELETE FROM account;
          DELETE FROM "user";
          DELETE FROM rate_limit;
        `)
        .catch(() => undefined);
    }
    await runtime?.end().catch(() => undefined);
    if (operator && operator !== owner) await operator.end().catch(() => undefined);
    await owner?.end().catch(() => undefined);
    await cluster?.close().catch(() => undefined);
  });

  it("executes FR-074/130/131 snapshot, ST-18 tampered rejection, QA-011/OD-05/DR-TIMED-01 isolated restore, and AZT-14/REV-29 promotion", async () => {
    const ownerDb = drizzle(owner);
    const runtimeDb = drizzle(runtime);
    const operatorDb = drizzle(operator);
    const secret = randomBytes(32).toString("hex");
    process.env.CMS_IDEMPOTENCY_HMAC_KEY ??= randomBytes(32).toString("hex");
    const origin = "http://127.0.0.1:3100";
    const email = "admin@davidatha.test";
    const password = "CorrectHorse!BatteryStaple99";
    const authConfig = authEnvironment({
      APP_ENV: "test",
      BETTER_AUTH_SECRET: secret,
      BETTER_AUTH_URL: origin,
      ADMIN_EMAIL: email,
      ADMIN_INITIAL_PASSWORD: password,
    });

    await provisionAdministrator(operatorDb, authConfig, {
      name: "David Atha",
      email,
      password,
    });

    // Sign in + enroll TOTP so we have an active FullAdmin session and a real session row in DB
    const signInRes = await authRequest(
      new Request(`${origin}/api/auth/sign-in/email`, {
        method: "POST",
        headers: { "content-type": "application/json", origin },
        body: JSON.stringify({ email, password }),
      }),
      runtimeDb,
      authConfig,
    );
    expect(signInRes.status).toBe(200);
    const partialCookie = signInRes.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");

    // AZT-14: Anonymous & partial session rejected by /api/admin/backup
    const anonGet = await adminBackupRequest(new Request(`${origin}/api/admin/backup`), runtimeDb, authConfig);
    expect(anonGet.status).toBe(401);

    const partialPost = await adminBackupRequest(
      new Request(`${origin}/api/admin/backup`, {
        method: "POST",
        headers: { "content-type": "application/json", origin, cookie: partialCookie },
        body: JSON.stringify({ action: "approve-promotion", backupId: "b1", ownerApproved: true, privacyReconciled: true }),
      }),
      runtimeDb,
      authConfig,
    );
    expect(partialPost.status).toBe(403);

    // Complete TOTP enrollment
    const enableRes = await authRequest(
      new Request(`${origin}/api/auth/two-factor/enable`, {
        method: "POST",
        headers: { "content-type": "application/json", origin, cookie: partialCookie },
        body: JSON.stringify({ password }),
      }),
      runtimeDb,
      authConfig,
    );
    expect(enableRes.status).toBe(200);
    const enableBody = (await enableRes.json()) as { totpURI?: string };
    const secretB32 = new URL(enableBody.totpURI!).searchParams.get("secret")!;
    const verifyRes = await authRequest(
      new Request(`${origin}/api/auth/two-factor/verify-totp`, {
        method: "POST",
        headers: { "content-type": "application/json", origin, cookie: partialCookie },
        body: JSON.stringify({ code: authenticatorCode(secretB32) }),
      }),
      runtimeDb,
      authConfig,
    );
    expect(verifyRes.status).toBe(200);
    const fullAdminCookie = verifyRes.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");

    // Seed synthetic project draft (idempotency ledger) + verified & staging media + verification row
    const createPayload = {
      idempotencyKey: cmsKey(),
      title: "Synthetic DR Project",
      slug: "synthetic-dr-project",
      summary: "Synthetic summary for DR drill",
      contribution: "Lead implementation",
    };
    const draft = await createProjectDraft(
      new Request(`${origin}/api/admin/projects`, {
        method: "POST",
        headers: { "content-type": "application/json", origin, cookie: fullAdminCookie },
        body: JSON.stringify(createPayload),
      }),
      runtimeDb,
      authConfig,
      createPayload,
    );
    expect(draft).toEqual({ ok: true, id: expect.any(String), lockVersion: 0 });

    const mediaBytes = Buffer.from("%PDF-1.4\nsynthetic-verified-asset\n%%EOF", "utf8");
    const mediaSha = createHash("sha256").update(mediaBytes).digest("hex");
    const verifiedAssetId = randomUUID();
    const verifiedObjectKey = `final/${verifiedAssetId}/v1-${mediaSha}.pdf`;
    const stagingAssetId = randomUUID();
    const futureExpiry = new Date(Date.now() + 300_000);

    await ownerDb.insert(mediaAssets).values([
      {
        id: verifiedAssetId,
        stagingKey: `staging/${verifiedAssetId}/upload-1`,
        objectKey: verifiedObjectKey,
        mimeType: "application/pdf",
        sizeBytes: mediaBytes.length,
        reservedBytes: 0,
        sha256: mediaSha,
        visibility: "private",
        distributionAllowed: false,
        verificationStatus: "verified",
        grantExpiresAt: futureExpiry,
      },
      {
        id: stagingAssetId,
        stagingKey: `staging/${stagingAssetId}/upload-2`,
        objectKey: null,
        mimeType: "image/png",
        sizeBytes: 128,
        reservedBytes: 128,
        sha256: null,
        visibility: "private",
        distributionAllowed: false,
        verificationStatus: "pending",
        grantExpiresAt: futureExpiry,
      },
    ]);
    await ownerDb
      .insert(mediaUsageBuckets)
      .values({ scopeKey: GLOBAL_MEDIA_SCOPE, usedBytes: 99999, reservedBytes: 128 })
      .onConflictDoUpdate({
        target: mediaUsageBuckets.scopeKey,
        set: { usedBytes: 99999, reservedBytes: 128 },
      });
    await ownerDb.insert(verification).values({
      id: randomUUID(),
      identifier: "dr-temp-token",
      value: "should-be-cleared",
      expiresAt: futureExpiry,
    });

    const keys = loadBackupKeysFromEnv({
      BACKUP_KEY_ID: "bkp-test-2026",
      BACKUP_ENCRYPTION_KEY: randomBytes(32).toString("hex"),
      BACKUP_MANIFEST_HMAC_KEY: randomBytes(32).toString("hex"),
    });

    const syntheticStorage = new Map<string, Buffer>([[verifiedObjectKey, mediaBytes]]);
    const restoredStorage = new Map<string, Buffer>();
    const mediaAdapter = {
      async readVerifiedObject(objectKey: string) {
        const buf = syntheticStorage.get(objectKey);
        if (!buf) throw new Error(`Missing object ${objectKey}`);
        return buf;
      },
      async writeRestoredObject(objectKey: string, data: Buffer) {
        restoredStorage.set(objectKey, data);
      },
    };

    // 1. Cut-off drift rejection: media_assets changes between media lock & pg_dump -> abort!
    const driftAssetId = randomUUID();
    await expect(
      createVerifiedBackupSnapshot({
        db: ownerDb,
        databaseUrl: ownerUrl,
        environment: "test",
        outputRootDir: tmpBackupRoot,
        keys,
        mediaStorage: mediaAdapter,
        operator: email,
        pgBinDir: pgBin,
        allowDisposableTarget: Boolean(pgBin),
        dumpDatabase: pgBin ? undefined : async () => Buffer.from("ci-synthetic-pgdump"),
        afterMediaLockHook: async () => {
          await ownerDb.insert(mediaAssets).values({
            id: driftAssetId,
            stagingKey: `staging/${driftAssetId}/drift`,
            objectKey: `final/${driftAssetId}/v1-${"a".repeat(64)}.png`,
            mimeType: "image/png",
            sizeBytes: 10,
            reservedBytes: 0,
            sha256: "a".repeat(64),
            visibility: "private",
            distributionAllowed: false,
            verificationStatus: "verified",
            grantExpiresAt: futureExpiry,
          });
        },
      }),
    ).rejects.toMatchObject({ code: "CUTOFF_MEDIA_DRIFT" });
    await ownerDb.delete(mediaAssets).where(eq(mediaAssets.id, driftAssetId));

    // 2. Clean single-cut-off verified snapshot creation (FR-074 / FR-130)
    const snapshot = await createVerifiedBackupSnapshot({
      db: ownerDb,
      databaseUrl: ownerUrl,
      environment: "test",
      outputRootDir: tmpBackupRoot,
      keys,
      mediaStorage: mediaAdapter,
      operator: email,
      gitCommitSha: "a262ed6",
      pgBinDir: pgBin,
      allowDisposableTarget: Boolean(pgBin),
      dumpDatabase: pgBin ? undefined : async () => Buffer.from("ci-synthetic-pgdump"),
    });

    expect(snapshot.manifest.schemaVersion).toBe("1.0.0");
    expect(snapshot.manifest.media).toHaveLength(1);
    expect(snapshot.manifest.media[0].objectKey).toBe(verifiedObjectKey);

    // Ensure no secrets/DSN leaked in manifest or external logs
    const manifestText = readFileSync(path.join(snapshot.snapshotDir, BACKUP_MANIFEST_FILENAME), "utf8");
    const opsLogText = readFileSync(path.join(tmpBackupRoot, BACKUP_OPERATIONS_LOG_FILENAME), "utf8");
    expect(manifestText).not.toContain(keys.encryptionKey.toString("hex"));
    expect(manifestText).not.toContain(keys.hmacKey.toString("hex"));
    expect(opsLogText).not.toContain("postgresql://");

    const ledgerEntries = await readBackupLedger(path.join(tmpBackupRoot, BACKUP_LEDGER_FILENAME));
    expect(ledgerEntries.some((e) => e.backupId === snapshot.backupId && e.outcome === "success")).toBe(true);

    // Operator CLI verify command works against the created snapshot
    const execFileAsync = promisify(execFile);
    const cliVerify = await execFileAsync(
      process.execPath,
      [
        "--conditions=react-server",
        "scripts/backup-operator.mjs",
        "verify",
        "--env=test",
        "--skip-env-file=true",
        `--snapshot=${snapshot.snapshotDir}`,
      ],
      {
        env: {
          ...process.env,
          APP_ENV: "test",
          VERCEL_ENV: "",
          BACKUP_KEY_ID: keys.keyId,
          BACKUP_ENCRYPTION_KEY: keys.encryptionKey.toString("hex"),
          BACKUP_MANIFEST_HMAC_KEY: keys.hmacKey.toString("hex"),
        },
      },
    );
    expect(JSON.parse(cliVerify.stdout)).toMatchObject({ ok: true, command: "verify", backupId: snapshot.backupId });

    // 3. ST-18: Tampered manifest.hmac & corrupt archive rejected BEFORE target DB mutation
    const hmacPath = path.join(snapshot.snapshotDir, BACKUP_HMAC_FILENAME);
    const validHmac = readFileSync(hmacPath, "utf8");
    writeFileSync(hmacPath, `${"0".repeat(64)}\n`, "utf8");
    await expect(
      restoreBackupToIsolatedTarget({
        snapshotDir: snapshot.snapshotDir,
        targetDb: ownerDb,
        targetDatabaseUrl: ownerUrl,
        targetEnvironment: "test",
        keys,
        targetStorage: mediaAdapter,
        operator: email,
        allowDisposableTarget: Boolean(pgBin),
        restoreDatabase: pgBin ? undefined : async () => undefined,
      }),
    ).rejects.toMatchObject({ code: "MANIFEST_HMAC_INVALID" });
    writeFileSync(hmacPath, validHmac, "utf8");

    const archivePath = path.join(snapshot.snapshotDir, BACKUP_ARCHIVE_FILENAME);
    const validArchive = readFileSync(archivePath);
    const corruptArchive = Buffer.from(validArchive);
    corruptArchive[corruptArchive.length - 1] ^= 0xff;
    writeFileSync(archivePath, corruptArchive);
    await expect(
      verifyBackupPackage({
        snapshotDir: snapshot.snapshotDir,
        keys,
        expectedEnvironment: "test",
      }),
    ).rejects.toThrow();
    writeFileSync(archivePath, validArchive);

    // 4. QA-011 + OD-05 + DR-TIMED-01: Full isolated restore drill with automatic runtime grants & audit-based privacyDriftCount
    const postCutOffTs = new Date(Date.parse(snapshot.manifest.cutOffAt) + 5_000).toISOString();
    const drill = await restoreBackupToIsolatedTarget({
      snapshotDir: snapshot.snapshotDir,
      targetDb: ownerDb,
      targetDatabaseUrl: ownerUrl,
      targetEnvironment: "test",
      keys,
      targetStorage: mediaAdapter,
      operator: email,
      opsLogPath: path.join(tmpBackupRoot, BACKUP_OPERATIONS_LOG_FILENAME),
      pgBinDir: pgBin,
      allowDisposableTarget: Boolean(pgBin),
      restoreDatabase: pgBin ? undefined : async () => undefined,
      runtimeGrants:
        pgBin && fixture
          ? {
              runtimeRole,
              applyExtraGrants: async () => grantAuthFixture(fixture!),
            }
          : undefined,
      postCutOffPrivacyChanges: [{ contentId: randomUUID(), becamePrivateOrTrashedAt: postCutOffTs }],
    });

    expect(drill.distributionHoldActive).toBe(true);
    expect(drill.restoredMediaCount).toBe(1);
    expect(restoredStorage.get(verifiedObjectKey)?.equals(mediaBytes)).toBe(true);
    expect(drill.reconciledUsedBytes).toBe(mediaBytes.length);
    expect(drill.idempotencyLedgerCount).toBeGreaterThanOrEqual(1);
    expect(drill.privacyDriftCount).toBe(1);
    expect(drill.runtimeGrantsApplied).toBe(Boolean(pgBin));
    expect(drill.timings.totalMs).toBeGreaterThanOrEqual(0);
    console.info("DR-TIMED-01_TIMINGS", JSON.stringify(drill.timings));

    // Verify audit_logs-derived privacyDriftCount when a cms.lifecycle Public->Private audit exists after cutOffAt
    const auditDriftContentId = randomUUID();
    await ownerDb.insert(auditLogs).values({
      actorRef: email,
      action: "cms.lifecycle",
      targetRef: auditDriftContentId,
      outcome: "success",
      metadata: { fromVisibility: "public", toVisibility: "private" },
      createdAt: new Date(Date.parse(snapshot.manifest.cutOffAt) + 10_000),
    });
    const drillWithAuditDrift = await restoreBackupToIsolatedTarget({
      snapshotDir: snapshot.snapshotDir,
      targetDb: ownerDb,
      targetDatabaseUrl: ownerUrl,
      targetEnvironment: "test",
      keys,
      targetStorage: mediaAdapter,
      operator: email,
      allowDisposableTarget: Boolean(pgBin),
      restoreDatabase: async () => undefined,
    });
    expect(drillWithAuditDrift.privacyDriftCount).toBeGreaterThanOrEqual(1);

    // OD-05: Zero old sessions or verification rows survive restore
    const remainingSessions = await ownerDb.select({ id: session.id }).from(session);
    const remainingVerifications = await ownerDb.select({ id: verification.id }).from(verification);
    expect(remainingSessions).toHaveLength(0);
    expect(remainingVerifications).toHaveLength(0);

    // Re-create a fresh FullAdmin session after DR cleared old sessions, then test REV-29
    const postDrSignIn = await authRequest(
      new Request(`${origin}/api/auth/sign-in/email`, {
        method: "POST",
        headers: { "content-type": "application/json", origin },
        body: JSON.stringify({ email, password }),
      }),
      runtimeDb,
      authConfig,
    );
    const postDrPartialCookie = postDrSignIn.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");
    const postDrVerify = await authRequest(
      new Request(`${origin}/api/auth/two-factor/verify-totp`, {
        method: "POST",
        headers: { "content-type": "application/json", origin, cookie: postDrPartialCookie },
        body: JSON.stringify({ code: authenticatorCode(secretB32) }),
      }),
      runtimeDb,
      authConfig,
    );
    expect(postDrVerify.status).toBe(200);
    const freshCookie = postDrVerify.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");

    // Cross-origin POST rejected
    const badOriginRes = await adminBackupRequest(
      new Request(`${origin}/api/admin/backup`, {
        method: "POST",
        headers: { "content-type": "application/json", origin: "https://evil.example", cookie: freshCookie },
        body: JSON.stringify({ action: "approve-promotion", backupId: snapshot.backupId, ownerApproved: true, privacyReconciled: true }),
      }),
      runtimeDb,
      authConfig,
    );
    expect(badOriginRes.status).toBe(403);

    // Incomplete approval rejected
    const incompleteRes = await adminBackupRequest(
      new Request(`${origin}/api/admin/backup`, {
        method: "POST",
        headers: { "content-type": "application/json", origin, cookie: freshCookie },
        body: JSON.stringify({ action: "approve-promotion", backupId: snapshot.backupId, ownerApproved: false, privacyReconciled: true }),
      }),
      runtimeDb,
      authConfig,
    );
    expect(incompleteRes.status).toBe(400);

    // Stale secondFactorAt (> 10 min) rejected with REAUTH_REQUIRED (REV-29)
    await ownerDb
      .update(session)
      .set({ secondFactorAt: new Date(Date.now() - 15 * 60 * 1000) });
    const staleRes = await adminBackupRequest(
      new Request(`${origin}/api/admin/backup`, {
        method: "POST",
        headers: { "content-type": "application/json", origin, cookie: freshCookie },
        body: JSON.stringify({ action: "approve-promotion", backupId: snapshot.backupId, ownerApproved: true, privacyReconciled: true }),
      }),
      runtimeDb,
      authConfig,
    );
    expect(staleRes.status).toBe(403);
    expect((await staleRes.json()).error.code).toBe("REAUTH_REQUIRED");

    // Refresh secondFactorAt -> unverified backupId without backup.restore_drill audit is rejected (409)
    await ownerDb.update(session).set({ secondFactorAt: new Date() });
    const missingAuditRes = await adminBackupRequest(
      new Request(`${origin}/api/admin/backup`, {
        method: "POST",
        headers: { "content-type": "application/json", origin, cookie: freshCookie },
        body: JSON.stringify({ action: "approve-promotion", backupId: randomUUID(), ownerApproved: true, privacyReconciled: true }),
      }),
      runtimeDb,
      authConfig,
    );
    expect(missingAuditRes.status).toBe(409);
    expect((await missingAuditRes.json()).error.code).toBe("RESTORE_DRILL_AUDIT_REQUIRED");

    // Verified backupId with backup.restore_drill audit + Fresh FullAdmin + explicit owner approval releases distribution_hold
    const approveRes = await adminBackupRequest(
      new Request(`${origin}/api/admin/backup`, {
        method: "POST",
        headers: { "content-type": "application/json", origin, cookie: freshCookie },
        body: JSON.stringify({ action: "approve-promotion", backupId: snapshot.backupId, ownerApproved: true, privacyReconciled: true }),
      }),
      runtimeDb,
      authConfig,
    );
    expect(approveRes.status).toBe(200);

    const [holdRow] = await ownerDb
      .select({ value: websiteSettings.value })
      .from(websiteSettings)
      .where(eq(websiteSettings.settingKey, "distribution_hold"))
      .limit(1);
    expect((holdRow?.value as { active?: boolean }).active).toBe(false);

    const audits = await ownerDb
      .select({ action: auditLogs.action })
      .from(auditLogs)
      .where(eq(auditLogs.action, "backup.promote_approve"));
    expect(audits.length).toBeGreaterThanOrEqual(1);

    // Ensure BackupServiceError is exported and used
    expect(new BackupServiceError("TEST", "test").code).toBe("TEST");
    void fullAdminCookie;
  }, 45_000);
});
