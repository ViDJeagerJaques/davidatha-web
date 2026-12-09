import "server-only";
import type { S3Client } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { AuthConfig } from "./auth-policy.ts";
import { requireFullAdmin, verifySameOriginMutation } from "./authorization.ts";
import { resolveClientIdentityBucket } from "./client-identity.ts";
import {
  attachOrReplaceContentMedia,
  authorizeMediaUpload,
  finalizeMediaUpload,
  listVerifiedPickerAssets,
  reconcileAndCleanupOrphanMedia,
  type MediaPurpose,
} from "./media-service.ts";
import type { R2Config } from "./r2-storage.ts";
import { consumeRateLimit } from "./rate-limit.ts";

const respond = (body: unknown, status = 200, extraHeaders?: Record<string, string>) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...extraHeaders },
  });

export async function adminMediaRequest(
  request: Request,
  deps: {
    db: NodePgDatabase;
    authConfig: AuthConfig;
    r2Client?: S3Client;
    r2Config?: R2Config;
    prefix?: string;
    remoteAddress?: string | null;
  },
): Promise<Response> {
  const requestId = randomUUID();

  if (request.method === "GET") {
    const auth = await requireFullAdmin(request.headers, deps.db, deps.authConfig);
    if (!auth.ok) {
      return respond({ ok: false, error: { code: auth.code, requestId } }, auth.status);
    }
    try {
      const assets = await listVerifiedPickerAssets(deps.db);
      return respond({ ok: true, data: { assets } });
    } catch {
      return respond({ ok: false, error: { code: "MEDIA_UNAVAILABLE", requestId } }, 503);
    }
  }

  const originError = verifySameOriginMutation(request, deps.authConfig.origin);
  if (originError && !originError.ok) {
    return respond({ ok: false, error: { code: originError.code, requestId } }, originError.status);
  }

  const auth = await requireFullAdmin(request.headers, deps.db, deps.authConfig);
  if (!auth.ok) {
    return respond({ ok: false, error: { code: auth.code, requestId } }, auth.status);
  }

  if (!deps.r2Client || !deps.r2Config) {
    return respond({ ok: false, error: { code: "MEDIA_UNAVAILABLE", requestId } }, 503);
  }

  const identityBucket = resolveClientIdentityBucket(request.headers, {
    remoteAddress: deps.remoteAddress,
    trustedProxyPlatform: process.env.TRUSTED_PROXY_PLATFORM,
  });
  const limit = await consumeRateLimit(deps.db, "admin_settings_mutation", identityBucket);
  if (!limit.allowed) {
    if (limit.status === 429) {
      return respond(
        { ok: false, error: { code: limit.code, requestId } },
        429,
        { "Retry-After": String(limit.retryAfterSeconds) },
      );
    }
    return respond({ ok: false, error: { code: "MEDIA_UNAVAILABLE", requestId } }, 503);
  }

  let data: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 8192) {
      return respond({ ok: false, error: { code: "INVALID_INPUT", requestId } }, 413);
    }
    data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return respond({ ok: false, error: { code: "INVALID_INPUT", requestId } }, 400);
    }
  } catch {
    return respond({ ok: false, error: { code: "INVALID_INPUT", requestId } }, 400);
  }

  const action = data.action;
  if (action === "authorize-upload") {
    const result = await authorizeMediaUpload({
      db: deps.db,
      r2Client: deps.r2Client,
      r2Config: deps.r2Config,
      actorUserId: auth.actor.userId,
      idempotencyKey: data.idempotencyKey,
      mimeType: typeof data.mimeType === "string" ? data.mimeType : "",
      sizeBytes: typeof data.sizeBytes === "number" ? data.sizeBytes : -1,
      originalName: typeof data.originalName === "string" ? data.originalName : undefined,
      requestId,
      prefix: deps.prefix,
    });
    return result.ok
      ? respond({ ok: true, data: result.data })
      : respond({ ok: false, error: { code: result.code, requestId } }, result.status);
  }

  if (action === "finalize-upload") {
    const result = await finalizeMediaUpload({
      db: deps.db,
      r2Client: deps.r2Client,
      r2Config: deps.r2Config,
      actorUserId: auth.actor.userId,
      idempotencyKey: data.idempotencyKey,
      assetId: typeof data.assetId === "string" ? data.assetId : "",
      distributionAllowed: data.distributionAllowed === true,
      visibility:
        data.visibility === "public" || data.visibility === "unlisted" || data.visibility === "private"
          ? data.visibility
          : "private",
      requestId,
      prefix: deps.prefix,
    });
    return result.ok
      ? respond({ ok: true, data: result.data })
      : respond({ ok: false, error: { code: result.code, requestId } }, result.status);
  }

  if (action === "attach-media" || action === "replace-media") {
    const result = await attachOrReplaceContentMedia({
      db: deps.db,
      actorUserId: auth.actor.userId,
      idempotencyKey: data.idempotencyKey,
      mode: action === "replace-media" ? "replace" : "attach",
      contentId: typeof data.contentId === "string" ? data.contentId : "",
      mediaId: typeof data.mediaId === "string" ? data.mediaId : "",
      purpose: (typeof data.purpose === "string" ? data.purpose : "") as MediaPurpose,
      sortOrder: typeof data.sortOrder === "number" ? data.sortOrder : null,
      requestId,
    });
    return result.ok
      ? respond({ ok: true, data: result.data })
      : respond({ ok: false, error: { code: result.code, requestId } }, result.status);
  }

  if (action === "reconcile-orphans") {
    try {
      const report = await reconcileAndCleanupOrphanMedia({
        db: deps.db,
        r2Client: deps.r2Client,
        r2Config: deps.r2Config,
        actorUserId: auth.actor.userId,
        requestId,
      });
      return respond({ ok: true, data: report }, report.cleanupFailures.length > 0 ? 207 : 200);
    } catch {
      return respond({ ok: false, error: { code: "MEDIA_UNAVAILABLE", requestId } }, 503);
    }
  }

  return respond({ ok: false, error: { code: "INVALID_INPUT", requestId } }, 400);
}
