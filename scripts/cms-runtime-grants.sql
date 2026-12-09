GRANT SELECT ON TABLE public.content_items, public.projects, public.content_categories, public.content_tags TO :"runtime_role";
GRANT INSERT (kind, title, slug, body), UPDATE (title, slug, body, lock_version, updated_at) ON public.content_items TO :"runtime_role";
GRANT UPDATE (publication_status, visibility, published_at, trashed_at) ON public.content_items TO :"runtime_role";
GRANT INSERT (id, summary, contribution), UPDATE (summary, contribution) ON public.projects TO :"runtime_role";
GRANT INSERT (content_id, category_id) ON public.content_categories TO :"runtime_role";
GRANT INSERT (content_id, tag_id) ON public.content_tags TO :"runtime_role";
GRANT DELETE ON TABLE public.content_categories, public.content_tags TO :"runtime_role";
GRANT SELECT, INSERT ON TABLE public.cms_mutation_results TO :"runtime_role";
