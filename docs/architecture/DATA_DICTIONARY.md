# DATA_DICTIONARY.md — Personal Digital Ecosystem

## Document Control

| Field | Value |
|---|---|
| Document Name | DATA_DICTIONARY.md |
| Version | v0.1.1 |
| Status | Draft — Pending Final Approval |
| Phase | Phase 04 |
| Owner | David Atha |
| Source | Phase03 Approved Baseline FAQ |
| Last Updated | 6 Desember 2026 |

## Purpose and conventions

Physical application proposal mirrors DATABASE.md exactly. snake_case, UUID application IDs, timestamptz UTC; dates represent calendar dates. Numeric fields use PostgreSQL numeric without invented precision; precision reviewed by domain. Nullable does not mean optional at publication. Default `generated` means application/DB UUID generator to be selected. `—` means no default or constraint proposed. Shared root for all subtype tables; no implicit public fields. Internal until permitted means public DTO may expose only explicitly approved fields of Published/Public content. Restricted never public by default. System-generated timestamps and ID are not administrator fields. Creation requires non-null identifiers, parent references and policy state; publication requirements validated by domain service (DEC-027). Conditional attributes required when action uses them. Optional fields remain null rather than fabricated. Source provenance: admin entry or verified provider; retain source/external identifiers where supported; actual provenance review per model pending.

## Enum definitions

| Enum | Values | Rule |
|---|---|---|
| publication_status | draft, scheduled, published, archived, trash | independent of visibility |
| visibility | public, unlisted, private | default private proposed; transcript mandatory private default |

Other domain status allowlists are application validation pending owner review; no arbitrary enum inflation. Guestbook moderation pending/approved/rejected; media verification pending/verified/rejected. UTC scheduled timestamps.

## Table inventory

| Table | Domain | Source model | Columns |
|---|---|---|---:|
| content_items | Foundation | shared | 16 |
| media_assets | Foundation | MOD-044 | 10 |
| categories | Foundation | MOD-045 | 4 |
| tags | Foundation | MOD-046 | 3 |
| content_categories | Foundation | MOD-045 | 3 |
| content_tags | Foundation | MOD-046 | 3 |
| content_media | Foundation | MOD-044 | 5 |
| home_configurations | Core | MOD-001 | 7 |
| now_activities | Core | MOD-002 | 9 |
| profiles | Profile | MOD-003 | 9 |
| social_links | Profile | MOD-004 | 3 |
| certificates | Profile | MOD-005 | 7 |
| curriculum_vitae | Profile | MOD-006 | 9 |
| contact_methods | Profile | MOD-007 | 4 |
| projects | Portfolio | MOD-008 | 15 |
| project_versions | Portfolio | MOD-009 | 7 |
| repository_references | Portfolio | MOD-010 | 6 |
| technologies | Portfolio | MOD-011 | 3 |
| colleges | Campus | MOD-012 | 4 |
| semesters | Campus | MOD-013 | 6 |
| courses | Campus | MOD-014 | 7 |
| course_syllabi | Campus | MOD-015 | 8 |
| course_materials | Campus | MOD-016 | 11 |
| academic_works | Campus | MOD-017 | 11 |
| academic_transcripts | Campus | MOD-018 | 7 |
| campus_activities | Campus | MOD-019 | 3 |
| gpa_configurations | Campus | MOD-020 | 4 |
| personal_thoughts | Personal | MOD-021 | 3 |
| learning_items | Personal | MOD-022 | 8 |
| library_items | Personal | MOD-023 | 15 |
| media_items | Personal | MOD-024 | 18 |
| favorite_collections | Personal | MOD-025 | 4 |
| favorite_collection_entries | Personal | MOD-026 | 11 |
| gallery_albums | Personal | MOD-027 | 2 |
| gallery_photos | Personal | MOD-028 | 5 |
| roadmap_items | Personal | MOD-029 | 9 |
| website_information | Website | MOD-030 | 2 |
| website_releases | Website | MOD-031 | 4 |
| changelog_entries | Website | MOD-032 | 4 |
| benchmark_results | Website | MOD-033 | 13 |
| technical_overviews | Website | MOD-034 | 3 |
| inspirations | Website | MOD-035 | 4 |
| compiler_configurations | Utilities | MOD-038 | 4 |
| code_examples | Utilities | MOD-039 | 3 |
| guestbook_entries | Community | MOD-040 | 5 |
| feedback | Community | MOD-041 | 4 |
| faq_items | Utilities | MOD-056 | 3 |
| project_technologies | Portfolio | MOD-008, MOD-011 | 3 |
| content_revisions | CMS | MOD-047 | 5 |
| website_settings | Operations | MOD-048 | 4 |
| navigation_settings | Operations | MOD-049 | 4 |
| integration_configurations | Operations | MOD-050 | 5 |
| integration_logs | Operations | MOD-051 | 6 |
| audit_logs | Operations | MOD-052 | 6 |
| backup_records | Operations | MOD-053 | 7 |
| analytics_aggregates | Operations | MOD-054 | 5 |
| service_status | Operations | MOD-055 | 4 |

## Table and column definitions

### `content_items`

Domain: Foundation. Source: shared. Feature candidates: shared infrastructure. FR candidates from source feature linkage: shared; see architecture. Mapping formal only; semantic review pending. Purpose: content items persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| kind | text | No | — | — | No | — | Allowlisted content domain | Internal until permitted | kind |
| slug | text | Yes | — | — | Scoped | — | Unique per kind when present | Internal until permitted | slug |
| title | text | Yes | — | — | No | — | Nonblank on publication where applicable | Internal until permitted | title |
| publication_status | publication_status | No | draft | — | No | Enum | Validate by domain | Internal until permitted | publication status |
| visibility | visibility | No | private | — | No | Enum | Validate by domain | Internal until permitted | visibility |
| published_at | timestamptz | Yes | — | — | No | — | Validate by domain | Internal until permitted | published at |
| scheduled_at | timestamptz | Yes | — | — | No | — | Required for scheduled | Internal until permitted | scheduled at |
| trashed_at | timestamptz | Yes | — | — | No | — | Required for trash | Internal until permitted | trashed at |
| language | text | Yes | — | — | No | — | Approved language | Internal until permitted | language |
| sort_order | integer | Yes | — | — | No | CHECK >= 0 | Nonnegative | Internal until permitted | sort order |
| seo_title | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | seo title |
| seo_description | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | seo description |
| lock_version | integer | No | 0 | — | No | CHECK >= 0 | Nonnegative initial zero | Internal until permitted | lock version |
| created_at | timestamptz | No | now() | — | No | — | Validate by domain | Internal until permitted | created at |
| updated_at | timestamptz | No | now() | — | No | — | Validate by domain | Internal until permitted | updated at |

