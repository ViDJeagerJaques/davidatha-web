GRANT SELECT ON TABLE public.project_technologies, public.repository_references TO :"runtime_role";
GRANT INSERT (team, ai_assistance, background, objective, method, started_on, completed_on, domain_status, documentation, demo_url, download_url, featured, cover_media_id), UPDATE (team, ai_assistance, background, objective, method, started_on, completed_on, domain_status, documentation, demo_url, download_url, featured, cover_media_id) ON public.projects TO :"runtime_role";
GRANT INSERT (project_id, name, sort_order), UPDATE (name, sort_order) ON public.project_technologies TO :"runtime_role";
GRANT DELETE ON TABLE public.project_technologies TO :"runtime_role";
GRANT INSERT (project_id, url, label, source, sort_order), UPDATE (url, label, source, sort_order) ON public.repository_references TO :"runtime_role";
GRANT DELETE ON TABLE public.repository_references TO :"runtime_role";
