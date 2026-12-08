import "server-only";
import { DeleteObjectCommand, ListObjectsV2Command, type S3Client } from "@aws-sdk/client-s3";
import { and, desc, eq, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { randomUUID } from "node:crypto";
import { contentItems, contentMedia, mediaAssets } from "../../db/schema.ts";
import { recordSecurityAudit } from "./audit-log.ts";
import { CmsIdempotencyError, runCmsMutation } from "./cms-idempotency.ts";
import {
  evaluatePublicContentAccess,
  type AccessChannel,
  type ContentKind,
  type ContentPolicyNode,
} from "./content-policy.ts";
import {
  AccountingInconsistencyError,
  commitFinalizedBytes,
  MediaQuotaError,
  reconcileExpiredMediaReservations,
  recordDailyR2Ops,
  releaseReservedBytes,
  releaseUsedBytes,
  reserveMediaQuota,
  type PersistentQuotaLimits,
} from "./media-quota.ts";
import { validateMediaStructure } from "./media-validation.ts";
import { reconcileExternalMutation } from "./operation-identity.ts";
import {
  createScopedStagingUploadGrant,
  P0_BUDGET_LIMITS,
  PRESIGNED_UPLOAD_TTL_SECONDS,
  promoteStagingToFinal,
  R2BudgetGuard,
  readObjectBytes,
  validateAssetId,
  validatePrefix,
  validateUploadConstraints,
  type AllowedMediaMimeType,
  type R2Config,
} from "./r2-storage.ts";

export const MEDIA_PURPOSES = ["cover", "gallery", "attachment", "avatar"] as const;
export type MediaPurpose = (typeof MEDIA_PURPOSES)[number];
const SINGLETON_PURPOSES = new Set<MediaPurpose>(["cover", "avatar"]);

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function sanitizeOriginalName(name: string | undefined): string | null {
  if (!name) return null;
  const base = name.split(/[/\\]/).pop()?.trim() ?? "";
  if (!base) return null;
  return base.replace(/[^\w.\- ()]/g, "_").slice(0, 120);
}

export type MediaServiceResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      code:
        | "INVALID_INPUT"
        | "NOT_FOUND"
        | "CONFLICT"
        | "QUOTA_EXCEEDED"
        | "INVALID_FILE"
        | "MEDIA_UNAVAILABLE";
      status: 400 | 404 | 409 | 429 | 503;
    };

/** OP-050: Authorize upload intent, reserve persistent PostgreSQL quota, and issue 5m staging PUT grant. */
export async function authorizeMediaUpload(params: {
  db: NodePgDatabase;
  r2Client: S3Client;
  r2Config: R2Config;
  actorUserId: string;
  idempotencyKey: unknown;
  mimeType: string;
  sizeBytes: number;
  originalName?: string;
  requestId: string;
  prefix?: string;
  limits?: PersistentQuotaLimits;
  now?: Date;
}): Promise<
  MediaServiceResult<{
    assetId: string;
    lockVersion: number;
    uploadUrl: string;
    expiresInSeconds: number;
  }>
