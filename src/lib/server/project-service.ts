import "server-only";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import {
  categories,
  contentCategories,
  contentItems,
  contentMedia,
  contentTags,
  mediaAssets,
  projects,
  projectTechnologies,
  repositoryReferences,
  tags,
  websiteSettings,
} from "../../db/schema";
import {
  normalizeMultilineText,
  normalizeOptionalHttpUrl,
  normalizeOptionalUuid,
  normalizeSingleLineText,
  validateProjectDomainStatus,
  validateProjectPeriod,
  validateProjectTechnologies,
  validateRepositoryReferences,
  type ProjectDomainStatus,
} from "../project-validation";
import { extractMediaAssetIds, parseStoredRichText, validateRichTextInput } from "../rich-text";
import { recordSecurityAudit } from "./audit-log";
import type { AuthConfig } from "./auth-policy";
import { requireFullAdmin } from "./authorization";
import { runCmsMutation } from "./cms-idempotency";
import {
  authorizeCmsMutation,
  CmsFailure,
  isCmsId,
  isInputRecord,
  isWritableVersion,
  mapCmsFailure,
  syncEmbeddedMediaLinks,
  validateEmbeddedMedia,
  validateMediaAssetsForVisibility,
  validateProjectTaxonomy,
  type CmsSaveResult,
  type CmsTransaction,
} from "./cms-draft";
import {
  evaluateProtectedContentAccess,
  evaluatePublicContentAccess,
  type AccessChannel,
  type PublicationStatus,
  type Visibility,
} from "./content-policy";
import { getFeatureFlags } from "./feature-flags";

const SLUG_REGEX = /^[\p{L}\p{N}][\p{L}\p{N}._~-]*$/u;
const NO_STORE = { "Cache-Control": "private, no-store" };

export type AdminProjectListItem = {
  id: string;
  title: string | null;
  slug: string | null;
  summary: string | null;
  domainStatus: string | null;
  featured: boolean;
  publicationStatus: PublicationStatus;
  visibility: Visibility;
  lockVersion: number;
  updatedAt: string;
  publishedAt: string | null;
};

export type AdminProjectDetail = {
  id: string;
  kind: "project";
  slug: string | null;
  title: string | null;
  body: string | null;
  summary: string | null;
  contribution: string | null;
  team: string | null;
  aiAssistance: string | null;
  background: string | null;
  objective: string | null;
  method: string | null;
  startedOn: string | null;
  completedOn: string | null;
  domainStatus: string | null;
  documentation: string | null;
  demoUrl: string | null;
  downloadUrl: string | null;
  featured: boolean;
  coverMediaId: string | null;
  coverMedia: {
    id: string;
    originalName: string | null;
    mimeType: string;
    visibility: Visibility;
    distributionAllowed: boolean;
    verificationStatus: string;
  } | null;
  language: string | null;
  sortOrder: number | null;
  seoTitle: string | null;
  seoDescription: string | null;
  categoryIds: string[];
  tagIds: string[];
  technologies: Array<{ id: string; name: string; sortOrder: number }>;
  repositoryReferences: Array<{ id: string; url: string; label: string | null; source: string; sortOrder: number }>;
  mediaMimeById: Record<string, string>;
  publicationStatus: PublicationStatus;
  visibility: Visibility;
  lockVersion: number;
  updatedAt: string;
  publishedAt: string | null;
};

export type PublicProjectSummary = {
  slug: string;
  title: string;
  summary: string;
  contribution: string;
  aiAssistance: string | null;
  domainStatus: string | null;
  startedOn: string | null;
  completedOn: string | null;
  featured: boolean;
  coverMediaUrl: string | null;
  technologies: string[];
  publishedAt: string;
};

export type PublicProjectDetail = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  contribution: string;
  team: string | null;
  aiAssistance: string | null;
  background: string | null;
  objective: string | null;
  method: string | null;
  startedOn: string | null;
  completedOn: string | null;
  domainStatus: string | null;
  documentation: string | null;
  demoUrl: string | null;
  downloadUrl: string | null;
  featured: boolean;
  coverMediaUrl: string | null;
  body: string | null;
  mediaMimeById: Record<string, string>;
  technologies: string[];
  repositoryReferences: Array<{ url: string; label: string | null; source: string }>;
  publishedAt: string;
};

export type PublicRepositoryActivityItem = {
  projectSlug: string;
  projectTitle: string;
  projectSummary: string;
  url: string;
  label: string | null;
  source: string;
  publishedAt: string;
};

type ParsedProjectPatch = {
  title?: string | null;
  slug?: string | null;
  body?: string | null;
  language?: string | null;
  sortOrder?: number | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  summary?: string | null;
  contribution?: string | null;
  team?: string | null;
  aiAssistance?: string | null;
  background?: string | null;
  objective?: string | null;
  method?: string | null;
  startedOn?: string | null;
  completedOn?: string | null;
  domainStatus?: ProjectDomainStatus | null;
  documentation?: string | null;
  demoUrl?: string | null;
  downloadUrl?: string | null;
  featured?: boolean;
  coverMediaId?: string | null;
  categoryIds?: string[];
  tagIds?: string[];
  technologies?: Array<{ name: string; sortOrder: number }>;
  repositoryReferences?: Array<{ url: string; label: string | null; source: "manual"; sortOrder: number }>;
};