Composite unique: (kind, slug) where slug is not null.

Indexes: IX-041, IX-042.

### `media_assets`

Domain: Foundation. Source: MOD-044. Feature candidates: FEAT-004. FR candidates from source feature linkage: FR-004, FR-106. Mapping formal only; semantic review pending. Purpose: media assets persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| object_key | text | No | — | — | Yes | — | Random environment-scoped key | Restricted | object key |
| mime_type | text | No | — | — | No | — | Allowlisted type | Internal until permitted | mime type |
| size_bytes | bigint | No | — | — | No | CHECK >= 0 | Nonnegative and within configured limit | Internal until permitted | size bytes |
| sha256 | text | Yes | — | — | No | — | 64 hex characters | Internal until permitted | sha256 |
| visibility | visibility | No | private | — | No | Enum | Validate by domain | Internal until permitted | visibility |
| distribution_allowed | boolean | No | false | — | No | — | Explicit permission | Internal until permitted | distribution allowed |
| verification_status | text | No | pending | — | No | Allowlist | pending verified rejected | Internal until permitted | verification status |
| original_name | text | Yes | — | — | No | — | Sanitize | Internal until permitted | original name |
| created_at | timestamptz | No | now() | — | No | — | Validate by domain | Internal until permitted | created at |

Indexes: PK/unique only.

### `categories`

Domain: Foundation. Source: MOD-045. Feature candidates: FEAT-003. FR candidates from source feature linkage: FR-003, FR-096, FR-127. Mapping formal only; semantic review pending. Purpose: categories persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| name | text | No | — | — | Scoped | — | Nonblank | Internal until permitted | name |
| parent_id | uuid | Yes | — | FK categories.id | No | RESTRICT | Existing permitted reference; No ancestor cycle | Internal until permitted | parent id |
| domain | text | No | — | — | No | — | Allowed domain | Internal until permitted | domain |

Composite unique: (domain, name) proposed; confirm hierarchy naming.

Indexes: IX-001.

### `tags`

Domain: Foundation. Source: MOD-046. Feature candidates: FEAT-003. FR candidates from source feature linkage: FR-003, FR-096, FR-127. Mapping formal only; semantic review pending. Purpose: tags persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| name | text | No | — | — | Scoped | — | Nonblank normalized | Internal until permitted | name |
| domain | text | No | — | — | No | — | Allowed domain | Internal until permitted | domain |

Composite unique: (domain, name).

Indexes: PK/unique only.

### `content_categories`

Domain: Foundation. Source: MOD-045. Feature candidates: FEAT-003. FR candidates from source feature linkage: FR-003, FR-096, FR-127. Mapping formal only; semantic review pending. Purpose: content categories persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| content_id | uuid | No | — | FK content_items.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | content id |
| category_id | uuid | No | — | FK categories.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | category id |

Composite unique: (content_id, category_id).

Indexes: IX-002, IX-003.

### `content_tags`

Domain: Foundation. Source: MOD-046. Feature candidates: FEAT-003. FR candidates from source feature linkage: FR-003, FR-096, FR-127. Mapping formal only; semantic review pending. Purpose: content tags persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| content_id | uuid | No | — | FK content_items.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | content id |
| tag_id | uuid | No | — | FK tags.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | tag id |

Composite unique: (content_id, tag_id).

Indexes: IX-004, IX-005.

### `content_media`

Domain: Foundation. Source: MOD-044. Feature candidates: FEAT-004. FR candidates from source feature linkage: FR-004, FR-106. Mapping formal only; semantic review pending. Purpose: content media persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| content_id | uuid | No | — | FK content_items.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | content id |
| media_id | uuid | No | — | FK media_assets.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | media id |
| purpose | text | No | — | — | No | — | Allowed attachment role | Internal until permitted | purpose |
| sort_order | integer | Yes | — | — | No | CHECK >= 0 | Nonnegative | Internal until permitted | sort order |

Composite unique: (content_id, media_id, purpose).

Indexes: IX-006, IX-007.

### `home_configurations`

Domain: Core. Source: MOD-001. Feature candidates: FEAT-008. FR candidates from source feature linkage: FR-008. Mapping formal only; semantic review pending. Purpose: home configurations persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| profile_id | uuid | Yes | — | FK profiles.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | profile id |
| featured_project_id | uuid | Yes | — | FK projects.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | featured project id |
| now_activity_id | uuid | Yes | — | FK now_activities.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | now activity id |
| intro_heading | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | intro heading |
| description | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | description |
| section_settings | jsonb | Yes | — | — | No | — | Allowlisted display settings | Internal until permitted | section settings |

Indexes: IX-008, IX-009, IX-010.

### `now_activities`

Domain: Core. Source: MOD-002. Feature candidates: FEAT-009. FR candidates from source feature linkage: FR-009. Mapping formal only; semantic review pending. Purpose: now activities persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| activity | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | activity |
| activity_date | date | Yes | — | — | No | — | Validate by domain | Internal until permitted | activity date |
| description | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | description |
| source | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | source |
| domain_status | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | domain status |
| period_start | date | Yes | — | — | No | — | Validate by domain | Internal until permitted | period start |
| period_end | date | Yes | — | — | No | — | Validate by domain | Internal until permitted | period end |
| source_updated_at | timestamptz | Yes | — | — | No | — | Validate by domain | Internal until permitted | source updated at |

Indexes: PK/unique only.

### `profiles`

Domain: Profile. Source: MOD-003. Feature candidates: FEAT-010. FR candidates from source feature linkage: FR-010. Mapping formal only; semantic review pending. Purpose: profiles persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| name | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | name |
| nickname | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | nickname |
| short_bio | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | short bio |
| full_bio | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | full bio |
| philosophy | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | philosophy |
| interests | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | interests |
| general_location | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | general location |
| photo_id | uuid | Yes | — | FK media_assets.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | photo id |

Indexes: IX-011.

### `social_links`

Domain: Profile. Source: MOD-004. Feature candidates: FEAT-011. FR candidates from source feature linkage: FR-011. Mapping formal only; semantic review pending. Purpose: social links persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| platform | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | platform |
| url | text | Yes | — | — | No | — | HTTPS URL | Internal until permitted | url |

Indexes: PK/unique only.

### `certificates`

Domain: Profile. Source: MOD-005. Feature candidates: FEAT-012. FR candidates from source feature linkage: FR-012. Mapping formal only; semantic review pending. Purpose: certificates persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| issuer | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | issuer |
| issued_on | date | Yes | — | — | No | — | Validate by domain | Internal until permitted | issued on |
| expires_on | date | Yes | — | — | No | — | Validate by domain | Internal until permitted | expires on |
| credential_number | text | Yes | — | — | No | — | Validate by domain | Restricted | credential number |
| verification_url | text | Yes | — | — | No | — | HTTPS URL | Internal until permitted | verification url |
| evidence_id | uuid | Yes | — | FK media_assets.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | evidence id |

