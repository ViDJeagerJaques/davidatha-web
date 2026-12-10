import "server-only";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createHash, randomBytes } from "node:crypto";
import { validateEnvironment, type AppEnvironment } from "./environment.ts";

export const POC_MAX_CAPACITY_BYTES = 100 * 1024 * 1024; // 100 MB (PoC ceiling)
export const POC_MAX_CLASS_A_PER_DAY = 100;
export const POC_MAX_CLASS_B_PER_DAY = 1000;
export const P0_MAX_MEDIA_CAPACITY_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_PDF_BYTES = 25 * 1024 * 1024; // 25 MB
export const PRESIGNED_UPLOAD_TTL_SECONDS = 5 * 60; // 5 minutes

export const ALLOWED_MEDIA_MIME_TYPES = ["image/png", "image/jpeg", "image/webp", "application/pdf"] as const;
export type AllowedMediaMimeType = (typeof ALLOWED_MEDIA_MIME_TYPES)[number];

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PREFIX_PATTERN = /^[a-z0-9-]+$/i;
const STAGING_NONCE_PATTERN = /^[0-9a-f]{32}$/;

export type R2Config = {
  environment: AppEnvironment;
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  endpoint: string;
};

/**
 * Validate isolated R2 configuration from environment variables.
 * Enforces environment-specific bucket separation (dev/test vs verified production).
 */
export function r2Environment(values: Readonly<Record<string, string | undefined>>): R2Config {
  const environment = validateEnvironment(values.APP_ENV, values.VERCEL_ENV, {
    productionResourcesVerified: values.PRODUCTION_ISOLATION_VERIFIED === "true",
  });
  const accountId = values.R2_ACCOUNT_ID?.trim() ?? "";
  const accessKeyId = values.R2_ACCESS_KEY_ID?.trim() ?? "";
  const secretAccessKey = values.R2_SECRET_ACCESS_KEY?.trim() ?? "";
  const bucket = values.R2_BUCKET?.trim() ?? "";

  if (!/^[a-f0-9]{32}$/i.test(accountId) || !accessKeyId || !secretAccessKey) {
    throw new Error("Invalid R2 credential configuration");
  }
  if (environment === "production") {
    if (bucket !== "davidatha-prod") {
      throw new Error("R2_BUCKET must be the approved isolated production bucket");
    }
  } else if (!/^davidatha-(dev|test)$/.test(bucket)) {
    throw new Error("R2_BUCKET must be an approved isolated non-production bucket");
  }

  return {
    environment,
    accountId,
    accessKeyId,
    secretAccessKey,
    bucket,
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  };
}

export function createR2Client(config: R2Config): S3Client {
  return new S3Client({
    region: "auto",
    endpoint: config.endpoint,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
    forcePathStyle: true,
  });
}

export function validateAssetId(assetId: string): void {
  if (!UUID_PATTERN.test(assetId)) {
    throw new Error("INVALID_ASSET_ID");
  }
}

export function validatePrefix(prefix: string | undefined): string | undefined {
  if (prefix === undefined) return undefined;
  if (!PREFIX_PATTERN.test(prefix)) {
    throw new Error("INVALID_PREFIX");
  }
  return prefix;
}

export function validateVersion(version: number): void {
  if (!Number.isInteger(version) || version < 1) {
    throw new Error("INVALID_VERSION");
  }
}

export function validateStagingKeyAssociation(stagingKey: string, assetId: string, prefix?: string): void {
  validateAssetId(assetId);
  const safePrefix = validatePrefix(prefix);
  const expectedBase = `${safePrefix ? `${safePrefix}/` : ""}staging/${assetId}/`;
  if (!stagingKey.startsWith(expectedBase)) {
    throw new Error("INVALID_STAGING_KEY");
  }
  const nonce = stagingKey.slice(expectedBase.length);
  if (!STAGING_NONCE_PATTERN.test(nonce)) {
    throw new Error("INVALID_STAGING_KEY");
  }
}

