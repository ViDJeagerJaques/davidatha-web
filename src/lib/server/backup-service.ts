import "server-only";
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { and, eq, gt, inArray, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { escapeIdentifier } from "pg";
import {
  auditLogs,
  cmsMutationResults,
  contentItems,
  mediaAssets,
  mediaUsageBuckets,
  websiteSettings,
} from "../../db/schema.ts";
import { session, verification } from "../../db/auth-schema.ts";
import { recordSecurityAudit, sanitizeAuditMetadata } from "./audit-log.ts";
import {
  assertDistinctBackupKeys,
  assertSafeArchiveEntryPath,
  BACKUP_SCHEMA_VERSION,
  BackupCryptoError,
  type BackupManifest,
  type BackupManifestMediaItem,
  decryptBackupArchiveFromFile,
  encryptBackupArchiveToFile,
  parse256BitKey,
  sha256Hex,
  signManifestHmac,
  verifyManifestHmac,
} from "./backup-crypto.ts";
import { validateDatabaseUrl, validateEnvironment, type LocalEnvironment } from "./environment.ts";

const GLOBAL_MEDIA_SCOPE = "global:p0_media";

const execFileAsync = promisify(execFile);

export const BACKUP_LEDGER_FILENAME = "backup-ledger.jsonl";
export const BACKUP_OPERATIONS_LOG_FILENAME = "backup-operations.log.jsonl";
export const BACKUP_MANIFEST_FILENAME = "manifest.json";
export const BACKUP_HMAC_FILENAME = "manifest.hmac";
export const BACKUP_ARCHIVE_FILENAME = "archive.bkp.enc";
export const BACKUP_RETENTION_VERIFIED_COUNT = 3;
export const BACKUP_MISSED_MAX_HOURS = 24;

export class BackupServiceError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = "BackupServiceError";
  }
}

export type BackupMediaStorageAdapter = {
  readVerifiedObject(objectKey: string): Promise<Buffer>;
  writeRestoredObject?(objectKey: string, data: Buffer, mimeType: string): Promise<void>;
};

export type BackupLedgerEntry = {
  backupId: string;
  cutOffAt: string;
  outcome: "success" | "failed";
  reason?: string;
};

export type BackupOperationLogEntry = {
  backupId: string;
  timestampUtc: string;
  operation: "backup" | "restore_drill" | "verify" | "cleanup" | "promote_approve";
  outcome: "success" | "failed";
  keyId: string;
  operator: string;
  detail?: Record<string, unknown>;
};

export type StoredSnapshotRecord = {
  backupId: string;
  createdAt: string;
  verified: boolean;
};

export type BackupKeyPair = {
  keyId: string;
  encryptionKey: Buffer;
  hmacKey: Buffer;
};

export function loadBackupKeysFromEnv(
  env: Readonly<Record<string, string | undefined>>,
): BackupKeyPair {
  const keyId = env.BACKUP_KEY_ID?.trim() || "bkp-key-nonprod-1";
  const encryptionKey = parse256BitKey(env.BACKUP_ENCRYPTION_KEY, "BACKUP_ENCRYPTION_KEY");
  const hmacKey = parse256BitKey(env.BACKUP_MANIFEST_HMAC_KEY, "BACKUP_MANIFEST_HMAC_KEY");
  assertDistinctBackupKeys(encryptionKey, hmacKey);
  return { keyId, encryptionKey, hmacKey };
}

export async function appendBackupLedgerEntry(
  ledgerPath: string,
  entry: BackupLedgerEntry,
): Promise<void> {
  await mkdir(path.dirname(ledgerPath), { recursive: true });
  const line = `${JSON.stringify({
    backupId: entry.backupId,
    cutOffAt: entry.cutOffAt,
    outcome: entry.outcome,
    ...(entry.reason ? { reason: entry.reason.slice(0, 160) } : {}),
  })}\n`;
  await appendFile(ledgerPath, line, "utf8");
}