Indexes: IX-012.

### `curriculum_vitae`

Domain: Profile. Source: MOD-006. Feature candidates: FEAT-013. FR candidates from source feature linkage: FR-013. Mapping formal only; semantic review pending. Purpose: curriculum vitae persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| body | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | body |
| profile_summary | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | profile summary |
| education | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | education |
| experience | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | experience |
| skills | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | skills |
| software | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | software |
| achievements | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | achievements |
| file_id | uuid | Yes | — | FK media_assets.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | file id |

Indexes: IX-013.

### `contact_methods`

Domain: Profile. Source: MOD-007. Feature candidates: FEAT-014. FR candidates from source feature linkage: FR-014. Mapping formal only; semantic review pending. Purpose: contact methods persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| channel | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | channel |
| value | text | Yes | — | — | No | — | Validate per channel | Internal until permitted | value |
| consent | boolean | Yes | — | — | No | — | Explicit permission before publication | Internal until permitted | consent |

Indexes: PK/unique only.

### `projects`

Domain: Portfolio. Source: MOD-008. Feature candidates: FEAT-015. FR candidates from source feature linkage: FR-015. Mapping formal only; semantic review pending. Purpose: projects persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| summary | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | summary |
| contribution | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | contribution |
| team | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | team |
| ai_assistance | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | ai assistance |
| background | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | background |
| objective | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | objective |
| method | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | method |
| started_on | date | Yes | — | — | No | — | Validate by domain | Internal until permitted | started on |
| completed_on | date | Yes | — | — | No | — | Validate by domain | Internal until permitted | completed on |
| domain_status | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | domain status |
| documentation | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | documentation |
| demo_url | text | Yes | — | — | No | — | HTTPS URL | Internal until permitted | demo url |
| download_url | text | Yes | — | — | No | — | HTTPS URL | Internal until permitted | download url |
| featured | boolean | Yes | false (proposed) | — | No | — | Default false proposed | Internal until permitted | featured |

Indexes: PK/unique only.

### `project_versions`

Domain: Portfolio. Source: MOD-009. Feature candidates: FEAT-043. FR candidates from source feature linkage: FR-043. Mapping formal only; semantic review pending. Purpose: project versions persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| project_id | uuid | No | — | FK projects.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | project id |
| version_label | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | version label |
| released_on | date | Yes | — | — | No | — | Validate by domain | Internal until permitted | released on |
| changes | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | changes |
| release_status | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | release status |
| download_url | text | Yes | — | — | No | — | HTTPS URL | Internal until permitted | download url |

Indexes: IX-014.

### `repository_references`

Domain: Portfolio. Source: MOD-010. Feature candidates: FEAT-016. FR candidates from source feature linkage: FR-016. Mapping formal only; semantic review pending. Purpose: repository references persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| project_id | uuid | No | — | FK projects.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | project id |
| url | text | Yes | — | — | No | — | HTTPS URL | Internal until permitted | url |
| source | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | source |
| external_id | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | external id |
| synced_at | timestamptz | Yes | — | — | No | — | Validate by domain | Internal until permitted | synced at |

Composite unique: (project_id, url).

Indexes: IX-015.

### `technologies`

Domain: Portfolio. Source: MOD-011. Feature candidates: FEAT-031. FR candidates from source feature linkage: FR-031. Mapping formal only; semantic review pending. Purpose: technologies persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| name | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | name |
| role | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | role |

Indexes: PK/unique only.

### `colleges`

Domain: Campus. Source: MOD-012. Feature candidates: FEAT-017. FR candidates from source feature linkage: FR-017. Mapping formal only; semantic review pending. Purpose: colleges persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| institution | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | institution |
| program | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | program |
| faculty | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | faculty |

Indexes: PK/unique only.

### `semesters`

Domain: Campus. Source: MOD-013. Feature candidates: FEAT-018. FR candidates from source feature linkage: FR-018, FR-107. Mapping formal only; semantic review pending. Purpose: semesters persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| college_id | uuid | No | — | FK colleges.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | college id |
| number | integer | Yes | — | — | No | CHECK > 0 | Positive | Internal until permitted | number |
| period_start | date | Yes | — | — | No | — | Validate by domain | Internal until permitted | period start |
| period_end | date | Yes | — | — | No | — | Validate by domain | Internal until permitted | period end |
| academic_year | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | academic year |

Indexes: IX-016.

### `courses`

Domain: Campus. Source: MOD-014. Feature candidates: FEAT-018. FR candidates from source feature linkage: FR-018, FR-107. Mapping formal only; semantic review pending. Purpose: courses persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| semester_id | uuid | No | — | FK semesters.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | semester id |
| code | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | code |
| name | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | name |
| credits | numeric | Yes | — | — | No | CHECK > 0 | Positive per configuration | Internal until permitted | credits |
| lecturer | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | lecturer |
| description | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | description |

Indexes: IX-017.

### `course_syllabi`

Domain: Campus. Source: MOD-015. Feature candidates: FEAT-018. FR candidates from source feature linkage: FR-018, FR-107. Mapping formal only; semantic review pending. Purpose: course syllabi persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| course_id | uuid | No | — | FK courses.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | course id |
| media_id | uuid | Yes | — | FK media_assets.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | media id |
| external_url | text | Yes | — | — | No | — | HTTPS URL | Internal until permitted | external url |
| source | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | source |
| version_label | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | version label |
| period | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | period |
| description | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | description |

Indexes: IX-018, IX-019.

### `course_materials`

Domain: Campus. Source: MOD-016. Feature candidates: FEAT-018. FR candidates from source feature linkage: FR-018, FR-107. Mapping formal only; semantic review pending. Purpose: course materials persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| course_id | uuid | No | — | FK courses.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | course id |
| material_type | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | material type |
| media_id | uuid | Yes | — | FK media_assets.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | media id |
| external_url | text | Yes | — | — | No | — | HTTPS URL | Internal until permitted | external url |
| distribution_allowed | boolean | Yes | — | — | No | — | Validate by domain | Internal until permitted | distribution allowed |
| version_label | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | version label |
| period | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | period |
| meeting_number | integer | Yes | — | — | No | CHECK > 0 | Positive | Internal until permitted | meeting number |
| source | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | source |
| description | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | description |

Indexes: IX-020, IX-021.

### `academic_works`

