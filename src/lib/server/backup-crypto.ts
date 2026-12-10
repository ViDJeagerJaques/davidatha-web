import "server-only";
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  hkdfSync,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { Transform } from "node:stream";
import { createGunzip, createGzip } from "node:zlib";

export const BACKUP_SCHEMA_VERSION = "1.0.0" as const;
export const BACKUP_CIPHER_ALGORITHM = "AES-256-GCM" as const;
export const BACKUP_KDF_ALGORITHM = "HKDF-SHA256" as const;
export const BACKUP_ARCHIVE_MAGIC = Buffer.from("DAVBKP01", "ascii");
export const BACKUP_DEFAULT_MAX_DECOMPRESSED_BYTES = 2 * 1024 * 1024 * 1024 + 128 * 1024 * 1024;
export const BACKUP_MAX_ENTRIES = 10_000;
export const BACKUP_MAX_ENTRY_BYTES = 64 * 1024 * 1024;

export function resolveMaxDecompressedBytes(
  env: Readonly<Record<string, string | undefined>> = process.env,
): number {
  const raw = env.BACKUP_MAX_DECOMPRESSED_BYTES?.trim();
  if (!raw) return BACKUP_DEFAULT_MAX_DECOMPRESSED_BYTES;
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed < 1024) {
    throw new BackupCryptoError(
      "INVALID_MAX_DECOMPRESSED_BYTES",
      "BACKUP_MAX_DECOMPRESSED_BYTES must be an integer >= 1024",
    );
  }
  return parsed;
}

export type BackupManifestDatabase = {
  format: "pg_dump-custom";
  filename: string;
  sizeBytes: number;
  sha256: string;
  tableRowCounts: Record<string, number>;
};

export type BackupManifestMediaItem = {
  assetId: string;
  objectKey: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  visibility: "public" | "unlisted" | "private";
  verificationStatus: "verified";
};

export type BackupManifestEncryption = {
  algorithm: typeof BACKUP_CIPHER_ALGORITHM;
  kdf: typeof BACKUP_KDF_ALGORITHM;
  keyId: string;
  saltHex: string;
  info: string;
  ivHex: string;
  authTagHex: string;
};

export type BackupManifest = {
  schemaVersion: typeof BACKUP_SCHEMA_VERSION;
  backupId: string;
  cutOffAt: string;
  createdAt: string;
  environment: "development" | "test" | "preview" | "production";
  gitCommitSha: string;
  drizzleMigrationTag: string;
  database: BackupManifestDatabase;
  media: BackupManifestMediaItem[];
  encryption: BackupManifestEncryption;
};

export type BackupArchiveEntry = {
  name: string;
  data: Buffer;
};

export class BackupCryptoError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = "BackupCryptoError";
  }
}

/** Parse a 256-bit key encoded as 64-char hex or 32-byte base64. */
export function parse256BitKey(raw: string | undefined, label: string): Buffer {
  const trimmed = raw?.trim() ?? "";
  if (!trimmed) {
    throw new BackupCryptoError("KEY_MISSING", `${label} is required`);
  }
  let buf: Buffer;
  if (/^[0-9a-f]{64}$/i.test(trimmed)) {
    buf = Buffer.from(trimmed, "hex");
  } else {
    buf = Buffer.from(trimmed, "base64");
  }
  if (buf.length !== 32) {
    throw new BackupCryptoError("KEY_INVALID", `${label} must decode to exactly 32 bytes (256-bit)`);
  }
  return buf;
}

/** Enforce BACKUP_MANIFEST_HMAC_KEY != BACKUP_ENCRYPTION_KEY per BACKUP_RESTORE.md §3.1. */
export function assertDistinctBackupKeys(encryptionKey: Buffer, hmacKey: Buffer): void {
  if (encryptionKey.length !== 32 || hmacKey.length !== 32) {
    throw new BackupCryptoError("KEY_INVALID", "Backup keys must be 32 bytes");
  }
  if (timingSafeEqual(encryptionKey, hmacKey)) {
    throw new BackupCryptoError(
      "KEY_SEPARATION_VIOLATION",
      "BACKUP_MANIFEST_HMAC_KEY must be distinct from BACKUP_ENCRYPTION_KEY",
    );
  }
}

