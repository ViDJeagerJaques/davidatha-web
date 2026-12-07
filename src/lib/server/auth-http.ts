import { and, eq, gt, isNotNull, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { session, twoFactor } from "../../db/auth-schema.ts";
import { challengeLifetimeSeconds, freshFactorSeconds, type AuthConfig } from "./auth-policy.ts";
import { runtimeAuth } from "./auth-provider.ts";

// Serialize local auth mutations with the operator recovery transaction.
export const authLock = 4812012;

function withoutTrustedDevice(cookie: string) {
  return cookie.split(";").map((value) => value.trim()).filter((value) => !value.split("=", 1)[0].endsWith(".trust_device")).join("; ");
}

const respond = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export function canonicalAuthRequest(request: Request, origin: string) {
  const canonical = new URL(origin);
  const incoming = new URL(request.url);
  // Next.js can expose localhost in request.url even with a 127.0.0.1 listener.
  if (request.headers.get("host") !== canonical.host || incoming.protocol !== canonical.protocol) return null;
  if (incoming.origin === canonical.origin) return request;
  if (incoming.hostname !== "localhost" || incoming.port !== canonical.port) return null;
  incoming.host = canonical.host;
  return new Request(incoming, request);
}

export async function authRequest(request: Request, db: NodePgDatabase, config: AuthConfig) {
  const url = new URL(request.url);
  if (url.origin !== config.origin || (request.method === "POST" && request.headers.get("origin") !== config.origin)) {
    return respond({ code: "INVALID_ORIGIN" }, 403);
  }
  await db.execute(sql`SELECT pg_advisory_lock(${authLock})`);
  try { return await dispatch(request, url.pathname, db, config); }
  finally { await db.execute(sql`SELECT pg_advisory_unlock(${authLock})`); }
}

async function dispatch(request: Request, path: string, db: NodePgDatabase, config: AuthConfig) {
  const provider = runtimeAuth(db, config);
  const headers = new Headers(request.headers);
  headers.set("cookie", withoutTrustedDevice(headers.get("cookie") ?? ""));
  const getSession = (input = headers) => provider.api.getSession({ headers: input, query: { disableCookieCache: true, disableRefresh: true } });
  const current = await getSession();
  const proof = (id: string) => db.select({ at: session.secondFactorAt }).from(session)
    .where(and(eq(session.id, id), gt(session.expiresAt, new Date()), isNotNull(session.secondFactorAt))).limit(1);
  const [factor] = current ? await proof(current.session.id) : [];
  const expiredPartial = current && !factor?.at && Date.now() - current.session.createdAt.getTime() >= challengeLifetimeSeconds * 1000;
  if (request.method === "GET" && path === "/api/auth/get-session") {
    if (!current || expiredPartial) return respond({ state: "anonymous" });
    if (!current.user.twoFactorEnabled) return respond({ state: "enroll" });
    if (!factor?.at) return respond({ state: "partial" });
    return respond({ state: "full", fresh: Date.now() - factor.at.getTime() < freshFactorSeconds * 1000 });
  }

  const action = path.replace(/^\/api\/auth\//, "");
  if (request.method !== "POST" || !["sign-up/email", "sign-in/email", "sign-out", "two-factor/enable", "two-factor/verify-totp", "two-factor/verify-backup-code"].includes(action)) {
    return respond({ code: "NOT_FOUND" }, 404);
  }
  if (action === "two-factor/enable" && (!current || current.user.twoFactorEnabled)) return respond({ code: "ENROLLMENT_UNAVAILABLE" }, 403);
  if (action.startsWith("two-factor/") && expiredPartial) return respond({ code: "CHALLENGE_EXPIRED" }, 401);
  if (action === "two-factor/verify-backup-code" && current) return respond({ code: "CHALLENGE_REQUIRED" }, 403);
  let data: Record<string, unknown>;
  try {
    const body = await request.text();
    if (body.length > 4096) return respond({ code: "INVALID_INPUT" }, 413);
    data = JSON.parse(body);
    if (!data || typeof data !== "object" || Array.isArray(data)) return respond({ code: "INVALID_INPUT" }, 400);
  } catch { return respond({ code: "INVALID_INPUT" }, 400); }
  const body = action === "sign-in/email" ? { email: data.email, password: data.password }
    : action === "sign-up/email" ? { name: data.name, email: data.email, password: data.password }
    : action === "two-factor/enable" ? { password: data.password }
    : action === "sign-out" ? {} : { code: data.code, trustDevice: false };
  headers.delete("content-length");
  headers.set("content-type", "application/json");
  const response = await provider.handler(new Request(request.url, { method: "POST", headers, body: JSON.stringify(body) }));
  const result = await response.json().catch(() => ({})) as { code?: string; twoFactorRedirect?: boolean; totpURI?: string; backupCodes?: string[] };
  if (action === "sign-up/email") {
    if (response.status === 400 && result.code === "EMAIL_PASSWORD_SIGN_UP_DISABLED") return respond({ code: result.code }, 400);
    return respond({ code: "AUTH_UNAVAILABLE" }, 503);
  }
  const cookies = response.headers.getSetCookie().filter((cookie) => withoutTrustedDevice(cookie.split(";", 1)[0]));
  function withCookies(payload: unknown, status = 200) {
    const output = respond(payload, status);
    for (const cookie of cookies) output.headers.append("Set-Cookie", cookie);
    return output;
  }
  if (!response.ok) return withCookies({ code: "AUTH_REQUEST_FAILED" }, response.status);
  if (action === "sign-in/email") return withCookies({ state: result.twoFactorRedirect ? "challenge" : "enroll" });
  if (action === "sign-out") return withCookies({ state: "anonymous" });
  if (action === "two-factor/enable") return withCookies({ state: "confirm", totpURI: result.totpURI, backupCodes: result.backupCodes });

  // Enrollment rotates the session. Re-read the newly issued signed cookie from PostgreSQL.
  const verifiedHeaders = new Headers(headers);
  const jar = new Map(headers.get("cookie")?.split(";").filter(Boolean).map((value) => [value.trim().split("=", 1)[0], value.trim()]));
  for (const cookie of cookies) {
    const pair = cookie.split(";", 1)[0];
    const key = pair.split("=", 1)[0];
    if (/max-age=0(?:;|$)/i.test(cookie)) jar.delete(key);
    else jar.set(key, pair);
  }
  verifiedHeaders.set("cookie", [...jar.values()].join("; "));
  const verified = await getSession(verifiedHeaders);
  if (!verified?.user.twoFactorEnabled) return respond({ code: "AUTH_UNAVAILABLE" }, 503);
  const [enrollment] = await db.select({ id: twoFactor.id }).from(twoFactor)
    .where(and(eq(twoFactor.userId, verified.user.id), eq(twoFactor.verified, true))).limit(1);
  if (!enrollment) return respond({ code: "AUTH_UNAVAILABLE" }, 503);
  const updated = await db.update(session).set({ secondFactorAt: new Date() })
    .where(and(eq(session.id, verified.session.id), eq(session.userId, verified.user.id), gt(session.expiresAt, new Date())))
    .returning({ id: session.id });
  return updated.length === 1 ? withCookies({ state: "full" }) : respond({ code: "AUTH_UNAVAILABLE" }, 503);
}
