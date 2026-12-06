import { sql } from "drizzle-orm";
import { check, index, pgTable, text, unique, uuid, type AnyPgColumn } from "drizzle-orm/pg-core";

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
