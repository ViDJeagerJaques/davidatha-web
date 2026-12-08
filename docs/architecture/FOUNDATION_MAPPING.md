# TASK-007 — Pemetaan bertahap untuk review

Version: v0.1.7 — 8 Desember 2026. Status: Draft untuk review; tidak mengubah keputusan produk atau mengklaim schema fisik final. Sumber atribut, PK, FK, nullability, unique, check, indeks dan sensitivitas setiap tabel tetap [DATA_DICTIONARY](DATA_DICTIONARY.md); referensi tersebut bersifat proposal dan memerlukan review semantik REV-03/07. AC dan prioritas mengikuti PRD dan TASKS, bukan ditetapkan ulang di sini.

| Tahap | Tabel/model | Task dan batas |
|---|---|---|
| Foundation yang disetujui untuk TASK-008 | categories/MOD-045; tags/MOD-046 | UUID PK; name/domain wajib; unique (domain,name); categories parent_id nullable self-FK RESTRICT, IX-001. CHECK nama menolak nilai kosong setelah trim SQL. Normalisasi nama, allowlist domain, kesesuaian domain parent dan pencegahan siklus harus diverifikasi pada TASK-016 sebelum jalur tulis CMS dipakai. Tidak ada publication atau visibility pada tabel ini; akses terkait konten harus melalui kebijakan parent. |
| P0 Shared CMS | content_items/shared; content_categories/MOD-045; content_tags/MOD-046 | TASK-016/017/018: root dan satu subtype yang sesuai harus atomik termasuk Draft; lock_version bukan dedup. Lifecycle/visibility terpisah dan output publik allowlist. FK/unique pada dictionary; jangan membangun root sendirian. |
| P0 Media | media_assets/MOD-044; content_media/MOD-044 | TASK-019/020: staging dan final berbeda, verifikasi final bytes, distribusi private-by-default; transaction dan kompensasi storage/DB perlu diuji. |
| P0 Profile/Portfolio | home_configurations/MOD-001; now_activities/MOD-002; profiles/MOD-003; social_links/MOD-004; certificates/MOD-005; curriculum_vitae/MOD-006; contact_methods/MOD-007; projects/MOD-008; repository_references/MOD-010; technologies/MOD-011; project_technologies/MOD-008/011 | TASK-022/023/024; root/subtype atomik, FK dan hak media diperiksa; publikasi project memerlukan title, summary, contribution. Kolom null tidak otomatis gagal Draft. |
| P0 Security/Operations | website_settings/MOD-048; navigation_settings/MOD-049; audit_logs/MOD-052; backup_records/MOD-053 | TASK-014/025/026/027; audit restricted dan redacted; backup terenkripsi, restore isolated dan OD-05. Auth schema provider-owned menunggu TASK-010. |
| P1 Academic | colleges/MOD-012; semesters/MOD-013; courses/MOD-014; course_syllabi/MOD-015; course_materials/MOD-016; academic_works/MOD-017; academic_transcripts/MOD-018; campus_activities/MOD-019; gpa_configurations/MOD-020 | TASK-030–033; transcript private, sumber file/link OD-01, GPA browser-local. Tidak menjadi prerequisite TASK-008. |
| P1 Personal/Community | personal_thoughts/MOD-021; learning_items/MOD-022; library_items/MOD-023; media_items/MOD-024; favorite_collections/MOD-025; favorite_collection_entries/MOD-026; gallery_albums/MOD-027; gallery_photos/MOD-028; roadmap_items/MOD-029; guestbook_entries/MOD-040; feedback/MOD-041; content_revisions/MOD-047 | TASK-030/034–039; hak distribusi, moderasi dan privacy perlu validasi per domain. |
| P1 Integrasi | integration_configurations/MOD-050; integration_logs/MOD-051 | TASK-040–044; OD-02, stable identity dan credential server-only. |
| P2 | compiler_configurations/MOD-038; code_examples/MOD-039; faq_items/MOD-056; analytics_aggregates/MOD-054; service_status/MOD-055 | TASK-046–055; compiler terisolasi, FAQ hanya Published+Public. Tidak menjadi gate P0. |
| P1 Website | website_information/MOD-030; website_releases/MOD-031; changelog_entries/MOD-032; benchmark_results/MOD-033; technical_overviews/MOD-034; inspirations/MOD-035 | TASK-030/038; FEAT-028–032 P1 Accepted. Otomasi Lighthouse FEAT-088 tetap Pending Review dan bukan syarat data benchmark manual. |
| Pending Review | project_versions/MOD-009 | FEAT-043 dan TASK-058 menunggu keputusan prioritas. |

