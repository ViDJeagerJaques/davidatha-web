import { connectDatabase } from "@/db/connection";
import { adminMediaRequest } from "@/lib/server/admin-media-http";
import { canonicalAuthRequest } from "@/lib/server/auth-http";
import { authEnvironment } from "@/lib/server/auth-policy";
import { enforceAdminRoutePrecheck } from "@/lib/server/authorization";
import { createR2Client, r2Environment } from "@/lib/server/r2-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handle(request: Request) {
  const precheck = enforceAdminRoutePrecheck(request);
  if (precheck) return precheck;

  try {
    const authConfig = authEnvironment(process.env);
    const canonical = canonicalAuthRequest(request, authConfig.origin);
    if (!canonical) {
      return Response.json(
        { ok: false, error: { code: "INVALID_ORIGIN" } },
        { status: 403, headers: { "Cache-Control": "no-store" } },
      );
    }
    const r2Config = canonical.method === "GET" ? undefined : r2Environment(process.env);
    const r2Client = r2Config ? createR2Client(r2Config) : undefined;
    const connection = await connectDatabase();
    try {
      return await adminMediaRequest(canonical, {
        db: connection.db,
        authConfig,
        r2Client,
        r2Config,
      });
    } finally {
      r2Client?.destroy();
      await connection.close();
    }
  } catch {
    return Response.json(
      { ok: false, error: { code: "MEDIA_UNAVAILABLE" } },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export { handle as GET, handle as POST };
