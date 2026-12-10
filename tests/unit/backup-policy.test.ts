import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import {
  assertDistinctBackupKeys,
  assertSafeArchiveEntryPath,
  BACKUP_DEFAULT_MAX_DECOMPRESSED_BYTES,
  BACKUP_SCHEMA_VERSION,
  BackupCryptoError,
  decryptBackupArchiveFromFile,
  encryptBackupArchiveToFile,
  parse256BitKey,
  resolveMaxDecompressedBytes,
  sha256Hex,
  signManifestHmac,
  verifyManifestHmac,
  type BackupManifest,
} from "../../src/lib/server/backup-crypto.ts";
import {
  detectMissedBackup,
  planManualRetentionCleanup,
} from "../../src/lib/server/backup-service.ts";

describe("TASK-027 backup crypto, manifest HMAC, bounds, ledger, and retention policy", () => {
  it("enforces distinct 256-bit encryption and HMAC keys", () => {
    const keyHex = randomBytes(32).toString("hex");
    const otherHex = randomBytes(32).toString("hex");
    const k1 = parse256BitKey(keyHex, "BACKUP_ENCRYPTION_KEY");
    const k2 = parse256BitKey(otherHex, "BACKUP_MANIFEST_HMAC_KEY");

    expect(() => assertDistinctBackupKeys(k1, k1)).toThrow(BackupCryptoError);
    expect(() => assertDistinctBackupKeys(k1, k2)).not.toThrow();
    expect(() => parse256BitKey("short", "BACKUP_ENCRYPTION_KEY")).toThrow(BackupCryptoError);
  });

  it("signs and verifies manifest.hmac deterministically and rejects tampering", () => {
    const hmacKey = randomBytes(32);
    const manifest: BackupManifest = {
      schemaVersion: BACKUP_SCHEMA_VERSION,
      backupId: "11111111-1111-4111-8111-111111111111",
      cutOffAt: "2026-12-10T02:00:00.000Z",
      createdAt: "2026-12-10T02:01:00.000Z",
      environment: "test",
      gitCommitSha: "a262ed6",
      drizzleMigrationTag: "0009_project_portfolio_foundation",
      database: {
        format: "pg_dump-custom",
        filename: "database/dump.pgdump",
        sizeBytes: 12,
        sha256: sha256Hex(Buffer.from("dummy-pgdump")),
        tableRowCounts: { content_items: 1 },
      },
      media: [],
      encryption: {
        algorithm: "AES-256-GCM",
        kdf: "HKDF-SHA256",
        keyId: "bkp-test-1",
        saltHex: randomBytes(32).toString("hex"),
        info: "davidatha-backup-v1:bkp-test-1:test",
        ivHex: randomBytes(12).toString("hex"),
        authTagHex: randomBytes(16).toString("hex"),
      },
    };

    const hmac = signManifestHmac(manifest, hmacKey);
    expect(verifyManifestHmac(manifest, hmac, hmacKey)).toBe(true);

    const tampered = { ...manifest, database: { ...manifest.database, sha256: "0".repeat(64) } };
    expect(verifyManifestHmac(tampered, hmac, hmacKey)).toBe(false);
    expect(verifyManifestHmac(manifest, "f".repeat(64), hmacKey)).toBe(false);
  });

  it("rejects path traversal, absolute paths, backslashes, and control chars", () => {
    expect(() => assertSafeArchiveEntryPath("database/dump.pgdump")).not.toThrow();
    expect(() => assertSafeArchiveEntryPath("media/final/asset/v1.png")).not.toThrow();
    expect(() => assertSafeArchiveEntryPath("../secret.txt")).toThrow(BackupCryptoError);
    expect(() => assertSafeArchiveEntryPath("media/../../etc/passwd")).toThrow(BackupCryptoError);
    expect(() => assertSafeArchiveEntryPath("/etc/passwd")).toThrow(BackupCryptoError);
    expect(() => assertSafeArchiveEntryPath("media\\windows.txt")).toThrow(BackupCryptoError);
    expect(() => assertSafeArchiveEntryPath("C:drive.txt")).toThrow(BackupCryptoError);
    expect(() => assertSafeArchiveEntryPath("bad\0name")).toThrow(BackupCryptoError);
  });

  it("encrypts and decrypts via AES-256-GCM + HKDF-SHA256 and enforces bounded decompression", async () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), "davidatha-bkp-unit-"));
    try {
      const archivePath = path.join(tmpDir, "archive.bkp.enc");
      const masterKey = randomBytes(32);
      const largePayload = Buffer.alloc(64 * 1024, 0x41);

      const enc = await encryptBackupArchiveToFile({
        entries: [{ name: "database/dump.pgdump", data: largePayload }],
        outputPath: archivePath,
        masterEncryptionKey: masterKey,
        keyId: "bkp-test-1",
        environment: "test",
      });

      const entries = await decryptBackupArchiveFromFile({
        archivePath,
        masterEncryptionKey: masterKey,
        encryption: {
          algorithm: "AES-256-GCM",
          kdf: "HKDF-SHA256",
          keyId: "bkp-test-1",
          ...enc,
        },
        environment: "test",
        maxDecompressedBytes: 128 * 1024,
      });
      expect(entries).toHaveLength(1);
      expect(entries[0].data.equals(largePayload)).toBe(true);

      // Bounded decompression rejects oversized archive before full load
      await expect(
        decryptBackupArchiveFromFile({
          archivePath,
          masterEncryptionKey: masterKey,
          encryption: {
            algorithm: "AES-256-GCM",
            kdf: "HKDF-SHA256",
            keyId: "bkp-test-1",
            ...enc,
          },
          environment: "test",
          maxDecompressedBytes: 1024,
        }),
      ).rejects.toMatchObject({ code: "ARCHIVE_OVERSIZED" });

      // Corrupt ciphertext fails GCM authTag check (ST-18)
      writeFileSync(archivePath, Buffer.from("corrupted-ciphertext"));
      await expect(
        decryptBackupArchiveFromFile({
          archivePath,
          masterEncryptionKey: masterKey,
          encryption: {
            algorithm: "AES-256-GCM",
            kdf: "HKDF-SHA256",
            keyId: "bkp-test-1",
            ...enc,
          },
          environment: "test",
        }),
      ).rejects.toThrow(BackupCryptoError);
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("detects missed backups within 24h and escalates after 48h", () => {
    const now = new Date("2026-12-10T12:00:00.000Z");
    expect(
      detectMissedBackup(
        [{ backupId: "1", cutOffAt: "2026-12-10T02:00:00.000Z", outcome: "success" }],
        now,
      ),
    ).toMatchObject({ missed: false, escalate: false });

    expect(
      detectMissedBackup(
        [{ backupId: "1", cutOffAt: "2026-12-09T02:00:00.000Z", outcome: "success" }],
        now,
      ),
    ).toMatchObject({ missed: true, escalate: false });

    expect(
      detectMissedBackup(
        [{ backupId: "1", cutOffAt: "2026-12-08T02:00:00.000Z", outcome: "success" }],
        now,
      ),
    ).toMatchObject({ missed: true, escalate: true });
  });

  it("retains the 3 newest verified snapshots before allowing manual cleanup (OD-04)", () => {
    const plan = planManualRetentionCleanup([
      { backupId: "b1", createdAt: "2026-12-07T02:00:00Z", verified: true },
      { backupId: "b2", createdAt: "2026-12-08T02:00:00Z", verified: true },
      { backupId: "b3-partial", createdAt: "2026-12-09T01:00:00Z", verified: false },
      { backupId: "b4", createdAt: "2026-12-09T02:00:00Z", verified: true },
      { backupId: "b5", createdAt: "2026-12-10T02:00:00Z", verified: true },
    ]);

    expect(plan.keepIds).toEqual(["b5", "b4", "b2"]);
    expect(plan.eligibleForManualDeleteIds).toEqual(["b1"]);
  });

  it("defaults BACKUP_MAX_DECOMPRESSED_BYTES above 2 GB P0 ceiling and validates env overrides", () => {
    expect(BACKUP_DEFAULT_MAX_DECOMPRESSED_BYTES).toBeGreaterThan(2 * 1024 * 1024 * 1024);
    expect(resolveMaxDecompressedBytes({})).toBe(BACKUP_DEFAULT_MAX_DECOMPRESSED_BYTES);
    expect(resolveMaxDecompressedBytes({ BACKUP_MAX_DECOMPRESSED_BYTES: "4096" })).toBe(4096);
    expect(() => resolveMaxDecompressedBytes({ BACKUP_MAX_DECOMPRESSED_BYTES: "100" })).toThrow(
      BackupCryptoError,
    );
  });
});