## Kontrak P0 untuk review

| Operasi | Requirement dan task | Input/output dan guard | Transaksi, error dan idempotency |
|---|---|---|---|
| OP-001/002/009 | FR-001/015/176–178; TASK-013/020/024 | Validator kind/slug/ID dan parent; public DTO allowlist, 404 tanpa bocor; no-store untuk konten revocable | Baca saja; filter pada server; akses media mengharuskan objek Verified dan izin |
| OP-010–013/015 | FR-090–095, OD-03; TASK-010–013 | Validator provider, challenge dan sesi; tidak ada FullAdmin sebelum TOTP | Session/recovery provider perlu verifikasi; replay ditolak; tidak blind retry |
| OP-014 | FR-175 Proposed; TASK-015 | FullAdmin, password saat ini dan password baru; hanya acknowledgement | Reauthentication dan revocation mengikuti kontrak API; detail Proposed tetap tunduk pada approval. |
| OP-020–025/027–030 | FR-096–099, FR-101–104 dan FR-178; TASK-016–018 | FullAdmin, ID/kind/version dan input allowlist; DTO admin terlindungi; preview no-store | Root/subtype atomik, stale version conflict, dedup create dan retry ambigu perlu bukti; OD-05 restore Draft |
| OP-033–035 | FR-011/015/016/062/189; TASK-022/023 | Validator atribut/domain dan URL; output canonical, tidak ada data palsu | Root/subtype/relasi atomik; error validasi aman |
| OP-043 | FR-073/132; TASK-025 | FullAdmin, keys typed allowlist; DTO tanpa secret | Update atomik dengan audit; kontrak spesifik menunggu review |
| OP-050–052/054 | FR-004/106/176/206; TASK-019/020, integrasi editor TASK-021 | FullAdmin untuk upload/attach; grant hanya staging; hanya final Verified berizin | Finalisasi kondisional, duplicate aman hanya jika identitas objek sama; DB/storage kompensasi dan orphan policy; saat gagal, referensi lama tetap utuh (AC-206). |
| OP-080–082 | FR-130/131; TASK-026/027 | FullAdmin/fresh auth atau operator lokal terpisah, manifest tervalidasi | Isolated restore, hold distribusi dan owner approval; jangan restore sesi lama |

Status requirement: FR-090–099 dan FR-101–104 berstatus Accepted; FR-175–178 dan FR-189 berstatus Proposed Requirement Detail dan tidak boleh dianggap disetujui sebagai detail implementasi. OP-026/FR-100 adalah P2, OP-031/032 adalah P1, dan OP-053/FR-107 adalah P1; referensi FR-186 pada OP-052 juga P1. FEAT-043 dan FEAT-088 berstatus Pending Review untuk prioritas; AI Provider telah Superseded oleh DEC-029. Gunakan AC bernomor sama dalam PRD untuk verifikasi, dan eskalasi detail Proposed sebelum implementasi jika approval diwajibkan.

REV-03 validator per domain dan REV-11 bentuk DTO/error tetap perlu review modul sebelum implementasi. REV-07 tahap lain di atas belum merupakan persetujuan schema fisik. REV-26 tetap Pending Verification. BL-01–04 dan BL-09 relevan pada P0; BL-05–07 P1 dan BL-08 P2 tidak menjadi prasyarat foundation. Source of truth tetap PRD, API, DATA_DICTIONARY dan TASKS. Pemetaan ini dikelompokkan sebagai orientasi; validator, DTO, error dan bukti AC spesifik setiap operasi harus diselesaikan pada task modul sebelum implementasi, bukan dianggap selesai oleh tabel kelompok.

## Gate handoff sebelum implementasi modul

| Task | Detail yang perlu ditutup sebelum modul dipakai |
|---|---|
| TASK-013/016–018 | Matriks akses dan DTO publik/admin, invariant root + subtype termasuk Draft, lifecycle/visibility, retry dan idempotency. Buktikan dengan uji negatif dan rollback sesuai API/AUTHORIZATION. |
| TASK-019–021 | Verifikasi staging/final serta izin parent dan media, DTO tanpa data internal, dan kegagalan attach yang mempertahankan referensi lama. |
| TASK-022–025 | Cocokkan field dan aturan publikasi dengan AC modul. Tetapkan validator, allowlist DTO, dan interaksi featured/navigation sebelum mengubah schema atau kontrak. |
| TASK-026/027 | Manifest, output operasi, izin operator, distribution hold dan restore terisolasi. |
| TASK-030/046/058 | Selesaikan detail P1/P2 dan keputusan prioritas terbuka pada scope yang sesuai. Tidak menambah syarat bagi foundation. |

