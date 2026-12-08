CREATE TABLE "content_media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"content_id" uuid NOT NULL,
	"media_id" uuid NOT NULL,
	"purpose" text NOT NULL,
	"sort_order" integer,
	CONSTRAINT "content_media_pair_purpose_unique" UNIQUE("content_id","media_id","purpose"),
	CONSTRAINT "content_media_purpose_check" CHECK ("content_media"."purpose" in ('cover', 'gallery', 'attachment', 'avatar')),
	CONSTRAINT "content_media_sort_order_nonnegative" CHECK ("content_media"."sort_order" is null or "content_media"."sort_order" >= 0)
);
--> statement-breakpoint
CREATE TABLE "media_assets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"staging_key" text NOT NULL,
	"object_key" text,
	"mime_type" text NOT NULL,
	"size_bytes" bigint NOT NULL,
	"reserved_bytes" bigint DEFAULT 0 NOT NULL,
	"sha256" text,
	"visibility" "visibility" DEFAULT 'private' NOT NULL,
	"distribution_allowed" boolean DEFAULT false NOT NULL,
	"verification_status" text DEFAULT 'pending' NOT NULL,
	"grant_expires_at" timestamp with time zone NOT NULL,
	"original_name" text,
	"lock_version" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_assets_staging_key_unique" UNIQUE("staging_key"),
	CONSTRAINT "media_assets_object_key_unique" UNIQUE("object_key"),
	CONSTRAINT "media_assets_mime_type_check" CHECK ("media_assets"."mime_type" in ('image/png', 'image/jpeg', 'image/webp', 'application/pdf')),
	CONSTRAINT "media_assets_size_bytes_positive" CHECK ("media_assets"."size_bytes" > 0),
	CONSTRAINT "media_assets_reserved_bytes_nonnegative" CHECK ("media_assets"."reserved_bytes" >= 0),
	CONSTRAINT "media_assets_sha256_format" CHECK ("media_assets"."sha256" is null or "media_assets"."sha256" ~ '^[0-9a-f]{64}$'),
	CONSTRAINT "media_assets_verification_status_check" CHECK ("media_assets"."verification_status" in ('pending', 'verified', 'rejected', 'orphan')),
	CONSTRAINT "media_assets_lock_version_nonnegative" CHECK ("media_assets"."lock_version" >= 0),
	CONSTRAINT "media_assets_verified_requires_final" CHECK ("media_assets"."verification_status" <> 'verified' or ("media_assets"."object_key" is not null and "media_assets"."sha256" is not null and "media_assets"."reserved_bytes" = 0))
);
--> statement-breakpoint
CREATE TABLE "media_usage_buckets" (
	"scope_key" text PRIMARY KEY NOT NULL,
	"used_bytes" bigint DEFAULT 0 NOT NULL,
	"reserved_bytes" bigint DEFAULT 0 NOT NULL,
	"class_a_ops" integer DEFAULT 0 NOT NULL,
	"class_b_ops" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_usage_buckets_scope_nonblank" CHECK (length(trim("media_usage_buckets"."scope_key")) > 0),
	CONSTRAINT "media_usage_buckets_used_nonnegative" CHECK ("media_usage_buckets"."used_bytes" >= 0),
	CONSTRAINT "media_usage_buckets_reserved_nonnegative" CHECK ("media_usage_buckets"."reserved_bytes" >= 0),
	CONSTRAINT "media_usage_buckets_class_a_nonnegative" CHECK ("media_usage_buckets"."class_a_ops" >= 0),
	CONSTRAINT "media_usage_buckets_class_b_nonnegative" CHECK ("media_usage_buckets"."class_b_ops" >= 0)
);
--> statement-breakpoint
ALTER TABLE "content_media" ADD CONSTRAINT "content_media_content_id_content_items_id_fk" FOREIGN KEY ("content_id") REFERENCES "public"."content_items"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_media" ADD CONSTRAINT "content_media_media_id_media_assets_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "content_media_content_id_idx" ON "content_media" USING btree ("content_id");--> statement-breakpoint
CREATE INDEX "content_media_media_id_idx" ON "content_media" USING btree ("media_id");--> statement-breakpoint
CREATE INDEX "media_assets_status_distribution_idx" ON "media_assets" USING btree ("verification_status","distribution_allowed");--> statement-breakpoint
CREATE INDEX "media_assets_grant_expires_idx" ON "media_assets" USING btree ("grant_expires_at");