export function validateUploadConstraints(
  mimeType: string,
  sizeBytes: number,
): { ok: true; mimeType: AllowedMediaMimeType } | { ok: false; code: "UNSUPPORTED_MIME" | "INVALID_SIZE" } {
  if (!(ALLOWED_MEDIA_MIME_TYPES as readonly string[]).includes(mimeType)) {
    return { ok: false, code: "UNSUPPORTED_MIME" };
  }
  if (!Number.isInteger(sizeBytes) || sizeBytes <= 0) {
    return { ok: false, code: "INVALID_SIZE" };
  }
  const maxBytes = mimeType === "application/pdf" ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (sizeBytes > maxBytes) {
    return { ok: false, code: "INVALID_SIZE" };
  }
  return { ok: true, mimeType: mimeType as AllowedMediaMimeType };
}

export function detectMagicMimeType(bytes: Uint8Array): AllowedMediaMimeType | null {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return "image/png";
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  if (bytes.length >= 5 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d) {
    return "application/pdf";
  }
  return null;
}

/**
 * Read an S3 response body with a strict byte ceiling, cancelling the stream
 * immediately if the payload exceeds maxBytes (F-02: never trust Content-Length alone).
 */
export async function readBodyBounded(
  body: { transformToWebStream: () => ReadableStream<Uint8Array> },
  maxBytes: number,
): Promise<Uint8Array> {
  const reader = body.transformToWebStream().getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel("Payload exceeded maximum allowed bytes").catch(() => {});
        throw new Error("INVALID_FINAL_SIZE");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  if (total === 0) {
    throw new Error("INVALID_FINAL_SIZE");
  }

  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return combined;
}

export type BudgetLimits = {
  maxCapacityBytes: number;
  maxClassAOps: number;
  maxClassBOps: number;
};

export const POC_BUDGET_LIMITS: BudgetLimits = {
  maxCapacityBytes: POC_MAX_CAPACITY_BYTES,
  maxClassAOps: POC_MAX_CLASS_A_PER_DAY,
  maxClassBOps: POC_MAX_CLASS_B_PER_DAY,
};

export const P0_BUDGET_LIMITS: BudgetLimits = {
  maxCapacityBytes: P0_MAX_MEDIA_CAPACITY_BYTES,
  maxClassAOps: POC_MAX_CLASS_A_PER_DAY,
  maxClassBOps: POC_MAX_CLASS_B_PER_DAY,
};

/**
 * In-memory single-process PoC budget guard (F-01).
 * NOT persistent across serverless instances, retries, or bucket lifetimes;
 * persistent PostgreSQL quota/retry/concurrency accounting is a mandatory TASK-020 gate.
 */
export class R2BudgetGuard {
  private usedBytes = 0;
  private classAOps = 0;
  private classBOps = 0;
  private readonly limits: BudgetLimits;

  constructor(limits: BudgetLimits = POC_BUDGET_LIMITS) {
    this.limits = limits;
  }

  consumeClassA(additionalBytes = 0): void {
    if (this.classAOps + 1 > this.limits.maxClassAOps) {
      throw new Error("QUOTA_EXCEEDED: Class A operation limit reached");
    }
    if (this.usedBytes + additionalBytes > this.limits.maxCapacityBytes) {
      throw new Error("QUOTA_EXCEEDED: Storage capacity limit reached");
    }
    this.classAOps += 1;
    this.usedBytes += additionalBytes;
  }

  consumeClassB(): void {
    if (this.classBOps + 1 > this.limits.maxClassBOps) {
      throw new Error("QUOTA_EXCEEDED: Class B operation limit reached");
    }
    this.classBOps += 1;
  }

  snapshot() {
    return {
      usedBytes: this.usedBytes,
      classAOps: this.classAOps,
      classBOps: this.classBOps,
    };
  }
}

