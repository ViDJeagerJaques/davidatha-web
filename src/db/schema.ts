import { sql } from "drizzle-orm";
import { check, foreignKey, index, integer, jsonb, pgEnum, pgTable, primaryKey, text, timestamp, unique, uniqueIndex, uuid, type AnyPgColumn } from "drizzle-orm/pg-core";
import { PUBLICATION_STATUSES, VISIBILITIES } from "../lib/server/content-policy";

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
}, (table) => [
  unique("content_items_id_kind_unique").on(table.id, table.kind),
  uniqueIndex("content_items_kind_slug_unique").on(table.kind, table.slug).where(sql`${table.slug} is not null`),
  index("content_items_publication_visibility_kind_idx").on(table.publicationStatus, table.visibility, table.kind),
  index("content_items_scheduled_at_idx").on(table.scheduledAt),
  index("content_items_project_ref_idx").on(table.projectRef),
  check("content_items_supported_kind", sql`${table.kind} in ('project')`),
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
  rootKind: text("root_kind").generatedAlwaysAs(sql`'project'::text`).notNull(),
}, (table) => [
  foreignKey({
    name: "projects_matching_root_fk",
    columns: [table.id, table.rootKind],
    foreignColumns: [contentItems.id, contentItems.kind],
  }).onDelete("restrict").onUpdate("restrict"),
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