const ALLOWED_PROJECT_KEYS = new Set([
  "title",
  "slug",
  "body",
  "language",
  "sortOrder",
  "seoTitle",
  "seoDescription",
  "summary",
  "contribution",
  "team",
  "aiAssistance",
  "background",
  "objective",
  "method",
  "startedOn",
  "completedOn",
  "domainStatus",
  "documentation",
  "demoUrl",
  "downloadUrl",
  "featured",
  "coverMediaId",
  "categoryIds",
  "tagIds",
  "technologies",
  "repositoryReferences",
]);

function parseProjectPatch(raw: unknown): ParsedProjectPatch | undefined {
  if (!isInputRecord(raw)) return undefined;
  for (const key of Object.keys(raw)) {
    if (!ALLOWED_PROJECT_KEYS.has(key)) return undefined;
  }
  const patch: ParsedProjectPatch = {};

  if (Object.hasOwn(raw, "title")) {
    const r = normalizeSingleLineText(raw.title, 200);
    if (!r.ok) return undefined;
    patch.title = r.value;
  }
  if (Object.hasOwn(raw, "slug")) {
    const r = normalizeSingleLineText(raw.slug, 140);
    if (!r.ok) return undefined;
    if (r.value !== null && !SLUG_REGEX.test(r.value)) return undefined;
    patch.slug = r.value;
  }
  if (Object.hasOwn(raw, "body")) {
    const validatedBody = validateRichTextInput(raw.body);
    if (!validatedBody.ok) return undefined;
    patch.body = validatedBody.serialized;
  }
  if (Object.hasOwn(raw, "language")) {
    const r = normalizeSingleLineText(raw.language, 16);
    if (!r.ok) return undefined;
    patch.language = r.value;
  }
  if (Object.hasOwn(raw, "sortOrder")) {
    if (
      raw.sortOrder !== null &&
      (typeof raw.sortOrder !== "number" || !Number.isInteger(raw.sortOrder) || raw.sortOrder < 0)
    ) {
      return undefined;
    }
    patch.sortOrder = raw.sortOrder;
  }
  if (Object.hasOwn(raw, "seoTitle")) {
    const r = normalizeSingleLineText(raw.seoTitle, 160);
    if (!r.ok) return undefined;
    patch.seoTitle = r.value;
  }
  if (Object.hasOwn(raw, "seoDescription")) {
    const r = normalizeSingleLineText(raw.seoDescription, 320);
    if (!r.ok) return undefined;
    patch.seoDescription = r.value;
  }
  if (Object.hasOwn(raw, "summary")) {
    const r = normalizeMultilineText(raw.summary, 2000);
    if (!r.ok) return undefined;
    patch.summary = r.value;
  }
  if (Object.hasOwn(raw, "contribution")) {
    const r = normalizeMultilineText(raw.contribution, 4000);
    if (!r.ok) return undefined;
    patch.contribution = r.value;
  }
  if (Object.hasOwn(raw, "team")) {
    const r = normalizeMultilineText(raw.team, 2000);
    if (!r.ok) return undefined;
    patch.team = r.value;
  }
  if (Object.hasOwn(raw, "aiAssistance")) {
    const r = normalizeMultilineText(raw.aiAssistance, 2000);
    if (!r.ok) return undefined;
    patch.aiAssistance = r.value;
  }
  if (Object.hasOwn(raw, "background")) {
    const r = normalizeMultilineText(raw.background, 4000);
    if (!r.ok) return undefined;
    patch.background = r.value;
  }
  if (Object.hasOwn(raw, "objective")) {
    const r = normalizeMultilineText(raw.objective, 4000);
    if (!r.ok) return undefined;
    patch.objective = r.value;
  }
  if (Object.hasOwn(raw, "method")) {
    const r = normalizeMultilineText(raw.method, 4000);
    if (!r.ok) return undefined;
    patch.method = r.value;
  }
  if (Object.hasOwn(raw, "startedOn") || Object.hasOwn(raw, "completedOn")) {
    const period = validateProjectPeriod(raw.startedOn, raw.completedOn);
    if (!period.ok) return undefined;
    if (Object.hasOwn(raw, "startedOn")) patch.startedOn = period.startedOn;
    if (Object.hasOwn(raw, "completedOn")) patch.completedOn = period.completedOn;
  }
  if (Object.hasOwn(raw, "domainStatus")) {
    const r = validateProjectDomainStatus(raw.domainStatus);
    if (!r.ok) return undefined;
    patch.domainStatus = r.value;
  }
  if (Object.hasOwn(raw, "documentation")) {
    const r = normalizeMultilineText(raw.documentation, 8000);
    if (!r.ok) return undefined;
    patch.documentation = r.value;
  }
  if (Object.hasOwn(raw, "demoUrl")) {
    const r = normalizeOptionalHttpUrl(raw.demoUrl);
    if (!r.ok) return undefined;
    patch.demoUrl = r.value;
  }
  if (Object.hasOwn(raw, "downloadUrl")) {
    const r = normalizeOptionalHttpUrl(raw.downloadUrl);
    if (!r.ok) return undefined;
    patch.downloadUrl = r.value;
  }
  if (Object.hasOwn(raw, "featured")) {
    if (typeof raw.featured !== "boolean") return undefined;
    patch.featured = raw.featured;
  }
  if (Object.hasOwn(raw, "coverMediaId")) {
    const r = normalizeOptionalUuid(raw.coverMediaId);
    if (!r.ok) return undefined;
    patch.coverMediaId = r.value;
  }
  if (Object.hasOwn(raw, "categoryIds")) {
    if (
      !Array.isArray(raw.categoryIds) ||
      !raw.categoryIds.every(isCmsId) ||
      new Set(raw.categoryIds).size !== raw.categoryIds.length
    ) {
      return undefined;
    }
    patch.categoryIds = [...raw.categoryIds].sort();
  }
  if (Object.hasOwn(raw, "tagIds")) {
    if (
      !Array.isArray(raw.tagIds) ||
      !raw.tagIds.every(isCmsId) ||
      new Set(raw.tagIds).size !== raw.tagIds.length
    ) {
      return undefined;
    }
    patch.tagIds = [...raw.tagIds].sort();
  }
  if (Object.hasOwn(raw, "technologies")) {
    const r = validateProjectTechnologies(raw.technologies);
    if (!r.ok) return undefined;
    patch.technologies = r.items;
  }
  if (Object.hasOwn(raw, "repositoryReferences")) {
    const r = validateRepositoryReferences(raw.repositoryReferences);
    if (!r.ok) return undefined;
    patch.repositoryReferences = r.items;
  }
  return patch;
}