Domain: Campus. Source: MOD-017. Feature candidates: FEAT-018. FR candidates from source feature linkage: FR-018, FR-107. Mapping formal only; semantic review pending. Purpose: academic works persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| course_id | uuid | No | — | FK courses.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | course id |
| project_id | uuid | Yes | — | FK projects.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | project id |
| work_type | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | work type |
| media_id | uuid | Yes | — | FK media_assets.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | media id |
| external_url | text | Yes | — | — | No | — | HTTPS URL | Internal until permitted | external url |
| contribution | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | contribution |
| description | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | description |
| work_date | date | Yes | — | — | No | — | Validate by domain | Internal until permitted | work date |
| team | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | team |
| distribution_allowed | boolean | Yes | — | — | No | — | Validate by domain | Internal until permitted | distribution allowed |

Indexes: IX-022, IX-023, IX-024.

### `academic_transcripts`

Domain: Campus. Source: MOD-018. Feature candidates: FEAT-019. FR candidates from source feature linkage: FR-019. Mapping formal only; semantic review pending. Purpose: academic transcripts persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| course_id | uuid | No | — | FK courses.id | No | RESTRICT | Existing permitted reference; Validate by domain | Restricted | course id |
| grade | text | Yes | — | — | No | — | Validate by domain | Restricted | grade |
| credits | numeric | Yes | — | — | No | CHECK > 0 | Positive | Restricted | credits |
| period | text | Yes | — | — | No | — | Validate by domain | Restricted | period |
| weight | numeric | Yes | — | — | No | — | Configured range | Restricted | weight |
| retake_note | text | Yes | — | — | No | — | Validate by domain | Restricted | retake note |

Indexes: IX-025.

### `campus_activities`

Domain: Campus. Source: MOD-019. Feature candidates: FEAT-020. FR candidates from source feature linkage: FR-020. Mapping formal only; semantic review pending. Purpose: campus activities persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| activity_date | date | Yes | — | — | No | — | Validate by domain | Internal until permitted | activity date |
| role | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | role |

Indexes: PK/unique only.

### `gpa_configurations`

Domain: Campus. Source: MOD-020. Feature candidates: FEAT-021. FR candidates from source feature linkage: FR-021, FR-108, FR-109, FR-110, FR-111, FR-162, FR-163, FR-164, FR-165, FR-166, FR-167, FR-182. Mapping formal only; semantic review pending. Purpose: gpa configurations persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| grade_scale | jsonb | Yes | — | — | No | — | Unique grade codes and finite weights | Internal until permitted | grade scale |
| retake_policy | text | Yes | — | — | No | — | Explicit selected policy | Internal until permitted | retake policy |
| rounding_scale | integer | Yes | — | — | No | — | Nonnegative configured precision | Internal until permitted | rounding scale |

Indexes: PK/unique only.

### `personal_thoughts`

Domain: Personal. Source: MOD-021. Feature candidates: FEAT-022. FR candidates from source feature linkage: FR-022. Mapping formal only; semantic review pending. Purpose: personal thoughts persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| body | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | body |
| source | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | source |

Indexes: PK/unique only.

### `learning_items`

Domain: Personal. Source: MOD-022. Feature candidates: FEAT-023. FR candidates from source feature linkage: FR-023. Mapping formal only; semantic review pending. Purpose: learning items persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| topic | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | topic |
| domain_status | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | domain status |
| evidence | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | evidence |
| goal | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | goal |
| learning_source | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | learning source |
| progress | numeric | Yes | — | — | No | — | Configured unit and range | Internal until permitted | progress |
| notes | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | notes |

Indexes: PK/unique only.

### `library_items`

Domain: Personal. Source: MOD-023. Feature candidates: FEAT-024. FR candidates from source feature linkage: FR-024. Mapping formal only; semantic review pending. Purpose: library items persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| item_type | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | item type |
| author | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | author |
| source | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | source |
| distribution_allowed | boolean | Yes | — | — | No | — | Validate by domain | Internal until permitted | distribution allowed |
| publisher | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | publisher |
| publication_year | integer | Yes | — | — | No | — | Valid year | Internal until permitted | publication year |
| identifier | text | Yes | — | — | No | — | ISBN or DOI when supplied | Internal until permitted | identifier |
| description | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | description |
| private_notes | text | Yes | — | — | No | — | Validate by domain | Restricted | private notes |
| reading_status | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | reading status |
| cover_id | uuid | Yes | — | FK media_assets.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | cover id |
| file_id | uuid | Yes | — | FK media_assets.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | file id |
| license | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | license |
| external_url | text | Yes | — | — | No | — | HTTPS URL | Internal until permitted | external url |

Indexes: IX-026, IX-027.

### `media_items`

Domain: Personal. Source: MOD-024. Feature candidates: FEAT-025. FR candidates from source feature linkage: FR-025, FR-118. Mapping formal only; semantic review pending. Purpose: media items persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| media_type | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | media type |
| rating | numeric | Yes | — | — | No | — | Configured scale | Internal until permitted | rating |
| review | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | review |
| domain_status | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | domain status |
| genres | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | genres |
| list_name | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | list name |
| source | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | source |
| cover_id | uuid | Yes | — | FK media_assets.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | cover id |
| release_year | integer | Yes | — | — | No | — | Valid year | Internal until permitted | release year |
| external_id | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | external id |
| synced_at | timestamptz | Yes | — | — | No | — | Validate by domain | Internal until permitted | synced at |
| episode_count | integer | Yes | — | — | No | CHECK >= 0 | Nonnegative | Internal until permitted | episode count |
| watched_count | integer | Yes | — | — | No | CHECK >= 0 | Nonnegative and ≤ episode_count if known | Internal until permitted | watched count |
| chapter_count | integer | Yes | — | — | No | CHECK >= 0 | Nonnegative | Internal until permitted | chapter count |
| read_count | integer | Yes | — | — | No | CHECK >= 0 | Nonnegative and ≤ chapter_count if known | Internal until permitted | read count |
| director | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | director |
| integration_id | uuid | Yes | — | FK integration_configurations.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | integration id |

Composite unique: (integration_id, media_type, external_id) when all supplied.

Indexes: IX-028, IX-029.

### `favorite_collections`

Domain: Personal. Source: MOD-025. Feature candidates: FEAT-025. FR candidates from source feature linkage: FR-025, FR-118. Mapping formal only; semantic review pending. Purpose: favorite collections persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| name | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | name |
| description | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | description |
| collection_type | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | collection type |

Indexes: PK/unique only.

### `favorite_collection_entries`