export async function createScopedStagingUploadGrant(params: {
  client: S3Client;
  config: R2Config;
  guard: R2BudgetGuard;
  assetId: string;
  mimeType: string;
  sizeBytes: number;
  prefix?: string;
  existingStagingKey?: string;
  expiresInSeconds?: number;
}) {
  validateAssetId(params.assetId);
  const safePrefix = validatePrefix(params.prefix);
  const constraint = validateUploadConstraints(params.mimeType, params.sizeBytes);
  if (!constraint.ok) {
    throw new Error(`INVALID_UPLOAD: ${constraint.code}`);
  }
  const ttl = params.expiresInSeconds ?? PRESIGNED_UPLOAD_TTL_SECONDS;
  if (!Number.isInteger(ttl) || ttl <= 0 || ttl > PRESIGNED_UPLOAD_TTL_SECONDS) {
    throw new Error("INVALID_TTL");
  }
  params.guard.consumeClassA(params.sizeBytes);

  let stagingKey: string;
  if (params.existingStagingKey) {
    validateStagingKeyAssociation(params.existingStagingKey, params.assetId, safePrefix);
    stagingKey = params.existingStagingKey;
  } else {
    const root = safePrefix ? `${safePrefix}/staging` : "staging";
    const nonce = randomBytes(16).toString("hex");
    stagingKey = `${root}/${params.assetId}/${nonce}`;
  }

  const command = new PutObjectCommand({
    Bucket: params.config.bucket,
    Key: stagingKey,
    ContentType: constraint.mimeType,
  });

  const url = await getSignedUrl(params.client, command, {
    expiresIn: ttl,
  });

  return {
    stagingKey,
    url,
    expiresInSeconds: ttl,
  };
}

export async function promoteStagingToFinal(params: {
  client: S3Client;
  config: R2Config;
  guard: R2BudgetGuard;
  assetId: string;
  stagingKey: string;
  expectedMimeType: AllowedMediaMimeType;
  maxAllowedBytes?: number;
  version: number;
  prefix?: string;
  reconcileExistingFinal?: boolean;
  onAfterInspect?: (stagingKey: string) => Promise<void>;
  onBeforeCommit?: (finalKey: string, sha256Hex: string) => Promise<void>;
}) {
  validateAssetId(params.assetId);
  validateVersion(params.version);
  const safePrefix = validatePrefix(params.prefix);
  validateStagingKeyAssociation(params.stagingKey, params.assetId, safePrefix);

  const typeLimit = params.expectedMimeType === "application/pdf" ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  const maxAllowed = params.maxAllowedBytes !== undefined ? Math.min(typeLimit, params.maxAllowedBytes) : typeLimit;

  // F-02: pre-download HEAD size check + bounded streaming read
  params.guard.consumeClassB();
  const stagingHead = await params.client.send(
    new HeadObjectCommand({
      Bucket: params.config.bucket,
      Key: params.stagingKey,
    }),
  );
  if (
    typeof stagingHead.ContentLength !== "number" ||
    stagingHead.ContentLength <= 0 ||
    stagingHead.ContentLength > maxAllowed
  ) {
    throw new Error("INVALID_FINAL_SIZE");
  }

  params.guard.consumeClassB();
  const response = await params.client.send(
    new GetObjectCommand({
      Bucket: params.config.bucket,
      Key: params.stagingKey,
    }),
  );
  if (!response.Body) {
    throw new Error("STAGING_OBJECT_EMPTY");
  }

  const rawBytes = await readBodyBounded(response.Body, maxAllowed);
  const detectedMime = detectMagicMimeType(rawBytes);
  if (detectedMime !== params.expectedMimeType) {
    throw new Error("MIME_SIGNATURE_MISMATCH");
  }

  const sha256Hex = createHash("sha256").update(rawBytes).digest("hex");
  const sha256Base64 = createHash("sha256").update(rawBytes).digest("base64");

  if (params.onAfterInspect) {
    await params.onAfterInspect(params.stagingKey);
  }

  const finalRoot = safePrefix ? `${safePrefix}/final` : "final";
  const finalKey = `${finalRoot}/${params.assetId}/v${params.version}-${sha256Hex}`;

  params.guard.consumeClassA(rawBytes.byteLength);
  try {
    await params.client.send(
      new PutObjectCommand({
        Bucket: params.config.bucket,
        Key: finalKey,
        Body: rawBytes,
        ContentType: detectedMime,
        ChecksumSHA256: sha256Base64,
        IfNoneMatch: "*",
      }),
    );
  } catch (error) {
    const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    if (!params.reconcileExistingFinal || (status !== 412 && status !== 409)) {
      throw error;
    }
  }

  // F-03: re-verify the actual persisted final object bytes, size, MIME, and SHA-256
  params.guard.consumeClassB();
  const finalResponse = await params.client.send(
    new GetObjectCommand({
      Bucket: params.config.bucket,
      Key: finalKey,
    }),
  );
  if (!finalResponse.Body) {
    throw new Error("FINAL_OBJECT_VERIFICATION_FAILED");
  }
  const finalBytes = await readBodyBounded(finalResponse.Body, maxAllowed);
  const finalMime = detectMagicMimeType(finalBytes);
  const finalSha256Hex = createHash("sha256").update(finalBytes).digest("hex");
  if (
    finalBytes.byteLength !== rawBytes.byteLength ||
    Buffer.compare(Buffer.from(finalBytes), Buffer.from(rawBytes)) !== 0 ||
    finalMime !== detectedMime ||
    finalSha256Hex !== sha256Hex
  ) {
    throw new Error("FINAL_OBJECT_VERIFICATION_FAILED");
  }

  if (params.onBeforeCommit) {
    await params.onBeforeCommit(finalKey, sha256Hex);
  }

  return {
    finalKey,
    sha256Hex,
    sizeBytes: finalBytes.byteLength,
    mimeType: finalMime,
  };
}

