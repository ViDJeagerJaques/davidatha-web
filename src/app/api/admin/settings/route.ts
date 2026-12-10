import { connectDatabase } from "@/db/connection";
import { adminSettingsRequest } from "@/lib/server/admin-settings-http";
import { canonicalAuthRequest } from "@/lib/server/auth-http";
import { authEnvironment } from "@/lib/server/auth-policy";
import { hasSessionCookie } from "@/lib/server/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handle(request: Request) {
  if (request.method === "POST") {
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

  try {
    const config = authEnvironment(process.env);
    const canonical = canonicalAuthRequest(request, config.origin);
    if (!canonical) {
      return Response.json(
        { ok: false, error: { code: "INVALID_ORIGIN" } },
        { status: 403, headers: { "Cache-Control": "no-store" } },
      );
    }
    const connection = await connectDatabase();
    try {
      return await adminSettingsRequest(canonical, connection.db, config);
    } finally {
      await connection.close();
    }
  } catch {
    return Response.json(
      { ok: false, error: { code: "SETTINGS_UNAVAILABLE" } },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export { handle as GET, handle as POST };