Domain: Personal. Source: MOD-026. Feature candidates: FEAT-025. FR candidates from source feature linkage: FR-025, FR-118. Mapping formal only; semantic review pending. Purpose: favorite collection entries persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| collection_id | uuid | No | — | FK favorite_collections.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | collection id |
| media_item_id | uuid | No | — | FK media_items.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | media item id |
| unit | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | unit |
| favorite_type | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | favorite type |
| rank | integer | Yes | — | — | No | CHECK > 0 | Positive | Internal until permitted | rank |
| notes | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | notes |
| episode_ref | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | episode ref |
| chapter_ref | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | chapter ref |
| character_ref | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | character ref |
| scene_ref | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | scene ref |

Composite unique: (collection_id, rank) when rank supplied.

Indexes: IX-030, IX-031.

### `gallery_albums`

Domain: Personal. Source: MOD-027. Feature candidates: FEAT-026. FR candidates from source feature linkage: FR-026. Mapping formal only; semantic review pending. Purpose: gallery albums persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| description | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | description |

Indexes: PK/unique only.

### `gallery_photos`

Domain: Personal. Source: MOD-028. Feature candidates: FEAT-026. FR candidates from source feature linkage: FR-026. Mapping formal only; semantic review pending. Purpose: gallery photos persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| album_id | uuid | No | — | FK gallery_albums.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | album id |
| media_id | uuid | No | — | FK media_assets.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | media id |
| distribution_allowed | boolean | Yes | — | — | No | — | Validate by domain | Internal until permitted | distribution allowed |
| caption | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | caption |

Indexes: IX-032, IX-033.

### `roadmap_items`

Domain: Personal. Source: MOD-029. Feature candidates: FEAT-027. FR candidates from source feature linkage: FR-027. Mapping formal only; semantic review pending. Purpose: roadmap items persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| target | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | target |
| domain_status | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | domain status |
| period | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | period |
| description | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | description |
| priority | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | priority |
| target_date | date | Yes | — | — | No | — | Validate by domain | Internal until permitted | target date |
| progress | numeric | Yes | — | — | No | — | Configured unit and range | Internal until permitted | progress |
| project_id | uuid | Yes | — | FK projects.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | project id |

Indexes: IX-034.

### `website_information`

Domain: Website. Source: MOD-030. Feature candidates: FEAT-028. FR candidates from source feature linkage: FR-028. Mapping formal only; semantic review pending. Purpose: website information persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| body | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | body |

Indexes: PK/unique only.

### `website_releases`

Domain: Website. Source: MOD-031. Feature candidates: FEAT-029. FR candidates from source feature linkage: FR-029. Mapping formal only; semantic review pending. Purpose: website releases persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| version_label | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | version label |
| released_on | date | Yes | — | — | No | — | Validate by domain | Internal until permitted | released on |
| release_status | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | release status |

Indexes: PK/unique only.

### `changelog_entries`

Domain: Website. Source: MOD-032. Feature candidates: FEAT-029. FR candidates from source feature linkage: FR-029. Mapping formal only; semantic review pending. Purpose: changelog entries persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| release_id | uuid | No | — | FK website_releases.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | release id |
| changes | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | changes |
| change_type | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | change type |

Indexes: IX-035.

### `benchmark_results`

Domain: Website. Source: MOD-033. Feature candidates: FEAT-030. FR candidates from source feature linkage: FR-030, FR-128. Mapping formal only; semantic review pending. Purpose: benchmark results persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| metric | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | metric |
| value | numeric | Yes | — | — | No | — | Finite | Internal until permitted | value |
| method | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | method |
| measured_at | timestamptz | Yes | — | — | No | — | Validate by domain | Internal until permitted | measured at |
| page_url | text | Yes | — | — | No | — | HTTPS URL | Internal until permitted | page url |
| device | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | device |
| performance | numeric | Yes | — | — | No | — | Tool scale | Internal until permitted | performance |
| accessibility | numeric | Yes | — | — | No | — | Tool scale | Internal until permitted | accessibility |
| best_practices | numeric | Yes | — | — | No | — | Tool scale | Internal until permitted | best practices |
| seo | numeric | Yes | — | — | No | — | Tool scale | Internal until permitted | seo |
| tool_version | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | tool version |
| evidence_id | uuid | Yes | — | FK media_assets.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | evidence id |

Indexes: IX-036.

### `technical_overviews`

Domain: Website. Source: MOD-034. Feature candidates: FEAT-031. FR candidates from source feature linkage: FR-031. Mapping formal only; semantic review pending. Purpose: technical overviews persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| technology_summary | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | technology summary |
| architecture_summary | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | architecture summary |

Indexes: PK/unique only.

### `inspirations`

Domain: Website. Source: MOD-035. Feature candidates: FEAT-032. FR candidates from source feature linkage: FR-032. Mapping formal only; semantic review pending. Purpose: inspirations persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| url | text | Yes | — | — | No | — | HTTPS URL | Internal until permitted | url |
| reason | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | reason |
| attribution | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | attribution |

Indexes: PK/unique only.

### `compiler_configurations`

Domain: Utilities. Source: MOD-038. Feature candidates: FEAT-035. FR candidates from source feature linkage: FR-035, FR-112, FR-113, FR-114, FR-115, FR-116, FR-117, FR-168, FR-169, FR-170, FR-171, FR-172, FR-173, FR-174. Mapping formal only; semantic review pending. Purpose: compiler configurations persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| language_name | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | language name |
| resource_limits | jsonb | Yes | — | — | No | — | Runtime-supported limits only | Internal until permitted | resource limits |
| enabled | boolean | No | false | — | No | — | Validate by domain | Internal until permitted | enabled |

Indexes: PK/unique only.

### `code_examples`

Domain: Utilities. Source: MOD-039. Feature candidates: FEAT-035. FR candidates from source feature linkage: FR-035, FR-112, FR-113, FR-114, FR-115, FR-116, FR-117, FR-168, FR-169, FR-170, FR-171, FR-172, FR-173, FR-174. Mapping formal only; semantic review pending. Purpose: code examples persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| language_name | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | language name |
| source_code | text | Yes | — | — | No | — | Display as text never execute in main origin | Internal until permitted | source code |

Indexes: PK/unique only.

### `guestbook_entries`

Domain: Community. Source: MOD-040. Feature candidates: FEAT-036. FR candidates from source feature linkage: FR-036, FR-119, FR-120, FR-181. Mapping formal only; semantic review pending. Purpose: guestbook entries persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| message | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | message |
| display_name | text | Yes | — | — | No | — | Validate by domain | Internal until permitted | display name |
| contact | text | Yes | — | — | No | — | Validate by domain | Restricted | contact |
| moderation_status | text | No | pending | — | No | Allowlist | pending approved rejected | Internal until permitted | moderation status |

Indexes: IX-043.

### `feedback`

