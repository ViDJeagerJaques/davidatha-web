import { connectDatabase } from "@/db/connection";
import { getAdminDashboardSummary } from "@/lib/server/admin-dashboard-service";
import { canonicalAuthRequest } from "@/lib/server/auth-http";
import { authEnvironment } from "@/lib/server/auth-policy";
import { enforceAdminRoutePrecheck, requireFullAdmin } from "@/lib/server/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  const precheck = enforceAdminRoutePrecheck(request);
  if (precheck) return precheck;

  try {
    const config = authEnvironment(process.env);
    const canonical = canonicalAuthRequest(request, config.origin);
    if (!canonical) {
      return Response.json({ ok: false, error: { code: "INVALID_ORIGIN" } }, { status: 403, headers: NO_STORE });
    }
    const connection = await connectDatabase();
    try {
      const auth = await requireFullAdmin(canonical.headers, connection.db, config);
      if (!auth.ok) {
        return Response.json({ ok: false, error: { code: auth.code } }, { status: auth.status, headers: NO_STORE });
      }
      const summary = await getAdminDashboardSummary(connection.db, auth.actor.email);
      return Response.json({ ok: true, data: summary }, { headers: NO_STORE });
    } finally {
      await connection.close();
    }
  } catch {
    return Response.json({ ok: false, error: { code: "UPSTREAM_UNAVAILABLE" } }, { status: 503, headers: NO_STORE });
  }
}