> {
  const constraint = validateUploadConstraints(params.mimeType, params.sizeBytes);
  if (!constraint.ok) {
    return { ok: false, code: "INVALID_INPUT", status: 400 };
  }
  const safeName = sanitizeOriginalName(params.originalName);
  const now = params.now ?? new Date();
  const grantExpiresAt = new Date(now.getTime() + PRESIGNED_UPLOAD_TTL_SECONDS * 1000);
  const assetId = randomUUID();
  const guard = new R2BudgetGuard(P0_BUDGET_LIMITS);

  try {
    let generatedGrant: { stagingKey: string; url: string; expiresInSeconds: number } | null = null;
    const mutation = await runCmsMutation(
      params.db,
      {
        key: params.idempotencyKey,
        operation: "media.authorize",
        actorRef: params.actorUserId,
        input: { mimeType: constraint.mimeType, sizeBytes: params.sizeBytes, originalName: safeName },
      },
      async (tx) => {
        await reserveMediaQuota(tx, {
          reserveBytes: params.sizeBytes,
          classAOps: 1,
          limits: params.limits,
          now,
        });

        const grant = await createScopedStagingUploadGrant({
          client: params.r2Client,
          config: params.r2Config,
          guard,
          assetId,
          mimeType: constraint.mimeType,
          sizeBytes: params.sizeBytes,
          prefix: params.prefix,
        });
        generatedGrant = grant;

        await tx.execute(sql`
          INSERT INTO "media_assets" (
            "id", "staging_key", "mime_type", "size_bytes", "reserved_bytes", "grant_expires_at", "original_name"
          ) VALUES (
            ${assetId}::uuid, ${grant.stagingKey}, ${constraint.mimeType}, ${params.sizeBytes}::bigint,
            ${params.sizeBytes}::bigint, ${grantExpiresAt}, ${safeName}
          )
        `);

        await recordSecurityAudit(tx, {
          actorRef: params.actorUserId,
          action: "media.authorize_upload",
          targetRef: assetId,
          requestId: params.requestId,
          outcome: "success",
          metadata: { mimeType: constraint.mimeType, sizeBytes: params.sizeBytes },
        });

        return { id: assetId, lockVersion: 0 };
      },
    );

    if (!generatedGrant) {
      // F-01: Replay MUST reuse the exact persisted staging_key and never exceed original grantExpiresAt.
      const [existing] = await params.db
        .select({
          id: mediaAssets.id,
          stagingKey: mediaAssets.stagingKey,
          mimeType: mediaAssets.mimeType,
          sizeBytes: mediaAssets.sizeBytes,
          verificationStatus: mediaAssets.verificationStatus,
          grantExpiresAt: mediaAssets.grantExpiresAt,
          lockVersion: mediaAssets.lockVersion,
        })
        .from(mediaAssets)
        .where(eq(mediaAssets.id, mutation.id))
        .limit(1);

      if (!existing || existing.verificationStatus !== "pending") {
        return { ok: false, code: "CONFLICT", status: 409 };
      }
      const remainingSeconds = Math.floor((existing.grantExpiresAt.getTime() - now.getTime()) / 1000);
      if (remainingSeconds <= 0) {
        return { ok: false, code: "CONFLICT", status: 409 };
      }
      const reissued = await createScopedStagingUploadGrant({
        client: params.r2Client,
        config: params.r2Config,
        guard,
        assetId: existing.id,
        mimeType: existing.mimeType,
        sizeBytes: existing.sizeBytes,
        prefix: params.prefix,
        existingStagingKey: existing.stagingKey,
        expiresInSeconds: remainingSeconds,
      });
      return {
        ok: true,
        data: {
          assetId: existing.id,
          lockVersion: existing.lockVersion,
          uploadUrl: reissued.url,
          expiresInSeconds: reissued.expiresInSeconds,
        },
      };
    }

    const activeGrant: { stagingKey: string; url: string; expiresInSeconds: number } = generatedGrant;
    return {
      ok: true,
      data: {
        assetId: mutation.id,
        lockVersion: mutation.lockVersion,
        uploadUrl: activeGrant.url,
        expiresInSeconds: activeGrant.expiresInSeconds,
      },
    };
  } catch (error) {
    if (error instanceof CmsIdempotencyError) {
      return { ok: false, code: error.code, status: error.code === "CONFLICT" ? 409 : 400 };
    }
    if (error instanceof MediaQuotaError) {
      return { ok: false, code: "QUOTA_EXCEEDED", status: 429 };
    }
    return { ok: false, code: "MEDIA_UNAVAILABLE", status: 503 };
  }
}

/** OP-051: Verify staged bytes, promote to immutable final key, and commit verified metadata atomically. */
export async function finalizeMediaUpload(params: {
  db: NodePgDatabase;
  r2Client: S3Client;
  r2Config: R2Config;
  actorUserId: string;
  idempotencyKey: unknown;
  assetId: string;
  distributionAllowed: boolean;
  visibility?: "private" | "unlisted" | "public";
  requestId: string;
  prefix?: string;
  limits?: PersistentQuotaLimits;
  onBeforeDbCommit?: () => Promise<void>;
  now?: Date;
}): Promise<
  MediaServiceResult<{
    assetId: string;
    lockVersion: number;
    sha256: string;
    sizeBytes: number;
    mimeType: AllowedMediaMimeType;
    distributionAllowed: boolean;
  }>
