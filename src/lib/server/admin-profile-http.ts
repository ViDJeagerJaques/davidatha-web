import "server-only";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { AuthConfig } from "./auth-policy.ts";
import { requireFullAdmin } from "./authorization.ts";
import { authorizeCmsMutation } from "./cms-draft.ts";
import {
  getAdminProfileAndNow,
  mutateProfileOrNowLifecycle,
  saveNowDraft,
  saveProfileDraft,
} from "./profile-service.ts";

const NO_STORE = { "Cache-Control": "private, no-store" };
export const MAX_ADMIN_PROFILE_BODY_BYTES = 160 * 1024;

function mapFailureStatus(code: string): number {
  switch (code) {
    case "UNAUTHENTICATED":
      return 401;
    case "MFA_REQUIRED":
    case "FORBIDDEN":
    case "INVALID_ORIGIN":
      return 403;
    case "NOT_FOUND":
      return 404;
    case "CONFLICT":
      return 409;
    case "RATE_LIMITED":
      return 429;
    case "AUTH_UNAVAILABLE":
    case "UPSTREAM_UNAVAILABLE":
      return 503;
    default:
      return 400;
  }
}

async function readBoundedJsonBody(request: Request): Promise<{ ok: true; body: unknown } | { ok: false }> {
  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const parsedLength = Number(contentLength);
    if (Number.isFinite(parsedLength) && parsedLength > MAX_ADMIN_PROFILE_BODY_BYTES) {
      return { ok: false };
    }
  }
  if (!request.body) return { ok: false };
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_ADMIN_PROFILE_BODY_BYTES) {
        await reader.cancel().catch(() => {});
        return { ok: false };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false };
  }
  try {
    const combined = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      combined.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const text = new TextDecoder("utf-8", { fatal: true }).decode(combined);
    return { ok: true, body: JSON.parse(text) };
  } catch {
    return { ok: false };
  }
}

export async function adminProfileRequest(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
): Promise<Response> {
  if (request.method === "GET") {
    const auth = await requireFullAdmin(request.headers, db, config);
    if (!auth.ok) {
      return Response.json({ ok: false, error: { code: auth.code } }, { status: auth.status, headers: NO_STORE });
    }
    const data = await getAdminProfileAndNow(db);
    return Response.json({ ok: true, data }, { headers: NO_STORE });
  }

  if (request.method === "POST") {
    const auth = await authorizeCmsMutation(request, db, config);
    if (!auth.ok) {
      return Response.json(
        { ok: false, error: { code: auth.code } },
        { status: mapFailureStatus(auth.code), headers: NO_STORE },
      );
    }
    const parsed = await readBoundedJsonBody(request);
    if (!parsed.ok || typeof parsed.body !== "object" || parsed.body === null || Array.isArray(parsed.body)) {
      return Response.json({ ok: false, error: { code: "INVALID_INPUT" } }, { status: 400, headers: NO_STORE });
    }
    const rec = parsed.body as Record<string, unknown>;
    const action = rec.action;
    let result;
    if (action === "save-profile") {
      const { action: _a, ...rest } = rec;
      void _a;
      result = await saveProfileDraft(request, db, config, rest);
    } else if (action === "save-now") {
      const { action: _a, ...rest } = rec;
      void _a;
      result = await saveNowDraft(request, db, config, rest);
    } else {
      result = await mutateProfileOrNowLifecycle(request, db, config, rec);
    }

    if (!result.ok) {
      return Response.json(
        { ok: false, error: { code: result.code } },
        { status: mapFailureStatus(result.code), headers: NO_STORE },
      );
    }
    return Response.json({ ok: true, data: { id: result.id, lockVersion: result.lockVersion } }, { headers: NO_STORE });
  }

  return Response.json({ ok: false, error: { code: "INVALID_INPUT" } }, { status: 405, headers: NO_STORE });
}
