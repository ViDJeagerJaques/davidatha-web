# DATABASE.md — Personal Digital Ecosystem

## Document Control

| Field | Value |
|---|---|
| Document Name | DATABASE.md |
| Version | v0.1.1 |
| Status | Draft — Pending Final Approval |
| Phase | Phase 04 |
| Owner | David Atha |
| Source | Phase03 Approved Baseline FAQ |
| Last Updated | 6 Desember 2026 |

## Purpose and design rationale

DB-01–DB-08: PostgreSQL on Neon; Drizzle ORM/Kit; separate R2 bytes and metadata; browser-local simulations; normalized domain tables; publication and visibility independent; migration and ERD/dictionary. Proposal only, no SQL executed. Shared content root provides real FK targets for media/tags/revisions. Domain-specific subtype tables avoid unconstrained polymorphic references and arbitrary JSONB. JSONB limited to settings, configured grade scale, revision snapshot and runtime configuration. Each content root belongs to exactly one matching subtype, enforced by application transaction and proposed database trigger/deferred validation (Pending Verification). No multi-tenant design.

## Conceptual to logical mapping

All 56 source models were inspected by catalog name and attribute rows. Mapping represents conceptual responsibility, not verified full field coverage. MOD-036/037 derived rather than duplicated. MOD-042/043 provider-owned. All other models have proposed application representation. Domain attributes remain provisional where source validation or policy is unclear.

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

## Physical table inventory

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

Application proposal: 57 tables; 80 FK columns; 357 columns; 45 proposed non-PK index entries (review redundancy with unique constraints). Auth provider tables not included.

## Keys, cardinality and constraints

UUID primary keys for application-owned entities; subtype PK is FK to content_items. Root-to-subtype one-to-zero-or-one per subtype; application enforces exactly one matching type at the end of each transaction, including Draft. Parent-child FK restricts physical deletion; optional references nullable; many-to-many via junctions. Parent visibility must be checked recursively when child requires its context. No cascade physical deletion by default. Junction uniqueness and scoped identity proposals:

| Table | Unique constraint proposal |
|---|---|
| content_items | (kind, slug) where slug is not null |
| categories | (domain, name) proposed; confirm hierarchy naming |
| tags | (domain, name) |
| content_categories | (content_id, category_id) |
| content_tags | (content_id, tag_id) |
| content_media | (content_id, media_id, purpose) |
| project_technologies | (project_id, technology_id) |
| content_revisions | (content_id, revision_number) |
| integration_configurations | (provider) |
| website_settings | (setting_key) |
| navigation_settings | (route_id) |
| repository_references | (project_id, url) |
| media_items | (integration_id, media_type, external_id) when all supplied |
| favorite_collection_entries | (collection_id, rank) when rank supplied |


Publication enum: draft, scheduled, published, archived, trash. Visibility enum: public, unlisted, private. Separate columns, default draft/private (FAQ default is provisional, conservative; owner decision remains open). Academic transcript private by default, never copied from GPA browser. Scheduled requires scheduled_at; trash requires trashed_at; published requires published_at. Publish validates type-specific required fields; database nullability allows partial drafts. Project requires title, summary and contribution only; repository, demo, dates and documentation optional. FAQ requires question, answer and sort_order; public delivery only Published + Public. Ties pending owner; provisional stable id ordering. Guestbook also requires approved moderation; feedback never public by default. Private notes and contacts excluded from public projections. Preview reads authorized draft without state change. OD-01 (Policy Approved): satu sumber aktif, media_id XOR external_url. Draft boleh belum memiliki sumber, tetapi tidak boleh memiliki keduanya; publikasi memerlukan tepat satu sumber valid. Request dengan kedua sumber ditolak sebagai validation error. Penggantian jenis sumber atomik, hapus referensi sumber lama tanpa menghapus objek yang masih digunakan; periksa provenance, hak distribusi dan verified media. Library distribution permission and asset verification required. Checks for date ordering, positive SKS, media progress <= known total, no cyclic category parent, valid URL scheme, bounded lengths and per-domain policy; unspecified numeric limits TBD. Cross-row constraints verified in service transaction; database check/trigger proposal must be tested before schema approval.