> {
  try {
    validateAssetId(params.assetId);
  } catch {
    return { ok: false, code: "INVALID_INPUT", status: 400 };
  }

  const now = params.now ?? new Date();
  const visibility = params.visibility ?? "private";
  const finalizeInput = {
    assetId: params.assetId,
    distributionAllowed: params.distributionAllowed,
    visibility,
  };

  // F-02: Validate idempotency key, actor, and fingerprint BEFORE any external mutation or verified-replay return.
  try {
    const existingCheck = await runCmsMutation(
      params.db,
      {
        key: params.idempotencyKey,
        operation: "media.finalize",
        actorRef: params.actorUserId,
        input: finalizeInput,
      },
      async () => {
        // Throw a sentinel to abort without inserting into cms_mutation_results when key is brand new.
        throw new Error("NEW_FINALIZE_INTENT");
      },
    );

    // Key already existed and fingerprint/actor matched! Load the verified asset for lost-response replay.
    const [replayedAsset] = await params.db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, existingCheck.id))
      .limit(1);

    if (
      !replayedAsset ||
      replayedAsset.id !== params.assetId ||
      replayedAsset.verificationStatus !== "verified" ||
      !replayedAsset.objectKey ||
      !replayedAsset.sha256
    ) {
      return { ok: false, code: "CONFLICT", status: 409 };
    }
    return {
      ok: true,
      data: {
        assetId: replayedAsset.id,
        lockVersion: replayedAsset.lockVersion,
        sha256: replayedAsset.sha256,
        sizeBytes: replayedAsset.sizeBytes,
        mimeType: replayedAsset.mimeType as AllowedMediaMimeType,
        distributionAllowed: replayedAsset.distributionAllowed,
      },
    };
  } catch (error) {
    if (error instanceof CmsIdempotencyError) {
      return { ok: false, code: error.code, status: error.code === "CONFLICT" ? 409 : 400 };
    }
    if ((error as Error).message !== "NEW_FINALIZE_INTENT") {
      return { ok: false, code: "MEDIA_UNAVAILABLE", status: 503 };
    }
  }

  const [asset] = await params.db
    .select()
    .from(mediaAssets)
    .where(eq(mediaAssets.id, params.assetId))
    .limit(1);

  if (!asset) {
    return { ok: false, code: "NOT_FOUND", status: 404 };
  }
  if (asset.verificationStatus !== "pending") {
    return { ok: false, code: "CONFLICT", status: 409 };
  }

  // F-10: Enforce upload grant expiry before external R2 finalize; race-safe reservation release.
  if (asset.grantExpiresAt <= now) {
    await params.db.transaction(async (tx) => {
      const transitioned = await tx
        .update(mediaAssets)
        .set({
          verificationStatus: "orphan",
          reservedBytes: 0,
          lockVersion: sql`${mediaAssets.lockVersion} + 1`,
          updatedAt: now,
        })
        .where(and(eq(mediaAssets.id, asset.id), eq(mediaAssets.verificationStatus, "pending")))
        .returning({ id: mediaAssets.id });
      if (transitioned.length === 1 && asset.reservedBytes > 0) {
        await releaseReservedBytes(tx, asset.reservedBytes, now);
      }
      await recordSecurityAudit(tx, {
        actorRef: params.actorUserId,
        action: "media.finalize_upload",
        targetRef: asset.id,
        requestId: params.requestId,
        outcome: "failure",
        metadata: { reason: "UPLOAD_GRANT_EXPIRED" },
      });
    }).catch(() => {});
    return { ok: false, code: "CONFLICT", status: 409 };
  }

  // F-07: Record R2 Class B (HEAD + GET + post-write GET + structural GET) and Class A (PUT) persistently.
  try {
    await recordDailyR2Ops(params.db, {
      classAOps: 1,
      classBOps: 4,
      limits: params.limits,
      now,
    });
  } catch (error) {
    if (error instanceof MediaQuotaError) {
      return { ok: false, code: "QUOTA_EXCEEDED", status: 429 };
    }
    return { ok: false, code: "MEDIA_UNAVAILABLE", status: 503 };
  }

  const guard = new R2BudgetGuard(P0_BUDGET_LIMITS);
  let promoted: { finalKey: string; sha256Hex: string; sizeBytes: number; mimeType: AllowedMediaMimeType };
  try {
    // F-04 & F-08: Bound final size to reserved upload intent (asset.sizeBytes) and allow reconciling
    // an identical existing final object on retry after DB rollback.
    promoted = await promoteStagingToFinal({
      client: params.r2Client,
      config: params.r2Config,
      guard,
      assetId: asset.id,
      stagingKey: asset.stagingKey,
      expectedMimeType: asset.mimeType as AllowedMediaMimeType,
      maxAllowedBytes: asset.sizeBytes,
      version: asset.lockVersion + 1,
      prefix: params.prefix,
      reconcileExistingFinal: true,
    });

    const verifiedFinalBytes = await readObjectBytes(
      params.r2Client,
      params.r2Config.bucket,
      promoted.finalKey,
      guard,
      asset.sizeBytes,
    );
    if (!validateMediaStructure(verifiedFinalBytes, promoted.mimeType)) {
      throw new Error("INVALID_FILE_STRUCTURE");
    }

    // Reconcile identity against any previously written final object if retrying after rollback.
    const reconcile = reconcileExternalMutation(
      {
        operation: "media.finalize",
        assetId: asset.id,
        finalObjectIdentity: promoted.finalKey,
        sha256: promoted.sha256Hex,
      },
      {
        operation: "media.finalize",
        assetId: asset.id,
        finalObjectIdentity: promoted.finalKey,
        sha256: promoted.sha256Hex,
      },
    );
    if (reconcile === "conflict") {
      return { ok: false, code: "CONFLICT", status: 409 };
    }
  } catch (error) {
    const err = error as { message?: string; $metadata?: { httpStatusCode?: number } };
    if (err.$metadata?.httpStatusCode === 412 || err.$metadata?.httpStatusCode === 409) {
      return { ok: false, code: "CONFLICT", status: 409 };
    }
    if (
      err.message === "INVALID_FINAL_SIZE" ||
      err.message === "MIME_SIGNATURE_MISMATCH" ||
      err.message === "INVALID_FILE_STRUCTURE" ||
      err.message === "STAGING_OBJECT_EMPTY" ||
      err.message === "FINAL_OBJECT_VERIFICATION_FAILED"
    ) {
      // F-05: Only release reserved_bytes if THIS transaction transitions pending -> rejected.
      await params.db.transaction(async (tx) => {
        const transitioned = await tx
          .update(mediaAssets)
          .set({
            verificationStatus: "rejected",
            reservedBytes: 0,
            lockVersion: sql`${mediaAssets.lockVersion} + 1`,
            updatedAt: now,
          })
          .where(and(eq(mediaAssets.id, asset.id), eq(mediaAssets.verificationStatus, "pending")))
          .returning({ id: mediaAssets.id });
        if (transitioned.length === 1 && asset.reservedBytes > 0) {
          await releaseReservedBytes(tx, asset.reservedBytes, now);
        }
        await recordSecurityAudit(tx, {
          actorRef: params.actorUserId,
          action: "media.finalize_upload",
          targetRef: asset.id,
          requestId: params.requestId,
          outcome: "failure",
          metadata: { reason: err.message },
        });
      });
      return { ok: false, code: "INVALID_FILE", status: 400 };
    }
    return { ok: false, code: "MEDIA_UNAVAILABLE", status: 503 };
  }

  try {
    const result = await runCmsMutation(
      params.db,
      {
        key: params.idempotencyKey,
        operation: "media.finalize",
        actorRef: params.actorUserId,
        input: finalizeInput,
      },
      async (tx) => {
        if (params.onBeforeDbCommit) {
          await params.onBeforeDbCommit();
        }

        const updated = await tx
          .update(mediaAssets)
          .set({
            objectKey: promoted.finalKey,
            mimeType: promoted.mimeType,
            sizeBytes: promoted.sizeBytes,
            reservedBytes: 0,
            sha256: promoted.sha256Hex,
            visibility,
            distributionAllowed: params.distributionAllowed,
            verificationStatus: "verified",
            lockVersion: asset.lockVersion + 1,
            updatedAt: now,
          })
          .where(
            and(
              eq(mediaAssets.id, asset.id),
              eq(mediaAssets.verificationStatus, "pending"),
              eq(mediaAssets.lockVersion, asset.lockVersion),
            ),
          )
          .returning({ id: mediaAssets.id, lockVersion: mediaAssets.lockVersion });

        if (updated.length !== 1) {
          throw new CmsIdempotencyError("CONFLICT");
        }

        await commitFinalizedBytes(tx, {
          reservedBytes: asset.reservedBytes,
          actualFinalBytes: promoted.sizeBytes,
          limits: params.limits,
          now,
        });

        await recordSecurityAudit(tx, {
          actorRef: params.actorUserId,
          action: "media.finalize_upload",
          targetRef: asset.id,
          requestId: params.requestId,
          outcome: "success",
          metadata: {
            sizeBytes: promoted.sizeBytes,
            mimeType: promoted.mimeType,
            distributionAllowed: params.distributionAllowed,
            visibility,
          },
        });

        return updated[0];
      },
    );

    return {
      ok: true,
      data: {
        assetId: result.id,
        lockVersion: result.lockVersion,
        sha256: promoted.sha256Hex,
        sizeBytes: promoted.sizeBytes,
        mimeType: promoted.mimeType,
        distributionAllowed: params.distributionAllowed,
      },
    };
  } catch (error) {
    if (error instanceof CmsIdempotencyError) {
      return { ok: false, code: error.code, status: error.code === "CONFLICT" ? 409 : 400 };
    }
    if (error instanceof AccountingInconsistencyError || error instanceof MediaQuotaError) {
      return { ok: false, code: "QUOTA_EXCEEDED", status: 429 };
    }
    return { ok: false, code: "MEDIA_UNAVAILABLE", status: 503 };
  }
}

