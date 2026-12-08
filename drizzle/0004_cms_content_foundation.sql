CREATE TYPE "public"."publication_status" AS ENUM('draft', 'scheduled', 'published', 'archived', 'trash');--> statement-breakpoint
CREATE TYPE "public"."visibility" AS ENUM('public', 'unlisted', 'private');--> statement-breakpoint
CREATE TABLE "content_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"content_id" uuid NOT NULL,
	"category_id" uuid NOT NULL,
	CONSTRAINT "content_categories_pair_unique" UNIQUE("content_id","category_id")
);
--> statement-breakpoint
CREATE TABLE "content_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"slug" text,
	"title" text,
	"publication_status" "publication_status" DEFAULT 'draft' NOT NULL,
	"visibility" "visibility" DEFAULT 'private' NOT NULL,
	"published_at" timestamp with time zone,
	"scheduled_at" timestamp with time zone,
	"trashed_at" timestamp with time zone,
	"language" text,
	"sort_order" integer,
	"seo_title" text,
	"seo_description" text,
	"lock_version" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"project_ref" uuid GENERATED ALWAYS AS (case when kind = 'project' then id end) STORED,
	CONSTRAINT "content_items_id_kind_unique" UNIQUE("id","kind"),
	CONSTRAINT "content_items_supported_kind" CHECK ("content_items"."kind" in ('project')),
	CONSTRAINT "content_items_lock_version_nonnegative" CHECK ("content_items"."lock_version" >= 0),
	CONSTRAINT "content_items_sort_order_nonnegative" CHECK ("content_items"."sort_order" >= 0),
	CONSTRAINT "content_items_status_timestamps" CHECK (
    ("content_items"."publication_status" <> 'published' or "content_items"."published_at" is not null) and
    ("content_items"."publication_status" <> 'scheduled' or "content_items"."scheduled_at" is not null) and
    ("content_items"."publication_status" <> 'trash' or "content_items"."trashed_at" is not null)
  )
);
--> statement-breakpoint
CREATE TABLE "content_tags" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"content_id" uuid NOT NULL,
	"tag_id" uuid NOT NULL,
	CONSTRAINT "content_tags_pair_unique" UNIQUE("content_id","tag_id")
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY NOT NULL,
	"summary" text,
	"contribution" text,
	"root_kind" text GENERATED ALWAYS AS ('project'::text) STORED NOT NULL
);
--> statement-breakpoint
ALTER TABLE "content_categories" ADD CONSTRAINT "content_categories_content_id_content_items_id_fk" FOREIGN KEY ("content_id") REFERENCES "public"."content_items"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_categories" ADD CONSTRAINT "content_categories_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_tags" ADD CONSTRAINT "content_tags_content_id_content_items_id_fk" FOREIGN KEY ("content_id") REFERENCES "public"."content_items"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_tags" ADD CONSTRAINT "content_tags_tag_id_tags_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."tags"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_matching_root_fk" FOREIGN KEY ("id","root_kind") REFERENCES "public"."content_items"("id","kind") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
CREATE INDEX "content_categories_category_idx" ON "content_categories" USING btree ("category_id");--> statement-breakpoint
CREATE UNIQUE INDEX "content_items_kind_slug_unique" ON "content_items" USING btree ("kind","slug") WHERE "content_items"."slug" is not null;--> statement-breakpoint
CREATE INDEX "content_items_publication_visibility_kind_idx" ON "content_items" USING btree ("publication_status","visibility","kind");--> statement-breakpoint
CREATE INDEX "content_items_scheduled_at_idx" ON "content_items" USING btree ("scheduled_at");--> statement-breakpoint
CREATE INDEX "content_items_project_ref_idx" ON "content_items" USING btree ("project_ref");--> statement-breakpoint
CREATE INDEX "content_tags_tag_idx" ON "content_tags" USING btree ("tag_id");
--> statement-breakpoint
-- Each supported kind adds a generated reference and a deferred reverse FK.
-- The forward composite FK checks kind; the reverse FK checks existence at commit.
ALTER TABLE "content_items"
	ADD CONSTRAINT "content_items_project_required_fk"
	FOREIGN KEY ("project_ref") REFERENCES "public"."projects" ("id")
	DEFERRABLE INITIALLY DEFERRED;
