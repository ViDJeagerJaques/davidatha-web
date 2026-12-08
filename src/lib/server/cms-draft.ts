import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { categories, contentCategories, contentItems, contentTags, projects, tags } from "../../db/schema";
import { recordSecurityAudit } from "./audit-log";
import type { AuthConfig } from "./auth-policy";
import { requireFullAdmin, verifySameOriginMutation, type AuthorizationFailureCode } from "./authorization";
import { isAllowedContentKind } from "./content-policy";

type Transaction = Parameters<Parameters<NodePgDatabase["transaction"]>[0]>[0];
type Failure = AuthorizationFailureCode | "INVALID_INPUT" | "NOT_FOUND" | "CONFLICT" | "UPSTREAM_UNAVAILABLE";
type SaveResult = { ok: true; id: string; lockVersion: number } | { ok: false; code: Failure };
type DraftFields = {
  title?: string | null;
  slug?: string | null;
  summary?: string | null;
  contribution?: string | null;
  categoryIds?: string[];
  tagIds?: string[];
};

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const projectDomain = "portfolio";
const projectKind = "project";
const latestWritableVersion = 2_147_483_646;

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}

function isId(value: unknown): value is string {
  return typeof value === "string" && uuid.test(value);
}

function readDraftFields(value: unknown): DraftFields | undefined {
  if (!record(value)) return;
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
      case "categoryIds":
      case "tagIds":
        if (!Array.isArray(field) || !field.every(isId) || new Set(field).size !== field.length) return;
        result[key] = field;
        break;
      default:
        return;
    }
  }
  return result;
}

class DraftFailure extends Error {
  constructor(readonly code: "INVALID_INPUT" | "NOT_FOUND" | "CONFLICT") {
    super(code);
  }
}

function mapFailure(error: unknown): SaveResult {
  if (error instanceof DraftFailure) return { ok: false, code: error.code };
  const cause = error instanceof Error && error.cause ? error.cause : error;
  const code = typeof cause === "object" && cause !== null && "code" in cause ? cause.code : undefined;
  if (code === "23505" || code === "40001" || code === "40P01") return { ok: false, code: "CONFLICT" };
  if (code === "23503" || code === "23514") return { ok: false, code: "INVALID_INPUT" };
  return { ok: false, code: "UPSTREAM_UNAVAILABLE" };
}

async function authorizeDraft(request: Request, db: NodePgDatabase, config: AuthConfig) {
  const origin = verifySameOriginMutation(request, config.origin);
  return origin ?? requireFullAdmin(request.headers, db, config);
}

/** Lock and verify taxonomy before replacing any junctions. Taxonomy writes are separate. */
async function writeRelations(
  tx: Transaction, id: string, fields: DraftFields, replace: boolean,
) {
  if (fields.categoryIds) {
    const checked = new Set<string>();
    for (const categoryId of fields.categoryIds) {
      const chain = new Set<string>();
      let nextId: string | null = categoryId;
      while (nextId !== null && !checked.has(nextId)) {
        if (chain.has(nextId)) throw new DraftFailure("INVALID_INPUT");
        chain.add(nextId);
        const [category]: { parentId: string | null }[] = await tx
          .select({ parentId: categories.parentId })
          .from(categories)
          .where(and(eq(categories.id, nextId), eq(categories.domain, projectDomain)))
          .for("share");
        if (!category) throw new DraftFailure("INVALID_INPUT");
        nextId = category.parentId;
      }
      for (const ancestorId of chain) checked.add(ancestorId);
    }
    if (replace) await tx.delete(contentCategories).where(eq(contentCategories.contentId, id));
    if (fields.categoryIds.length) {
      const pairs = fields.categoryIds.map((categoryId) => sql`(${id}, ${categoryId})`);
      await tx.execute(sql`insert into ${contentCategories} (content_id, category_id) values ${sql.join(pairs, sql`, `)}`);
    }
  }
  if (fields.tagIds) {
    if (fields.tagIds.length) {
      const found = await tx.select({ id: tags.id }).from(tags)
        .where(and(inArray(tags.id, fields.tagIds), eq(tags.domain, projectDomain))).for("share");
      if (found.length !== fields.tagIds.length) throw new DraftFailure("INVALID_INPUT");
    }
    if (replace) await tx.delete(contentTags).where(eq(contentTags.contentId, id));
    if (fields.tagIds.length) {
      const pairs = fields.tagIds.map((tagId) => sql`(${id}, ${tagId})`);
      await tx.execute(sql`insert into ${contentTags} (content_id, tag_id) values ${sql.join(pairs, sql`, `)}`);
    }
  }
}