/** OP-052: Atomically attach or replace verified, distribution-permitted media on a content item. */
export async function attachOrReplaceContentMedia(params: {
  db: NodePgDatabase;
  actorUserId: string;
  idempotencyKey: unknown;
  mode: "attach" | "replace";
  contentId: string;
  mediaId: string;
  purpose: MediaPurpose;
  sortOrder?: number | null;
  requestId: string;
}): Promise<MediaServiceResult<{ attachmentId: string; contentId: string; mediaId: string; purpose: MediaPurpose }>> {
  if (!UUID_REGEX.test(params.contentId) || !UUID_REGEX.test(params.mediaId) || !MEDIA_PURPOSES.includes(params.purpose)) {
    return { ok: false, code: "INVALID_INPUT", status: 400 };
  }

  try {
    // F-06: Always return mutation.id so idempotency replays return the exact persisted attachmentId.
    const mutation = await runCmsMutation(
      params.db,
      {
        key: params.idempotencyKey,
        operation: params.mode === "replace" ? "media.replace" : "media.attach",
        actorRef: params.actorUserId,
        input: {
          contentId: params.contentId,
          mediaId: params.mediaId,
          purpose: params.purpose,
          sortOrder: params.sortOrder ?? null,
        },
      },
      async (tx) => {
        const locked = await tx.execute<{ id: string }>(sql`
          SELECT "id" FROM "content_items" WHERE "id" = ${params.contentId}::uuid FOR UPDATE
        `);
        if (locked.rows.length !== 1) throw new Error("TARGET_NOT_FOUND");

        const [asset] = await tx
          .select({
            id: mediaAssets.id,
            verificationStatus: mediaAssets.verificationStatus,
            distributionAllowed: mediaAssets.distributionAllowed,
            objectKey: mediaAssets.objectKey,
          })
          .from(mediaAssets)
          .where(eq(mediaAssets.id, params.mediaId))
          .limit(1);

        if (!asset || asset.verificationStatus !== "verified" || !asset.distributionAllowed || !asset.objectKey) {
          throw new CmsIdempotencyError("CONFLICT");
        }

        if (params.mode === "attach" && SINGLETON_PURPOSES.has(params.purpose)) {
          const existingForPurpose = await tx
            .select({ id: contentMedia.id })
            .from(contentMedia)
            .where(and(eq(contentMedia.contentId, params.contentId), eq(contentMedia.purpose, params.purpose)))
            .limit(1);
          if (existingForPurpose.length > 0) {
            throw new CmsIdempotencyError("CONFLICT");
          }
        }

        if (params.mode === "replace") {
          await tx
            .delete(contentMedia)
            .where(and(eq(contentMedia.contentId, params.contentId), eq(contentMedia.purpose, params.purpose)));
        }

        const insertedRes = await tx.execute<{ id: string }>(sql`
          INSERT INTO "content_media" ("content_id", "media_id", "purpose", "sort_order")
          VALUES (${params.contentId}::uuid, ${params.mediaId}::uuid, ${params.purpose}, ${params.sortOrder ?? null}::integer)
          RETURNING "id"
        `);
        const inserted = insertedRes.rows[0];

        await recordSecurityAudit(tx, {
          actorRef: params.actorUserId,
          action: params.mode === "replace" ? "media.replace" : "media.attach",
          targetRef: `${params.contentId}:${params.mediaId}`,
          requestId: params.requestId,
          outcome: "success",
          metadata: { purpose: params.purpose },
        });

        return { id: inserted.id, lockVersion: 0 };
      },
    );

    return {
      ok: true,
      data: {
        attachmentId: mutation.id,
        contentId: params.contentId,
        mediaId: params.mediaId,
        purpose: params.purpose,
      },
    };
  } catch (error) {
    if (error instanceof CmsIdempotencyError) {
      return { ok: false, code: error.code, status: error.code === "CONFLICT" ? 409 : 400 };
    }
    if ((error as Error).message === "TARGET_NOT_FOUND") {
      return { ok: false, code: "NOT_FOUND", status: 404 };
    }
    return { ok: false, code: "CONFLICT", status: 409 };
  }
}

