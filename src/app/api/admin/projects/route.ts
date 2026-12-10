import { connectDatabase } from "@/db/connection";
import {
  handleAdminProjectCreatePost,
  handleAdminProjectListGet,
} from "@/lib/server/admin-project-http";
import { canonicalAuthRequest } from "@/lib/server/auth-http";
import { authEnvironment } from "@/lib/server/auth-policy";
import { enforceAdminRoutePrecheck } from "@/lib/server/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store" };

async function runWithDb(
  request: Request,
  handler: (canonical: Request, db: Awaited<ReturnType<typeof connectDatabase>>["db"], config: ReturnType<typeof authEnvironment>) => Promise<Response>,
) {
  const precheck = enforceAdminRoutePrecheck(request);
  if (precheck) return precheck;

  try {
    const config = authEnvironment(process.env);
    const canonical = canonicalAuthRequest(request, config.origin);
    if (!canonical) {
      return Response.json({ error: "INVALID_ORIGIN" }, { status: 403, headers: NO_STORE });
    }
    const connection = await connectDatabase();
    try {
      return await handler(canonical, connection.db, config);
    } finally {
      await connection.close();
    }
  } catch {
    return Response.json({ error: "UPSTREAM_UNAVAILABLE" }, { status: 503, headers: NO_STORE });
  }
}

export async function GET(request: Request) {
  return runWithDb(request, handleAdminProjectListGet);
}

export async function POST(request: Request) {
  return runWithDb(request, handleAdminProjectCreatePost);
}