async function resolveAuthoritativeDistributionHold(db: NodePgDatabase): Promise<boolean> {
  try {
    const [row] = await db
      .select({ value: websiteSettings.value })
      .from(websiteSettings)
      .where(eq(websiteSettings.settingKey, "distribution_hold"))
      .limit(1);
    const active = row?.value?.active;
    return typeof active === "boolean" ? active : true;
  } catch {
    return true;
  }
}

async function syncCoverMediaLink(
  tx: CmsTransaction,
  projectId: string,
  coverMediaId: string | null,
  targetVisibility: Visibility,
) {
  await tx
    .delete(contentMedia)
    .where(and(eq(contentMedia.contentId, projectId), eq(contentMedia.purpose, "cover")));
  if (!coverMediaId) return;
  await validateMediaAssetsForVisibility(tx, [coverMediaId], targetVisibility);
  await tx.execute(
    sql`insert into ${contentMedia} (content_id, media_id, purpose, sort_order) values (${projectId}, ${coverMediaId}, ${"cover"}, 0)`,
  );
}

async function syncProjectTechnologies(
  tx: CmsTransaction,
  projectId: string,
  items: Array<{ name: string; sortOrder: number }>,
) {
  await tx.delete(projectTechnologies).where(eq(projectTechnologies.projectId, projectId));
  if (items.length === 0) return;
  const rows = items.map((item) => sql`(${projectId}, ${item.name}, ${item.sortOrder})`);
  await tx.execute(
    sql`insert into ${projectTechnologies} (project_id, name, sort_order) values ${sql.join(rows, sql`, `)}`,
  );
}

async function syncRepositoryReferences(
  tx: CmsTransaction,
  projectId: string,
  items: Array<{ url: string; label: string | null; source: "manual"; sortOrder: number }>,
) {
  await tx.delete(repositoryReferences).where(eq(repositoryReferences.projectId, projectId));
  if (items.length === 0) return;
  const rows = items.map(
    (item) => sql`(${projectId}, ${item.url}, ${item.label}, ${item.source}, ${item.sortOrder})`,
  );
  await tx.execute(
    sql`insert into ${repositoryReferences} (project_id, url, label, source, sort_order) values ${sql.join(rows, sql`, `)}`,
  );
}

async function syncTaxonomy(
  tx: CmsTransaction,
  id: string,
  patch: Pick<ParsedProjectPatch, "categoryIds" | "tagIds">,
  replace: boolean,
) {
  await validateProjectTaxonomy(tx, patch);
  if (patch.categoryIds) {
    if (replace) await tx.delete(contentCategories).where(eq(contentCategories.contentId, id));
    if (patch.categoryIds.length > 0) {
      await tx.insert(contentCategories).values(
        patch.categoryIds.map((categoryId) => ({ contentId: id, categoryId })),
      );
    }
  }
  if (patch.tagIds) {
    if (replace) await tx.delete(contentTags).where(eq(contentTags.contentId, id));
    if (patch.tagIds.length > 0) {
      await tx.insert(contentTags).values(
        patch.tagIds.map((tagId) => ({ contentId: id, tagId })),
      );
    }
  }
}

export async function listAdminProjects(db: NodePgDatabase): Promise<AdminProjectListItem[]> {
  const rows = await db
    .select({
      id: contentItems.id,
      title: contentItems.title,
      slug: contentItems.slug,
      summary: projects.summary,
      domainStatus: projects.domainStatus,
      featured: projects.featured,
      publicationStatus: contentItems.publicationStatus,
      visibility: contentItems.visibility,
      lockVersion: contentItems.lockVersion,
      updatedAt: contentItems.updatedAt,
      publishedAt: contentItems.publishedAt,
    })
    .from(contentItems)
    .innerJoin(projects, eq(projects.id, contentItems.id))
    .where(eq(contentItems.kind, "project"))
    .orderBy(desc(contentItems.updatedAt));

  return rows.map((row) => ({
    ...row,
    updatedAt: row.updatedAt.toISOString(),
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
  }));
}