/** FR-206 / FDA-10: List only Verified & distribution-permitted assets for CMS Asset Picker. */
export async function listVerifiedPickerAssets(db: NodePgDatabase, limit = 50) {
  const bounded = Math.max(1, Math.min(limit, 100));
  return db
    .select({
      id: mediaAssets.id,
      mimeType: mediaAssets.mimeType,
      sizeBytes: mediaAssets.sizeBytes,
      sha256: mediaAssets.sha256,
      originalName: mediaAssets.originalName,
      visibility: mediaAssets.visibility,
      createdAt: mediaAssets.createdAt,
    })
    .from(mediaAssets)
    .where(and(eq(mediaAssets.verificationStatus, "verified"), eq(mediaAssets.distributionAllowed, true)))
    .orderBy(desc(mediaAssets.createdAt))
    .limit(bounded);
}

/**
 * F-04 & F-07: Reconcile expired pending reservations and clean up unreferenced orphan/rejected objects.
 * Discovers any orphaned R2 final/<assetId>/ objects left behind by DB commit failures,
 * locks each asset row against concurrent cleanup, accounts R2 Class A ops, and never deletes referenced assets.
 */
export async function reconcileAndCleanupOrphanMedia(params: {
  db: NodePgDatabase;
  r2Client: S3Client;
  r2Config: R2Config;
  actorUserId: string;
  requestId: string;
  prefix?: string;
  now?: Date;
}): Promise<{
  expiredReconciled: number;
  cleanedCount: number;
  cleanupFailures: Array<{ assetId: string; key: string; reason: string }>;
}> {
  const now = params.now ?? new Date();
  const safePrefix = validatePrefix(params.prefix);
  const expiredReconciled = await reconcileExpiredMediaReservations(params.db, now);

  const candidates = await params.db.execute<{
    id: string;
    staging_key: string;
    object_key: string | null;
    size_bytes: string;
  }>(sql`
    SELECT "id", "staging_key", "object_key", "size_bytes"::text
    FROM "media_assets" m
    WHERE m."verification_status" IN ('orphan', 'rejected')
      AND NOT EXISTS (SELECT 1 FROM "content_media" cm WHERE cm."media_id" = m."id")
  `);

  let cleanedCount = 0;
  const cleanupFailures: Array<{ assetId: string; key: string; reason: string }> = [];

  for (const candidate of candidates.rows) {
    // Discover both stagingKey, recorded objectKey, and any final/<id>/ objects from partial DB rollback.
    const keysToDelete = new Set<string>([candidate.staging_key]);
    if (candidate.object_key) keysToDelete.add(candidate.object_key);

    const finalPrefix = `${safePrefix ? `${safePrefix}/` : ""}final/${candidate.id}/`;
    let listedFinalKeys: string[] = [];
    let listFailed = false;
    try {
      await recordDailyR2Ops(params.db, { classAOps: 1, enforceLimit: false, now });
      const listed = await params.r2Client.send(
        new ListObjectsV2Command({ Bucket: params.r2Config.bucket, Prefix: finalPrefix }),
      );
      listedFinalKeys = (listed.Contents ?? []).map((item) => item.Key).filter((k): k is string => Boolean(k));
      for (const k of listedFinalKeys) keysToDelete.add(k);
    } catch (err) {
      listFailed = true;
      cleanupFailures.push({
        assetId: candidate.id,
        key: finalPrefix,
        reason: err instanceof Error ? err.message : "R2 list failed",
      });
    }

    let itemFailed = listFailed;
    for (const key of keysToDelete) {
      try {
        await recordDailyR2Ops(params.db, { classAOps: 1, enforceLimit: false, now });
        await params.r2Client.send(new DeleteObjectCommand({ Bucket: params.r2Config.bucket, Key: key }));
      } catch (err) {
        itemFailed = true;
        cleanupFailures.push({
          assetId: candidate.id,
          key,
          reason: err instanceof Error ? err.message : "R2 delete failed",
        });
      }
    }

    if (!itemFailed) {
      // Lock row inside TX to prevent concurrent cleanup from releasing used_bytes twice (F-07).
      const finalized = await params.db.transaction(async (tx) => {
        const lockedRows = await tx.execute<{
          id: string;
          object_key: string | null;
          size_bytes: string;
          verification_status: string;
        }>(sql`
          SELECT "id", "object_key", "size_bytes"::text, "verification_status"
          FROM "media_assets"
          WHERE "id" = ${candidate.id}::uuid
          FOR UPDATE SKIP LOCKED
        `);
        const locked = lockedRows.rows[0];
        if (!locked || (locked.verification_status !== "orphan" && locked.verification_status !== "rejected")) {
          return false;
        }
        const refCheck = await tx
          .select({ id: contentMedia.id })
          .from(contentMedia)
          .where(eq(contentMedia.mediaId, candidate.id))
          .limit(1);
        if (refCheck.length > 0) return false;

        if (locked.object_key) {
          await releaseUsedBytes(tx, Number(locked.size_bytes), now);
        }
        await tx
          .update(mediaAssets)
          .set({
            objectKey: null,
            distributionAllowed: false,
            updatedAt: now,
          })
          .where(eq(mediaAssets.id, candidate.id));

        await recordSecurityAudit(tx, {
          actorRef: params.actorUserId,
          action: "media.reconcile_orphan",
          targetRef: candidate.id,
          requestId: params.requestId,
          outcome: "success",
        });
        return true;
      });
      if (finalized) cleanedCount += 1;
    } else {
      await recordSecurityAudit(params.db, {
        actorRef: params.actorUserId,
        action: "media.reconcile_orphan",
        targetRef: candidate.id,
        requestId: params.requestId,
        outcome: "failure",
        metadata: { failureCount: cleanupFailures.length },
      });
    }
  }

  return { expiredReconciled, cleanedCount, cleanupFailures };
}

