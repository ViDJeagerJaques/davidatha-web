import { sql } from "drizzle-orm";
import { bigint, boolean, check, date, foreignKey, index, integer, jsonb, pgEnum, pgTable, primaryKey, text, timestamp, unique, uniqueIndex, uuid, type AnyPgColumn } from "drizzle-orm/pg-core";
import { PUBLICATION_STATUSES, VISIBILITIES } from "../lib/server/content-policy.ts";

export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  domain: text("domain").notNull(),
  parentId: uuid("parent_id").references((): AnyPgColumn => categories.id, { onDelete: "restrict" }),
}, (table) => [unique("categories_domain_name_unique").on(table.domain, table.name), index("categories_parent_id_idx").on(table.parentId), check("categories_name_nonblank", sql`length(trim(${table.name})) > 0`)]);

export const tags = pgTable("tags", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  domain: text("domain").notNull(),
}, (table) => [unique("tags_domain_name_unique").on(table.domain, table.name), check("tags_name_nonblank", sql`length(trim(${table.name})) > 0`)]);

export const publicationStatus = pgEnum("publication_status", PUBLICATION_STATUSES);
export const visibility = pgEnum("visibility", VISIBILITIES);

export const contentItems = pgTable("content_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  kind: text("kind").notNull(),
  slug: text("slug"),
  title: text("title"),
  body: text("body"),
  publicationStatus: publicationStatus("publication_status").default("draft").notNull(),
  visibility: visibility("visibility").default("private").notNull(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
  trashedAt: timestamp("trashed_at", { withTimezone: true }),
  language: text("language"),
  sortOrder: integer("sort_order"),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  lockVersion: integer("lock_version").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  // The reverse FK is added in SQL because Drizzle Kit does not express DEFERRABLE.
  projectRef: uuid("project_ref").generatedAlwaysAs(sql`case when kind = 'project' then id end`),
  profileRef: uuid("profile_ref").generatedAlwaysAs(sql`case when kind = 'profile' then id end`),
  nowActivityRef: uuid("now_activity_ref").generatedAlwaysAs(sql`case when kind = 'now_activity' then id end`),
}, (table) => [
  unique("content_items_id_kind_unique").on(table.id, table.kind),
  uniqueIndex("content_items_kind_slug_unique").on(table.kind, table.slug).where(sql`${table.slug} is not null`),
  index("content_items_publication_visibility_kind_idx").on(table.publicationStatus, table.visibility, table.kind),
  index("content_items_scheduled_at_idx").on(table.scheduledAt),
  index("content_items_project_ref_idx").on(table.projectRef),
  index("content_items_profile_ref_idx").on(table.profileRef),
  index("content_items_now_activity_ref_idx").on(table.nowActivityRef),
  check("content_items_supported_kind", sql`${table.kind} in ('project', 'profile', 'now_activity')`),
  check("content_items_lock_version_nonnegative", sql`${table.lockVersion} >= 0`),
  check("content_items_sort_order_nonnegative", sql`${table.sortOrder} >= 0`),
  check("content_items_status_timestamps", sql`
    (${table.publicationStatus} <> 'published' or ${table.publishedAt} is not null) and
    (${table.publicationStatus} <> 'scheduled' or ${table.scheduledAt} is not null) and
    (${table.publicationStatus} <> 'trash' or ${table.trashedAt} is not null)
  `),
]);