export async function getAdminProjectDetail(
  db: NodePgDatabase,
  id: string,
): Promise<AdminProjectDetail | null> {
  if (!isCmsId(id)) return null;

  const [row] = await db
    .select({
      id: contentItems.id,
      slug: contentItems.slug,
      title: contentItems.title,
      body: contentItems.body,
      language: contentItems.language,
      sortOrder: contentItems.sortOrder,
      seoTitle: contentItems.seoTitle,
      seoDescription: contentItems.seoDescription,
      publicationStatus: contentItems.publicationStatus,
      visibility: contentItems.visibility,
      lockVersion: contentItems.lockVersion,
      updatedAt: contentItems.updatedAt,
      publishedAt: contentItems.publishedAt,
      summary: projects.summary,
      contribution: projects.contribution,
      team: projects.team,
      aiAssistance: projects.aiAssistance,
      background: projects.background,
      objective: projects.objective,
      method: projects.method,
      startedOn: projects.startedOn,
      completedOn: projects.completedOn,
      domainStatus: projects.domainStatus,
      documentation: projects.documentation,
      demoUrl: projects.demoUrl,
      downloadUrl: projects.downloadUrl,
      featured: projects.featured,
      coverMediaId: projects.coverMediaId,
    })
    .from(contentItems)
    .innerJoin(projects, eq(projects.id, contentItems.id))
    .where(and(eq(contentItems.id, id), eq(contentItems.kind, "project")))
    .limit(1);

  if (!row) return null;

  const [catRows, tagRows, techRows, repoRows] = await Promise.all([
    db.select({ categoryId: contentCategories.categoryId }).from(contentCategories).where(eq(contentCategories.contentId, id)),
    db.select({ tagId: contentTags.tagId }).from(contentTags).where(eq(contentTags.contentId, id)),
    db
      .select({ id: projectTechnologies.id, name: projectTechnologies.name, sortOrder: projectTechnologies.sortOrder })
      .from(projectTechnologies)
      .where(eq(projectTechnologies.projectId, id))
      .orderBy(asc(projectTechnologies.sortOrder), asc(projectTechnologies.name)),
    db
      .select({
        id: repositoryReferences.id,
        url: repositoryReferences.url,
        label: repositoryReferences.label,
        source: repositoryReferences.source,
        sortOrder: repositoryReferences.sortOrder,
      })
      .from(repositoryReferences)
      .where(eq(repositoryReferences.projectId, id))
      .orderBy(asc(repositoryReferences.sortOrder), asc(repositoryReferences.url)),
  ]);

  let coverMedia: AdminProjectDetail["coverMedia"] = null;
  if (row.coverMediaId) {
    const [media] = await db
      .select({
        id: mediaAssets.id,
        originalName: mediaAssets.originalName,
        mimeType: mediaAssets.mimeType,
        visibility: mediaAssets.visibility,
        distributionAllowed: mediaAssets.distributionAllowed,
        verificationStatus: mediaAssets.verificationStatus,
      })
      .from(mediaAssets)
      .where(eq(mediaAssets.id, row.coverMediaId))
      .limit(1);
    if (media) coverMedia = media;
  }

  const assetIds = extractMediaAssetIds(parseStoredRichText(row.body));
  const mediaMimeById: Record<string, string> = {};
  if (assetIds.length > 0) {
    const mediaRows = await db
      .select({ id: mediaAssets.id, mimeType: mediaAssets.mimeType })
      .from(mediaAssets)
      .where(inArray(mediaAssets.id, assetIds));
    for (const m of mediaRows) mediaMimeById[m.id] = m.mimeType;
  }

  return {
    id: row.id,
    kind: "project",
    slug: row.slug,
    title: row.title,
    body: row.body,
    summary: row.summary,
    contribution: row.contribution,
    team: row.team,
    aiAssistance: row.aiAssistance,
    background: row.background,
    objective: row.objective,
    method: row.method,
    startedOn: row.startedOn,
    completedOn: row.completedOn,
    domainStatus: row.domainStatus,
    documentation: row.documentation,
    demoUrl: row.demoUrl,
    downloadUrl: row.downloadUrl,
    featured: row.featured,
    coverMediaId: row.coverMediaId,
    coverMedia,
    language: row.language,
    sortOrder: row.sortOrder,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    categoryIds: catRows.map((c) => c.categoryId),
    tagIds: tagRows.map((t) => t.tagId),
    technologies: techRows,
    repositoryReferences: repoRows,
    mediaMimeById,
    publicationStatus: row.publicationStatus,
    visibility: row.visibility,
    lockVersion: row.lockVersion,
    updatedAt: row.updatedAt.toISOString(),
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
  };
}

