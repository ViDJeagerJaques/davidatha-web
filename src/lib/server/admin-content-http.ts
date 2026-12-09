import "server-only";
import { desc, eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { contentItems, contentMedia, mediaAssets, projects } from "../../db/schema.ts";
import type { AuthConfig } from "./auth-policy.ts";
import { requireFullAdmin } from "./authorization.ts";
import { authorizeCmsMutation, createDraft, isCmsId, updateDraft } from "./cms-draft.ts";
import { mutateProjectLifecycle, previewProject } from "./cms-lifecycle.ts";

const NO_STORE = { "Cache-Control": "private, no-store" };
export const MAX_ADMIN_CONTENT_BODY_BYTES = 160 * 1024;

async function readBoundedJsonBody(request: Request): Promise<{ ok: true; body: unknown } | { ok: false }> {
  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const parsedLength = Number(contentLength);
    if (Number.isFinite(parsedLength) && parsedLength > MAX_ADMIN_CONTENT_BODY_BYTES) {
      return { ok: false };
    }
  }
  if (!request.body) {
    return { ok: false };
  }
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_ADMIN_CONTENT_BODY_BYTES) {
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

export async function adminContentListRequest(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
): Promise<Response> {
  if (request.method === "GET") {
    const auth = await requireFullAdmin(request.headers, db, config);
    if (!auth.ok) {
      return Response.json({ ok: false, error: { code: auth.code } }, { status: auth.status, headers: NO_STORE });
    }
    const items = await db
      .select({
        id: contentItems.id,
        kind: contentItems.kind,
        slug: contentItems.slug,
        title: contentItems.title,
        publicationStatus: contentItems.publicationStatus,
        visibility: contentItems.visibility,
        lockVersion: contentItems.lockVersion,
        updatedAt: contentItems.updatedAt,
        publishedAt: contentItems.publishedAt,
        summary: projects.summary,
      })
      .from(contentItems)
      .leftJoin(projects, eq(projects.id, contentItems.id))
      .orderBy(desc(contentItems.updatedAt));

    return Response.json({ ok: true, data: { items } }, { headers: NO_STORE });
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
    if (!parsed.ok) {
      return Response.json({ ok: false, error: { code: "INVALID_INPUT" } }, { status: 400, headers: NO_STORE });
    }
    const result = await createDraft(request, db, config, parsed.body);
    if (!result.ok) {
      return Response.json(
        { ok: false, error: { code: result.code } },
        { status: mapFailureStatus(result.code), headers: NO_STORE },
      );
    }
    return Response.json({ ok: true, data: { id: result.id, lockVersion: result.lockVersion } }, { status: 201, headers: NO_STORE });
  }

  return Response.json({ ok: false, error: { code: "INVALID_INPUT" } }, { status: 405, headers: NO_STORE });
}

export async function adminContentDetailRequest(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
  id: string,
): Promise<Response> {
  if (!isCmsId(id)) {
    return Response.json({ ok: false, error: { code: "INVALID_INPUT" } }, { status: 400, headers: NO_STORE });
  }

  if (request.method === "GET") {
    const auth = await requireFullAdmin(request.headers, db, config);
    if (!auth.ok) {
      return Response.json({ ok: false, error: { code: auth.code } }, { status: auth.status, headers: NO_STORE });
    }
    const [item] = await db
      .select({
        id: contentItems.id,
        kind: contentItems.kind,
        slug: contentItems.slug,
        title: contentItems.title,
        body: contentItems.body,
        publicationStatus: contentItems.publicationStatus,
        visibility: contentItems.visibility,
        lockVersion: contentItems.lockVersion,
        updatedAt: contentItems.updatedAt,
        publishedAt: contentItems.publishedAt,
        summary: projects.summary,
        contribution: projects.contribution,
      })
      .from(contentItems)
      .leftJoin(projects, eq(projects.id, contentItems.id))
      .where(eq(contentItems.id, id))
      .limit(1);

    if (!item) {
      return Response.json({ ok: false, error: { code: "NOT_FOUND" } }, { status: 404, headers: NO_STORE });
    }

    const attachments = await db
      .select({
        attachmentId: contentMedia.id,
        mediaId: contentMedia.mediaId,
        purpose: contentMedia.purpose,
        sortOrder: contentMedia.sortOrder,
        mimeType: mediaAssets.mimeType,
        sizeBytes: mediaAssets.sizeBytes,
        originalName: mediaAssets.originalName,
        verificationStatus: mediaAssets.verificationStatus,
        distributionAllowed: mediaAssets.distributionAllowed,
      })
      .from(contentMedia)
      .innerJoin(mediaAssets, eq(mediaAssets.id, contentMedia.mediaId))
      .where(eq(contentMedia.contentId, id));

    return Response.json({ ok: true, data: { item, attachments } }, { headers: NO_STORE });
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
    if (!parsed.ok) {
      return Response.json({ ok: false, error: { code: "INVALID_INPUT" } }, { status: 400, headers: NO_STORE });
    }
    const body = parsed.body;
    if (typeof body === "object" && body !== null && "action" in body && (body as { action?: unknown }).action === "update") {
      const { action: _action, ...rest } = body as Record<string, unknown>;
      void _action;
      const result = await updateDraft(request, db, config, { ...rest, id });
      if (!result.ok) {
        return Response.json(
          { ok: false, error: { code: result.code } },
          { status: mapFailureStatus(result.code), headers: NO_STORE },
        );
      }
      return Response.json({ ok: true, data: { id: result.id, lockVersion: result.lockVersion } }, { headers: NO_STORE });
    }

    const payload = typeof body === "object" && body !== null ? { ...body, id } : body;
    const result = await mutateProjectLifecycle(request, db, config, payload);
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

export async function adminContentPreviewRequest(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
  id: string,
): Promise<Response> {
  if (request.method !== "GET") {
    return Response.json({ ok: false, error: { code: "INVALID_INPUT" } }, { status: 405, headers: NO_STORE });
  }
  return previewProject(request, db, config, id);
}