## Authentication schema

Better Auth owns user, session, account, verification and TOTP plugin tables; exact names, generated columns, keys and adapter compatibility Pending Verification against selected version. No second administrator/password table. Application schema does not depend on guessed auth FK type. Audit actor_ref is immutable opaque string; no authorization from audit data. Provision one account only, disable signup, require TOTP before full session; verify recovery codes and revocation. Provider-owned tables are excluded from physical application count and are a P0 blocker for final migration design.

## Index strategy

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

Unique constraints create their own indexes; avoid redundant indexes after EXPLAIN. Search P0/P1 small data use bounded parameterized substring search after visibility filter; consider PostgreSQL full-text/trigram only after measurement. No embeddings or vector database.

## Transaction boundaries and lifecycle

Create root + subtype + references atomically. Update locks current lock_version; increment on success; revision snapshot P1 with unique revision number; audit action on commit. Publish verifies all references and rights before status transition. Trash changes root state, retains children and assets; direct reads deny through policy. OD-05 (Policy Approved): restore Trash menjadi Draft dengan visibility sebelumnya; validasi relasi, atribut wajib dan hak distribusi sebelum publikasi ulang manual. Disaster recovery pada environment terisolasi mempertahankan status dan visibility snapshot, menahan distribusi sampai rekonsiliasi privasi/penghapusan dan owner approval; konten meragukan tetap ditahan. Jangan pulihkan sesi lama otomatis. Distribution hold bukan enum Quarantine. Hard delete only after OD-04 eligibility and dependency checks. REV-18/19 — Upload grant hanya untuk staging key. Service menulis final key berbeda; cegah perubahan selama verifikasi/finalize, verifikasi bytes, ukuran, tipe dan hash final object sebelum commit metadata verified. Grant lama tidak dapat menimpa final object. Penggantian membuat objek final baru dan wajib diverifikasi. Commit gagal: objek yatim tidak dapat didistribusikan; cleanup mengikuti OD-04. Conditional write, copy, checksum dan enforcement kredensial R2 Pending Technical Verification. Integration sync bounded transaction per batch, external IDs unique, manual edits protected under OD-02; no title-only merge or automatic publication/visibility changes. Audit records append-only and redacted; external creds in secret store or encrypted references only. Analytics aggregate no visitor identity by default. Service status from actual observations; no fabricated benchmarks.

REV-02 — Setiap content root yang memerlukan subtype memiliki tepat satu subtype sesuai kind pada akhir setiap transaksi, termasuk Draft. Pembuatan atomik; subtype salah, ganda atau gagal menyebabkan rollback. Validasi kelengkapan publikasi terpisah. Record operasional non-content tidak wajib subtype. Trigger/constraint final Pending Technical Verification.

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

## Migration, seed, backup and recovery

Review Drizzle-generated diff, separate migration credential, backup, apply in nonprod and test, then controlled prod approval. No production seeds of personal facts. Synthetic fixtures separate. Consistent database snapshot + R2 manifest/hash, encrypted offline copy; verify restore on isolated DB/bucket, privacy and counts, then promote only with approval. See INFRASTRUCTURE.md. RPO/RTO and schedule TBD before production; retention OD-04 approved.

## ERD diagrams

Overall simplified (relationships shown are selected, full column inventory in DATA_DICTIONARY.md):
```mermaid
erDiagram
    CONTENT_ITEMS {
        uuid id PK
    }
    PROJECTS {
        uuid id PK, FK
    }
    COURSES {
        uuid id PK, FK
        uuid semester_id FK
    }
    FAQ_ITEMS {
        uuid id PK, FK
    }
    CONTENT_MEDIA {
        uuid id PK
        uuid content_id FK
        uuid media_id FK
    }
    MEDIA_ASSETS {
        uuid id PK
    }
    CONTENT_REVISIONS {
        uuid id PK
        uuid content_id FK
    }
    CONTENT_ITEMS ||--o{ CONTENT_MEDIA : content_id
    MEDIA_ASSETS ||--o{ CONTENT_MEDIA : media_id
    CONTENT_ITEMS ||--o| PROJECTS : subtype
    CONTENT_ITEMS ||--o| COURSES : subtype
    CONTENT_ITEMS ||--o| FAQ_ITEMS : subtype
    CONTENT_ITEMS ||--o{ CONTENT_REVISIONS : content_id
```