export async function listPortfolioTaxonomy(db: NodePgDatabase) {
  const [catRows, tagRows] = await Promise.all([
    db.select({ id: categories.id, name: categories.name }).from(categories).where(eq(categories.domain, "portfolio")).orderBy(asc(categories.name)),
    db.select({ id: tags.id, name: tags.name }).from(tags).where(eq(tags.domain, "portfolio")).orderBy(asc(tags.name)),
  ]);
  return { categories: catRows, tags: tagRows };
}

export async function createProjectDraft(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
  input: unknown,
): Promise<CmsSaveResult> {
  const auth = await authorizeCmsMutation(request, db, config);
  if (!auth.ok) return { ok: false, code: auth.code };
  if (!isInputRecord(input)) return { ok: false, code: "INVALID_INPUT" };

  const { idempotencyKey, ...rawPatch } = input;
  const patch = parseProjectPatch(rawPatch);
  if (!patch) return { ok: false, code: "INVALID_INPUT" };

  try {
    const result = await runCmsMutation(
      db,
      {
        operation: "project.create",
        key: idempotencyKey,
        actorRef: auth.actor.userId,
        input: { kind: "project", fields: patch },
      },
      async (tx) => {
        const insertedRoot = await tx.execute<{ id: string; lock_version: number }>(
          sql`insert into ${contentItems} (kind, title, slug, body) values (${"project"}, ${patch.title ?? null}, ${patch.slug ?? null}, ${patch.body ?? null}) returning id, lock_version`,
        );
        const root = {
          id: insertedRoot.rows[0]!.id,
          lockVersion: insertedRoot.rows[0]!.lock_version,
        };

        await tx.insert(projects).values({
          id: root.id,
          summary: patch.summary ?? null,
          contribution: patch.contribution ?? null,
          team: patch.team ?? null,
          aiAssistance: patch.aiAssistance ?? null,
          background: patch.background ?? null,
          objective: patch.objective ?? null,
          method: patch.method ?? null,
          startedOn: patch.startedOn ?? null,
          completedOn: patch.completedOn ?? null,
          domainStatus: patch.domainStatus ?? null,
          documentation: patch.documentation ?? null,
          demoUrl: patch.demoUrl ?? null,
          downloadUrl: patch.downloadUrl ?? null,
          featured: patch.featured ?? false,
          coverMediaId: patch.coverMediaId ?? null,
        });

        await syncTaxonomy(tx, root.id, patch, false);
        if (patch.body !== undefined) {
          const assetIds = await validateEmbeddedMedia(tx, patch.body, "private");
          await syncEmbeddedMediaLinks(tx, root.id, assetIds, false, null);
        }
        if (patch.coverMediaId) {
          await syncCoverMediaLink(tx, root.id, patch.coverMediaId, "private");
        }
        if (patch.technologies) {
          await syncProjectTechnologies(tx, root.id, patch.technologies);
        }
        if (patch.repositoryReferences) {
          await syncRepositoryReferences(tx, root.id, patch.repositoryReferences);
        }

        await recordSecurityAudit(tx, {
          action: "cms.draft_create",
          outcome: "success",
          actorRef: auth.actor.userId,
          targetRef: root.id,
          metadata: {
            kind: "project",
            fields: Object.keys(patch).sort(),
          },
        });

        return root;
      },
    );
    return { ok: true, ...result };
  } catch (error) {
    return mapCmsFailure(error);
  }
}

