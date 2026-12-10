import { connectDatabase } from "@/db/connection";
import { canonicalAuthRequest } from "@/lib/server/auth-http";
import { authEnvironment } from "@/lib/server/auth-policy";
import { enforceAdminRoutePrecheck } from "@/lib/server/authorization";
import { mediaDeliveryRequest } from "@/lib/server/media-delivery-http";
import { createR2Client, r2Environment } from "@/lib/server/r2-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const precheck = enforceAdminRoutePrecheck(request);
  if (precheck) return precheck;

  try {
    const { id } = await context.params;
    const authConfig = authEnvironment(process.env);
    const canonical = canonicalAuthRequest(request, authConfig.origin);
    if (!canonical) {
      return Response.json(
        { ok: false, error: { code: "INVALID_ORIGIN" } },
        { status: 403, headers: { "Cache-Control": "no-store" } },
      );
    }
    const r2Config = r2Environment(process.env);
    const r2Client = createR2Client(r2Config);
    const connection = await connectDatabase();
    try {
      return await mediaDeliveryRequest(canonical, {
        db: connection.db,
        authConfig,
        r2Client,
        r2Config,
        mode: "admin",
        assetId: id,
      });
    } finally {
      r2Client.destroy();
      await connection.close();
    }
  } catch {
    return Response.json(
      { ok: false, error: { code: "MEDIA_UNAVAILABLE" } },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