### Foundation ERD

```mermaid
erDiagram
    CONTENT_ITEMS {
        uuid id PK
    }
    MEDIA_ASSETS {
        uuid id PK
    }
    CATEGORIES {
        uuid id PK
        uuid parent_id FK
    }
    TAGS {
        uuid id PK
    }
    CONTENT_CATEGORIES {
        uuid id PK
        uuid content_id FK
        uuid category_id FK
    }
    CONTENT_TAGS {
        uuid id PK
        uuid content_id FK
        uuid tag_id FK
    }
    CONTENT_MEDIA {
        uuid id PK
        uuid content_id FK
        uuid media_id FK
    }
    CATEGORIES o|--o{ CATEGORIES : parent_id
    CONTENT_ITEMS ||--o{ CONTENT_CATEGORIES : content_id
    CATEGORIES ||--o{ CONTENT_CATEGORIES : category_id
    CONTENT_ITEMS ||--o{ CONTENT_TAGS : content_id
    TAGS ||--o{ CONTENT_TAGS : tag_id
    CONTENT_ITEMS ||--o{ CONTENT_MEDIA : content_id
    MEDIA_ASSETS ||--o{ CONTENT_MEDIA : media_id
```

### Core ERD

```mermaid
erDiagram
    CONTENT_ITEMS {
        uuid id PK
    }
    HOME_CONFIGURATIONS {
        uuid id PK, FK
        uuid profile_id FK
        uuid featured_project_id FK
        uuid now_activity_id FK
    }
    NOW_ACTIVITIES {
        uuid id PK, FK
    }
    PROFILES {
        uuid id PK, FK
        uuid photo_id FK
    }
    PROJECTS {
        uuid id PK, FK
    }
    CONTENT_ITEMS ||--o| HOME_CONFIGURATIONS : subtype
    PROFILES o|--o{ HOME_CONFIGURATIONS : profile_id
    PROJECTS o|--o{ HOME_CONFIGURATIONS : featured_project_id
    NOW_ACTIVITIES o|--o{ HOME_CONFIGURATIONS : now_activity_id
    CONTENT_ITEMS ||--o| NOW_ACTIVITIES : subtype
    CONTENT_ITEMS ||--o| PROFILES : subtype
    CONTENT_ITEMS ||--o| PROJECTS : subtype
```

### Profile ERD

```mermaid
erDiagram
    CONTENT_ITEMS {
        uuid id PK
    }
    PROFILES {
        uuid id PK, FK
        uuid photo_id FK
    }
    SOCIAL_LINKS {
        uuid id PK, FK
    }
    CERTIFICATES {
        uuid id PK, FK
        uuid evidence_id FK
    }
    CURRICULUM_VITAE {
        uuid id PK, FK
        uuid file_id FK
    }
    CONTACT_METHODS {
        uuid id PK, FK
    }
    MEDIA_ASSETS {
        uuid id PK
    }
    CONTENT_ITEMS ||--o| PROFILES : subtype
    MEDIA_ASSETS o|--o{ PROFILES : photo_id
    CONTENT_ITEMS ||--o| SOCIAL_LINKS : subtype
    CONTENT_ITEMS ||--o| CERTIFICATES : subtype
    MEDIA_ASSETS o|--o{ CERTIFICATES : evidence_id
    CONTENT_ITEMS ||--o| CURRICULUM_VITAE : subtype
    MEDIA_ASSETS o|--o{ CURRICULUM_VITAE : file_id
    CONTENT_ITEMS ||--o| CONTACT_METHODS : subtype
```

### Portfolio ERD