export async function updateProjectDraft(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
  id: unknown,
  input: unknown,
): Promise<CmsSaveResult> {
  const auth = await authorizeCmsMutation(request, db, config);
  if (!auth.ok) return { ok: false, code: auth.code };
  if (!isCmsId(id) || !isInputRecord(input)) return { ok: false, code: "INVALID_INPUT" };

  const { lockVersion, idempotencyKey, ...rawPatch } = input;
  if (!isWritableVersion(lockVersion)) return { ok: false, code: "INVALID_INPUT" };

  const patch = parseProjectPatch(rawPatch);
  if (!patch || Object.keys(patch).length === 0) return { ok: false, code: "INVALID_INPUT" };

  try {
    const result = await runCmsMutation(
      db,
      {
        operation: "project.update",
        key: idempotencyKey,
        actorRef: auth.actor.userId,
        input: { id, lockVersion, fields: patch },
      },
      async (tx) => {
        const scope = and(
          eq(contentItems.id, id),
          eq(contentItems.kind, "project"),
          eq(contentItems.publicationStatus, "draft"),
        );
        const [existing] = await tx
          .select({
            id: contentItems.id,
            lockVersion: contentItems.lockVersion,
            visibility: contentItems.visibility,
            body: contentItems.body,
          })
          .from(contentItems)
          .where(scope)
          .for("update");
        if (!existing) throw new CmsFailure("NOT_FOUND");
        if (existing.lockVersion !== lockVersion) throw new CmsFailure("CONFLICT");

        const [existingSubtype] = await tx
          .select({
            startedOn: projects.startedOn,
            completedOn: projects.completedOn,
          })
          .from(projects)
          .where(eq(projects.id, id))
          .for("update");
        if (!existingSubtype) throw new CmsFailure("NOT_FOUND");

        const effectiveStart = Object.hasOwn(patch, "startedOn") ? patch.startedOn : existingSubtype.startedOn;
        const effectiveEnd = Object.hasOwn(patch, "completedOn") ? patch.completedOn : existingSubtype.completedOn;
        if (effectiveStart && effectiveEnd && effectiveEnd < effectiveStart) {
          throw new CmsFailure("INVALID_INPUT");
        }

        await syncTaxonomy(tx, id, patch, true);
        if (patch.body !== undefined) {
          const assetIds = await validateEmbeddedMedia(tx, patch.body, existing.visibility);
          await syncEmbeddedMediaLinks(tx, id, assetIds, true, existing.body);
        }
        if (Object.hasOwn(patch, "coverMediaId")) {
          await syncCoverMediaLink(tx, id, patch.coverMediaId ?? null, existing.visibility);
        }
        if (patch.technologies !== undefined) {
          await syncProjectTechnologies(tx, id, patch.technologies);
        }
        if (patch.repositoryReferences !== undefined) {
          await syncRepositoryReferences(tx, id, patch.repositoryReferences);
        }

        const subtypeUpdates: Partial<typeof projects.$inferInsert> = {};
        if (Object.hasOwn(patch, "summary")) subtypeUpdates.summary = patch.summary;
        if (Object.hasOwn(patch, "contribution")) subtypeUpdates.contribution = patch.contribution;
        if (Object.hasOwn(patch, "team")) subtypeUpdates.team = patch.team;
        if (Object.hasOwn(patch, "aiAssistance")) subtypeUpdates.aiAssistance = patch.aiAssistance;
        if (Object.hasOwn(patch, "background")) subtypeUpdates.background = patch.background;
        if (Object.hasOwn(patch, "objective")) subtypeUpdates.objective = patch.objective;
        if (Object.hasOwn(patch, "method")) subtypeUpdates.method = patch.method;
        if (Object.hasOwn(patch, "startedOn")) subtypeUpdates.startedOn = patch.startedOn;
        if (Object.hasOwn(patch, "completedOn")) subtypeUpdates.completedOn = patch.completedOn;
        if (Object.hasOwn(patch, "domainStatus")) subtypeUpdates.domainStatus = patch.domainStatus;
        if (Object.hasOwn(patch, "documentation")) subtypeUpdates.documentation = patch.documentation;
        if (Object.hasOwn(patch, "demoUrl")) subtypeUpdates.demoUrl = patch.demoUrl;
        if (Object.hasOwn(patch, "downloadUrl")) subtypeUpdates.downloadUrl = patch.downloadUrl;
        if (Object.hasOwn(patch, "featured")) subtypeUpdates.featured = patch.featured;
        if (Object.hasOwn(patch, "coverMediaId")) subtypeUpdates.coverMediaId = patch.coverMediaId;

        if (Object.keys(subtypeUpdates).length > 0) {
          await tx.update(projects).set(subtypeUpdates).where(eq(projects.id, id));
        }

        const [saved] = await tx
          .update(contentItems)
          .set({
            title: Object.hasOwn(patch, "title") ? patch.title : undefined,
            slug: Object.hasOwn(patch, "slug") ? patch.slug : undefined,
            body: Object.hasOwn(patch, "body") ? patch.body : undefined,
            updatedAt: sql`now()`,
            lockVersion: sql`${contentItems.lockVersion} + 1`,
          })
          .where(and(scope, eq(contentItems.lockVersion, lockVersion)))
          .returning({ id: contentItems.id, lockVersion: contentItems.lockVersion });

        if (!saved) throw new CmsFailure("CONFLICT");

        await recordSecurityAudit(tx, {
          action: "cms.draft_update",
          outcome: "success",
          actorRef: auth.actor.userId,
          targetRef: id,
          metadata: {
            kind: "project",
            fields: Object.keys(patch).sort(),
          },
        });

        return saved;
      },
    );
    return { ok: true, ...result };
  } catch (error) {
    return mapCmsFailure(error);
  }
}

export async function previewAdminProject(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
  id: unknown,
): Promise<Response> {
  const auth = await requireFullAdmin(request.headers, db, config);
  if (!auth.ok) return Response.json({ error: auth.code }, { status: auth.status, headers: NO_STORE });
  if (!isCmsId(id)) return Response.json({ error: "INVALID_INPUT" }, { status: 400, headers: NO_STORE });
  try {
    const detail = await getAdminProjectDetail(db, id);
    if (
      !detail ||
      !evaluateProtectedContentAccess(auth.actor, {
        kind: "project",
        publicationStatus: detail.publicationStatus,
      }).allowed
    ) {
      return Response.json({ error: "NOT_FOUND" }, { status: 404, headers: NO_STORE });
    }
    return Response.json(detail, { headers: NO_STORE });
  } catch {
    return Response.json({ error: "UPSTREAM_UNAVAILABLE" }, { status: 503, headers: NO_STORE });
  }
}

