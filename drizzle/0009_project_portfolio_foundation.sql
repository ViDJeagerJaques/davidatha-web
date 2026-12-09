CREATE TABLE "project_technologies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"name" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "project_technologies_project_name_unique" UNIQUE("project_id","name"),
	CONSTRAINT "project_technologies_name_nonblank" CHECK (length(trim("project_technologies"."name")) > 0),
	CONSTRAINT "project_technologies_sort_order_nonnegative" CHECK ("project_technologies"."sort_order" >= 0)
);
--> statement-breakpoint
CREATE TABLE "repository_references" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"url" text NOT NULL,
	"label" text,
	"source" text DEFAULT 'manual' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "repository_references_project_url_unique" UNIQUE("project_id","url"),
	CONSTRAINT "repository_references_url_nonblank" CHECK (length(trim("repository_references"."url")) > 0),
	CONSTRAINT "repository_references_source_nonblank" CHECK (length(trim("repository_references"."source")) > 0),
	CONSTRAINT "repository_references_sort_order_nonnegative" CHECK ("repository_references"."sort_order" >= 0)
);
--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "team" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "ai_assistance" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "background" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "objective" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "method" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "started_on" date;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "completed_on" date;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "domain_status" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "documentation" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "demo_url" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "download_url" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "featured" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "cover_media_id" uuid;--> statement-breakpoint
ALTER TABLE "project_technologies" ADD CONSTRAINT "project_technologies_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "repository_references" ADD CONSTRAINT "repository_references_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "project_technologies_project_idx" ON "project_technologies" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "repository_references_project_idx" ON "repository_references" USING btree ("project_id");--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_cover_media_id_media_assets_id_fk" FOREIGN KEY ("cover_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "projects_cover_media_idx" ON "projects" USING btree ("cover_media_id");--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_period_order" CHECK ("projects"."started_on" is null or "projects"."completed_on" is null or "projects"."completed_on" >= "projects"."started_on");