```mermaid
erDiagram
    CONTENT_ITEMS {
        uuid id PK
    }
    PROJECTS {
        uuid id PK, FK
    }
    PROJECT_VERSIONS {
        uuid id PK, FK
        uuid project_id FK
    }
    REPOSITORY_REFERENCES {
        uuid id PK, FK
        uuid project_id FK
    }
    TECHNOLOGIES {
        uuid id PK, FK
    }
    PROJECT_TECHNOLOGIES {
        uuid id PK
        uuid project_id FK
        uuid technology_id FK
    }
    CONTENT_ITEMS ||--o| PROJECTS : subtype
    CONTENT_ITEMS ||--o| PROJECT_VERSIONS : subtype
    PROJECTS ||--o{ PROJECT_VERSIONS : project_id
    CONTENT_ITEMS ||--o| REPOSITORY_REFERENCES : subtype
    PROJECTS ||--o{ REPOSITORY_REFERENCES : project_id
    CONTENT_ITEMS ||--o| TECHNOLOGIES : subtype
    PROJECTS ||--o{ PROJECT_TECHNOLOGIES : project_id
    TECHNOLOGIES ||--o{ PROJECT_TECHNOLOGIES : technology_id
```

### Campus ERD

```mermaid
erDiagram
    CONTENT_ITEMS {
        uuid id PK
    }
    COLLEGES {
        uuid id PK, FK
    }
    SEMESTERS {
        uuid id PK, FK
        uuid college_id FK
    }
    COURSES {
        uuid id PK, FK
        uuid semester_id FK
    }
    COURSE_SYLLABI {
        uuid id PK, FK
        uuid course_id FK
        uuid media_id FK
    }
    COURSE_MATERIALS {
        uuid id PK, FK
        uuid course_id FK
        uuid media_id FK
    }
    ACADEMIC_WORKS {
        uuid id PK, FK
        uuid course_id FK
        uuid project_id FK
        uuid media_id FK
    }
    ACADEMIC_TRANSCRIPTS {
        uuid id PK, FK
        uuid course_id FK
    }
    CAMPUS_ACTIVITIES {
        uuid id PK, FK
    }
    GPA_CONFIGURATIONS {
        uuid id PK, FK
    }
    MEDIA_ASSETS {
        uuid id PK
    }
    PROJECTS {
        uuid id PK, FK
    }
    CONTENT_ITEMS ||--o| PROJECTS : subtype
    CONTENT_ITEMS ||--o| COLLEGES : subtype
    CONTENT_ITEMS ||--o| SEMESTERS : subtype
    COLLEGES ||--o{ SEMESTERS : college_id
    CONTENT_ITEMS ||--o| COURSES : subtype
    SEMESTERS ||--o{ COURSES : semester_id
    CONTENT_ITEMS ||--o| COURSE_SYLLABI : subtype
    COURSES ||--o{ COURSE_SYLLABI : course_id
    MEDIA_ASSETS o|--o{ COURSE_SYLLABI : media_id
    CONTENT_ITEMS ||--o| COURSE_MATERIALS : subtype
    COURSES ||--o{ COURSE_MATERIALS : course_id
    MEDIA_ASSETS o|--o{ COURSE_MATERIALS : media_id
    CONTENT_ITEMS ||--o| ACADEMIC_WORKS : subtype
    COURSES ||--o{ ACADEMIC_WORKS : course_id
    PROJECTS o|--o{ ACADEMIC_WORKS : project_id
    MEDIA_ASSETS o|--o{ ACADEMIC_WORKS : media_id
    CONTENT_ITEMS ||--o| ACADEMIC_TRANSCRIPTS : subtype
    COURSES ||--o{ ACADEMIC_TRANSCRIPTS : course_id
    CONTENT_ITEMS ||--o| CAMPUS_ACTIVITIES : subtype
    CONTENT_ITEMS ||--o| GPA_CONFIGURATIONS : subtype
```

### Personal ERD