export async function listPublicProjects(
  db: NodePgDatabase,
): Promise<{ enabled: boolean; items: PublicProjectSummary[] }> {
  const flags = await getFeatureFlags(db);
  if (!flags.public_projects) {
    return { enabled: false, items: [] };
  }
  const distributionHold = await resolveAuthoritativeDistributionHold(db);
  if (distributionHold) {
    return { enabled: true, items: [] };
  }

  const rows = await db
    .select({
      id: contentItems.id,
      slug: contentItems.slug,
      title: contentItems.title,
      publishedAt: contentItems.publishedAt,
      visibility: contentItems.visibility,
      summary: projects.summary,
      contribution: projects.contribution,
      aiAssistance: projects.aiAssistance,
      domainStatus: projects.domainStatus,
      startedOn: projects.startedOn,
      completedOn: projects.completedOn,
      featured: projects.featured,
      coverMediaId: projects.coverMediaId,
    })
    .from(contentItems)
    .innerJoin(projects, eq(projects.id, contentItems.id))
    .where(
      and(
        eq(contentItems.kind, "project"),
        eq(contentItems.publicationStatus, "published"),
        eq(contentItems.visibility, "public"),
      ),
    )
    .orderBy(desc(projects.featured), desc(contentItems.publishedAt));

  const eligible = rows.filter(
    (row) =>
      row.slug &&
      row.title?.trim() &&
      row.summary?.trim() &&
      row.contribution?.trim() &&
      row.publishedAt &&
      evaluatePublicContentAccess(
        {
          id: row.id,
          kind: "project",
          publicationStatus: "published",
          visibility: row.visibility,
          distributionHold,
        },
        "discovery",
        { directContextValid: false },
      ).allowed,
  );

  if (eligible.length === 0) return { enabled: true, items: [] };

  const projectIds = eligible.map((r) => r.id);
  const coverIds = eligible.map((r) => r.coverMediaId).filter((v): v is string => Boolean(v));

  const [techRows, coverRows] = await Promise.all([
    db
      .select({
        projectId: projectTechnologies.projectId,
        name: projectTechnologies.name,
        sortOrder: projectTechnologies.sortOrder,
      })
      .from(projectTechnologies)
      .where(inArray(projectTechnologies.projectId, projectIds))
      .orderBy(asc(projectTechnologies.sortOrder), asc(projectTechnologies.name)),
    coverIds.length > 0
      ? db
          .select({
            id: mediaAssets.id,
            visibility: mediaAssets.visibility,
            distributionAllowed: mediaAssets.distributionAllowed,
            verificationStatus: mediaAssets.verificationStatus,
          })
          .from(mediaAssets)
          .where(inArray(mediaAssets.id, coverIds))
      : Promise.resolve([]),
  ]);

  const techsByProject = new Map<string, string[]>();
  for (const t of techRows) {
    const list = techsByProject.get(t.projectId) ?? [];
    list.push(t.name);
    techsByProject.set(t.projectId, list);
  }
  const permittedCovers = new Set(
    coverRows
      .filter((m) => m.verificationStatus === "verified" && m.distributionAllowed && m.visibility !== "private")
      .map((m) => m.id),
  );

  return {
    enabled: true,
    items: eligible.map((row) => ({
      slug: row.slug!,
      title: row.title!,
      summary: row.summary!,
      contribution: row.contribution!,
      aiAssistance: row.aiAssistance,
      domainStatus: row.domainStatus,
      startedOn: row.startedOn,
      completedOn: row.completedOn,
      featured: row.featured,
      coverMediaUrl:
        row.coverMediaId && permittedCovers.has(row.coverMediaId)
          ? `/api/media/${row.coverMediaId}?contentId=${row.id}`
          : null,
      technologies: techsByProject.get(row.id) ?? [],
      publishedAt: row.publishedAt!.toISOString(),
    })),
  };
}

