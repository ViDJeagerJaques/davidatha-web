import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { categories, contentCategories, contentItems, contentMedia, contentTags, mediaAssets, projects, tags } from "../../db/schema";
import { extractMediaAssetIds, parseStoredRichTextResult, validateRichTextInput } from "../rich-text";
import { recordSecurityAudit } from "./audit-log";
import type { AuthConfig } from "./auth-policy";
import { requireFullAdmin, verifySameOriginMutation, type AuthorizationFailureCode } from "./authorization";
import { CmsIdempotencyError, runCmsMutation } from "./cms-idempotency";
import { isAllowedContentKind, type Visibility } from "./content-policy";

export type CmsTransaction = Parameters<Parameters<NodePgDatabase["transaction"]>[0]>[0];
type Failure = AuthorizationFailureCode | "INVALID_INPUT" | "NOT_FOUND" | "CONFLICT" | "UPSTREAM_UNAVAILABLE" | "FORBIDDEN";
export type CmsSaveResult = { ok: true; id: string; lockVersion: number } | { ok: false; code: Failure };
type DraftFields = {
  title?: string | null;
  slug?: string | null;
  body?: string | null;
  summary?: string | null;
  contribution?: string | null;
  categoryIds?: string[];
  tagIds?: string[];
};

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const projectDomain = "portfolio";
const projectKind = "project";
const latestWritableVersion = 2_147_483_646;

export function isInputRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}

export function isCmsId(value: unknown): value is string {
  return typeof value === "string" && uuid.test(value);
}

export function isWritableVersion(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= latestWritableVersion;
}

function readDraftFields(value: unknown): DraftFields | undefined {
  if (!isInputRecord(value)) return;
  const result: DraftFields = {};
  for (const [key, field] of Object.entries(value)) {
    switch (key) {
      case "title":
      case "slug":
      case "summary":
      case "contribution":
        if (field !== null && (typeof field !== "string" || field.includes("\0"))) return;
        result[key] = field?.trim() || null;
        break;
      case "body": {
        const validatedBody = validateRichTextInput(field);
        if (!validatedBody.ok) return;
        result.body = validatedBody.serialized;
        break;
      }
      case "categoryIds":
      case "tagIds":
        if (!Array.isArray(field) || !field.every(isCmsId) || new Set(field).size !== field.length) return;
        result[key] = [...field].sort();
        break;
      default:
        return;
    }
  }
  return result;
}

export class CmsFailure extends Error {
  constructor(readonly code: "INVALID_INPUT" | "NOT_FOUND" | "CONFLICT" | "FORBIDDEN") {
    super(code);
  }
}

export function mapCmsFailure(error: unknown): Extract<CmsSaveResult, { ok: false }> {
  if (error instanceof CmsFailure || error instanceof CmsIdempotencyError) return { ok: false, code: error.code };
  const cause = error instanceof Error && error.cause ? error.cause : error;
  const code = typeof cause === "object" && cause !== null && "code" in cause ? cause.code : undefined;
  if (code === "23505" || code === "40001" || code === "40P01") return { ok: false, code: "CONFLICT" };
  if (code === "23503" || code === "23514") return { ok: false, code: "INVALID_INPUT" };
  return { ok: false, code: "UPSTREAM_UNAVAILABLE" };
}

export async function authorizeCmsMutation(request: Request, db: NodePgDatabase, config: AuthConfig) {
  const origin = verifySameOriginMutation(request, config.origin);
  return origin ?? requireFullAdmin(request.headers, db, config);
}

/** Lock and verify taxonomy for mutation and distribution decisions. */
export async function validateProjectTaxonomy(tx: CmsTransaction, fields: Pick<DraftFields, "categoryIds" | "tagIds">) {
  if (fields.categoryIds) {
    const checked = new Set<string>();
    for (const categoryId of fields.categoryIds) {
      const chain = new Set<string>();
      let nextId: string | null = categoryId;
      while (nextId !== null && !checked.has(nextId)) {
        if (chain.has(nextId)) throw new CmsFailure("INVALID_INPUT");
        chain.add(nextId);
        const [category]: { parentId: string | null }[] = await tx
          .select({ parentId: categories.parentId })
          .from(categories)
          .where(and(eq(categories.id, nextId), eq(categories.domain, projectDomain)))
          .for("share");
        if (!category) throw new CmsFailure("INVALID_INPUT");
        nextId = category.parentId;
      }
      for (const ancestorId of chain) checked.add(ancestorId);
    }
  }
  if (fields.tagIds?.length) {
    const found = await tx.select({ id: tags.id }).from(tags)
      .where(and(inArray(tags.id, fields.tagIds), eq(tags.domain, projectDomain))).for("share");
    if (found.length !== fields.tagIds.length) throw new CmsFailure("INVALID_INPUT");
  }
}

