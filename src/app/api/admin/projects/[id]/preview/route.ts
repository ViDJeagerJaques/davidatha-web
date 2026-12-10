import { connectDatabase } from "@/db/connection";
import { handleAdminProjectPreviewGet } from "@/lib/server/admin-project-http";
import { canonicalAuthRequest } from "@/lib/server/auth-http";
import { authEnvironment } from "@/lib/server/auth-policy";
import { enforceAdminRoutePrecheck } from "@/lib/server/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const precheck = enforceAdminRoutePrecheck(request);
  if (precheck) return precheck;

  const { id } = await context.params;
  try {
    const config = authEnvironment(process.env);
    const canonical = canonicalAuthRequest(request, config.origin);
    if (!canonical) {
      return Response.json({ error: "INVALID_ORIGIN" }, { status: 403, headers: NO_STORE });
    }
    const connection = await connectDatabase();
    try {
      return await handleAdminProjectPreviewGet(canonical, connection.db, config, id);
    } finally {
      await connection.close();
    }
  } catch {
    return Response.json({ error: "UPSTREAM_UNAVAILABLE" }, { status: 503, headers: NO_STORE });
  }
}