export async function verifyBucketConnectivity(client: S3Client, bucket: string, guard: R2BudgetGuard) {
  guard.consumeClassB();
  await client.send(new HeadBucketCommand({ Bucket: bucket }));
}

export async function headObjectSummary(client: S3Client, bucket: string, key: string, guard: R2BudgetGuard) {
  guard.consumeClassB();
  return client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
}

export async function readObjectBytes(
  client: S3Client,
  bucket: string,
  key: string,
  guard: R2BudgetGuard,
  maxBytes: number = MAX_PDF_BYTES,
) {
  guard.consumeClassB();
  const res = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  if (!res.Body) throw new Error("EMPTY_OBJECT");
  return readBodyBounded(res.Body, maxBytes);
}

/**
 * F-05: Paginated cleanup scoped strictly to a unique PoC test-run prefix.
 * Verifies all pages are deleted and remaining object count is strictly zero; never swallows errors.
 */
export async function cleanupTestPrefix(client: S3Client, bucket: string, prefix: string): Promise<number> {
  if (!/^task0(19|20)-poc-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(prefix)) {
    throw new Error("Refusing to clean up non-PoC prefix");
  }

  let deletedCount = 0;
  let continuationToken: string | undefined;
  do {
    const listed = await client.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: `${prefix}/`,
        ContinuationToken: continuationToken,
      }),
    );
    const keys = (listed.Contents ?? []).map((item) => item.Key).filter((k): k is string => Boolean(k));
    for (const key of keys) {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
      deletedCount += 1;
    }
    continuationToken = listed.IsTruncated ? listed.NextContinuationToken : undefined;
  } while (continuationToken);

  const verify = await client.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: `${prefix}/` }));
  const remaining = (verify.Contents ?? []).length;
  if (remaining !== 0) {
    throw new Error(`CLEANUP_INCOMPLETE: ${remaining} objects remain under ${prefix}`);
  }

  return deletedCount;
}
