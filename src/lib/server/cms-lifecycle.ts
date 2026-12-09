import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { contentCategories, contentItems, contentTags, mediaAssets, projects } from "../../db/schema";
import { extractMediaAssetIds, parseStoredRichText } from "../rich-text";
import { recordSecurityAudit } from "./audit-log";
import type { AuthConfig } from "./auth-policy";
import { requireFullAdmin } from "./authorization";
import { runCmsMutation, type ProjectLifecycleAction } from "./cms-idempotency";
import {
  authorizeCmsMutation, CmsFailure, isCmsId, isInputRecord, isWritableVersion,
  mapCmsFailure, validateEmbeddedMedia, validateMediaAssetsForVisibility, validateProjectTaxonomy, type CmsSaveResult, type CmsTransaction,
} from "./cms-draft";
import {
  evaluateProtectedContentAccess, evaluatePublicContentAccess, VISIBILITIES,
  type AccessChannel, type PublicationStatus, type Visibility,
} from "./content-policy";

const transitions: Record<string, Partial<Record<PublicationStatus, PublicationStatus>>> = {
  publish: { draft: "published" },
  archive: { published: "archived" },
  reopen: { archived: "draft" },
  trash: { draft: "trash", published: "trash", archived: "trash", scheduled: "trash" },
  restore: { trash: "draft" },
};
const visibilityRank: Record<Visibility, number> = { private: 0, unlisted: 1, public: 2 };
const noStore = { "Cache-Control": "private, no-store" };
const slugPattern = /^[\p{L}\p{N}][\p{L}\p{N}._~-]*$/u;

const projectFields = {
  id: contentItems.id,
  slug: contentItems.slug,
  title: contentItems.title,
  body: contentItems.body,
  publicationStatus: contentItems.publicationStatus,
  visibility: contentItems.visibility,
  lockVersion: contentItems.lockVersion,
  publishedAt: contentItems.publishedAt,
  summary: projects.summary,
  contribution: projects.contribution,
};

function isVisibility(value: unknown): value is Visibility {
  return typeof value === "string" && (VISIBILITIES as readonly string[]).includes(value);
}

function isSlug(value: unknown): value is string {
  return typeof value === "string" && slugPattern.test(value);
}

async function validateStoredRelations(tx: CmsTransaction, id: string) {
  const categoryIds = await tx.select({ id: contentCategories.categoryId }).from(contentCategories).where(eq(contentCategories.contentId, id));
  const tagIds = await tx.select({ id: contentTags.tagId }).from(contentTags).where(eq(contentTags.contentId, id));
  await validateProjectTaxonomy(tx, { categoryIds: categoryIds.map(({ id }) => id), tagIds: tagIds.map(({ id }) => id) });
}