Carry-over aman selama pemakaian pertama menunggu gate di atas dan perubahan material memperoleh persetujuan. Verifikasi TASK-007 tetap mencakup review mapping subset foundation dan handoff ini.

## Implementasi bertahap TASK-016

[Migration 0004](../../drizzle/0004_cms_content_foundation.sql) menambah `content_items`, `content_categories`, `content_tags`, dan subset pertama `projects`. Subset domain Project berisi `id`, `summary`, dan `contribution`. `title` tetap di root. Field Project lain tetap mengikuti gate modul TASK-023. Draft memakai default `draft` dan `private`, dan boleh menyimpan atribut publikasi yang belum lengkap.

FK komposit dari `projects(id, root_kind)` memeriksa root dan kind, sedangkan PK mencegah subtype ganda. FK balik `content_items_project_required_fk` memakai `project_ref` dan berlaku saat commit. Kedua kolom tersebut dihasilkan database dan bersifat internal. FK balik disimpan di SQL karena Drizzle Kit tidak memodelkan deferrability. Untuk menambah subtype, migration yang disetujui perlu memasang FK komposit, kolom referensi kondisional, serta FK balik baru sebelum memperluas allowlist kind. Kind dan ID tidak dapat diubah melalui service atau grant runtime.

Service server-only menyediakan subset OP-022/023 untuk Draft. Guard FullAdmin dan same-origin dipanggil sebelum penulisan. Patch menggunakan compare-and-swap `lock_version`. Root, subtype, junction, dan audit keberhasilan berada di transaksi yang sama. Konflik dikembalikan sebagai kode aman dan tidak di-retry otomatis. Penulisan taxonomy memakai FK pada junction. Saat attach, service memverifikasi domain Portfolio (`portfolio`), ancestor kategori, dan siklus di bawah lock transaksi. Pengubahan taxonomy setelah attach tetap membutuhkan gate validator pada jalur tulis modul terkait.

[Grant runtime](../../scripts/cms-runtime-grants.sql) terpisah dari migration dan ditujukan untuk role runtime yang sudah disetujui pada target nonproduksi. Root/subtype hanya memperoleh SELECT dan INSERT/UPDATE kolom yang dipakai. Junction memperoleh SELECT, INSERT kolom relasi, dan DELETE untuk penggantian relasi. Tidak ada pemberian DDL, TRUNCATE, perubahan trigger, atau penghapusan root/subtype untuk runtime. Migration dan grant diuji di PostgreSQL disposable. Penerapan pada database pemilik dan recovery pada target yang memiliki data memerlukan prosedur tersendiri. Git revert tidak membalik data.

| Traceability | Bukti dan batas cakupan |
|---|---|
| FR-003 / AC-003 | Dukungan penyimpanan Draft tersedia pada fondasi server. Publikasi, media dan CMS UI mengikuti task modul terkait. |
| FR-096 / AC-096, REV-02, NFR-012 | Uji PostgreSQL mencakup pasangan valid, penolakan root tanpa subtype pada commit, subtype salah/ganda/orphan, rollback, FK relasi, perubahan kind/identitas, penghapusan, concurrency, dan penolakan privilege. NFR-012 yang lebih luas tetap mengikuti fitur terkait. |
| REV-03 | Validator struktural dan taxonomy untuk subset Project diuji. Validator publikasi dan detail domain Project mengikuti TASK-023. |
| REV-12 / ST-16 | Update paralel dengan versi yang sama menghasilkan satu sukses dan satu konflik. Idempotency dan rekonsiliasi commit ambigu tetap pada TASK-018, termasuk QA-002. |
| Reproduksi | Jalankan `pnpm test:integration` pada database disposable CI, atau arahkan `TASK010_PG_BIN` ke direktori binary PostgreSQL dan jalankan `pnpm exec vitest run tests/integration/cms-database.test.ts tests/poc/authorization.test.ts`. Mode kedua membuat cluster sementara dan memakai akun sintetis. |