export const projects = pgTable("projects", {
  id: uuid("id").primaryKey(),
  summary: text("summary"),
  contribution: text("contribution"),
  team: text("team"),
  aiAssistance: text("ai_assistance"),
  background: text("background"),
  objective: text("objective"),
  method: text("method"),
  startedOn: date("started_on", { mode: "string" }),
  completedOn: date("completed_on", { mode: "string" }),
  domainStatus: text("domain_status"),
  documentation: text("documentation"),
  demoUrl: text("demo_url"),
  downloadUrl: text("download_url"),
  featured: boolean("featured").default(false).notNull(),
  coverMediaId: uuid("cover_media_id").references((): AnyPgColumn => mediaAssets.id, { onDelete: "restrict" }),
  rootKind: text("root_kind").generatedAlwaysAs(sql`'project'::text`).notNull(),
}, (table) => [
  foreignKey({
    name: "projects_matching_root_fk",
    columns: [table.id, table.rootKind],
    foreignColumns: [contentItems.id, contentItems.kind],
  }).onDelete("restrict").onUpdate("restrict"),
  index("projects_cover_media_idx").on(table.coverMediaId),
  check(
    "projects_period_order",
    sql`${table.startedOn} is null or ${table.completedOn} is null or ${table.completedOn} >= ${table.startedOn}`,
  ),
]);

export const projectTechnologies = pgTable("project_technologies", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "restrict" }),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
}, (table) => [
  unique("project_technologies_project_name_unique").on(table.projectId, table.name),
  index("project_technologies_project_idx").on(table.projectId),
  check("project_technologies_name_nonblank", sql`length(trim(${table.name})) > 0`),
  check("project_technologies_sort_order_nonnegative", sql`${table.sortOrder} >= 0`),
]);

export const repositoryReferences = pgTable("repository_references", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "restrict" }),
  url: text("url").notNull(),
  label: text("label"),
  source: text("source").default("manual").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
}, (table) => [
  unique("repository_references_project_url_unique").on(table.projectId, table.url),
  index("repository_references_project_idx").on(table.projectId),
  check("repository_references_url_nonblank", sql`length(trim(${table.url})) > 0`),
  check("repository_references_source_nonblank", sql`length(trim(${table.source})) > 0`),
  check("repository_references_sort_order_nonnegative", sql`${table.sortOrder} >= 0`),
]);

export const contentCategories = pgTable("content_categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  contentId: uuid("content_id").notNull().references(() => contentItems.id, { onDelete: "restrict" }),
  categoryId: uuid("category_id").notNull().references(() => categories.id, { onDelete: "restrict" }),
}, (table) => [
  unique("content_categories_pair_unique").on(table.contentId, table.categoryId),
  index("content_categories_category_idx").on(table.categoryId),
]);

export const contentTags = pgTable("content_tags", {
  id: uuid("id").defaultRandom().primaryKey(),
  contentId: uuid("content_id").notNull().references(() => contentItems.id, { onDelete: "restrict" }),
  tagId: uuid("tag_id").notNull().references(() => tags.id, { onDelete: "restrict" }),
}, (table) => [
  unique("content_tags_pair_unique").on(table.contentId, table.tagId),
  index("content_tags_tag_idx").on(table.tagId),
]);

export const websiteSettings = pgTable("website_settings", {
  id: uuid("id").defaultRandom().primaryKey(),
  settingKey: text("setting_key").notNull().unique(),
  value: jsonb("value").$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  actorRef: text("actor_ref"),
  action: text("action").notNull(),
  targetRef: text("target_ref"),
  requestId: text("request_id"),
  outcome: text("outcome").notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("audit_logs_created_at_idx").on(table.createdAt),
  check("audit_logs_outcome_check", sql`${table.outcome} in ('success', 'failure')`),
]);