```mermaid
erDiagram
    CONTENT_ITEMS {
        uuid id PK
    }
    PERSONAL_THOUGHTS {
        uuid id PK, FK
    }
    LEARNING_ITEMS {
        uuid id PK, FK
    }
    LIBRARY_ITEMS {
        uuid id PK, FK
        uuid cover_id FK
        uuid file_id FK
    }
    MEDIA_ITEMS {
        uuid id PK, FK
        uuid cover_id FK
        uuid integration_id FK
    }
    FAVORITE_COLLECTIONS {
        uuid id PK, FK
    }
    FAVORITE_COLLECTION_ENTRIES {
        uuid id PK, FK
        uuid collection_id FK
        uuid media_item_id FK
    }
    GALLERY_ALBUMS {
        uuid id PK, FK
    }
    GALLERY_PHOTOS {
        uuid id PK, FK
        uuid album_id FK
        uuid media_id FK
    }
    ROADMAP_ITEMS {
        uuid id PK, FK
        uuid project_id FK
    }
    MEDIA_ASSETS {
        uuid id PK
    }
    INTEGRATION_CONFIGURATIONS {
        uuid id PK
    }
    PROJECTS {
        uuid id PK, FK
    }
    CONTENT_ITEMS ||--o| PROJECTS : subtype
    CONTENT_ITEMS ||--o| PERSONAL_THOUGHTS : subtype
    CONTENT_ITEMS ||--o| LEARNING_ITEMS : subtype
    CONTENT_ITEMS ||--o| LIBRARY_ITEMS : subtype
    MEDIA_ASSETS o|--o{ LIBRARY_ITEMS : cover_id
    MEDIA_ASSETS o|--o{ LIBRARY_ITEMS : file_id
    CONTENT_ITEMS ||--o| MEDIA_ITEMS : subtype
    MEDIA_ASSETS o|--o{ MEDIA_ITEMS : cover_id
    INTEGRATION_CONFIGURATIONS o|--o{ MEDIA_ITEMS : integration_id
    CONTENT_ITEMS ||--o| FAVORITE_COLLECTIONS : subtype
    CONTENT_ITEMS ||--o| FAVORITE_COLLECTION_ENTRIES : subtype
    FAVORITE_COLLECTIONS ||--o{ FAVORITE_COLLECTION_ENTRIES : collection_id
    MEDIA_ITEMS ||--o{ FAVORITE_COLLECTION_ENTRIES : media_item_id
    CONTENT_ITEMS ||--o| GALLERY_ALBUMS : subtype
    CONTENT_ITEMS ||--o| GALLERY_PHOTOS : subtype
    GALLERY_ALBUMS ||--o{ GALLERY_PHOTOS : album_id
    MEDIA_ASSETS ||--o{ GALLERY_PHOTOS : media_id
    CONTENT_ITEMS ||--o| ROADMAP_ITEMS : subtype
    PROJECTS o|--o{ ROADMAP_ITEMS : project_id
```

### Website ERD

```mermaid
erDiagram
    CONTENT_ITEMS {
        uuid id PK
    }
    WEBSITE_INFORMATION {
        uuid id PK, FK
    }
    WEBSITE_RELEASES {
        uuid id PK, FK
    }
    CHANGELOG_ENTRIES {
        uuid id PK, FK
        uuid release_id FK
    }
    BENCHMARK_RESULTS {
        uuid id PK, FK
        uuid evidence_id FK
    }
    TECHNICAL_OVERVIEWS {
        uuid id PK, FK
    }
    INSPIRATIONS {
        uuid id PK, FK
    }
    MEDIA_ASSETS {
        uuid id PK
    }
    CONTENT_ITEMS ||--o| WEBSITE_INFORMATION : subtype
    CONTENT_ITEMS ||--o| WEBSITE_RELEASES : subtype
    CONTENT_ITEMS ||--o| CHANGELOG_ENTRIES : subtype
    WEBSITE_RELEASES ||--o{ CHANGELOG_ENTRIES : release_id
    CONTENT_ITEMS ||--o| BENCHMARK_RESULTS : subtype
    MEDIA_ASSETS o|--o{ BENCHMARK_RESULTS : evidence_id
    CONTENT_ITEMS ||--o| TECHNICAL_OVERVIEWS : subtype
    CONTENT_ITEMS ||--o| INSPIRATIONS : subtype
```

### Utilities ERD