/** Internal OP-022 entry point of the shared Draft write layer. */
export async function createDraft(request: Request, db: NodePgDatabase, config: AuthConfig, input: unknown): Promise<SaveResult> {
  const auth = await authorizeDraft(request, db, config);
  if (!auth.ok) return { ok: false, code: auth.code };
  if (!record(input) || Object.keys(input).some((key) => key !== "kind" && key !== "domainFields") ||
    typeof input.kind !== "string" || !isAllowedContentKind(input.kind) || input.kind !== projectKind) {
    return { ok: false, code: "INVALID_INPUT" };
  }
  const fields = readDraftFields(input.domainFields);
  if (!fields) return { ok: false, code: "INVALID_INPUT" };

  try {
    return await db.transaction(async (tx) => {
      const { rows: [root] } = await tx.execute<{ id: string; lockVersion: number }>(sql`
        insert into ${contentItems} (kind, title, slug)
        values (${projectKind}, ${fields.title ?? null}, ${fields.slug ?? null})
        returning id, lock_version as "lockVersion"
      `);
      await tx.insert(projects).values({ id: root.id, summary: fields.summary, contribution: fields.contribution });
      await writeRelations(tx, root.id, fields, false);
      await recordSecurityAudit(tx, { action: "cms.draft_create", outcome: "success", actorRef: auth.actor.userId, targetRef: root.id });
      return { ok: true, ...root };
    });
  } catch (error) {
    return mapFailure(error);
  }
}

/** Internal OP-023 subset for Draft. Publication, restore and retries use later tasks. */
export async function updateDraft(request: Request, db: NodePgDatabase, config: AuthConfig, input: unknown): Promise<SaveResult> {
  const auth = await authorizeDraft(request, db, config);
  if (!auth.ok) return { ok: false, code: auth.code };
  if (!record(input) || Object.keys(input).some((key) => key !== "id" && key !== "lockVersion" && key !== "patch")) {
    return { ok: false, code: "INVALID_INPUT" };
  }
  const { id, lockVersion, patch } = input;
  if (!isId(id) || typeof lockVersion !== "number" || !Number.isInteger(lockVersion) ||
    lockVersion < 0 || lockVersion > latestWritableVersion) return { ok: false, code: "INVALID_INPUT" };
  const fields = readDraftFields(patch);
  if (!fields || !Object.keys(fields).length) return { ok: false, code: "INVALID_INPUT" };

  try {
    return await db.transaction(async (tx) => {
      const scope = and(eq(contentItems.id, id), eq(contentItems.kind, projectKind), eq(contentItems.publicationStatus, "draft"));
      const [root] = await tx.update(contentItems)
        .set({ title: fields.title, slug: fields.slug, updatedAt: sql`now()`, lockVersion: sql`${contentItems.lockVersion} + 1` })
        .where(and(scope, eq(contentItems.lockVersion, lockVersion)))
        .returning({ id: contentItems.id, lockVersion: contentItems.lockVersion });
      if (!root) {
        const [existing] = await tx.select({ id: contentItems.id }).from(contentItems).where(scope);
        throw new DraftFailure(existing ? "CONFLICT" : "NOT_FOUND");
      }
      if (fields.summary !== undefined || fields.contribution !== undefined) {
        await tx.update(projects).set({ summary: fields.summary, contribution: fields.contribution }).where(eq(projects.id, id));
      }
      await writeRelations(tx, id, fields, true);
      await recordSecurityAudit(tx, { action: "cms.draft_update", outcome: "success", actorRef: auth.actor.userId, targetRef: id });
      return { ok: true, ...root };
    });
  } catch (error) {
    return mapFailure(error);
  }
}