## Implementasi bertahap TASK-017

Service lifecycle menggunakan schema dan invariant TASK-016. [Grant runtime](../../scripts/cms-runtime-grants.sql) menambah hak UPDATE hanya pada `publication_status`, `visibility`, `published_at`, dan `trashed_at`. `updated_at` dan `lock_version` memakai grant existing. Tidak ada migration schema baru. Verifikasi grant dan lifecycle menggunakan PostgreSQL disposable. Penerapan ke database milik pemilik atau lingkungan rilis tetap memerlukan prosedur tersendiri.

| Traceability | Bukti cakupan dan batas |
|---|---|
| FR/AC-077, 097 dan 099 | Draft belum lengkap dapat disimpan. Publish Project teks memverifikasi judul, ringkasan, kontribusi, kecocokan subtype, taxonomy, FullAdmin, versi dan konfirmasi eksplisit. Surface CMS dan validator domain lain tetap terbuka. |
| FR/AC-078 dan 098 | FullAdmin dapat preview Project tersimpan dengan DTO terbatas dan no-store. Sesi anonim dan parsial ditolak. Preview tidak mengubah state. UI preview menyusul. |
| FR/AC-082, 101–103 dan OD-05 | Archive menarik hasil publik. Trash mempertahankan subtype dan relasi. Restore memvalidasi relasi dan menghasilkan Draft dengan visibility lama tanpa publikasi ulang otomatis. |
| FR/AC-083 dan 104 | Lookup Project memfilter status dan visibility sebelum proyeksi. Published/Unlisted hanya untuk direct lookup. Private dan status non-Published ditolak. Surface search/sitemap/CDN/media dan invalidasinya tetap gate integrasi. |
| QA-010, ST-16 dan AZT/PVT yang terkait | PostgreSQL disposable memeriksa restore, audit rollback, concurrency, privilege, matriks status/visibility dan guard FullAdmin. Bukti ini tidak menutup skenario lintas modul. |

