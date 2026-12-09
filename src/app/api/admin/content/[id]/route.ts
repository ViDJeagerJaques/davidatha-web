import { connectDatabase } from "@/db/connection";
import { adminContentDetailRequest } from "@/lib/server/admin-content-http";
import { canonicalAuthRequest } from "@/lib/server/auth-http";
import { authEnvironment } from "@/lib/server/auth-policy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handle(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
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
      return await adminContentDetailRequest(canonical, connection.db, config, id);
    } finally {
      await connection.close();
    }
  } catch {
    return Response.json(
      { ok: false, error: { code: "UPSTREAM_UNAVAILABLE" } },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export { handle as GET, handle as POST };