export function buildHkdfInfo(keyId: string, environment: string): string {
  const cleanKeyId = keyId.trim();
  const cleanEnv = environment.trim();
  if (!cleanKeyId || !cleanEnv) {
    throw new BackupCryptoError("INVALID_KEY_ID", "keyId and environment must be non-empty");
  }
  return `davidatha-backup-v1:${cleanKeyId}:${cleanEnv}`;
}

export function deriveArchiveKey(
  masterKey: Buffer,
  salt: Buffer,
  keyId: string,
  environment: string,
): Buffer {
  if (masterKey.length !== 32) {
    throw new BackupCryptoError("KEY_INVALID", "Master encryption key must be 32 bytes");
  }
  if (salt.length !== 32) {
    throw new BackupCryptoError("SALT_INVALID", "HKDF salt must be 32 bytes");
  }
  const info = Buffer.from(buildHkdfInfo(keyId, environment), "utf8");
  return Buffer.from(hkdfSync("sha256", masterKey, salt, info, 32));
}

/** Deterministic canonical JSON serialization with sorted object keys. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(",")}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(",")}}`;
}

export function signManifestHmac(manifest: BackupManifest, hmacKey: Buffer): string {
  const payload = Buffer.from(canonicalJson(manifest), "utf8");
  return createHmac("sha256", hmacKey).update(payload).digest("hex");
}

export function verifyManifestHmac(manifest: BackupManifest, hmacHex: string, hmacKey: Buffer): boolean {
  const trimmed = hmacHex.trim();
  if (!/^[0-9a-f]{64}$/i.test(trimmed)) {
    return false;
  }
  const expectedHex = signManifestHmac(manifest, hmacKey);
  const actualBuf = Buffer.from(trimmed, "hex");
  const expectedBuf = Buffer.from(expectedHex, "hex");
  return actualBuf.length === expectedBuf.length && timingSafeEqual(actualBuf, expectedBuf);
}

/** Reject absolute paths, traversal segments, backslashes, control chars, and Windows drive colons. */
export function assertSafeArchiveEntryPath(entryPath: string): void {
  if (!entryPath || entryPath.length > 512) {
    throw new BackupCryptoError("UNSAFE_ARCHIVE_PATH", "Archive entry path is empty or too long");
  }
  if (
    entryPath.startsWith("/") ||
    entryPath.includes("\\") ||
    entryPath.includes("\0") ||
    entryPath.includes(":") ||
    /[\x00-\x1f\x7f]/.test(entryPath)
  ) {
    throw new BackupCryptoError("UNSAFE_ARCHIVE_PATH", `Unsafe archive entry path: ${entryPath}`);
  }
  const segments = entryPath.split("/");
  if (segments.some((seg) => seg === "" || seg === "." || seg === "..")) {
    throw new BackupCryptoError("UNSAFE_ARCHIVE_PATH", `Path traversal or empty segment rejected: ${entryPath}`);
  }
}