export async function readBackupLedger(ledgerPath: string): Promise<BackupLedgerEntry[]> {
  try {
    const raw = await readFile(ledgerPath, "utf8");
    return raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => JSON.parse(line) as BackupLedgerEntry);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

export async function appendBackupOperationLog(
  logPath: string,
  entry: BackupOperationLogEntry,
): Promise<void> {
  await mkdir(path.dirname(logPath), { recursive: true });
  const safeDetail = entry.detail ? sanitizeAuditMetadata(entry.detail) : undefined;
  const line = `${JSON.stringify({
    backupId: entry.backupId,
    timestampUtc: entry.timestampUtc,
    operation: entry.operation,
    outcome: entry.outcome,
    keyId: entry.keyId,
    operator: entry.operator.slice(0, 64),
    ...(safeDetail && Object.keys(safeDetail).length > 0 ? { detail: safeDetail } : {}),
  })}\n`;
  await appendFile(logPath, line, "utf8");
}

/** Detect missed daily backups (> 24h) and 2-consecutive-day escalation per BACKUP_RESTORE.md §2.2. */
export function detectMissedBackup(
  entries: BackupLedgerEntry[],
  now: Date = new Date(),
  maxAgeHours: number = BACKUP_MISSED_MAX_HOURS,
): {
  missed: boolean;
  hoursSinceLastSuccess: number | null;
  escalate: boolean;
  lastSuccessAt: string | null;
} {
  const successes = entries
    .filter((entry) => entry.outcome === "success")
    .map((entry) => ({ entry, ts: Date.parse(entry.cutOffAt) }))
    .filter((item) => Number.isFinite(item.ts))
    .sort((a, b) => b.ts - a.ts);

  if (successes.length === 0) {
    const recentFailures = entries.filter((entry) => entry.outcome === "failed").length;
    return {
      missed: true,
      hoursSinceLastSuccess: null,
      escalate: recentFailures >= 2,
      lastSuccessAt: null,
    };
  }

  const latest = successes[0];
  const hoursSince = Math.max(0, (now.getTime() - latest.ts) / (1000 * 60 * 60));
  return {
    missed: hoursSince > maxAgeHours,
    hoursSinceLastSuccess: Number(hoursSince.toFixed(2)),
    escalate: hoursSince >= maxAgeHours * 2,
    lastSuccessAt: latest.entry.cutOffAt,
  };
}

/**
 * OD-04 manual retention planner: keep the 3 newest verified snapshots (n, n-1, n-2).
 * Never marks a valid verified snapshot eligible for deletion before 3 newer verified replacements exist.
 */
export function planManualRetentionCleanup(
  snapshots: StoredSnapshotRecord[],
  keepCount: number = BACKUP_RETENTION_VERIFIED_COUNT,
): {
  keepIds: string[];
  eligibleForManualDeleteIds: string[];
} {
  const verified = snapshots
    .filter((snap) => snap.verified)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  const keepIds = verified.slice(0, keepCount).map((snap) => snap.backupId);
  const eligibleForManualDeleteIds = verified.slice(keepCount).map((snap) => snap.backupId);
  return { keepIds, eligibleForManualDeleteIds };
}

async function runPgDumpCustom(params: {
  databaseUrl: string;
  pgBinDir?: string;
}): Promise<Buffer> {
  const pgDumpPath = params.pgBinDir
    ? path.join(params.pgBinDir, process.platform === "win32" ? "pg_dump.exe" : "pg_dump")
    : "pg_dump";

  const tempDir = await import("node:os").then((os) => os.tmpdir());
  const outFile = path.join(tempDir, `davidatha-dump-${randomUUID()}.pgdump`);
  const { rm } = await import("node:fs/promises");

  try {
    await execFileAsync(pgDumpPath, [
      "--format=custom",
      "--no-owner",
      "--no-privileges",
      "--exclude-table-data=public.session",
      "--exclude-table-data=public.verification",
      `--file=${outFile}`,
      params.databaseUrl,
    ]);
    return await readFile(outFile);
  } finally {
    await rm(outFile, { force: true }).catch(() => undefined);
  }
}

async function runPgRestoreCustom(params: {
  databaseUrl: string;
  dumpBuffer: Buffer;
  pgBinDir?: string;
}): Promise<void> {
  const pgRestorePath = params.pgBinDir
    ? path.join(params.pgBinDir, process.platform === "win32" ? "pg_restore.exe" : "pg_restore")
    : "pg_restore";

  const tempDir = await import("node:os").then((os) => os.tmpdir());
  const dumpFile = path.join(tempDir, `davidatha-restore-${randomUUID()}.pgdump`);
  const { rm } = await import("node:fs/promises");

  try {
    await writeFile(dumpFile, params.dumpBuffer);
    await execFileAsync(pgRestorePath, [
      "--clean",
      "--if-exists",
      "--no-owner",
      "--no-privileges",
      "--single-transaction",
      `--dbname=${params.databaseUrl}`,
      dumpFile,
    ]);
  } finally {
    await rm(dumpFile, { force: true }).catch(() => undefined);
  }
}

async function queryVerifiedMediaRows(db: NodePgDatabase) {
  return db
    .select({
      assetId: mediaAssets.id,
      objectKey: mediaAssets.objectKey,
      mimeType: mediaAssets.mimeType,
      sizeBytes: mediaAssets.sizeBytes,
      sha256: mediaAssets.sha256,
      visibility: mediaAssets.visibility,
      verificationStatus: mediaAssets.verificationStatus,
    })
    .from(mediaAssets)
    .where(eq(mediaAssets.verificationStatus, "verified"))
    .orderBy(mediaAssets.id);
}

async function queryLatestMigrationTag(db: NodePgDatabase): Promise<string> {
  try {
    const result = await db.execute(
      sql`SELECT hash, created_at FROM drizzle.__drizzle_migrations ORDER BY created_at DESC LIMIT 1`,
    );
    const row = result.rows?.[0] as { hash?: string; created_at?: string | number } | undefined;
    return row?.hash ? String(row.hash) : "0009_project_portfolio_foundation";
  } catch {
    return "0009_project_portfolio_foundation";
  }
}

async function queryCoreTableCounts(db: NodePgDatabase): Promise<Record<string, number>> {
  const [contentRes, mediaRes, settingsRes, ledgerRes] = await Promise.all([
    db.select({ total: sql<number>`count(*)::int` }).from(contentItems),
    db.select({ total: sql<number>`count(*)::int` }).from(mediaAssets),
    db.select({ total: sql<number>`count(*)::int` }).from(websiteSettings),
    db.select({ total: sql<number>`count(*)::int` }).from(cmsMutationResults),
  ]);
  return {
    content_items: Number(contentRes[0]?.total ?? 0),
    media_assets: Number(mediaRes[0]?.total ?? 0),
    website_settings: Number(settingsRes[0]?.total ?? 0),
    cms_mutation_results: Number(ledgerRes[0]?.total ?? 0),
  };
}

/**
 * Create a single-cut-off encrypted backup snapshot, self-verify it fail-closed,
 * and write external ledger & operations logs.
 */
export async function createVerifiedBackupSnapshot(params: {
  db: NodePgDatabase;
  databaseUrl: string;
  environment: LocalEnvironment;
  outputRootDir: string;
  keys: BackupKeyPair;
  mediaStorage: BackupMediaStorageAdapter;
  operator: string;
  gitCommitSha?: string;
  pgBinDir?: string;
  allowDisposableTarget?: boolean;
  dumpDatabase?: () => Promise<Buffer>;
  afterMediaLockHook?: () => Promise<void>;
  maxDecompressedBytes?: number;
}): Promise<{
  backupId: string;
  snapshotDir: string;
  manifest: BackupManifest;
  hmacHex: string;
}> {
  validateEnvironment(params.environment);
  if (!params.allowDisposableTarget) {
    validateDatabaseUrl(params.databaseUrl, params.environment, "migration");
  } else {
    const parsed = new URL(params.databaseUrl);
    if (parsed.hostname !== "127.0.0.1" && parsed.hostname !== "localhost") {
      throw new BackupServiceError("INVALID_TARGET", "Disposable target must be loopback");
    }
  }
  assertDistinctBackupKeys(params.keys.encryptionKey, params.keys.hmacKey);

  const backupId = randomUUID();
  const cutOffAt = new Date().toISOString();
  const snapshotDir = path.join(params.outputRootDir, backupId);
  const ledgerPath = path.join(params.outputRootDir, BACKUP_LEDGER_FILENAME);
  const opsLogPath = path.join(params.outputRootDir, BACKUP_OPERATIONS_LOG_FILENAME);

  try {
    // Langkah 1: Kunci daftar media verified pada cutOffAt.
    const lockedMediaRows = await queryVerifiedMediaRows(params.db);
    const lockedFingerprint = lockedMediaRows.map((row) => ({
      assetId: row.assetId,
      objectKey: row.objectKey,
      sha256: row.sha256,
      sizeBytes: Number(row.sizeBytes),
    }));

    const mediaManifestItems: BackupManifestMediaItem[] = [];
    const archiveEntries: Array<{ name: string; data: Buffer }> = [];

    for (const row of lockedMediaRows) {
      if (!row.objectKey || row.objectKey.startsWith("staging/") || !row.sha256) {
        throw new BackupServiceError(
          "INVALID_MEDIA_FOR_BACKUP",
          `Verified media asset ${row.assetId} lacks valid final objectKey or sha256`,
        );
      }
      assertSafeArchiveEntryPath(row.objectKey);
      const bytes = await params.mediaStorage.readVerifiedObject(row.objectKey);
      const actualSha = sha256Hex(bytes);
      if (bytes.length !== Number(row.sizeBytes) || actualSha !== row.sha256.toLowerCase()) {
        throw new BackupServiceError(
          "MEDIA_INTEGRITY_MISMATCH",
          `Media object ${row.objectKey} failed integrity check before snapshot`,
        );
      }
      mediaManifestItems.push({
        assetId: row.assetId,
        objectKey: row.objectKey,
        mimeType: row.mimeType,
        sizeBytes: bytes.length,
        sha256: actualSha,
        visibility: row.visibility,
        verificationStatus: "verified",
      });
      archiveEntries.push({
        name: `media/${row.objectKey}`,
        data: bytes,
      });
    }

    if (params.afterMediaLockHook) {
      await params.afterMediaLockHook();
    }

    // Langkah 2: Dump database (tanpa data tabel session & verification).
    const dumpBuffer = params.dumpDatabase
      ? await params.dumpDatabase()
      : await runPgDumpCustom({ databaseUrl: params.databaseUrl, pgBinDir: params.pgBinDir });

    const dumpFilename = "database/dump.pgdump";
    archiveEntries.unshift({ name: dumpFilename, data: dumpBuffer });

    // Langkah 3: Verifikasi silang media_assets setelah dump terhadap daftar Langkah 1.
    const postDumpMediaRows = await queryVerifiedMediaRows(params.db);
    const postDumpFingerprint = postDumpMediaRows.map((row) => ({
      assetId: row.assetId,
      objectKey: row.objectKey,
      sha256: row.sha256,
      sizeBytes: Number(row.sizeBytes),
    }));

    if (JSON.stringify(lockedFingerprint) !== JSON.stringify(postDumpFingerprint)) {
      throw new BackupServiceError(
        "CUTOFF_MEDIA_DRIFT",
        "Media assets changed between media lock and pg_dump; snapshot aborted",
      );
    }

    const [drizzleMigrationTag, tableRowCounts] = await Promise.all([
      queryLatestMigrationTag(params.db),
      queryCoreTableCounts(params.db),
    ]);

    // Langkah 4: Kemas & enkripsi arsip + tulis manifest.json & manifest.hmac.
    await mkdir(snapshotDir, { recursive: true });
    const archivePath = path.join(snapshotDir, BACKUP_ARCHIVE_FILENAME);
    const encMeta = await encryptBackupArchiveToFile({
      entries: archiveEntries,
      outputPath: archivePath,
      masterEncryptionKey: params.keys.encryptionKey,
      keyId: params.keys.keyId,
      environment: params.environment,
      maxDecompressedBytes: params.maxDecompressedBytes,
    });

    const manifest: BackupManifest = {
      schemaVersion: BACKUP_SCHEMA_VERSION,
      backupId,
      cutOffAt,
      createdAt: new Date().toISOString(),
      environment: params.environment,
      gitCommitSha: params.gitCommitSha ?? "local-dev",
      drizzleMigrationTag,
      database: {
        format: "pg_dump-custom",
        filename: dumpFilename,
        sizeBytes: dumpBuffer.length,
        sha256: sha256Hex(dumpBuffer),
        tableRowCounts,
      },
      media: mediaManifestItems,
      encryption: {
        algorithm: "AES-256-GCM",
        kdf: "HKDF-SHA256",
        keyId: params.keys.keyId,
        saltHex: encMeta.saltHex,
        info: encMeta.info,
        ivHex: encMeta.ivHex,
        authTagHex: encMeta.authTagHex,
      },
    };

    const hmacHex = signManifestHmac(manifest, params.keys.hmacKey);
    await writeFile(path.join(snapshotDir, BACKUP_MANIFEST_FILENAME), JSON.stringify(manifest, null, 2), "utf8");
    await writeFile(path.join(snapshotDir, BACKUP_HMAC_FILENAME), `${hmacHex}\n`, "utf8");

    // Verifikasi ulang mandiri sebelum menandai snapshot sebagai Verified.
    await verifyBackupPackage({
      snapshotDir,
      keys: params.keys,
      expectedEnvironment: params.environment,
      expectedMigrationTag: drizzleMigrationTag,
      maxDecompressedBytes: params.maxDecompressedBytes,
    });

    await appendBackupLedgerEntry(ledgerPath, {
      backupId,
      cutOffAt,
      outcome: "success",
    });
    await appendBackupOperationLog(opsLogPath, {
      backupId,
      timestampUtc: new Date().toISOString(),
      operation: "backup",
      outcome: "success",
      keyId: params.keys.keyId,
      operator: params.operator,
      detail: { mediaCount: mediaManifestItems.length, dbSizeBytes: dumpBuffer.length },
    });

    await recordSecurityAudit(params.db, {
      actorRef: params.operator,
      action: "backup.create",
      targetRef: backupId,
      outcome: "success",
      metadata: { mediaCount: mediaManifestItems.length, keyId: params.keys.keyId },
    });

    return { backupId, snapshotDir, manifest, hmacHex };
  } catch (error) {
    const code =
      error instanceof BackupServiceError || error instanceof BackupCryptoError
        ? error.code
        : "BACKUP_FAILED";
    await appendBackupLedgerEntry(ledgerPath, {
      backupId,
      cutOffAt,
      outcome: "failed",
      reason: code,
    }).catch(() => undefined);
    await appendBackupOperationLog(opsLogPath, {
      backupId,
      timestampUtc: new Date().toISOString(),
      operation: "backup",
      outcome: "failed",
      keyId: params.keys.keyId,
      operator: params.operator,
      detail: { code },
    }).catch(() => undefined);
    throw error;
  }
}

/**
 * Verify manifest.hmac FIRST, then schema/paths/bounds, then AES-256-GCM decrypt + SHA-256 of DB and media.
 * Fails closed on any tampering, corruption, missing object, or oversized stream.
 */
export async function verifyBackupPackage(params: {
  snapshotDir: string;
  keys: BackupKeyPair;
  expectedEnvironment: LocalEnvironment;
  expectedMigrationTag?: string;
  maxDecompressedBytes?: number;
  maxEntries?: number;
  maxEntryBytes?: number;
}): Promise<{
  manifest: BackupManifest;
  databaseDump: Buffer;
  mediaPayloads: Map<string, Buffer>;
}> {
  assertDistinctBackupKeys(params.keys.encryptionKey, params.keys.hmacKey);

  let manifestRaw: string;
  let hmacRaw: string;
  try {
    manifestRaw = await readFile(path.join(params.snapshotDir, BACKUP_MANIFEST_FILENAME), "utf8");
    hmacRaw = await readFile(path.join(params.snapshotDir, BACKUP_HMAC_FILENAME), "utf8");
  } catch {
    throw new BackupServiceError("MANIFEST_OR_HMAC_MISSING", "manifest.json or manifest.hmac is missing");
  }

  let manifest: BackupManifest;
  try {
    manifest = JSON.parse(manifestRaw) as BackupManifest;
  } catch {
    throw new BackupServiceError("MANIFEST_MALFORMED", "manifest.json is not valid JSON");
  }

  // WAJIB verifikasi HMAC manifest terlebih dahulu sebelum memercayai isi manifest.
  if (!verifyManifestHmac(manifest, hmacRaw, params.keys.hmacKey)) {
    throw new BackupServiceError("MANIFEST_HMAC_INVALID", "manifest.hmac verification failed");
  }

  if (manifest.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    throw new BackupServiceError("SCHEMA_VERSION_INCOMPATIBLE", "Unsupported manifest schemaVersion");
  }
  if (manifest.environment !== params.expectedEnvironment) {
    throw new BackupServiceError("ENVIRONMENT_MISMATCH", "Backup environment does not match target");
  }
  if (params.expectedMigrationTag && manifest.drizzleMigrationTag !== params.expectedMigrationTag) {
    throw new BackupServiceError("MIGRATION_TAG_INCOMPATIBLE", "Incompatible Drizzle migration tag");
  }
  if (manifest.encryption.keyId !== params.keys.keyId) {
    throw new BackupServiceError("KEY_ID_MISMATCH", "Backup keyId does not match configured keyId");
  }

  assertSafeArchiveEntryPath(manifest.database.filename);
  for (const item of manifest.media) {
    assertSafeArchiveEntryPath(item.objectKey);
    if (item.objectKey.startsWith("staging/")) {
      throw new BackupServiceError("STAGING_OBJECT_IN_MANIFEST", "Staging object cannot be restored");
    }
  }

  const entries = await decryptBackupArchiveFromFile({
    archivePath: path.join(params.snapshotDir, BACKUP_ARCHIVE_FILENAME),
    masterEncryptionKey: params.keys.encryptionKey,
    encryption: manifest.encryption,
    environment: manifest.environment,
    maxDecompressedBytes: params.maxDecompressedBytes,
    maxEntries: params.maxEntries,
    maxEntryBytes: params.maxEntryBytes,
  });

  const entryMap = new Map(entries.map((entry) => [entry.name, entry.data]));
  const databaseDump = entryMap.get(manifest.database.filename);
  if (!databaseDump) {
    throw new BackupServiceError("DATABASE_DUMP_MISSING", "Database dump missing from archive");
  }
  if (
    databaseDump.length !== manifest.database.sizeBytes ||
    sha256Hex(databaseDump) !== manifest.database.sha256.toLowerCase()
  ) {
    throw new BackupServiceError("DATABASE_DUMP_CORRUPT", "Database dump size or SHA-256 mismatch");
  }

  const mediaPayloads = new Map<string, Buffer>();
  for (const item of manifest.media) {
    const entryName = `media/${item.objectKey}`;
    const bytes = entryMap.get(entryName);
    if (!bytes) {
      throw new BackupServiceError("MEDIA_OBJECT_MISSING", `Missing media object in archive: ${item.objectKey}`);
    }
    if (bytes.length !== item.sizeBytes || sha256Hex(bytes) !== item.sha256.toLowerCase()) {
      throw new BackupServiceError("MEDIA_OBJECT_CORRUPT", `Media checksum mismatch: ${item.objectKey}`);
    }
    mediaPayloads.set(item.objectKey, bytes);
  }

  if (entryMap.size !== 1 + manifest.media.length) {
    throw new BackupServiceError("UNEXPECTED_ARCHIVE_ENTRIES", "Archive contains unexpected entries");
  }

  return { manifest, databaseDump, mediaPayloads };
}

export type RestoreDrillTimings = {
  verifyMs: number;
  dbRestoreMs: number;
  mediaRestoreMs: number;
  reconcileMs: number;
  totalMs: number;
};

/**
 * Isolated non-production restore drill (ST-18, QA-011, OD-05, REV-29, DR-TIMED-01).
 * Fails closed before any target mutation if verification fails.
 */
export async function restoreBackupToIsolatedTarget(params: {
  snapshotDir: string;
  targetDb: NodePgDatabase;
  targetDatabaseUrl: string;
  targetEnvironment: LocalEnvironment;
  keys: BackupKeyPair;
  targetStorage: Pick<BackupMediaStorageAdapter, "writeRestoredObject">;
  operator: string;
  opsLogPath?: string;
  expectedMigrationTag?: string;
  pgBinDir?: string;
  allowDisposableTarget?: boolean;
  restoreDatabase?: (dumpBuffer: Buffer) => Promise<void>;
  runtimeGrants?: {
    runtimeRole: string;
    grantFiles?: string[];
    applyExtraGrants?: () => Promise<void>;
  };
  postCutOffPrivacyChanges?: Array<{ contentId: string; becamePrivateOrTrashedAt: string }>;
  maxDecompressedBytes?: number;
}): Promise<{
  backupId: string;
  cutOffAt: string;
  distributionHoldActive: boolean;
  clearedSessions: number;
  restoredMediaCount: number;
  reconciledUsedBytes: number;
  idempotencyLedgerCount: number;
  privacyDriftCount: number;
  runtimeGrantsApplied: boolean;
  timings: RestoreDrillTimings;
}> {
  validateEnvironment(params.targetEnvironment);
  if (!params.allowDisposableTarget) {
    validateDatabaseUrl(params.targetDatabaseUrl, params.targetEnvironment, "migration");
  } else {
    const parsed = new URL(params.targetDatabaseUrl);
    if (parsed.hostname !== "127.0.0.1" && parsed.hostname !== "localhost") {
      throw new BackupServiceError("INVALID_TARGET", "Disposable target must be loopback");
    }
  }

  const totalStart = performance.now();
  const verifyStart = performance.now();

  let verified: Awaited<ReturnType<typeof verifyBackupPackage>>;
  try {
    verified = await verifyBackupPackage({
      snapshotDir: params.snapshotDir,
      keys: params.keys,
      expectedEnvironment: params.targetEnvironment,
      expectedMigrationTag: params.expectedMigrationTag,
      maxDecompressedBytes: params.maxDecompressedBytes,
    });
  } catch (error) {
    if (params.opsLogPath) {
      await appendBackupOperationLog(params.opsLogPath, {
        backupId: path.basename(params.snapshotDir),
        timestampUtc: new Date().toISOString(),
        operation: "restore_drill",
        outcome: "failed",
        keyId: params.keys.keyId,
        operator: params.operator,
        detail: {
          code: error instanceof BackupServiceError || error instanceof BackupCryptoError ? error.code : "VERIFY_FAILED",
        },
      }).catch(() => undefined);
    }
    throw error;
  }
  const verifyMs = Math.round(performance.now() - verifyStart);

  const dbStart = performance.now();
  if (params.restoreDatabase) {
    await params.restoreDatabase(verified.databaseDump);
  } else {
    await runPgRestoreCustom({
      databaseUrl: params.targetDatabaseUrl,
      dumpBuffer: verified.databaseDump,
      pgBinDir: params.pgBinDir,
    });
  }

  let runtimeGrantsApplied = false;
  if (params.runtimeGrants) {
    const quotedRole = escapeIdentifier(params.runtimeGrants.runtimeRole);
    const grantFiles = params.runtimeGrants.grantFiles ?? [
      "scripts/cms-runtime-grants.sql",
      "scripts/media-runtime-grants.sql",
      "scripts/profile-runtime-grants.sql",
      "scripts/project-runtime-grants.sql",
    ];
    await params.targetDb.execute(sql.raw(`GRANT USAGE ON SCHEMA public TO ${quotedRole};`));
    await params.targetDb.execute(
      sql.raw(`GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.categories, public.tags TO ${quotedRole};`),
    );
    await params.targetDb.execute(
      sql.raw(`GRANT SELECT, INSERT, UPDATE ON TABLE public.website_settings TO ${quotedRole};`),
    );
    await params.targetDb.execute(
      sql.raw(`GRANT SELECT, INSERT ON TABLE public.audit_logs TO ${quotedRole};`),
    );
    for (const file of grantFiles) {
      const sqlText = await readFile(file, "utf8");
      await params.targetDb.execute(sql.raw(sqlText.replaceAll(':"runtime_role"', quotedRole)));
    }
    if (params.runtimeGrants.applyExtraGrants) {
      await params.runtimeGrants.applyExtraGrants();
    }
    runtimeGrantsApplied = true;
  }
  const dbRestoreMs = Math.round(performance.now() - dbStart);

  const mediaStart = performance.now();
  for (const item of verified.manifest.media) {
    const payload = verified.mediaPayloads.get(item.objectKey);
    if (!payload) {
      throw new BackupServiceError("MEDIA_OBJECT_MISSING", `Missing verified payload for ${item.objectKey}`);
    }
    if (params.targetStorage.writeRestoredObject) {
      await params.targetStorage.writeRestoredObject(item.objectKey, payload, item.mimeType);
    }
  }
  const mediaRestoreMs = Math.round(performance.now() - mediaStart);

  const reconcileStart = performance.now();
  const reconcileResult = await params.targetDb.transaction(async (tx) => {
    // OD-05: Hapus seluruh sesi lama dan token verifikasi sementara.
    const deletedSessions = await tx.delete(session).returning({ id: session.id });
    await tx.delete(verification);

    // OD-05 & QA-011: Aktifkan distribution_hold = true secara paksa sampai rekonsiliasi & approval pemilik.
    const now = new Date();
    const holdPayload = {
      active: true,
      reason: "disaster_recovery_hold",
      backupId: verified.manifest.backupId,
      cutOffAt: verified.manifest.cutOffAt,
      activatedAt: now.toISOString(),
    };
    await tx
      .insert(websiteSettings)
      .values({
        settingKey: "distribution_hold",
        value: holdPayload,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: websiteSettings.settingKey,
        set: { value: holdPayload, updatedAt: now },
      });

    // Rekonsiliasi quota & identitas media berdasarkan record valid di database pasca-restore.
    const [usageAgg] = await tx
      .select({
        usedBytes: sql<number>`coalesce(sum(${mediaAssets.sizeBytes}), 0)::bigint`,
      })
      .from(mediaAssets)
      .where(inArray(mediaAssets.verificationStatus, ["verified", "orphan"]));

    const reconciledUsedBytes = Number(usageAgg?.usedBytes ?? 0);
    await tx
      .update(mediaUsageBuckets)
      .set({
        usedBytes: reconciledUsedBytes,
        reservedBytes: 0,
        updatedAt: now,
      })
      .where(eq(mediaUsageBuckets.scopeKey, GLOBAL_MEDIA_SCOPE));

    const [ledgerCountRow] = await tx
      .select({ total: sql<number>`count(*)::int` })
      .from(cmsMutationResults);

    await recordSecurityAudit(tx, {
      actorRef: params.operator,
      action: "backup.restore_drill",
      targetRef: verified.manifest.backupId,
      outcome: "success",
      metadata: {
        clearedSessions: deletedSessions.length,
        restoredMediaCount: verified.manifest.media.length,
        reconciledUsedBytes,
      },
    });

    return {
      clearedSessions: deletedSessions.length,
      reconciledUsedBytes,
      idempotencyLedgerCount: Number(ledgerCountRow?.total ?? 0),
    };
  });
  const reconcileMs = Math.round(performance.now() - reconcileStart);

  const cutOffDate = new Date(verified.manifest.cutOffAt);
  const cutOffMs = cutOffDate.getTime();
  const auditPrivacyRows = await params.targetDb
    .select({
      targetRef: auditLogs.targetRef,
      metadata: auditLogs.metadata,
    })
    .from(auditLogs)
    .where(
      and(
        eq(auditLogs.action, "cms.lifecycle"),
        eq(auditLogs.outcome, "success"),
        gt(auditLogs.createdAt, cutOffDate),
      ),
    );

  const driftedContentIds = new Set<string>();
  for (const row of auditPrivacyRows) {
    const meta = row.metadata as {
      fromVisibility?: unknown;
      toVisibility?: unknown;
      fromStatus?: unknown;
      toStatus?: unknown;
    };
    const becamePrivate =
      (meta?.fromVisibility === "public" || meta?.fromVisibility === "unlisted") &&
      meta?.toVisibility === "private";
    const becameTrashedOrArchived =
      meta?.fromStatus === "published" &&
      (meta?.toStatus === "trash" || meta?.toStatus === "archived");
    if (becamePrivate || becameTrashedOrArchived) {
      driftedContentIds.add(row.targetRef ?? `audit-${driftedContentIds.size}`);
    }
  }
  for (const item of params.postCutOffPrivacyChanges ?? []) {
    const changedMs = Date.parse(item.becamePrivateOrTrashedAt);
    if (Number.isFinite(changedMs) && changedMs > cutOffMs) {
      driftedContentIds.add(item.contentId);
    }
  }
  const privacyDriftCount = driftedContentIds.size;

  const totalMs = Math.round(performance.now() - totalStart);

  if (params.opsLogPath) {
    await appendBackupOperationLog(params.opsLogPath, {
      backupId: verified.manifest.backupId,
      timestampUtc: new Date().toISOString(),
      operation: "restore_drill",
      outcome: "success",
      keyId: params.keys.keyId,
      operator: params.operator,
      detail: { totalMs, privacyDriftCount, runtimeGrantsApplied },
    });
  }

  return {
    backupId: verified.manifest.backupId,
    cutOffAt: verified.manifest.cutOffAt,
    distributionHoldActive: true,
    clearedSessions: reconcileResult.clearedSessions,
    restoredMediaCount: verified.manifest.media.length,
    reconciledUsedBytes: reconcileResult.reconciledUsedBytes,
    idempotencyLedgerCount: reconcileResult.idempotencyLedgerCount,
    privacyDriftCount,
    runtimeGrantsApplied,
    timings: {
      verifyMs,
      dbRestoreMs,
      mediaRestoreMs,
      reconcileMs,
      totalMs,
    },
  };
}