export async function getPublicProjectBySlug(
  db: NodePgDatabase,
  slug: unknown,
  channel: AccessChannel,
  options?: { directContextValid?: boolean },
): Promise<PublicProjectDetail | null> {
  if (typeof slug !== "string" || !SLUG_REGEX.test(slug)) return null;
  const flags = await getFeatureFlags(db);
  if (!flags.public_projects) return null;

  const distributionHold = await resolveAuthoritativeDistributionHold(db);
  if (distributionHold) return null;

  const [row] = await db
    .select({
      id: contentItems.id,
      slug: contentItems.slug,
      title: contentItems.title,
      body: contentItems.body,
      publishedAt: contentItems.publishedAt,
      visibility: contentItems.visibility,
      summary: projects.summary,
      contribution: projects.contribution,
      team: projects.team,
      aiAssistance: projects.aiAssistance,
      background: projects.background,
      objective: projects.objective,
      method: projects.method,
      startedOn: projects.startedOn,
      completedOn: projects.completedOn,
      domainStatus: projects.domainStatus,
      documentation: projects.documentation,
      demoUrl: projects.demoUrl,
      downloadUrl: projects.downloadUrl,
      featured: projects.featured,
      coverMediaId: projects.coverMediaId,
    })
    .from(contentItems)
    .innerJoin(projects, eq(projects.id, contentItems.id))
    .where(
      and(
        eq(contentItems.kind, "project"),
        eq(contentItems.slug, slug),
        eq(contentItems.publicationStatus, "published"),
        inArray(contentItems.visibility, channel === "direct" ? ["public", "unlisted"] : ["public"]),
      ),
    )
    .limit(1);

  if (
    !row ||
    !row.slug ||
    !row.title?.trim() ||
    !row.summary?.trim() ||
    !row.contribution?.trim() ||
    !row.publishedAt ||
    !evaluatePublicContentAccess(
      {
        id: row.id,
        kind: "project",
        publicationStatus: "published",
        visibility: row.visibility,
        distributionHold,
      },
      channel,
      { directContextValid: options?.directContextValid ?? channel === "direct" },
    ).allowed
  ) {
    return null;
  }

  const embeddedAssetIds = extractMediaAssetIds(parseStoredRichText(row.body));
  const mediaIdsToCheck = [...new Set([...(row.coverMediaId ? [row.coverMediaId] : []), ...embeddedAssetIds])];

  const [techRows, repoRows, mediaRows] = await Promise.all([
    db
      .select({ name: projectTechnologies.name })
      .from(projectTechnologies)
      .where(eq(projectTechnologies.projectId, row.id))
      .orderBy(asc(projectTechnologies.sortOrder), asc(projectTechnologies.name)),
    db
      .select({
        url: repositoryReferences.url,
        label: repositoryReferences.label,
        source: repositoryReferences.source,
      })
      .from(repositoryReferences)
      .where(eq(repositoryReferences.projectId, row.id))
      .orderBy(asc(repositoryReferences.sortOrder), asc(repositoryReferences.url)),
    mediaIdsToCheck.length > 0
      ? db
          .select({
            id: mediaAssets.id,
            mimeType: mediaAssets.mimeType,
            visibility: mediaAssets.visibility,
            distributionAllowed: mediaAssets.distributionAllowed,
            verificationStatus: mediaAssets.verificationStatus,
          })
          .from(mediaAssets)
          .where(inArray(mediaAssets.id, mediaIdsToCheck))
      : Promise.resolve([]),
  ]);

  const permittedMedia = new Map<string, string>();
  for (const m of mediaRows) {
    if (m.verificationStatus === "verified" && m.distributionAllowed && m.visibility !== "private") {
      permittedMedia.set(m.id, m.mimeType);
    }
  }

  const mediaMimeById: Record<string, string> = {};
  for (const assetId of embeddedAssetIds) {
    const mime = permittedMedia.get(assetId);
    if (mime) mediaMimeById[assetId] = mime;
  }

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    contribution: row.contribution,
    team: row.team,
    aiAssistance: row.aiAssistance,
    background: row.background,
    objective: row.objective,
    method: row.method,
    startedOn: row.startedOn,
    completedOn: row.completedOn,
    domainStatus: row.domainStatus,
    documentation: row.documentation,
    demoUrl: row.demoUrl,
    downloadUrl: row.downloadUrl,
    featured: row.featured,
    coverMediaUrl:
      row.coverMediaId && permittedMedia.has(row.coverMediaId)
        ? `/api/media/${row.coverMediaId}?contentId=${row.id}`
        : null,
    body: row.body,
    mediaMimeById,
    technologies: techRows.map((t) => t.name),
    repositoryReferences: repoRows,
    publishedAt: row.publishedAt.toISOString(),
  };
}

export async function listPublicRepositoryReferences(
  db: NodePgDatabase,
): Promise<{ enabled: boolean; items: PublicRepositoryActivityItem[] }> {
  const flags = await getFeatureFlags(db);
  if (!flags.public_projects) {
    return { enabled: false, items: [] };
  }
  const distributionHold = await resolveAuthoritativeDistributionHold(db);
  if (distributionHold) {
    return { enabled: true, items: [] };
  }

  const rows = await db
    .select({
      id: contentItems.id,
      slug: contentItems.slug,
      title: contentItems.title,
      publishedAt: contentItems.publishedAt,
      visibility: contentItems.visibility,
      summary: projects.summary,
      contribution: projects.contribution,
      url: repositoryReferences.url,
      label: repositoryReferences.label,
      source: repositoryReferences.source,
    })
    .from(repositoryReferences)
    .innerJoin(projects, eq(projects.id, repositoryReferences.projectId))
    .innerJoin(contentItems, eq(contentItems.id, projects.id))
    .where(
      and(
        eq(contentItems.kind, "project"),
        eq(contentItems.publicationStatus, "published"),
        eq(contentItems.visibility, "public"),
      ),
    )
    .orderBy(desc(contentItems.publishedAt), asc(repositoryReferences.sortOrder));

  const items: PublicRepositoryActivityItem[] = [];
  for (const row of rows) {
    if (
      !row.slug ||
      !row.title?.trim() ||
      !row.summary?.trim() ||
      !row.contribution?.trim() ||
      !row.publishedAt ||
      !evaluatePublicContentAccess(
        {
          id: row.id,
          kind: "project",
          publicationStatus: "published",
          visibility: row.visibility,
          distributionHold,
        },
        "discovery",
        { directContextValid: false },
      ).allowed
    ) {
      continue;
    }
    items.push({
      projectSlug: row.slug,
      projectTitle: row.title,
      projectSummary: row.summary,
      url: row.url,
      label: row.label,
      source: row.source,
      publishedAt: row.publishedAt.toISOString(),
    });
  }

  return { enabled: true, items };
}
