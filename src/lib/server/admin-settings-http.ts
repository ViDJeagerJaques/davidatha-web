import { randomUUID } from "node:crypto";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { changeAdminPassword, listAdminSessions, revokeOtherAdminSessions } from "./account-security.ts";
import { listRecentSecurityAudits } from "./audit-log.ts";
import type { AuthConfig } from "./auth-policy.ts";
import { requireFullAdmin, verifySameOriginMutation } from "./authorization.ts";
import { resolveClientIdentityBucket } from "./client-identity.ts";
import { getFeatureFlags, saveFeatureFlags } from "./feature-flags.ts";
import { consumeRateLimit } from "./rate-limit.ts";

const respond = (body: unknown, status = 200, extraHeaders?: Record<string, string>) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...extraHeaders },
  });

export async function adminSettingsRequest(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
  options: { remoteAddress?: string | null } = {},
): Promise<Response> {
  const requestId = randomUUID();

  if (request.method === "GET") {
    const auth = await requireFullAdmin(request.headers, db, config);
    if (!auth.ok) {
      return respond({ ok: false, error: { code: auth.code, requestId } }, auth.status);
    }
    try {
      const [sessions, featureFlags, audits] = await Promise.all([
        listAdminSessions(db, auth.actor.userId, auth.actor.sessionId),
        getFeatureFlags(db),
        listRecentSecurityAudits(db, 30),
      ]);
      return respond({
        ok: true,
        data: {
          actor: { email: auth.actor.email, fresh: auth.actor.fresh },
          sessions,
          featureFlags,
          auditLogs: audits.map((entry) => ({
            id: entry.id,
            action: entry.action,
            outcome: entry.outcome,
            requestId: entry.requestId,
            metadata: entry.metadata,
            createdAt: entry.createdAt.toISOString(),
          })),
        },
      });
    } catch {
      return respond({ ok: false, error: { code: "SETTINGS_UNAVAILABLE", requestId } }, 503);
    }
  }

  const originError = verifySameOriginMutation(request, config.origin);
  if (originError && !originError.ok) {
    return respond({ ok: false, error: { code: originError.code, requestId } }, originError.status);
  }

  let data: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 4096) {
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
  if (typeof action !== "string") {
    return respond({ ok: false, error: { code: "INVALID_INPUT", requestId } }, 400);
  }

  const identityBucket = resolveClientIdentityBucket(request.headers, {
    remoteAddress: options.remoteAddress,
    trustedProxyPlatform: process.env.TRUSTED_PROXY_PLATFORM,
  });

  if (action === "change-password") {
    const auth = await requireFullAdmin(request.headers, db, config, { requireFresh: true });
    if (!auth.ok) {
      return respond({ ok: false, error: { code: auth.code, requestId } }, auth.status);
    }
    const limit = await consumeRateLimit(db, "change_password", identityBucket);
    if (!limit.allowed) {
      if (limit.status === 429) {
        return respond(
          { ok: false, error: { code: limit.code, requestId } },
          429,
          { "Retry-After": String(limit.retryAfterSeconds) },
        );
      }
      return respond({ ok: false, error: { code: "AUTH_UNAVAILABLE", requestId } }, 503);
    }

    const result = await changeAdminPassword({
      db,
      config,
      userId: auth.actor.userId,
      currentPassword: typeof data.currentPassword === "string" ? data.currentPassword : "",
      newPassword: typeof data.newPassword === "string" ? data.newPassword : "",
      requestId,
    });

    if (!result.ok) {
      return respond({ ok: false, error: { code: result.code, requestId } }, result.status);
    }
    const output = respond({ ok: true, data: { reauthenticationRequired: true } });
    for (const cookie of result.clearCookies) {
      output.headers.append("Set-Cookie", cookie);
    }
    return output;
  }

  const auth = await requireFullAdmin(request.headers, db, config);
  if (!auth.ok) {
    return respond({ ok: false, error: { code: auth.code, requestId } }, auth.status);
  }

  const limit = await consumeRateLimit(db, "admin_settings_mutation", identityBucket);
  if (!limit.allowed) {
    if (limit.status === 429) {
      return respond(
        { ok: false, error: { code: limit.code, requestId } },
        429,
        { "Retry-After": String(limit.retryAfterSeconds) },
      );
    }
    return respond({ ok: false, error: { code: "SETTINGS_UNAVAILABLE", requestId } }, 503);
  }

  if (action === "revoke-other-sessions") {
    const result = await revokeOtherAdminSessions({
      db,
      userId: auth.actor.userId,
      currentSessionId: auth.actor.sessionId,
      requestId,
    });
    if (!result.ok) {
      return respond({ ok: false, error: { code: result.code, requestId } }, result.status);
    }
    return respond({ ok: true, data: { revokedCount: result.revokedCount } });
  }

  if (action === "update-feature-flags") {
    const flags = data.flags;
    if (!flags || typeof flags !== "object" || Array.isArray(flags)) {
      return respond({ ok: false, error: { code: "INVALID_INPUT", requestId } }, 400);
    }
    const result = await saveFeatureFlags({
      db,
      actorUserId: auth.actor.userId,
      requestId,
      patch: flags as Record<string, unknown>,
    });
    if (!result.ok) {
      return respond({ ok: false, error: { code: result.code, requestId } }, result.status);
    }
    return respond({ ok: true, data: { featureFlags: result.flags } });
  }

  return respond({ ok: false, error: { code: "INVALID_INPUT", requestId } }, 400);
}
