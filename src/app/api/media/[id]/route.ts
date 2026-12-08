import { connectDatabase } from "@/db/connection";
import { authEnvironment } from "@/lib/server/auth-policy";
import { mediaDeliveryRequest } from "@/lib/server/media-delivery-http";
import { createR2Client, r2Environment } from "@/lib/server/r2-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const authConfig = authEnvironment(process.env);
    const r2Config = r2Environment(process.env);
    const r2Client = createR2Client(r2Config);
    const connection = await connectDatabase();
    try {
      return await mediaDeliveryRequest(request, {
        db: connection.db,
        authConfig,
        r2Client,
        r2Config,
        mode: "public",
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
