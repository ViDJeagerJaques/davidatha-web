CREATE TABLE "now_activities" (
	"id" uuid PRIMARY KEY NOT NULL,
	"period_label" text,
	"activity_summary" text,
	"root_kind" text GENERATED ALWAYS AS ('now_activity'::text) STORED NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profile_certificates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"profile_id" uuid NOT NULL,
	"title" text NOT NULL,
	"issuer" text NOT NULL,
	"issued_date" text,
	"credential_url" text,
	"evidence_id" uuid,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "profile_certificates_title_nonblank" CHECK (length(trim("profile_certificates"."title")) > 0),
	CONSTRAINT "profile_certificates_issuer_nonblank" CHECK (length(trim("profile_certificates"."issuer")) > 0),
	CONSTRAINT "profile_certificates_sort_order_nonnegative" CHECK ("profile_certificates"."sort_order" >= 0)
);
--> statement-breakpoint
CREATE TABLE "profile_contact_methods" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"profile_id" uuid NOT NULL,
	"method_type" text NOT NULL,
	"label" text NOT NULL,
	"value" text NOT NULL,
	"public_allowed" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "profile_contact_methods_type_nonblank" CHECK (length(trim("profile_contact_methods"."method_type")) > 0),
	CONSTRAINT "profile_contact_methods_label_nonblank" CHECK (length(trim("profile_contact_methods"."label")) > 0),
	CONSTRAINT "profile_contact_methods_value_nonblank" CHECK (length(trim("profile_contact_methods"."value")) > 0),
	CONSTRAINT "profile_contact_methods_sort_order_nonnegative" CHECK ("profile_contact_methods"."sort_order" >= 0)
);
--> statement-breakpoint
CREATE TABLE "profile_social_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"profile_id" uuid NOT NULL,
	"platform" text NOT NULL,
	"label" text NOT NULL,
	"url" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "profile_social_links_platform_nonblank" CHECK (length(trim("profile_social_links"."platform")) > 0),
	CONSTRAINT "profile_social_links_label_nonblank" CHECK (length(trim("profile_social_links"."label")) > 0),
	CONSTRAINT "profile_social_links_url_nonblank" CHECK (length(trim("profile_social_links"."url")) > 0),
	CONSTRAINT "profile_social_links_sort_order_nonnegative" CHECK ("profile_social_links"."sort_order" >= 0)
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"headline" text,
	"bio" text,
	"photo_id" uuid,
	"cv_media_id" uuid,
	"root_kind" text GENERATED ALWAYS AS ('profile'::text) STORED NOT NULL
);
--> statement-breakpoint
ALTER TABLE "content_items" DROP CONSTRAINT "content_items_supported_kind";--> statement-breakpoint
ALTER TABLE "content_items" ADD COLUMN "profile_ref" uuid GENERATED ALWAYS AS (case when kind = 'profile' then id end) STORED;--> statement-breakpoint
ALTER TABLE "content_items" ADD COLUMN "now_activity_ref" uuid GENERATED ALWAYS AS (case when kind = 'now_activity' then id end) STORED;--> statement-breakpoint
ALTER TABLE "now_activities" ADD CONSTRAINT "now_activities_matching_root_fk" FOREIGN KEY ("id","root_kind") REFERENCES "public"."content_items"("id","kind") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "profile_certificates" ADD CONSTRAINT "profile_certificates_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_certificates" ADD CONSTRAINT "profile_certificates_evidence_id_media_assets_id_fk" FOREIGN KEY ("evidence_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_contact_methods" ADD CONSTRAINT "profile_contact_methods_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_social_links" ADD CONSTRAINT "profile_social_links_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_photo_id_media_assets_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_cv_media_id_media_assets_id_fk" FOREIGN KEY ("cv_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_matching_root_fk" FOREIGN KEY ("id","root_kind") REFERENCES "public"."content_items"("id","kind") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
CREATE INDEX "profile_certificates_profile_idx" ON "profile_certificates" USING btree ("profile_id","sort_order");--> statement-breakpoint
CREATE INDEX "profile_certificates_evidence_idx" ON "profile_certificates" USING btree ("evidence_id");--> statement-breakpoint
CREATE INDEX "profile_contact_methods_profile_idx" ON "profile_contact_methods" USING btree ("profile_id","sort_order");--> statement-breakpoint
CREATE INDEX "profile_social_links_profile_idx" ON "profile_social_links" USING btree ("profile_id","sort_order");--> statement-breakpoint
CREATE INDEX "profiles_photo_id_idx" ON "profiles" USING btree ("photo_id");--> statement-breakpoint
CREATE INDEX "profiles_cv_media_id_idx" ON "profiles" USING btree ("cv_media_id");--> statement-breakpoint
CREATE INDEX "content_items_profile_ref_idx" ON "content_items" USING btree ("profile_ref");--> statement-breakpoint
CREATE INDEX "content_items_now_activity_ref_idx" ON "content_items" USING btree ("now_activity_ref");--> statement-breakpoint
ALTER TABLE "content_items" ADD CONSTRAINT "content_items_supported_kind" CHECK ("content_items"."kind" in ('project', 'profile', 'now_activity'));
--> statement-breakpoint
ALTER TABLE "content_items"
	ADD CONSTRAINT "content_items_profile_required_fk"
	FOREIGN KEY ("profile_ref") REFERENCES "public"."profiles" ("id")
	DEFERRABLE INITIALLY DEFERRED;
--> statement-breakpoint
ALTER TABLE "content_items"
	ADD CONSTRAINT "content_items_now_activity_required_fk"
	FOREIGN KEY ("now_activity_ref") REFERENCES "public"."now_activities" ("id")
	DEFERRABLE INITIALLY DEFERRED;