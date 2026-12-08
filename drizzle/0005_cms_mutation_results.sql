CREATE TABLE "cms_mutation_results" (
	"operation" text NOT NULL,
	"key_digest" text NOT NULL,
	"actor_ref" text NOT NULL,
	"fingerprint" text NOT NULL,
	"result_id" uuid NOT NULL,
	"result_version" integer NOT NULL,
	"issued_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cms_mutation_results_operation_key_digest_pk" PRIMARY KEY("operation","key_digest"),
	CONSTRAINT "cms_mutation_results_key_digest_format" CHECK ("cms_mutation_results"."key_digest" ~ '^[0-9a-f]{64}$'),
	CONSTRAINT "cms_mutation_results_fingerprint_format" CHECK ("cms_mutation_results"."fingerprint" ~ '^[0-9a-f]{64}$'),
	CONSTRAINT "cms_mutation_results_version_nonnegative" CHECK ("cms_mutation_results"."result_version" >= 0),
	CONSTRAINT "cms_mutation_results_scope_nonblank" CHECK (length("cms_mutation_results"."operation") > 0 and length("cms_mutation_results"."actor_ref") > 0)
);
--> statement-breakpoint
CREATE INDEX "cms_mutation_results_created_at_idx" ON "cms_mutation_results" USING btree ("created_at");