export async function validateMediaAssetsForVisibility(
  tx: CmsTransaction,
  assetIds: string[],
  targetVisibility?: Visibility,
): Promise<void> {
  const uniqueIds = [...new Set(assetIds.filter(Boolean))];
  if (uniqueIds.length === 0) return;
  const rows = await tx
    .select({
      id: mediaAssets.id,
      verificationStatus: mediaAssets.verificationStatus,
      distributionAllowed: mediaAssets.distributionAllowed,
      visibility: mediaAssets.visibility,
    })
    .from(mediaAssets)
    .where(inArray(mediaAssets.id, uniqueIds))
    .for("share");
  if (
    rows.length !== uniqueIds.length ||
    rows.some(
      (row) =>
        row.verificationStatus !== "verified" ||
        !row.distributionAllowed ||
        (targetVisibility !== undefined && targetVisibility !== "private" && row.visibility === "private"),
    )
  ) {
    throw new CmsFailure("INVALID_INPUT");
  }
}

export async function validateEmbeddedMedia(
  tx: CmsTransaction,
  serializedBody: string | null | undefined,
  targetVisibility?: Visibility,
): Promise<string[]> {
  if (!serializedBody) return [];
  const parsed = parseStoredRichTextResult(serializedBody);
  if (!parsed.ok) {
    throw new CmsFailure("INVALID_INPUT");
  }
  const assetIds = extractMediaAssetIds(parsed.doc);
  if (assetIds.length === 0) return [];
  await validateMediaAssetsForVisibility(tx, assetIds, targetVisibility);
  return assetIds;
}

export async function syncEmbeddedMediaLinks(
  tx: CmsTransaction,
  contentId: string,
  assetIds: string[],
  replace: boolean,
  previousBody?: string | null,
) {
  if (!replace && assetIds.length === 0) return;

  const existing = replace
    ? await tx
        .select({ mediaId: contentMedia.mediaId })
        .from(contentMedia)
        .where(and(eq(contentMedia.contentId, contentId), eq(contentMedia.purpose, "attachment")))
    : [];

  const existingIds = new Set(existing.map((row) => row.mediaId));
  const desiredIds = new Set(assetIds);
  const priorParsed = parseStoredRichTextResult(previousBody);
  const previousBodyIds = new Set(priorParsed.ok ? extractMediaAssetIds(priorParsed.doc) : []);
  // Only remove links that were previously owned by the rich-text body; preserve independent attachments.
  const toRemove = [...existingIds].filter((mediaId) => previousBodyIds.has(mediaId) && !desiredIds.has(mediaId));
  const toAdd = assetIds.filter((mediaId) => !existingIds.has(mediaId));

  if (toRemove.length > 0) {
    await tx
      .delete(contentMedia)
      .where(
        and(
          eq(contentMedia.contentId, contentId),
          eq(contentMedia.purpose, "attachment"),
          inArray(contentMedia.mediaId, toRemove),
        ),
      );
  }

  if (toAdd.length > 0) {
    const pairs = toAdd.map((mediaId, idx) => sql`(${contentId}, ${mediaId}, ${"attachment"}, ${idx})`);
    await tx.execute(
      sql`insert into ${contentMedia} (content_id, media_id, purpose, sort_order) values ${sql.join(pairs, sql`, `)} on conflict (content_id, media_id, purpose) do nothing`,
    );
  }
}

async function writeRelations(
  tx: CmsTransaction,
  id: string,
  fields: DraftFields,
  replace: boolean,
  targetVisibility: Visibility,
  previousBody?: string | null,
) {
  await validateProjectTaxonomy(tx, fields);
  if (fields.body !== undefined) {
    const assetIds = await validateEmbeddedMedia(tx, fields.body, targetVisibility);
    await syncEmbeddedMediaLinks(tx, id, assetIds, replace, previousBody);
  }
  if (fields.categoryIds) {
    if (replace) await tx.delete(contentCategories).where(eq(contentCategories.contentId, id));
    if (fields.categoryIds.length) {
      const pairs = fields.categoryIds.map((categoryId) => sql`(${id}, ${categoryId})`);
      await tx.execute(sql`insert into ${contentCategories} (content_id, category_id) values ${sql.join(pairs, sql`, `)}`);
    }
  }
  if (fields.tagIds) {
    if (replace) await tx.delete(contentTags).where(eq(contentTags.contentId, id));
    if (fields.tagIds.length) {
      const pairs = fields.tagIds.map((tagId) => sql`(${id}, ${tagId})`);
      await tx.execute(sql`insert into ${contentTags} (content_id, tag_id) values ${sql.join(pairs, sql`, `)}`);
    }
  }
}

