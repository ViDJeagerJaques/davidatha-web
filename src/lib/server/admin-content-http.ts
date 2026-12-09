import "server-only";
import { desc, eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { contentItems, contentMedia, mediaAssets, projects } from "../../db/schema.ts";
import type { AuthConfig } from "./auth-policy.ts";
import { requireFullAdmin } from "./authorization.ts";
import { createDraft, isCmsId, updateDraft } from "./cms-draft.ts";
import { mutateProjectLifecycle, previewProject } from "./cms-lifecycle.ts";

const NO_STORE = { "Cache-Control": "private, no-store" };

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
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ ok: false, error: { code: "INVALID_INPUT" } }, { status: 400, headers: NO_STORE });
    }
    const result = await createDraft(request, db, config, body);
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
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ ok: false, error: { code: "INVALID_INPUT" } }, { status: 400, headers: NO_STORE });
    }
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