export const cmsMutationResults = pgTable("cms_mutation_results", {
  operation: text("operation").notNull(),
  keyDigest: text("key_digest").notNull(),
  actorRef: text("actor_ref").notNull(),
  fingerprint: text("fingerprint").notNull(),
  resultId: uuid("result_id").notNull(),
  resultVersion: integer("result_version").notNull(),
  issuedAt: timestamp("issued_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  primaryKey({ columns: [table.operation, table.keyDigest] }),
  index("cms_mutation_results_created_at_idx").on(table.createdAt),
  check("cms_mutation_results_key_digest_format", sql`${table.keyDigest} ~ '^[0-9a-f]{64}$'`),
  check("cms_mutation_results_fingerprint_format", sql`${table.fingerprint} ~ '^[0-9a-f]{64}$'`),
  check("cms_mutation_results_version_nonnegative", sql`${table.resultVersion} >= 0`),
  check("cms_mutation_results_scope_nonblank", sql`length(${table.operation}) > 0 and length(${table.actorRef}) > 0`),
]);

export const mediaAssets = pgTable("media_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  stagingKey: text("staging_key").notNull().unique(),
  objectKey: text("object_key").unique(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: bigint("size_bytes", { mode: "number" }).notNull(),
  reservedBytes: bigint("reserved_bytes", { mode: "number" }).default(0).notNull(),
  sha256: text("sha256"),
  visibility: visibility("visibility").default("private").notNull(),
  distributionAllowed: boolean("distribution_allowed").default(false).notNull(),
  verificationStatus: text("verification_status").default("pending").notNull(),
  grantExpiresAt: timestamp("grant_expires_at", { withTimezone: true }).notNull(),
  originalName: text("original_name"),
  lockVersion: integer("lock_version").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("media_assets_status_distribution_idx").on(table.verificationStatus, table.distributionAllowed),
  index("media_assets_grant_expires_idx").on(table.grantExpiresAt),
  check("media_assets_mime_type_check", sql`${table.mimeType} in ('image/png', 'image/jpeg', 'image/webp', 'application/pdf')`),
  check("media_assets_size_bytes_positive", sql`${table.sizeBytes} > 0`),
  check("media_assets_reserved_bytes_nonnegative", sql`${table.reservedBytes} >= 0`),
  check("media_assets_sha256_format", sql`${table.sha256} is null or ${table.sha256} ~ '^[0-9a-f]{64}$'`),
  check("media_assets_verification_status_check", sql`${table.verificationStatus} in ('pending', 'verified', 'rejected', 'orphan')`),
  check("media_assets_lock_version_nonnegative", sql`${table.lockVersion} >= 0`),
  check(
    "media_assets_verified_requires_final",
    sql`${table.verificationStatus} <> 'verified' or (${table.objectKey} is not null and ${table.sha256} is not null and ${table.reservedBytes} = 0)`,
  ),
]);

export const contentMedia = pgTable("content_media", {
  id: uuid("id").defaultRandom().primaryKey(),
  contentId: uuid("content_id").notNull().references(() => contentItems.id, { onDelete: "restrict" }),
  mediaId: uuid("media_id").notNull().references(() => mediaAssets.id, { onDelete: "restrict" }),
  purpose: text("purpose").notNull(),
  sortOrder: integer("sort_order"),
}, (table) => [
  unique("content_media_pair_purpose_unique").on(table.contentId, table.mediaId, table.purpose),
  index("content_media_content_id_idx").on(table.contentId),
  index("content_media_media_id_idx").on(table.mediaId),
  check("content_media_purpose_check", sql`${table.purpose} in ('cover', 'gallery', 'attachment', 'avatar')`),
  check("content_media_sort_order_nonnegative", sql`${table.sortOrder} is null or ${table.sortOrder} >= 0`),
]);

export const mediaUsageBuckets = pgTable("media_usage_buckets", {
  scopeKey: text("scope_key").primaryKey(),
  usedBytes: bigint("used_bytes", { mode: "number" }).default(0).notNull(),
  reservedBytes: bigint("reserved_bytes", { mode: "number" }).default(0).notNull(),
  classAOps: integer("class_a_ops").default(0).notNull(),
  classBOps: integer("class_b_ops").default(0).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  check("media_usage_buckets_scope_nonblank", sql`length(trim(${table.scopeKey})) > 0`),
  check("media_usage_buckets_used_nonnegative", sql`${table.usedBytes} >= 0`),
  check("media_usage_buckets_reserved_nonnegative", sql`${table.reservedBytes} >= 0`),
  check("media_usage_buckets_class_a_nonnegative", sql`${table.classAOps} >= 0`),
  check("media_usage_buckets_class_b_nonnegative", sql`${table.classBOps} >= 0`),
]);

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(),
  headline: text("headline"),
  bio: text("bio"),
  photoId: uuid("photo_id").references(() => mediaAssets.id, { onDelete: "restrict" }),
  cvMediaId: uuid("cv_media_id").references(() => mediaAssets.id, { onDelete: "restrict" }),
  rootKind: text("root_kind").generatedAlwaysAs(sql`'profile'::text`).notNull(),
}, (table) => [
  foreignKey({
    name: "profiles_matching_root_fk",
    columns: [table.id, table.rootKind],
    foreignColumns: [contentItems.id, contentItems.kind],
  }).onDelete("restrict").onUpdate("restrict"),
  index("profiles_photo_id_idx").on(table.photoId),
  index("profiles_cv_media_id_idx").on(table.cvMediaId),
]);

