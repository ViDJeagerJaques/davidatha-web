import { connectDatabase } from "@/db/connection";
import { getPublicNowBundle } from "@/lib/server/profile-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const isDirect = url.searchParams.get("context") === "direct";
    const connection = await connectDatabase();
    try {
      const nowActivity = await getPublicNowBundle(
        connection.db,
        isDirect ? "direct" : "discovery",
        { directContextValid: isDirect },
      );
      if (!nowActivity) {
        return Response.json({ ok: false, error: { code: "NOT_FOUND" } }, { status: 404, headers: NO_STORE });
      }
      return Response.json({ ok: true, data: { nowActivity } }, { headers: NO_STORE });
    } finally {
      await connection.close();
    }
  } catch {
    return Response.json({ ok: false, error: { code: "UPSTREAM_UNAVAILABLE" } }, { status: 503, headers: NO_STORE });
  }
}
