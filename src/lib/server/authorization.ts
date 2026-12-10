import { and, eq, gt, isNotNull } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { session, twoFactor } from "../../db/auth-schema.ts";
import { freshFactorSeconds, type AuthConfig } from "./auth-policy.ts";
import { runtimeAuth } from "./auth-provider.ts";

export type AdminActor = {
  userId: string;
  email: string;
  sessionId: string;
  secondFactorAt: Date;
  fresh: boolean;
};

export type AuthorizationFailureCode =
  | "UNAUTHENTICATED"
  | "MFA_REQUIRED"
  | "REAUTH_REQUIRED"
  | "INVALID_ORIGIN"
  | "AUTH_UNAVAILABLE";

export type AuthorizationResult =
  | { ok: true; actor: AdminActor }
  | { ok: false; code: AuthorizationFailureCode; status: 401 | 403 | 503 };

/** Strip Better Auth trusted-device cookies so MFA cannot be bypassed. */
export function stripTrustedDeviceCookie(cookieHeader: string): string {
  return cookieHeader
    .split(";")
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0 && !entry.split("=", 1)[0].endsWith(".trust_device"))
    .join("; ");
}

/** Check whether the request carries any Better Auth session cookie before env/DB lookup. */
export function hasSessionCookie(headers: Headers): boolean {
  const raw = headers.get("cookie") ?? "";
  return raw
    .split(";")
    .map((entry) => entry.trim().split("=", 1)[0])
    .some((name) => name.endsWith(".session_token"));
}

/**
 * Shared pre-check for all /api/admin/* routes:
 * rejects cross-origin non-GET/HEAD mutations (403) and unauthenticated callers (401)
 * before authEnvironment or connectDatabase so unauthenticated requests never return 503.
 */
export function enforceAdminRoutePrecheck(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") {
    let reqOrigin: string | null = null;
    try {
      reqOrigin = new URL(request.url).origin;
    } catch {
      reqOrigin = null;
    }
    if (!reqOrigin || request.headers.get("origin") !== reqOrigin) {
      return Response.json(
        { ok: false, error: { code: "INVALID_ORIGIN" } },
        { status: 403, headers: { "Cache-Control": "no-store" } },
      );
    }
  }
  if (!hasSessionCookie(request.headers)) {
    return Response.json(
      { ok: false, error: { code: "UNAUTHENTICATED" } },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  return null;
}

/** Reject cross-origin or non-POST mutations before processing sensitive actions. */
export function verifySameOriginMutation(request: Request, expectedOrigin: string): AuthorizationResult | null {
  let url: URL;
  try {
    url = new URL(request.url);
  } catch {
    return { ok: false, code: "INVALID_ORIGIN", status: 403 };
  }
  if (request.method !== "POST" || url.origin !== expectedOrigin || request.headers.get("origin") !== expectedOrigin) {
    return { ok: false, code: "INVALID_ORIGIN", status: 403 };
  }
  return null;
}

/**
 * Evaluate server-side administrator session state directly from PostgreSQL.
 * Fails closed on provider/database errors or partial/expired/revoked sessions.
 */
export async function evaluateAdminSession(
  requestHeaders: Headers,
  db: NodePgDatabase,
  config: AuthConfig,
  now: Date = new Date(),
): Promise<AuthorizationResult> {
  try {
    const provider = runtimeAuth(db, config);
    const sanitizedHeaders = new Headers(requestHeaders);
    sanitizedHeaders.set("cookie", stripTrustedDeviceCookie(requestHeaders.get("cookie") ?? ""));

    const current = await provider.api.getSession({
      headers: sanitizedHeaders,
      query: { disableCookieCache: true, disableRefresh: true },
    });

    if (!current || !current.session || !current.user) {
      return { ok: false, code: "UNAUTHENTICATED", status: 401 };
    }

    if (!current.user.twoFactorEnabled) {
      return { ok: false, code: "MFA_REQUIRED", status: 403 };
    }

    const [activeFactor] = await db
      .select({ secondFactorAt: session.secondFactorAt })
      .from(session)
      .where(
        and(
          eq(session.id, current.session.id),
          eq(session.userId, current.user.id),
          gt(session.expiresAt, now),
          isNotNull(session.secondFactorAt),
        ),
      )
      .limit(1);

    if (!activeFactor?.secondFactorAt) {
      return { ok: false, code: "MFA_REQUIRED", status: 403 };
    }

    const [enrollment] = await db
      .select({ id: twoFactor.id })
      .from(twoFactor)
      .where(and(eq(twoFactor.userId, current.user.id), eq(twoFactor.verified, true)))
      .limit(1);

    if (!enrollment) {
      return { ok: false, code: "MFA_REQUIRED", status: 403 };
    }

    const fresh = now.getTime() - activeFactor.secondFactorAt.getTime() < freshFactorSeconds * 1000;

    return {
      ok: true,
      actor: {
        userId: current.user.id,
        email: current.user.email,
        sessionId: current.session.id,
        secondFactorAt: activeFactor.secondFactorAt,
        fresh,
      },
    };
  } catch {
    return { ok: false, code: "AUTH_UNAVAILABLE", status: 503 };
  }
}

/**
 * Enforce FullAdmin (valid session + completed TOTP) and optional fresh reauthentication.
 */
export async function requireFullAdmin(
  requestHeaders: Headers,
  db: NodePgDatabase,
  config: AuthConfig,
  options: { requireFresh?: boolean; now?: Date } = {},
): Promise<AuthorizationResult> {
  const result = await evaluateAdminSession(requestHeaders, db, config, options.now);
  if (!result.ok) return result;
  if (options.requireFresh && !result.actor.fresh) {
    return { ok: false, code: "REAUTH_REQUIRED", status: 403 };
  }
  return result;
}