export function sha256Hex(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

/** Serialize entries into a strictly bounded binary framing buffer. */
export function packBackupEntries(
  entries: BackupArchiveEntry[],
  limits: { maxEntries?: number; maxEntryBytes?: number; maxTotalBytes?: number } = {},
): Buffer {
  const maxEntries = limits.maxEntries ?? BACKUP_MAX_ENTRIES;
  const maxEntryBytes = limits.maxEntryBytes ?? BACKUP_MAX_ENTRY_BYTES;
  const maxTotalBytes = limits.maxTotalBytes ?? BACKUP_DEFAULT_MAX_DECOMPRESSED_BYTES;

  if (entries.length > maxEntries) {
    throw new BackupCryptoError("ARCHIVE_TOO_MANY_ENTRIES", "Entry count exceeds limit");
  }

  const parts: Buffer[] = [BACKUP_ARCHIVE_MAGIC];
  const countBuf = Buffer.alloc(4);
  countBuf.writeUInt32BE(entries.length, 0);
  parts.push(countBuf);

  let totalBytes = 12;
  const seenNames = new Set<string>();

  for (const entry of entries) {
    assertSafeArchiveEntryPath(entry.name);
    if (seenNames.has(entry.name)) {
      throw new BackupCryptoError("DUPLICATE_ARCHIVE_ENTRY", `Duplicate entry: ${entry.name}`);
    }
    seenNames.add(entry.name);

    const nameBuf = Buffer.from(entry.name, "utf8");
    if (nameBuf.length > 65535) {
      throw new BackupCryptoError("UNSAFE_ARCHIVE_PATH", "Entry name exceeds uint16 limit");
    }
    if (entry.data.length > maxEntryBytes) {
      throw new BackupCryptoError("ARCHIVE_ENTRY_OVERSIZED", `Entry ${entry.name} exceeds maxEntryBytes`);
    }

    totalBytes += 2 + nameBuf.length + 4 + entry.data.length + 32;
    if (totalBytes > maxTotalBytes) {
      throw new BackupCryptoError("ARCHIVE_OVERSIZED", "Total archive payload exceeds limit");
    }

    const header = Buffer.alloc(2);
    header.writeUInt16BE(nameBuf.length, 0);
    const lenBuf = Buffer.alloc(4);
    lenBuf.writeUInt32BE(entry.data.length, 0);
    const digest = createHash("sha256").update(entry.data).digest();

    parts.push(header, nameBuf, lenBuf, entry.data, digest);
  }

  return Buffer.concat(parts);
}

/** Parse bounded binary framing buffer and verify every entry path and SHA-256 digest. */
export function unpackBackupEntries(
  payload: Buffer,
  limits: { maxEntries?: number; maxEntryBytes?: number } = {},
): BackupArchiveEntry[] {
  const maxEntries = limits.maxEntries ?? BACKUP_MAX_ENTRIES;
  const maxEntryBytes = limits.maxEntryBytes ?? BACKUP_MAX_ENTRY_BYTES;

  if (payload.length < 12 || !payload.subarray(0, 8).equals(BACKUP_ARCHIVE_MAGIC)) {
    throw new BackupCryptoError("ARCHIVE_MALFORMED", "Invalid archive magic header");
  }

  const count = payload.readUInt32BE(8);
  if (count > maxEntries) {
    throw new BackupCryptoError("ARCHIVE_TOO_MANY_ENTRIES", "Archive entry count exceeds limit");
  }

  let offset = 12;
  const entries: BackupArchiveEntry[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < count; i += 1) {
    if (offset + 2 > payload.length) {
      throw new BackupCryptoError("ARCHIVE_MALFORMED", "Truncated entry name length");
    }
    const nameLen = payload.readUInt16BE(offset);
    offset += 2;
    if (offset + nameLen + 4 > payload.length) {
      throw new BackupCryptoError("ARCHIVE_MALFORMED", "Truncated entry header");
    }
    const name = payload.subarray(offset, offset + nameLen).toString("utf8");
    offset += nameLen;
    assertSafeArchiveEntryPath(name);
    if (seen.has(name)) {
      throw new BackupCryptoError("ARCHIVE_MALFORMED", `Duplicate entry: ${name}`);
    }
    seen.add(name);

    const dataLen = payload.readUInt32BE(offset);
    offset += 4;
    if (dataLen > maxEntryBytes) {
      throw new BackupCryptoError("ARCHIVE_ENTRY_OVERSIZED", `Entry ${name} exceeds maxEntryBytes`);
    }
    if (offset + dataLen + 32 > payload.length) {
      throw new BackupCryptoError("ARCHIVE_MALFORMED", `Truncated entry payload for ${name}`);
    }
    const data = Buffer.from(payload.subarray(offset, offset + dataLen));
    offset += dataLen;
    const expectedDigest = payload.subarray(offset, offset + 32);
    offset += 32;

    const actualDigest = createHash("sha256").update(data).digest();
    if (!timingSafeEqual(actualDigest, expectedDigest)) {
      throw new BackupCryptoError("ARCHIVE_ENTRY_CORRUPT", `Entry checksum mismatch for ${name}`);
    }
    entries.push({ name, data });
  }

  if (offset !== payload.length) {
    throw new BackupCryptoError("ARCHIVE_MALFORMED", "Trailing bytes detected in archive");
  }

  return entries;
}

/** Compress and encrypt archive payload to disk using streaming gzip + AES-256-GCM (HKDF-SHA256). */
export async function encryptBackupArchiveToFile(params: {
  entries: BackupArchiveEntry[];
  outputPath: string;
  masterEncryptionKey: Buffer;
  keyId: string;
  environment: string;
  maxDecompressedBytes?: number;
}): Promise<{
  saltHex: string;
  info: string;
  ivHex: string;
  authTagHex: string;
}> {
  const packed = packBackupEntries(params.entries, {
    maxTotalBytes: params.maxDecompressedBytes ?? BACKUP_DEFAULT_MAX_DECOMPRESSED_BYTES,
  });
  const salt = randomBytes(32);
  const iv = randomBytes(12);
  const info = buildHkdfInfo(params.keyId, params.environment);
  const derivedKey = deriveArchiveKey(params.masterEncryptionKey, salt, params.keyId, params.environment);
  const cipher = createCipheriv("aes-256-gcm", derivedKey, iv);
  const gzip = createGzip({ level: 6 });
  const out = createWriteStream(params.outputPath);

  async function* singleChunk() {
    yield packed;
  }

  await pipeline(singleChunk(), gzip, cipher, out);
  const authTag = cipher.getAuthTag();

  return {
    saltHex: salt.toString("hex"),
    info,
    ivHex: iv.toString("hex"),
    authTagHex: authTag.toString("hex"),
  };
}

/**
 * Stream-decrypt (AES-256-GCM) and bounded-decompress an archive file.
 * Aborts immediately if decompressed bytes exceed maxDecompressedBytes or authTag fails.
 */
export async function decryptBackupArchiveFromFile(params: {
  archivePath: string;
  masterEncryptionKey: Buffer;
  encryption: BackupManifestEncryption;
  environment: string;
  maxDecompressedBytes?: number;
  maxEntries?: number;
  maxEntryBytes?: number;
}): Promise<BackupArchiveEntry[]> {
  if (
    params.encryption.algorithm !== BACKUP_CIPHER_ALGORITHM ||
    params.encryption.kdf !== BACKUP_KDF_ALGORITHM
  ) {
    throw new BackupCryptoError("UNSUPPORTED_CRYPTO", "Unsupported archive cipher or KDF");
  }
  const expectedInfo = buildHkdfInfo(params.encryption.keyId, params.environment);
  if (params.encryption.info !== expectedInfo) {
    throw new BackupCryptoError("CRYPTO_INFO_MISMATCH", "HKDF info mismatch");
  }
  if (
    !/^[0-9a-f]{64}$/i.test(params.encryption.saltHex) ||
    !/^[0-9a-f]{24}$/i.test(params.encryption.ivHex) ||
    !/^[0-9a-f]{32}$/i.test(params.encryption.authTagHex)
  ) {
    throw new BackupCryptoError("CRYPTO_PARAMS_INVALID", "Malformed salt, IV, or authTag");
  }

  const salt = Buffer.from(params.encryption.saltHex, "hex");
  const iv = Buffer.from(params.encryption.ivHex, "hex");
  const authTag = Buffer.from(params.encryption.authTagHex, "hex");
  const derivedKey = deriveArchiveKey(
    params.masterEncryptionKey,
    salt,
    params.encryption.keyId,
    params.environment,
  );

  const decipher = createDecipheriv("aes-256-gcm", derivedKey, iv);
  decipher.setAuthTag(authTag);

  const maxBytes = params.maxDecompressedBytes ?? BACKUP_DEFAULT_MAX_DECOMPRESSED_BYTES;
  let totalBytes = 0;
  const chunks: Buffer[] = [];

  const boundedSink = new Transform({
    transform(chunk: Buffer, _encoding, callback) {
      totalBytes += chunk.length;
      if (totalBytes > maxBytes) {
        callback(new BackupCryptoError("ARCHIVE_OVERSIZED", "Decompressed archive exceeds maxDecompressedBytes"));
        return;
      }
      chunks.push(chunk);
      callback();
    },
  });

  const gunzip = createGunzip();
  const input = createReadStream(params.archivePath);

  try {
    await pipeline(input, decipher, gunzip, boundedSink);
  } catch (error) {
    if (error instanceof BackupCryptoError) {
      throw error;
    }
    throw new BackupCryptoError(
      "ARCHIVE_DECRYPT_OR_DECOMPRESS_FAILED",
      error instanceof Error ? error.message : "Failed to decrypt or decompress backup archive",
    );
  }

  const decompressed = Buffer.concat(chunks);
  return unpackBackupEntries(decompressed, {
    maxEntries: params.maxEntries,
    maxEntryBytes: params.maxEntryBytes,
  });
}