Domain: Community. Source: MOD-041. Feature candidates: FEAT-037. FR candidates from source feature linkage: FR-037, FR-121. Mapping formal only; semantic review pending. Purpose: feedback persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| message | text | Yes | — | — | No | — | Validate by domain | Restricted | message |
| contact | text | Yes | — | — | No | — | Validate by domain | Restricted | contact |
| domain_status | text | Yes | — | — | No | — | Validate by domain | Restricted | domain status |

Indexes: PK/unique only.

### `faq_items`

Domain: Utilities. Source: MOD-056. Feature candidates: FEAT-040. FR candidates from source feature linkage: FR-040, FR-125, FR-191, FR-192, FR-193, FR-194, FR-195, FR-196, FR-197, FR-198. Mapping formal only; semantic review pending. Purpose: faq items persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | — | PK; FK content_items.id | Yes | RESTRICT | Existing content root | Internal | Identitas konten bersama |
| question | text | Yes | — | — | No | — | Nonblank on publication | Internal until permitted | question |
| answer | text | Yes | — | — | No | — | Nonblank on publication | Internal until permitted | answer |

Indexes: PK/unique only.

### `project_technologies`

Domain: Portfolio. Source: MOD-008, MOD-011. Feature candidates: FEAT-015, FEAT-031. FR candidates from source feature linkage: FR-015, FR-031. Mapping formal only; semantic review pending. Purpose: project technologies persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| project_id | uuid | No | — | FK projects.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | project id |
| technology_id | uuid | No | — | FK technologies.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | technology id |

Composite unique: (project_id, technology_id).

Indexes: IX-037, IX-038.

### `content_revisions`

Domain: CMS. Source: MOD-047. Feature candidates: FEAT-081. FR candidates from source feature linkage: FR-081, FR-105. Mapping formal only; semantic review pending. Purpose: content revisions persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| content_id | uuid | No | — | FK content_items.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | content id |
| revision_number | integer | No | — | — | No | CHECK > 0 | Positive | Internal until permitted | revision number |
| snapshot | jsonb | No | — | — | No | — | Validated versioned snapshot | Internal until permitted | snapshot |
| created_at | timestamptz | No | now() | — | No | — | Validate by domain | Internal until permitted | created at |

Composite unique: (content_id, revision_number).

Indexes: IX-039.

### `website_settings`

Domain: Operations. Source: MOD-048. Feature candidates: FEAT-073. FR candidates from source feature linkage: FR-073, FR-132. Mapping formal only; semantic review pending. Purpose: website settings persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| setting_key | text | No | — | — | No | — | Allowlisted key | Internal until permitted | setting key |
| value | jsonb | No | — | — | No | — | Key-specific schema | Internal until permitted | value |
| updated_at | timestamptz | No | now() | — | No | — | Validate by domain | Internal until permitted | updated at |

Composite unique: (setting_key).

Indexes: PK/unique only.

### `navigation_settings`

Domain: Operations. Source: MOD-049. Feature candidates: FEAT-001. FR candidates from source feature linkage: FR-001, FR-126. Mapping formal only; semantic review pending. Purpose: navigation settings persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| route_id | text | No | — | — | No | — | Existing ROUTE ID | Internal until permitted | route id |
| visible | boolean | No | false | — | No | — | Validate by domain | Internal until permitted | visible |
| sort_order | integer | Yes | — | — | No | CHECK >= 0 | Nonnegative | Internal until permitted | sort order |

Composite unique: (route_id).

Indexes: PK/unique only.

### `integration_configurations`

Domain: Operations. Source: MOD-050. Feature candidates: FEAT-072. FR candidates from source feature linkage: FR-072, FR-180. Mapping formal only; semantic review pending. Purpose: integration configurations persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| provider | text | No | — | — | No | — | Allowlisted five active providers | Internal until permitted | provider |
| enabled | boolean | No | false | — | No | — | Validate by domain | Internal until permitted | enabled |
| credential_ref | text | Yes | — | — | No | — | Secret reference only | Restricted | credential ref |
| updated_at | timestamptz | No | now() | — | No | — | Validate by domain | Internal until permitted | updated at |

Composite unique: (provider).

Indexes: PK/unique only.

### `integration_logs`

Domain: Operations. Source: MOD-051. Feature candidates: FEAT-072. FR candidates from source feature linkage: FR-072, FR-180. Mapping formal only; semantic review pending. Purpose: integration logs persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| configuration_id | uuid | No | — | FK integration_configurations.id | No | RESTRICT | Existing permitted reference; Validate by domain | Internal until permitted | configuration id |
| started_at | timestamptz | No | — | — | No | — | Validate by domain | Internal until permitted | started at |
| finished_at | timestamptz | Yes | — | — | No | — | Validate by domain | Internal until permitted | finished at |
| outcome | text | No | — | — | No | — | running success failure | Internal until permitted | outcome |
| error_code | text | Yes | — | — | No | — | Redacted classification | Internal until permitted | error code |

Indexes: IX-040, IX-045.

### `audit_logs`

Domain: Operations. Source: MOD-052. Feature candidates: FEAT-073. FR candidates from source feature linkage: FR-073, FR-132. Mapping formal only; semantic review pending. Purpose: audit logs persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| actor_ref | text | Yes | — | — | No | — | Auth user ID string | Restricted | actor ref |
| action | text | No | — | — | No | — | Allowlisted event | Restricted | action |
| target_ref | text | Yes | — | — | No | — | Audit reference not live FK | Restricted | target ref |
| created_at | timestamptz | No | now() | — | No | — | Validate by domain | Restricted | created at |
| outcome | text | No | — | — | No | — | success failure | Restricted | outcome |

Indexes: IX-044.

### `backup_records`

Domain: Operations. Source: MOD-053. Feature candidates: FEAT-074. FR candidates from source feature linkage: FR-074, FR-130, FR-131. Mapping formal only; semantic review pending. Purpose: backup records persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| created_at | timestamptz | No | now() | — | No | — | Validate by domain | Restricted | created at |
| scope | text | No | — | — | No | — | Validate by domain | Restricted | scope |
| manifest_ref | text | Yes | — | — | No | — | Private reference | Restricted | manifest ref |
| manifest_sha256 | text | Yes | — | — | No | — | 64 hex | Restricted | manifest sha256 |
| outcome | text | No | — | — | No | — | Validate by domain | Restricted | outcome |
| restore_outcome | text | Yes | — | — | No | — | Validate by domain | Restricted | restore outcome |

Indexes: PK/unique only.

### `analytics_aggregates`

