GRANT SELECT ON TABLE public.media_assets TO :"runtime_role";
GRANT INSERT (id, staging_key, mime_type, size_bytes, reserved_bytes, grant_expires_at, original_name) ON public.media_assets TO :"runtime_role";
GRANT UPDATE (object_key, mime_type, size_bytes, sha256, visibility, distribution_allowed, verification_status, reserved_bytes, lock_version, updated_at) ON public.media_assets TO :"runtime_role";
GRANT SELECT ON TABLE public.content_media TO :"runtime_role";
GRANT INSERT (content_id, media_id, purpose, sort_order) ON public.content_media TO :"runtime_role";
GRANT UPDATE (purpose, sort_order) ON public.content_media TO :"runtime_role";
GRANT DELETE ON TABLE public.content_media TO :"runtime_role";
GRANT SELECT, INSERT, UPDATE ON TABLE public.media_usage_buckets TO :"runtime_role";
GRANT SELECT ON TABLE public.website_settings TO :"runtime_role";