[Kontrak input, DTO dan transisi](API.md#implementasi-task-017-untuk-subset-project-teks) · [Reproduksi disposable](#implementasi-bertahap-task-016)

## Implementasi TASK-018

[Migration 0005](../../drizzle/0005_cms_mutation_results.sql) menambah ledger `cms_mutation_results` dengan PK `(operation, key_digest)`. Record hanya menyimpan identitas operasi, actor internal, fingerprint, ID/versi hasil, serta waktu terbit dan pencatatan. Indeks `created_at` mendukung seleksi cleanup administratif. Runtime hanya mendapat SELECT dan INSERT. Migration dan grant diverifikasi pada PostgreSQL disposable.

REV-12 dan QA-002 dibuktikan untuk mutasi CMS subset Project teks melalui simulasi kehilangan respons, replay setelah reload modul dengan koneksi lain, duplikasi paralel, konflik actor/payload/versi, expiry, rollback FK/audit serta penolakan authorization. Kontrak finalize dan backup diuji sebagai identitas dan keputusan rekonsiliasi. TASK-019–021 serta TASK-026/027 tetap memiliki gate integrasi dan pemulihan sendiri. TASK-057 tetap mencakup verifikasi cleanup. [Kontrak retry](API.md#task-018--idempotency-dan-rekonsiliasi-mutasi)

## Inventaris constraint dari data dictionary

Salinan ini hanya memudahkan review; validator, lifecycle, visibility dan boundary transaksi mengikuti tahap di atas dan definisi DATA_DICTIONARY. Nilai dan status persetujuan sumber tetap berlaku.

| Tabel/model | Tahap | PK | FK | Nullable | Unique/index sumber | Check/enum sumber | Sensitivitas sumber |
|---|---|---|---|---|---|---|---|
| content_items (shared) | P0 Shared CMS | id | — | slug, title, published_at, scheduled_at, trashed_at, language, sort_order, seo_title, seo_description | id: Yes; slug: Scoped Composite unique: (kind, slug) where slug is not null. Indexes: IX-041, IX-042. | publication_status: Enum; visibility: Enum; sort_order: CHECK >= 0; lock_version: CHECK >= 0 | Internal, Internal until permitted |
| media_assets (MOD-044) | P0 Media | id | — | sha256, original_name | id: Yes; object_key: Yes Indexes: PK/unique only. | size_bytes: CHECK >= 0; visibility: Enum; verification_status: Allowlist | Internal, Restricted, Internal until permitted |
| categories (MOD-045) | Foundation yang disetujui untuk TASK-008 | id | parent_id: FK categories.id | parent_id | id: Yes; name: Scoped Composite unique: (domain, name) proposed; confirm hierarchy naming. Indexes: IX-001. | — | Internal, Internal until permitted |
| tags (MOD-046) | Foundation yang disetujui untuk TASK-008 | id | — | — | id: Yes; name: Scoped Composite unique: (domain, name). Indexes: PK/unique only. | — | Internal, Internal until permitted |
| content_categories (MOD-045) | P0 Shared CMS | id | content_id: FK content_items.id; category_id: FK categories.id | — | id: Yes Composite unique: (content_id, category_id). Indexes: IX-002, IX-003. | — | Internal, Internal until permitted |
| content_tags (MOD-046) | P0 Shared CMS | id | content_id: FK content_items.id; tag_id: FK tags.id | — | id: Yes Composite unique: (content_id, tag_id). Indexes: IX-004, IX-005. | — | Internal, Internal until permitted |
| content_media (MOD-044) | P0 Media | id | content_id: FK content_items.id; media_id: FK media_assets.id | sort_order | id: Yes Composite unique: (content_id, media_id, purpose). Indexes: IX-006, IX-007. | sort_order: CHECK >= 0 | Internal, Internal until permitted |
| home_configurations (MOD-001) | P0 Profile/Portfolio | id | id: PK; FK content_items.id; profile_id: FK profiles.id; featured_project_id: FK projects.id; now_activity_id: FK now_activities.id | profile_id, featured_project_id, now_activity_id, intro_heading, description, section_settings | id: Yes Indexes: IX-008, IX-009, IX-010. | — | Internal, Internal until permitted |
| now_activities (MOD-002) | P0 Profile/Portfolio | id | id: PK; FK content_items.id | activity, activity_date, description, source, domain_status, period_start, period_end, source_updated_at | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| profiles (MOD-003) | P0 Profile/Portfolio | id | id: PK; FK content_items.id; photo_id: FK media_assets.id | name, nickname, short_bio, full_bio, philosophy, interests, general_location, photo_id | id: Yes Indexes: IX-011. | — | Internal, Internal until permitted |
| social_links (MOD-004) | P0 Profile/Portfolio | id | id: PK; FK content_items.id | platform, url | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| certificates (MOD-005) | P0 Profile/Portfolio | id | id: PK; FK content_items.id; evidence_id: FK media_assets.id | issuer, issued_on, expires_on, credential_number, verification_url, evidence_id | id: Yes Indexes: IX-012. | — | Internal, Internal until permitted, Restricted |
| curriculum_vitae (MOD-006) | P0 Profile/Portfolio | id | id: PK; FK content_items.id; file_id: FK media_assets.id | body, profile_summary, education, experience, skills, software, achievements, file_id | id: Yes Indexes: IX-013. | — | Internal, Internal until permitted |
| contact_methods (MOD-007) | P0 Profile/Portfolio | id | id: PK; FK content_items.id | channel, value, consent | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| projects (MOD-008) | P0 Profile/Portfolio | id | id: PK; FK content_items.id | summary, contribution, team, ai_assistance, background, objective, method, started_on, completed_on, domain_status, documentation, demo_url, download_url, featured | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| project_versions (MOD-009) | Pending Review | id | id: PK; FK content_items.id; project_id: FK projects.id | version_label, released_on, changes, release_status, download_url | id: Yes Indexes: IX-014. | — | Internal, Internal until permitted |
| repository_references (MOD-010) | P0 Profile/Portfolio | id | id: PK; FK content_items.id; project_id: FK projects.id | url, source, external_id, synced_at | id: Yes Composite unique: (project_id, url). Indexes: IX-015. | — | Internal, Internal until permitted |
| technologies (MOD-011) | P0 Profile/Portfolio | id | id: PK; FK content_items.id | name, role | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| colleges (MOD-012) | P1 Academic | id | id: PK; FK content_items.id | institution, program, faculty | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| semesters (MOD-013) | P1 Academic | id | id: PK; FK content_items.id; college_id: FK colleges.id | number, period_start, period_end, academic_year | id: Yes Indexes: IX-016. | number: CHECK > 0 | Internal, Internal until permitted |
| courses (MOD-014) | P1 Academic | id | id: PK; FK content_items.id; semester_id: FK semesters.id | code, name, credits, lecturer, description | id: Yes Indexes: IX-017. | credits: CHECK > 0 | Internal, Internal until permitted |
| course_syllabi (MOD-015) | P1 Academic | id | id: PK; FK content_items.id; course_id: FK courses.id; media_id: FK media_assets.id | media_id, external_url, source, version_label, period, description | id: Yes Indexes: IX-018, IX-019. | — | Internal, Internal until permitted |
| course_materials (MOD-016) | P1 Academic | id | id: PK; FK content_items.id; course_id: FK courses.id; media_id: FK media_assets.id | material_type, media_id, external_url, distribution_allowed, version_label, period, meeting_number, source, description | id: Yes Indexes: IX-020, IX-021. | meeting_number: CHECK > 0 | Internal, Internal until permitted |
| academic_works (MOD-017) | P1 Academic | id | id: PK; FK content_items.id; course_id: FK courses.id; project_id: FK projects.id; media_id: FK media_assets.id | project_id, work_type, media_id, external_url, contribution, description, work_date, team, distribution_allowed | id: Yes Indexes: IX-022, IX-023, IX-024. | — | Internal, Internal until permitted |
| academic_transcripts (MOD-018) | P1 Academic | id | id: PK; FK content_items.id; course_id: FK courses.id | grade, credits, period, weight, retake_note | id: Yes Indexes: IX-025. | credits: CHECK > 0 | Internal, Restricted |
| campus_activities (MOD-019) | P1 Academic | id | id: PK; FK content_items.id | activity_date, role | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| gpa_configurations (MOD-020) | P1 Academic | id | id: PK; FK content_items.id | grade_scale, retake_policy, rounding_scale | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| personal_thoughts (MOD-021) | P1 Personal/Community | id | id: PK; FK content_items.id | body, source | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| learning_items (MOD-022) | P1 Personal/Community | id | id: PK; FK content_items.id | topic, domain_status, evidence, goal, learning_source, progress, notes | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| library_items (MOD-023) | P1 Personal/Community | id | id: PK; FK content_items.id; cover_id: FK media_assets.id; file_id: FK media_assets.id | item_type, author, source, distribution_allowed, publisher, publication_year, identifier, description, private_notes, reading_status, cover_id, file_id, license, external_url | id: Yes Indexes: IX-026, IX-027. | — | Internal, Internal until permitted, Restricted |
| media_items (MOD-024) | P1 Personal/Community | id | id: PK; FK content_items.id; cover_id: FK media_assets.id; integration_id: FK integration_configurations.id | media_type, rating, review, domain_status, genres, list_name, source, cover_id, release_year, external_id, synced_at, episode_count, watched_count, chapter_count, read_count, director, integration_id | id: Yes Composite unique: (integration_id, media_type, external_id) when all supplied. Indexes: IX-028, IX-029. | episode_count: CHECK >= 0; watched_count: CHECK >= 0; chapter_count: CHECK >= 0; read_count: CHECK >= 0 | Internal, Internal until permitted |
| favorite_collections (MOD-025) | P1 Personal/Community | id | id: PK; FK content_items.id | name, description, collection_type | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| favorite_collection_entries (MOD-026) | P1 Personal/Community | id | id: PK; FK content_items.id; collection_id: FK favorite_collections.id; media_item_id: FK media_items.id | unit, favorite_type, rank, notes, episode_ref, chapter_ref, character_ref, scene_ref | id: Yes Composite unique: (collection_id, rank) when rank supplied. Indexes: IX-030, IX-031. | rank: CHECK > 0 | Internal, Internal until permitted |
| gallery_albums (MOD-027) | P1 Personal/Community | id | id: PK; FK content_items.id | description | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| gallery_photos (MOD-028) | P1 Personal/Community | id | id: PK; FK content_items.id; album_id: FK gallery_albums.id; media_id: FK media_assets.id | distribution_allowed, caption | id: Yes Indexes: IX-032, IX-033. | — | Internal, Internal until permitted |
| roadmap_items (MOD-029) | P1 Personal/Community | id | id: PK; FK content_items.id; project_id: FK projects.id | target, domain_status, period, description, priority, target_date, progress, project_id | id: Yes Indexes: IX-034. | — | Internal, Internal until permitted |
| website_information (MOD-030) | P1 Website | id | id: PK; FK content_items.id | body | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| website_releases (MOD-031) | P1 Website | id | id: PK; FK content_items.id | version_label, released_on, release_status | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| changelog_entries (MOD-032) | P1 Website | id | id: PK; FK content_items.id; release_id: FK website_releases.id | changes, change_type | id: Yes Indexes: IX-035. | — | Internal, Internal until permitted |
| benchmark_results (MOD-033) | P1 Website | id | id: PK; FK content_items.id; evidence_id: FK media_assets.id | metric, value, method, measured_at, page_url, device, performance, accessibility, best_practices, seo, tool_version, evidence_id | id: Yes Indexes: IX-036. | — | Internal, Internal until permitted |
| technical_overviews (MOD-034) | P1 Website | id | id: PK; FK content_items.id | technology_summary, architecture_summary | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| inspirations (MOD-035) | P1 Website | id | id: PK; FK content_items.id | url, reason, attribution | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| compiler_configurations (MOD-038) | P2 | id | id: PK; FK content_items.id | language_name, resource_limits | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| code_examples (MOD-039) | P2 | id | id: PK; FK content_items.id | language_name, source_code | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| guestbook_entries (MOD-040) | P1 Personal/Community | id | id: PK; FK content_items.id | message, display_name, contact | id: Yes Indexes: IX-043. | moderation_status: Allowlist | Internal, Internal until permitted, Restricted |
| feedback (MOD-041) | P1 Personal/Community | id | id: PK; FK content_items.id | message, contact, domain_status | id: Yes Indexes: PK/unique only. | — | Internal, Restricted |
| faq_items (MOD-056) | P2 | id | id: PK; FK content_items.id | question, answer | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| project_technologies (MOD-008, MOD-011) | P0 Profile/Portfolio | id | project_id: FK projects.id; technology_id: FK technologies.id | — | id: Yes Composite unique: (project_id, technology_id). Indexes: IX-037, IX-038. | — | Internal, Internal until permitted |
| content_revisions (MOD-047) | P1 Personal/Community | id | content_id: FK content_items.id | — | id: Yes Composite unique: (content_id, revision_number). Indexes: IX-039. | revision_number: CHECK > 0 | Internal, Internal until permitted |
| website_settings (MOD-048) | P0 Security/Operations | id | — | — | id: Yes Composite unique: (setting_key). Indexes: PK/unique only. | — | Internal, Internal until permitted |
| navigation_settings (MOD-049) | P0 Security/Operations | id | — | sort_order | id: Yes Composite unique: (route_id). Indexes: PK/unique only. | sort_order: CHECK >= 0 | Internal, Internal until permitted |
| integration_configurations (MOD-050) | P1 Integrasi | id | — | credential_ref | id: Yes Composite unique: (provider). Indexes: PK/unique only. | — | Internal, Internal until permitted, Restricted |
| integration_logs (MOD-051) | P1 Integrasi | id | configuration_id: FK integration_configurations.id | finished_at, error_code | id: Yes Indexes: IX-040, IX-045. | — | Internal, Internal until permitted |
| audit_logs (MOD-052) | P0 Security/Operations | id | — | actor_ref, target_ref | id: Yes Indexes: IX-044. | — | Internal, Restricted |
| backup_records (MOD-053) | P0 Security/Operations | id | — | manifest_ref, manifest_sha256, restore_outcome | id: Yes Indexes: PK/unique only. | — | Internal, Restricted |
| analytics_aggregates (MOD-054) | P2 | id | — | — | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |
| service_status (MOD-055) | P2 | id | — | — | id: Yes Indexes: PK/unique only. | — | Internal, Internal until permitted |

## Riwayat revisi

| Versi | Tanggal | Perubahan |
|---|---|---|
| v0.1.0 | 6 Desember 2026 | Inventaris bertahap dan kontrak P0 untuk review. |
| v0.1.1 | 6 Desember 2026 | Koreksi prioritas website P1 dan bedakan otomatisasi Lighthouse serta versi proyek Pending Review. |
| v0.1.2 | 6 Desember 2026 | Bedakan requirement Accepted, Proposed, Pending Review dan Superseded serta prioritas OP-026/031/032. |
| v0.1.3 | 6 Desember 2026 | Tegaskan status FR-189 dan prioritas P1 pada kontrak media; rincian per operasi tetap gate task modul. |
| v0.1.4 | 6 Desember 2026 | Tambah traceability asset picker, pemetaan OP-014 dan gate handoff modul. |