Domain: Operations. Source: MOD-054. Feature candidates: FEAT-071. FR candidates from source feature linkage: FR-071. Mapping formal only; semantic review pending. Purpose: analytics aggregates persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| metric | text | No | — | — | No | — | Validate by domain | Internal until permitted | metric |
| period_start | date | No | — | — | No | — | Validate by domain | Internal until permitted | period start |
| period_end | date | No | — | — | No | — | Validate by domain | Internal until permitted | period end |
| value | numeric | No | — | — | No | — | Nonnegative aggregate | Internal until permitted | value |

Indexes: PK/unique only.

### `service_status`

Domain: Operations. Source: MOD-055. Feature candidates: FEAT-059. FR candidates from source feature linkage: FR-059. Mapping formal only; semantic review pending. Purpose: service status persistence and integrity.

| Column | Data Type | Nullable | Default | PK/FK | Unique | Constraint | Validation | Sensitivity | Description |
|---|---|---|---|---|---|---|---|---|---|
| id | uuid | No | generated | PK | Yes | — | UUID | Internal | Identitas sistem |
| service | text | No | — | — | No | — | Validate by domain | Internal until permitted | service |
| status | text | No | — | — | No | — | Verified observation | Internal until permitted | status |
| observed_at | timestamptz | No | — | — | No | — | Validate by domain | Internal until permitted | observed at |

Indexes: PK/unique only.

## Relationship and index references

| Index | Table | Columns |
|---|---|---|
| IX-001 | categories | parent_id |
| IX-002 | content_categories | content_id |
| IX-003 | content_categories | category_id |
| IX-004 | content_tags | content_id |
| IX-005 | content_tags | tag_id |
| IX-006 | content_media | content_id |
| IX-007 | content_media | media_id |
| IX-008 | home_configurations | profile_id |
| IX-009 | home_configurations | featured_project_id |
| IX-010 | home_configurations | now_activity_id |
| IX-011 | profiles | photo_id |
| IX-012 | certificates | evidence_id |
| IX-013 | curriculum_vitae | file_id |
| IX-014 | project_versions | project_id |
| IX-015 | repository_references | project_id |
| IX-016 | semesters | college_id |
| IX-017 | courses | semester_id |
| IX-018 | course_syllabi | course_id |
| IX-019 | course_syllabi | media_id |
| IX-020 | course_materials | course_id |
| IX-021 | course_materials | media_id |
| IX-022 | academic_works | course_id |
| IX-023 | academic_works | project_id |
| IX-024 | academic_works | media_id |
| IX-025 | academic_transcripts | course_id |
| IX-026 | library_items | cover_id |
| IX-027 | library_items | file_id |
| IX-028 | media_items | cover_id |
| IX-029 | media_items | integration_id |
| IX-030 | favorite_collection_entries | collection_id |
| IX-031 | favorite_collection_entries | media_item_id |
| IX-032 | gallery_photos | album_id |
| IX-033 | gallery_photos | media_id |
| IX-034 | roadmap_items | project_id |
| IX-035 | changelog_entries | release_id |
| IX-036 | benchmark_results | evidence_id |
| IX-037 | project_technologies | project_id |
| IX-038 | project_technologies | technology_id |
| IX-039 | content_revisions | content_id |
| IX-040 | integration_logs | configuration_id |
| IX-041 | content_items | publication_status, visibility, kind |
| IX-042 | content_items | scheduled_at |
| IX-043 | guestbook_entries | moderation_status |
| IX-044 | audit_logs | created_at |
| IX-045 | integration_logs | started_at |

## Content Model traceability

| Model | Name | Feature | Representation |
|---|---|---|---|
| MOD-001 | Home Configuration | FEAT-008 | home_configurations |
| MOD-002 | Now Activity | FEAT-009 | now_activities |
| MOD-003 | Profile | FEAT-010 | profiles |
| MOD-004 | Social Link | FEAT-011 | social_links |
| MOD-005 | Certificate | FEAT-012 | certificates |
| MOD-006 | Curriculum Vitae | FEAT-013 | curriculum_vitae |
| MOD-007 | Contact Method | FEAT-014 | contact_methods |
| MOD-008 | Project | FEAT-015 | projects, project_technologies |
| MOD-009 | Project Version | FEAT-043 | project_versions |
| MOD-010 | Repository Reference | FEAT-016 | repository_references |
| MOD-011 | Technology | FEAT-031 | technologies, project_technologies |
| MOD-012 | College | FEAT-017 | colleges |
| MOD-013 | Semester | FEAT-018 | semesters |
| MOD-014 | Course | FEAT-018 | courses |
| MOD-015 | Course Syllabus | FEAT-018 | course_syllabi |
| MOD-016 | Course Material | FEAT-018 | course_materials |
| MOD-017 | Academic Work | FEAT-018 | academic_works |
| MOD-018 | Academic Transcript | FEAT-019 | academic_transcripts |
| MOD-019 | Campus Activity | FEAT-020 | campus_activities |
| MOD-020 | GPA Configuration | FEAT-021 | gpa_configurations |
| MOD-021 | Personal Thought | FEAT-022 | personal_thoughts |
| MOD-022 | Learning Item | FEAT-023 | learning_items |
| MOD-023 | Library Item | FEAT-024 | library_items |
| MOD-024 | Media Item | FEAT-025 | media_items |
| MOD-025 | Favorite Collection | FEAT-025 | favorite_collections |
| MOD-026 | Favorite Collection Entry | FEAT-025 | favorite_collection_entries |
| MOD-027 | Gallery Album | FEAT-026 | gallery_albums |
| MOD-028 | Gallery Photo | FEAT-026 | gallery_photos |
| MOD-029 | Roadmap Item | FEAT-027 | roadmap_items |
| MOD-030 | Website Information | FEAT-028 | website_information |
| MOD-031 | Website Release | FEAT-029 | website_releases |
| MOD-032 | Changelog Entry | FEAT-029 | changelog_entries |
| MOD-033 | Benchmark Result | FEAT-030 | benchmark_results |
| MOD-034 | Technical Overview | FEAT-031 | technical_overviews |
| MOD-035 | Inspiration | FEAT-032 | inspirations |
| MOD-036 | Sitemap Graph | FEAT-033 | Derived from published route/content graph; no table |
| MOD-037 | Website Statistics | FEAT-034 | Derived public aggregate; no table |
| MOD-038 | Compiler Configuration | FEAT-035 | compiler_configurations |
| MOD-039 | Code Example | FEAT-035 | code_examples |
| MOD-040 | Guestbook Entry | FEAT-036 | guestbook_entries |
| MOD-041 | Feedback | FEAT-037 | feedback |
| MOD-042 | Administrator | FEAT-002 | Better Auth user (provider-owned) |
| MOD-043 | Authentication and Session | FEAT-002 | Better Auth session/account/verification/TOTP (provider-owned) |
| MOD-044 | Media Asset | FEAT-004 | media_assets, content_media |
| MOD-045 | Category | FEAT-003 | categories, content_categories |
| MOD-046 | Tag | FEAT-003 | tags, content_tags |
| MOD-047 | Content Revision | FEAT-081 | content_revisions |
| MOD-048 | Website Settings | FEAT-073 | website_settings |
| MOD-049 | Navigation Settings | FEAT-001 | navigation_settings |
| MOD-050 | Integration Configuration | FEAT-072 | integration_configurations |
| MOD-051 | Integration Log | FEAT-072 | integration_logs |
| MOD-052 | Audit Log | FEAT-073 | audit_logs |
| MOD-053 | Backup Record | FEAT-074 | backup_records |
| MOD-054 | Analytics | FEAT-071 | analytics_aggregates |
| MOD-055 | Service Status | FEAT-059 | service_status |
| MOD-056 | FAQ Item | FEAT-040 | faq_items |

