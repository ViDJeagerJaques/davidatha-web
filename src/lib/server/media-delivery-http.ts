import "server-only";
import type { S3Client } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { AuthConfig } from "./auth-policy.ts";
import { requireFullAdmin } from "./authorization.ts";
import { resolveMediaDelivery } from "./media-service.ts";
import type { R2Config } from "./r2-storage.ts";

export async function mediaDeliveryRequest(
  request: Request,
  deps: {
    db: NodePgDatabase;
    authConfig: AuthConfig;
    r2Client: S3Client;
    r2Config: R2Config;
    mode: "public" | "admin";
    assetId: string;
  },
): Promise<Response> {
  const requestId = randomUUID();
  if (request.method !== "GET") {
    return Response.json(
      { ok: false, error: { code: "INVALID_INPUT", requestId } },
      { status: 405, headers: { "Cache-Control": "no-store" } },
    );
  }

  let actorUserId: string | undefined;
  if (deps.mode === "admin") {
    const auth = await requireFullAdmin(request.headers, deps.db, deps.authConfig);
    if (!auth.ok) {
      return Response.json(
        { ok: false, error: { code: auth.code, requestId } },
        { status: auth.status, headers: { "Cache-Control": "no-store" } },
      );
    }
    actorUserId = auth.actor.userId;
  }

  const url = new URL(request.url);
  const contentId = url.searchParams.get("contentId");

  const result = await resolveMediaDelivery({
    db: deps.db,
    r2Client: deps.r2Client,
    r2Config: deps.r2Config,
    mode: deps.mode,
    assetId: deps.assetId,
    contentId,
    channel: "direct",
    directContextValid: Boolean(contentId),
    actorUserId,
    requestId,
  });

  if (!result.ok) {
    return Response.json(
      { ok: false, error: { code: result.code, requestId } },
      { status: result.status, headers: { "Cache-Control": "no-store" } },
    );
  }

  return new Response(Buffer.from(result.bytes), {
    status: 200,
    headers: {
      "Content-Type": result.mimeType,
      "Content-Length": String(result.bytes.byteLength),
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