export const nowActivities = pgTable("now_activities", {
  id: uuid("id").primaryKey(),
  periodLabel: text("period_label"),
  activitySummary: text("activity_summary"),
  rootKind: text("root_kind").generatedAlwaysAs(sql`'now_activity'::text`).notNull(),
}, (table) => [
  foreignKey({
    name: "now_activities_matching_root_fk",
    columns: [table.id, table.rootKind],
    foreignColumns: [contentItems.id, contentItems.kind],
  }).onDelete("restrict").onUpdate("restrict"),
]);

export const profileSocialLinks = pgTable("profile_social_links", {
  id: uuid("id").defaultRandom().primaryKey(),
  profileId: uuid("profile_id").notNull().references(() => profiles.id, { onDelete: "restrict" }),
  platform: text("platform").notNull(),
  label: text("label").notNull(),
  url: text("url").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
}, (table) => [
  index("profile_social_links_profile_idx").on(table.profileId, table.sortOrder),
  check("profile_social_links_platform_nonblank", sql`length(trim(${table.platform})) > 0`),
  check("profile_social_links_label_nonblank", sql`length(trim(${table.label})) > 0`),
  check("profile_social_links_url_nonblank", sql`length(trim(${table.url})) > 0`),
  check("profile_social_links_sort_order_nonnegative", sql`${table.sortOrder} >= 0`),
]);

export const profileCertificates = pgTable("profile_certificates", {
  id: uuid("id").defaultRandom().primaryKey(),
  profileId: uuid("profile_id").notNull().references(() => profiles.id, { onDelete: "restrict" }),
  title: text("title").notNull(),
  issuer: text("issuer").notNull(),
  issuedDate: text("issued_date"),
  credentialUrl: text("credential_url"),
  evidenceId: uuid("evidence_id").references(() => mediaAssets.id, { onDelete: "restrict" }),
  sortOrder: integer("sort_order").default(0).notNull(),
}, (table) => [
  index("profile_certificates_profile_idx").on(table.profileId, table.sortOrder),
  index("profile_certificates_evidence_idx").on(table.evidenceId),
  check("profile_certificates_title_nonblank", sql`length(trim(${table.title})) > 0`),
  check("profile_certificates_issuer_nonblank", sql`length(trim(${table.issuer})) > 0`),
  check("profile_certificates_sort_order_nonnegative", sql`${table.sortOrder} >= 0`),
]);

export const profileContactMethods = pgTable("profile_contact_methods", {
  id: uuid("id").defaultRandom().primaryKey(),
  profileId: uuid("profile_id").notNull().references(() => profiles.id, { onDelete: "restrict" }),
  methodType: text("method_type").notNull(),
  label: text("label").notNull(),
  value: text("value").notNull(),
  publicAllowed: boolean("public_allowed").default(false).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
}, (table) => [
  index("profile_contact_methods_profile_idx").on(table.profileId, table.sortOrder),
  check("profile_contact_methods_type_nonblank", sql`length(trim(${table.methodType})) > 0`),
  check("profile_contact_methods_label_nonblank", sql`length(trim(${table.label})) > 0`),
  check("profile_contact_methods_value_nonblank", sql`length(trim(${table.value})) > 0`),
  check("profile_contact_methods_sort_order_nonnegative", sql`${table.sortOrder} >= 0`),
]);