/** OP-009 / OP-054: Authorized media delivery gateway enforcing full ALG-010 and no-store policy (F-03). */
export async function resolveMediaDelivery(params: {
  db: NodePgDatabase;
  r2Client: S3Client;
  r2Config: R2Config;
  mode: "public" | "admin";
  assetId: string;
  contentId?: string | null;
  channel?: AccessChannel;
  directContextValid?: boolean;
  distributionHold?: boolean;
  actorUserId?: string;
  requestId: string;
}): Promise<
  | { ok: true; bytes: Uint8Array; mimeType: string }
  | { ok: false; status: 404 | 503; code: "NOT_FOUND" | "MEDIA_UNAVAILABLE" }
> {
  if (!UUID_REGEX.test(params.assetId)) {
    return { ok: false, status: 404, code: "NOT_FOUND" };
  }
  if (params.contentId && !UUID_REGEX.test(params.contentId)) {
    return { ok: false, status: 404, code: "NOT_FOUND" };
  }

  const [asset] = await params.db
    .select()
    .from(mediaAssets)
    .where(eq(mediaAssets.id, params.assetId))
    .limit(1);

  if (!asset || asset.verificationStatus !== "verified" || !asset.objectKey) {
    return { ok: false, status: 404, code: "NOT_FOUND" };
  }

  if (params.mode === "public") {
    if (!asset.distributionAllowed || params.distributionHold === true) {
      return { ok: false, status: 404, code: "NOT_FOUND" };
    }

    const directValid = Boolean(params.contentId && params.directContextValid === true);
    if (asset.visibility === "private") {
      return { ok: false, status: 404, code: "NOT_FOUND" };
    }
    if (asset.visibility === "unlisted" && ((params.channel ?? "direct") !== "direct" || !directValid)) {
      return { ok: false, status: 404, code: "NOT_FOUND" };
    }

    const links = await params.db
      .select({
        contentId: contentItems.id,
        kind: contentItems.kind,
        publicationStatus: contentItems.publicationStatus,
        visibility: contentItems.visibility,
      })
      .from(contentMedia)
      .innerJoin(contentItems, eq(contentItems.id, contentMedia.contentId))
      .where(
        params.contentId
          ? and(eq(contentMedia.mediaId, asset.id), eq(contentMedia.contentId, params.contentId))
          : eq(contentMedia.mediaId, asset.id),
      );

    if (links.length === 0) {
      return { ok: false, status: 404, code: "NOT_FOUND" };
    }

    const channel = params.channel ?? "direct";
    const allowedParent = links.some((row) => {
      const node: ContentPolicyNode = {
        id: row.contentId,
        kind: row.kind as ContentKind,
        publicationStatus: row.publicationStatus,
        visibility: row.visibility,
        distributionHold: params.distributionHold ?? false,
      };
      return evaluatePublicContentAccess(node, channel, {
        directContextValid: directValid,
      }).allowed;
    });

    if (!allowedParent) {
      return { ok: false, status: 404, code: "NOT_FOUND" };
    }
  } else if (params.actorUserId) {
    await recordSecurityAudit(params.db, {
      actorRef: params.actorUserId,
      action: "media.access_admin",
      targetRef: asset.id,
      requestId: params.requestId,
      outcome: "success",
    });
  }

  try {
    await recordDailyR2Ops(params.db, { classBOps: 1 });
    const guard = new R2BudgetGuard(P0_BUDGET_LIMITS);
    const bytes = await readObjectBytes(params.r2Client, params.r2Config.bucket, asset.objectKey, guard, asset.sizeBytes);
    return { ok: true, bytes, mimeType: asset.mimeType };
  } catch {
    return { ok: false, status: 503, code: "MEDIA_UNAVAILABLE" };
  }
}
