import { connectDatabase } from "@/db/connection";
import { listPublicRepositoryReferences } from "@/lib/server/project-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    const connection = await connectDatabase();
    try {
      const result = await listPublicRepositoryReferences(connection.db);
      if (!result.enabled) {
        return Response.json({ ok: false, error: { code: "NOT_FOUND" } }, { status: 404, headers: NO_STORE });
      }
      return Response.json({ ok: true, data: { repositories: result.items } }, { headers: NO_STORE });
    } finally {
      await connection.close();
    }
  } catch {
    return Response.json({ ok: false, error: { code: "UPSTREAM_UNAVAILABLE" } }, { status: 503, headers: NO_STORE });
  }
}