/** Internal OP-022 entry point of the shared Draft write layer. */
export async function createDraft(request: Request, db: NodePgDatabase, config: AuthConfig, input: unknown): Promise<CmsSaveResult> {
  const auth = await authorizeCmsMutation(request, db, config);
  if (!auth.ok) return { ok: false, code: auth.code };
  if (!isInputRecord(input) || Object.keys(input).some((key) => !["kind", "domainFields", "idempotencyKey"].includes(key)) ||
    typeof input.kind !== "string" || !isAllowedContentKind(input.kind) || input.kind !== projectKind) {
    return { ok: false, code: "INVALID_INPUT" };
  }
  const fields = readDraftFields(input.domainFields);
  if (!fields) return { ok: false, code: "INVALID_INPUT" };

  try {
    const result = await runCmsMutation(db, {
      operation: "draft.create", key: input.idempotencyKey, actorRef: auth.actor.userId,
      input: {
        kind: projectKind, title: fields.title ?? null, slug: fields.slug ?? null,
        ...(fields.body !== undefined ? { body: fields.body } : {}),
        summary: fields.summary ?? null, contribution: fields.contribution ?? null,
        categoryIds: fields.categoryIds ?? [], tagIds: fields.tagIds ?? [],
      },
    }, async (tx) => {
      const { rows: [root] } = await tx.execute<{ id: string; lockVersion: number }>(sql`
        insert into ${contentItems} (kind, title, slug, body)
        values (${projectKind}, ${fields.title ?? null}, ${fields.slug ?? null}, ${fields.body ?? null})
        returning id, lock_version as "lockVersion"
      `);
      await tx.insert(projects).values({ id: root.id, summary: fields.summary, contribution: fields.contribution });
      await writeRelations(tx, root.id, fields, false, "private");
      await recordSecurityAudit(tx, { action: "cms.draft_create", outcome: "success", actorRef: auth.actor.userId, targetRef: root.id });
      return root;
    });
    return { ok: true, ...result };
  } catch (error) {
    return mapCmsFailure(error);
  }
}

/** Internal OP-023 subset for Draft; status and visibility use the lifecycle service. */
export async function updateDraft(request: Request, db: NodePgDatabase, config: AuthConfig, input: unknown): Promise<CmsSaveResult> {
  const auth = await authorizeCmsMutation(request, db, config);
  if (!auth.ok) return { ok: false, code: auth.code };
  if (!isInputRecord(input) || Object.keys(input).some((key) => !["id", "lockVersion", "patch", "idempotencyKey"].includes(key))) {
    return { ok: false, code: "INVALID_INPUT" };
  }
  const { id, lockVersion, patch } = input;
  if (!isCmsId(id) || !isWritableVersion(lockVersion)) return { ok: false, code: "INVALID_INPUT" };
  const fields = readDraftFields(patch);
  if (!fields || !Object.keys(fields).length) return { ok: false, code: "INVALID_INPUT" };

  try {
    const result = await runCmsMutation(db, {
      operation: "draft.update", key: input.idempotencyKey, actorRef: auth.actor.userId, input: { id, lockVersion, fields },
    }, async (tx) => {
      const scope = and(eq(contentItems.id, id), eq(contentItems.kind, projectKind), eq(contentItems.publicationStatus, "draft"));
      const [prior] = fields.body !== undefined
        ? await tx.select({ body: contentItems.body }).from(contentItems).where(scope).for("update")
        : [];
      const [root] = await tx.update(contentItems)
        .set({
          title: fields.title,
          slug: fields.slug,
          ...(fields.body !== undefined ? { body: fields.body } : {}),
          updatedAt: sql`now()`,
          lockVersion: sql`${contentItems.lockVersion} + 1`,
        })
        .where(and(scope, eq(contentItems.lockVersion, lockVersion)))
        .returning({ id: contentItems.id, lockVersion: contentItems.lockVersion, visibility: contentItems.visibility });
      if (!root) {
        const [existing] = await tx.select({ id: contentItems.id }).from(contentItems).where(scope);
        throw new CmsFailure(existing ? "CONFLICT" : "NOT_FOUND");
      }
      if (fields.summary !== undefined || fields.contribution !== undefined) {
        await tx.update(projects).set({ summary: fields.summary, contribution: fields.contribution }).where(eq(projects.id, id));
      }
      await writeRelations(tx, id, fields, true, root.visibility, prior?.body);
      await recordSecurityAudit(tx, { action: "cms.draft_update", outcome: "success", actorRef: auth.actor.userId, targetRef: id });
      return { id: root.id, lockVersion: root.lockVersion };
    });
    return { ok: true, ...result };
  } catch (error) {
    return mapCmsFailure(error);
  }
}
