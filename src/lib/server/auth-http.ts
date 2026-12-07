import type { runtimeAuth } from "./auth-provider.ts";

type Provider = ReturnType<typeof runtimeAuth>;

export async function authRequest(request: Request, provider: Provider, origin: string) {
  const url = new URL(request.url);
  const path = url.pathname;
  const headers = { "Cache-Control": "no-store" };
  const respond = (body: unknown, status: number) => Response.json(body, { status, headers });
  if (url.origin !== origin || (request.method !== "GET" && request.headers.get("origin") !== origin)) {
    return respond({ code: "INVALID_ORIGIN" }, 403);
  }
  if (request.method === "GET" && path === "/api/auth/get-session") {
    const result = await provider.api.getSession({ headers: request.headers, query: { disableCookieCache: true } });
    // TASK-011 only issues password sessions. FullAdmin is gated by TASK-012 proof.
    return respond({ state: result ? "partial" : "anonymous" }, 200);
  }
  if (request.method !== "POST" || !["/api/auth/sign-up/email", "/api/auth/sign-in/email", "/api/auth/sign-out"].includes(path)) {
    return respond({ code: "NOT_FOUND" }, 404);
  }
  const response = await provider.handler(request);
  if (path === "/api/auth/sign-up/email") {
    const { code } = await response.json() as { code?: string };
    if (response.status === 400 && code === "EMAIL_PASSWORD_SIGN_UP_DISABLED") return respond({ code }, 400);
    return respond({ code: "AUTH_UNAVAILABLE" }, 503);
  }
  if (!response.ok) return respond({ code: "AUTH_REQUEST_FAILED" }, response.status);
  const result = respond({ state: path.endsWith("sign-out") ? "anonymous" : "partial" }, response.status);
  for (const cookie of response.headers.getSetCookie()) result.headers.append("Set-Cookie", cookie);
  return result;
}