```mermaid
erDiagram
    CONTENT_ITEMS {
        uuid id PK
    }
    COMPILER_CONFIGURATIONS {
        uuid id PK, FK
    }
    CODE_EXAMPLES {
        uuid id PK, FK
    }
    FAQ_ITEMS {
        uuid id PK, FK
    }
    CONTENT_ITEMS ||--o| COMPILER_CONFIGURATIONS : subtype
    CONTENT_ITEMS ||--o| CODE_EXAMPLES : subtype
    CONTENT_ITEMS ||--o| FAQ_ITEMS : subtype
```

### Community ERD

```mermaid
erDiagram
    CONTENT_ITEMS {
        uuid id PK
    }
    GUESTBOOK_ENTRIES {
        uuid id PK, FK
    }
    FEEDBACK {
        uuid id PK, FK
    }
    CONTENT_ITEMS ||--o| GUESTBOOK_ENTRIES : subtype
    CONTENT_ITEMS ||--o| FEEDBACK : subtype
```

### CMS ERD

```mermaid
erDiagram
    CONTENT_ITEMS {
        uuid id PK
    }
    CONTENT_REVISIONS {
        uuid id PK
        uuid content_id FK
    }
    CONTENT_ITEMS ||--o{ CONTENT_REVISIONS : content_id
```

### Operations ERD

```mermaid
erDiagram
    CONTENT_ITEMS {
        uuid id PK
    }
    WEBSITE_SETTINGS {
        uuid id PK
    }
    NAVIGATION_SETTINGS {
        uuid id PK
    }
    INTEGRATION_CONFIGURATIONS {
        uuid id PK
    }
    INTEGRATION_LOGS {
        uuid id PK
        uuid configuration_id FK
    }
    AUDIT_LOGS {
        uuid id PK
    }
    BACKUP_RECORDS {
        uuid id PK
    }
    ANALYTICS_AGGREGATES {
        uuid id PK
    }
    SERVICE_STATUS {
        uuid id PK
    }
    INTEGRATION_CONFIGURATIONS ||--o{ INTEGRATION_LOGS : configuration_id
```

### Authentication conceptual relation (not physical schema)
```mermaid
flowchart LR
 A[Better Auth user] --> S[Session]
 A --> C[Credential account]
 A --> T[TOTP plugin state]
 V[Verification records] --> A
```
## Traceability and gaps

BL-03 partially resolved by model-to-table map; detailed field semantics not verified. MOD-001 multiple featured projects may require junction rather than single reference; MOD-024 genre taxonomy and favorite references, MOD-020 retake configuration, MOD-047 snapshot redaction, MOD-054 retention, MOD-042/043 generated schema and moderation rules need review. All 56 mapped, not all attributes confirmed. P0 schema cannot be finalized until auth schema, content-root integrity, permission enforcement and publication requirements are validated. DEC-027, DEC-029, DB-01–08, SEC-04–06 apply. See dictionary for column proposal.


## Open Decisions

Better Auth generated schema, root/subtype enforcement, detailed field obligations, FAQ order/default and purge implementation remain Pending Technical Verification or open as applicable. Academic source, retention and restore policies approved OD-01/04/05.

## References

- Phase03 Approved Baseline FAQ: CONTEXT.md, FEATURES.md, DECISIONS.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md.
- Master Prompt Phase 04 dan TECH_STACK.md v0.1.0.
- Keputusan teknis bersyarat; versi dan kompatibilitas runtime belum diuji.
- https://www.postgresql.org/docs/
- https://orm.drizzle.team/docs/overview
- https://www.better-auth.com/docs/concepts/database

Reconciliation reference: approved OD-01–05 and targeted remediation prompt, 6 Desember 2026. Version references to v0.1.0 above identify original design sources; use reconciled package for current policy. Documentation Fixed / Policy Approved do not mean implemented or tested.

## Revision History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 5 Desember 2026 | Proposal teknis awal untuk review |
| v0.1.1 | 6 Desember 2026 | REV-02/18/19, OD-01/02/04/05; targeted reconciliation, no runtime tests. |
