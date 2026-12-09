GRANT SELECT ON TABLE public.profiles, public.now_activities, public.profile_social_links, public.profile_certificates, public.profile_contact_methods TO :"runtime_role";
GRANT INSERT (id, headline, bio, photo_id, cv_media_id), UPDATE (headline, bio, photo_id, cv_media_id) ON public.profiles TO :"runtime_role";
GRANT INSERT (id, period_label, activity_summary), UPDATE (period_label, activity_summary) ON public.now_activities TO :"runtime_role";
GRANT INSERT (profile_id, platform, label, url, sort_order), UPDATE (platform, label, url, sort_order) ON public.profile_social_links TO :"runtime_role";
GRANT DELETE ON TABLE public.profile_social_links TO :"runtime_role";
GRANT INSERT (profile_id, title, issuer, issued_date, credential_url, evidence_id, sort_order), UPDATE (title, issuer, issued_date, credential_url, evidence_id, sort_order) ON public.profile_certificates TO :"runtime_role";
GRANT DELETE ON TABLE public.profile_certificates TO :"runtime_role";
GRANT INSERT (profile_id, method_type, label, value, public_allowed, sort_order), UPDATE (method_type, label, value, public_allowed, sort_order) ON public.profile_contact_methods TO :"runtime_role";
GRANT DELETE ON TABLE public.profile_contact_methods TO :"runtime_role";