## Publication and field-level privacy

Project title (root), summary and contribution required at publication. Other project fields optional unless a specific relation/permission requires them. FAQ question, answer and root sort_order required on publication; status and visibility at creation. File/link academic source required on publication, asset permission conditional on distribution. Guestbook contact, feedback, transcript data, secret references, audit and backups restricted. Media key never exposed directly; authorization gateway. No private content in search, feed, sitemap, graph or cache. All other model-specific obligations are provisional; source attributes may have redundant or overly broad labels. Review against DEC-027 before final DDL.

## Authentication provider-owned fields

Better Auth owns user, session, account, verification and TOTP plugin tables; exact names, generated columns, keys and adapter compatibility Pending Verification against selected version. No second administrator/password table. Application schema does not depend on guessed auth FK type. Audit actor_ref is immutable opaque string; no authorization from audit data. Provision one account only, disable signup, require TOTP before full session; verify recovery codes and revocation. Provider-owned tables are excluded from physical application count and are a P0 blocker for final migration design.

No fabricated provider columns are enumerated; dictionary not complete for provider-owned schema until generator output is reviewed.

## Open Decisions

Provider-owned column inventory, numeric precision, all per-model field obligation/validation, retention implementation (OD-04 policy approved) and domain enum values pending technical review.

REV-02 — Setiap content root yang memerlukan subtype memiliki tepat satu subtype sesuai kind pada akhir setiap transaksi, termasuk Draft. Pembuatan atomik; subtype salah, ganda atau gagal menyebabkan rollback. Validasi kelengkapan publikasi terpisah. Record operasional non-content tidak wajib subtype. Trigger/constraint final Pending Technical Verification.

OD-01 (Policy Approved): satu sumber aktif, media_id XOR external_url. Draft boleh belum memiliki sumber, tetapi tidak boleh memiliki keduanya; publikasi memerlukan tepat satu sumber valid. Request dengan kedua sumber ditolak sebagai validation error. Penggantian jenis sumber atomik, hapus referensi sumber lama tanpa menghapus objek yang masih digunakan; periksa provenance, hak distribusi dan verified media.

REV-18/19 — Upload grant hanya untuk staging key. Service menulis final key berbeda; cegah perubahan selama verifikasi/finalize, verifikasi bytes, ukuran, tipe dan hash final object sebelum commit metadata verified. Grant lama tidak dapat menimpa final object. Penggantian membuat objek final baru dan wajib diverifikasi. Commit gagal: objek yatim tidak dapat didistribusikan; cleanup mengikuti OD-04. Conditional write, copy, checksum dan enforcement kredensial R2 Pending Technical Verification.

OD-02 (Policy Approved): hanya atribut milik provider boleh diperbarui otomatis; kontribusi, ulasan dan perubahan administrator dipertahankan. Gunakan stable external identity, bukan judul; konflik ambigu direview admin. Sync tidak mengubah publication status atau visibility dan kegagalan tidak menghapus data manual. API berbayar perlu persetujuan. Detail matrix dan schema sebelum implementasi integrasi.

Gunakan kebijakan retensi awal berikut.

| Data | Kebijakan |
|---|---|
| Konten aktif | Selama masih dibutuhkan |
| Trash | 30 hari sebelum eligible untuk permanent deletion |
| Orphan media | 7 hari setelah dependency check |
| Failed staging upload | 24 jam atau setelah upload grant berakhir, mana yang lebih lama |
| Operational logs | 30 hari |
| Security audit logs | 90 hari |
| Feedback selesai ditangani | Review penghapusan setelah 90 hari |
| Backup | Pertahankan tiga snapshot terakhir yang berhasil diverifikasi |
| Browser-local GPA dan compiler | Sampai pengguna melakukan reset atau browser menghapus data |

Ketentuan:

- Cleanup dilakukan secara manual pada P0.
- Tidak perlu membangun automated retention engine.
- Eligible for deletion tidak berarti otomatis dihapus.
- Jangan menghapus media yang masih direferensikan.
- Jangan menghapus backup valid sebelum penggantinya berhasil diverifikasi.
- Backup tetap terenkripsi dan terpisah dari produksi.
- Retensi dapat ditinjau kembali berdasarkan kebutuhan operasional, kapasitas dan kewajiban yang berlaku.

RPO, RTO dan jadwal backup aktual tetap harus ditetapkan sebelum production deployment.

OD-05 (Policy Approved): restore Trash menjadi Draft dengan visibility sebelumnya; validasi relasi, atribut wajib dan hak distribusi sebelum publikasi ulang manual. Disaster recovery pada environment terisolasi mempertahankan status dan visibility snapshot, menahan distribusi sampai rekonsiliasi privasi/penghapusan dan owner approval; konten meragukan tetap ditahan. Jangan pulihkan sesi lama otomatis. Distribution hold bukan enum Quarantine.

Domain-specific validators and table implementation mapping remain Phase 05 tasks (REV-03/07). These invariants govern existing field definitions; no physical schema or migration is verified.

## References

- Phase03 Approved Baseline FAQ: CONTEXT.md, FEATURES.md, DECISIONS.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md.
- Master Prompt Phase 04 dan TECH_STACK.md v0.1.0.
- Keputusan teknis bersyarat; versi dan kompatibilitas runtime belum diuji.
- DATABASE.md v0.1.0 (same proposal).

Reconciliation reference: approved OD-01–05 and targeted remediation prompt, 6 Desember 2026. Version references to v0.1.0 above identify original design sources; use reconciled package for current policy. Documentation Fixed / Policy Approved do not mean implemented or tested.

## Revision History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 5 Desember 2026 | Proposal teknis awal untuk review |
| v0.1.1 | 6 Desember 2026 | REV-02/18/19, OD-01/02/04/05; targeted reconciliation, no runtime tests. |