/** Internal P0 lifecycle commands. Published fields can only be edited after returning to Draft. */
export async function mutateProjectLifecycle(
  request: Request, db: NodePgDatabase, config: AuthConfig, input: unknown,
): Promise<CmsSaveResult> {
  const auth = await authorizeCmsMutation(request, db, config);
  if (!auth.ok) return { ok: false, code: auth.code };
  if (!isInputRecord(input) || Object.keys(input).some((key) => !["id", "lockVersion", "action", "visibility", "confirmation", "idempotencyKey"].includes(key))) {
    return { ok: false, code: "INVALID_INPUT" };
  }
  const { id, lockVersion, action, visibility, confirmation } = input;
  if (!isCmsId(id) || !isWritableVersion(lockVersion) || typeof action !== "string" ||
    (action !== "visibility" && !Object.hasOwn(transitions, action)) ||
    (action === "visibility" ? !isVisibility(visibility) : Object.hasOwn(input, "visibility"))) {
    return { ok: false, code: "INVALID_INPUT" };
  }
  let confirmedVisibility: Visibility | undefined;
  if (Object.hasOwn(input, "confirmation")) {
    if (!isInputRecord(confirmation) || Object.keys(confirmation).length !== 5 || confirmation.confirmed !== true ||
      confirmation.id !== id || confirmation.lockVersion !== lockVersion || confirmation.action !== action ||
      !isVisibility(confirmation.visibility)) return { ok: false, code: "FORBIDDEN" };
    confirmedVisibility = confirmation.visibility;
  }

  try {
    const result = await runCmsMutation(db, {
      operation: `project.${action as ProjectLifecycleAction}`,
      key: input.idempotencyKey, actorRef: auth.actor.userId,
      input: { id, lockVersion, visibility: isVisibility(visibility) ? visibility : undefined, confirmedVisibility },
    }, async (tx) => {
      const scope = and(eq(contentItems.id, id), eq(contentItems.kind, "project"));
      const [root] = await tx.select({
        slug: contentItems.slug, title: contentItems.title, body: contentItems.body,
        publicationStatus: contentItems.publicationStatus, visibility: contentItems.visibility, lockVersion: contentItems.lockVersion,
      }).from(contentItems).where(scope).for("update");
      if (!root) throw new CmsFailure("NOT_FOUND");
      if (root.lockVersion !== lockVersion) throw new CmsFailure("CONFLICT");
      const [subtype] = await tx.select({
        summary: projects.summary,
        contribution: projects.contribution,
        coverMediaId: projects.coverMediaId,
      })
        .from(projects).where(eq(projects.id, id)).for("share");
      if (!subtype) throw new CmsFailure("NOT_FOUND");
      const { publicationStatus: status } = root;
      const nextStatus = action === "visibility" && ["draft", "published", "archived"].includes(status)
        ? status : transitions[action]?.[status];
      if (!nextStatus || (isVisibility(visibility) && visibility === root.visibility)) throw new CmsFailure("INVALID_INPUT");

      const destination = isVisibility(visibility) ? visibility : root.visibility;
      const requiresConfirmation = action === "publish" ||
        (action === "visibility" && status === "published" && visibilityRank[destination] > visibilityRank[root.visibility]);
      if (requiresConfirmation) {
        if (confirmedVisibility !== destination) throw new CmsFailure("FORBIDDEN");
        if (!root.title?.trim() || !subtype.summary?.trim() || !subtype.contribution?.trim() ||
          (destination !== "private" && !isSlug(root.slug))) throw new CmsFailure("INVALID_INPUT");
      } else if (Object.hasOwn(input, "confirmation")) {
        throw new CmsFailure("INVALID_INPUT");
      }
      if (requiresConfirmation || action === "restore") await validateStoredRelations(tx, id);
      if (requiresConfirmation || (action === "visibility" && destination !== "private")) {
        await validateEmbeddedMedia(tx, root.body, destination);
        if (subtype.coverMediaId) {
          await validateMediaAssetsForVisibility(tx, [subtype.coverMediaId], destination);
        }
      }

      const [saved] = await tx.update(contentItems).set({
        publicationStatus: nextStatus === status ? undefined : nextStatus,
        visibility: destination === root.visibility ? undefined : destination,
        publishedAt: action === "publish" ? sql`now()` : action === "reopen" || action === "restore" ? null : undefined,
        trashedAt: action === "trash" ? sql`now()` : action === "restore" ? null : undefined,
        updatedAt: sql`now()`,
        lockVersion: sql`${contentItems.lockVersion} + 1`,
      }).where(and(scope, eq(contentItems.lockVersion, lockVersion))).returning({
        id: contentItems.id, lockVersion: contentItems.lockVersion, updatedAt: contentItems.updatedAt,
      });
      if (!saved) throw new CmsFailure("CONFLICT");
      await recordSecurityAudit(tx, {
        action: "cms.lifecycle", outcome: "success", actorRef: auth.actor.userId, targetRef: id,
        metadata: {
          operation: action, fromStatus: status, toStatus: nextStatus,
          fromVisibility: root.visibility, toVisibility: destination,
          sourceVersion: lockVersion, resultVersion: saved.lockVersion,
          ...(requiresConfirmation ? { distributionConfirmed: true, confirmedAt: saved.updatedAt.toISOString() } : {}),
        },
      });
      return { id: saved.id, lockVersion: saved.lockVersion };
    });
    return { ok: true, ...result };
  } catch (error) {
    return mapCmsFailure(error);
  }
}

