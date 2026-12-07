import { connectDatabase } from "@/db/connection";
import { authEnvironment } from "@/lib/server/auth-policy";
import { authRequest } from "@/lib/server/auth-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handle(request: Request) {
  try {
    const config = authEnvironment(process.env);
    const connection = await connectDatabase();
    try { return await authRequest(request, connection.db, config); }
    finally { await connection.close(); }
  } catch {
    return Response.json({ code: "AUTH_UNAVAILABLE" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

export { handle as GET, handle as POST };
