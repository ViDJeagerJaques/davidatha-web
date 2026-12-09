import "server-only";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { AuthConfig } from "./auth-policy";
import { requireFullAdmin } from "./authorization";
import { authorizeCmsMutation, isCmsId, isInputRecord } from "./cms-draft";
import { mutateProjectLifecycle } from "./cms-lifecycle";
import {
  createProjectDraft,
  getAdminProjectDetail,
  listAdminProjects,
  previewAdminProject,
  updateProjectDraft,
} from "./project-service";

const NO_STORE = { "Cache-Control": "private, no-store" };
export const MAX_ADMIN_PROJECT_BODY_BYTES = 256 * 1024;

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
    if (Number.isFinite(parsedLength) && parsedLength > MAX_ADMIN_PROJECT_BODY_BYTES) {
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
      if (totalBytes > MAX_ADMIN_PROJECT_BODY_BYTES) {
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
    const text = new TextDecoder().decode(combined);
    return { ok: true, body: JSON.parse(text) };
  } catch {
    return { ok: false };
  }
}

export async function handleAdminProjectListGet(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
): Promise<Response> {
  const auth = await requireFullAdmin(request.headers, db, config);
  if (!auth.ok) {
    return Response.json({ error: auth.code }, { status: auth.status, headers: NO_STORE });
  }
  try {
    const items = await listAdminProjects(db);
    return Response.json({ projects: items }, { headers: NO_STORE });
  } catch {
    return Response.json({ error: "UPSTREAM_UNAVAILABLE" }, { status: 503, headers: NO_STORE });
  }
}

export async function handleAdminProjectCreatePost(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
): Promise<Response> {
  const auth = await authorizeCmsMutation(request, db, config);
  if (!auth.ok) {
    return Response.json({ error: auth.code }, { status: auth.status, headers: NO_STORE });
  }
  const parsed = await readBoundedJsonBody(request);
  if (!parsed.ok) {
    return Response.json({ error: "INVALID_INPUT" }, { status: 400, headers: NO_STORE });
  }
  const result = await createProjectDraft(request, db, config, parsed.body);
  if (!result.ok) {
    return Response.json({ error: result.code }, { status: mapFailureStatus(result.code), headers: NO_STORE });
  }
  return Response.json(result, { status: 201, headers: NO_STORE });
}

export async function handleAdminProjectDetailGet(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
  id: unknown,
): Promise<Response> {
  const auth = await requireFullAdmin(request.headers, db, config);
  if (!auth.ok) {
    return Response.json({ error: auth.code }, { status: auth.status, headers: NO_STORE });
  }
  if (!isCmsId(id)) {
    return Response.json({ error: "INVALID_INPUT" }, { status: 400, headers: NO_STORE });
  }
  try {
    const project = await getAdminProjectDetail(db, id);
    if (!project) {
      return Response.json({ error: "NOT_FOUND" }, { status: 404, headers: NO_STORE });
    }
    return Response.json({ project }, { headers: NO_STORE });
  } catch {
    return Response.json({ error: "UPSTREAM_UNAVAILABLE" }, { status: 503, headers: NO_STORE });
  }
}

export async function handleAdminProjectPatch(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
  id: unknown,
): Promise<Response> {
  const auth = await authorizeCmsMutation(request, db, config);
  if (!auth.ok) {
    return Response.json({ error: auth.code }, { status: auth.status, headers: NO_STORE });
  }
  if (!isCmsId(id)) {
    return Response.json({ error: "INVALID_INPUT" }, { status: 400, headers: NO_STORE });
  }
  const parsed = await readBoundedJsonBody(request);
  if (!parsed.ok) {
    return Response.json({ error: "INVALID_INPUT" }, { status: 400, headers: NO_STORE });
  }
  const result = await updateProjectDraft(request, db, config, id, parsed.body);
  if (!result.ok) {
    return Response.json({ error: result.code }, { status: mapFailureStatus(result.code), headers: NO_STORE });
  }
  return Response.json(result, { headers: NO_STORE });
}

export async function handleAdminProjectLifecyclePost(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
  id: unknown,
): Promise<Response> {
  const auth = await authorizeCmsMutation(request, db, config);
  if (!auth.ok) {
    return Response.json({ error: auth.code }, { status: auth.status, headers: NO_STORE });
  }
  if (!isCmsId(id)) {
    return Response.json({ error: "INVALID_INPUT" }, { status: 400, headers: NO_STORE });
  }
  const parsed = await readBoundedJsonBody(request);
  if (!parsed.ok || !isInputRecord(parsed.body)) {
    return Response.json({ error: "INVALID_INPUT" }, { status: 400, headers: NO_STORE });
  }
  const result = await mutateProjectLifecycle(request, db, config, { ...parsed.body, id });
  if (!result.ok) {
    return Response.json({ error: result.code }, { status: mapFailureStatus(result.code), headers: NO_STORE });
  }
  return Response.json(result, { headers: NO_STORE });
}

export async function handleAdminProjectPreviewGet(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
  id: unknown,
): Promise<Response> {
  return previewAdminProject(request, db, config, id);
}