/** OP-024 for saved Project data. The eventual UI can render this response as protected data. */
export async function previewProject(request: Request, db: NodePgDatabase, config: AuthConfig, id: unknown): Promise<Response> {
  const auth = await requireFullAdmin(request.headers, db, config);
  if (!auth.ok) return Response.json({ error: auth.code }, { status: auth.status, headers: noStore });
  if (!isCmsId(id)) return Response.json({ error: "INVALID_INPUT" }, { status: 400, headers: noStore });
  try {
    const [project] = await db.select(projectFields).from(contentItems).innerJoin(projects, eq(projects.id, contentItems.id))
      .where(and(eq(contentItems.id, id), eq(contentItems.kind, "project")));
    if (!project || !evaluateProtectedContentAccess(auth.actor, { kind: "project", publicationStatus: project.publicationStatus }).allowed) {
      return Response.json({ error: "NOT_FOUND" }, { status: 404, headers: noStore });
    }
    const assetIds = extractMediaAssetIds(parseStoredRichText(project.body));
    const mediaMimeById: Record<string, string> = {};
    if (assetIds.length > 0) {
      const mediaRows = await db
        .select({ id: mediaAssets.id, mimeType: mediaAssets.mimeType })
        .from(mediaAssets)
        .where(inArray(mediaAssets.id, assetIds));
      for (const row of mediaRows) {
        mediaMimeById[row.id] = row.mimeType;
      }
    }
    return Response.json({
      id: project.id, kind: "project", slug: project.slug, title: project.title, body: project.body,
      summary: project.summary, contribution: project.contribution, lockVersion: project.lockVersion,
      visibility: project.visibility, publicationStatus: project.publicationStatus, publishedAt: project.publishedAt,
      mediaMimeById,
    }, { headers: noStore });
  } catch {
    return Response.json({ error: "UPSTREAM_UNAVAILABLE" }, { status: 503, headers: noStore });
  }
}

/** Uncached policy lookup by slug. Future surfaces supply the channel on the server. */
export async function readPublicProject(db: NodePgDatabase, slug: unknown, channel: AccessChannel): Promise<Response> {
  const missing = () => Response.json({ error: "NOT_FOUND" }, { status: 404, headers: noStore });
  if (!isSlug(slug)) return missing();
  try {
    const [project] = await db.select({
      id: contentItems.id, slug: contentItems.slug, title: contentItems.title, summary: projects.summary,
      publishedAt: contentItems.publishedAt, visibility: contentItems.visibility, contribution: projects.contribution,
    }).from(contentItems).innerJoin(projects, eq(projects.id, contentItems.id)).where(and(
      eq(contentItems.kind, "project"), eq(contentItems.slug, slug), eq(contentItems.publicationStatus, "published"),
      inArray(contentItems.visibility, channel === "direct" ? ["public", "unlisted"] : ["public"]),
    ));
    if (!project?.title?.trim() || !project.summary?.trim() || !project.contribution?.trim() ||
      !project.publishedAt || !evaluatePublicContentAccess({
      id: project.id, kind: "project", publicationStatus: "published", visibility: project.visibility, distributionHold: false,
    }, channel, { directContextValid: channel === "direct" }).allowed) return missing();
    return Response.json({
      kind: "project", slug: project.slug, title: project.title, summary: project.summary,
      publishedAt: project.publishedAt,
    }, { headers: noStore });
  } catch {
    return Response.json({ error: "UPSTREAM_UNAVAILABLE" }, { status: 503, headers: noStore });
  }
}
