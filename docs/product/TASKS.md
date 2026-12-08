# Development Backlog — Personal Digital Ecosystem

| Metadata | Nilai |
|---|---|
| Project | Personal Digital Ecosystem |
| Phase | 05 — Development Preparation |
| Batch | 03 — Development Backlog |
| Version | v0.1.1 |
| Status | Draft — Pending Final Development Review |
| Owner | Project Owner |

## 1. Tujuan dan batasan
Backlog untuk satu pengembang dengan AI coding agent. Domain davidatha.my.id; target Rp0 di luar domain. Tidak ada implementasi atau pengujian dilakukan dalam penyusunan ini. Task ID stabil; perubahan scope/priority/kontrak perlu approval. Phase 04 Completed with Conditions untuk preparation, bukan izin produksi. Label historis pada baseline tidak diubah. Phase 06 design baseline disetujui FDA-01–13. Kesiapan implementasi tetap harus diverifikasi.

## 2. Sumber dan keputusan
Sumber 27 dokumen dari ZIP Phase01–04 dan Batch02; struktur root dinormalisasi tanpa mengubah byte dokumen Phase01–04. Gunakan selective context, bukan seluruh 27 file untuk tiap task. PRD functional register dan AC dipakai sebagai mapping; RTM historis bukan bukti coverage. DEV-01–11 dan OD-01–05 tetap berlaku.

- [AGENTS.md](../../AGENTS.md)
- [CONTEXT.md](../../CONTEXT.md)
- [README.md](../../README.md)
- [docs/architecture/ALGORITHMS.md](../../docs/architecture/ALGORITHMS.md)
- [docs/architecture/API.md](../../docs/architecture/API.md)
- [docs/architecture/ARCHITECTURE.md](../../docs/architecture/ARCHITECTURE.md)
- [docs/architecture/COMPILER.md](../../docs/architecture/COMPILER.md)
- [docs/architecture/DATABASE.md](../../docs/architecture/DATABASE.md)
- [docs/architecture/DATA_DICTIONARY.md](../../docs/architecture/DATA_DICTIONARY.md)
- [docs/architecture/INFRASTRUCTURE.md](../../docs/architecture/INFRASTRUCTURE.md)
- [docs/architecture/INTEGRATIONS.md](../../docs/architecture/INTEGRATIONS.md)
- [docs/architecture/TECH_STACK.md](../../docs/architecture/TECH_STACK.md)
- [docs/architecture/UML.md](../../docs/architecture/UML.md)
- [docs/content/CONTENT.md](../../docs/content/CONTENT.md)
- [docs/content/CONTENT_MODEL.md](../../docs/content/CONTENT_MODEL.md)
- [docs/content/SITEMAP.md](../../docs/content/SITEMAP.md)
- [docs/development/CODING_STANDARDS.md](../../docs/development/CODING_STANDARDS.md)
- [docs/development/ENVIRONMENT.md](../../docs/development/ENVIRONMENT.md)
- [docs/development/GIT_WORKFLOW.md](../../docs/development/GIT_WORKFLOW.md)
- [docs/product/DECISIONS.md](../../docs/product/DECISIONS.md)
- [docs/product/FEATURES.md](../../docs/product/FEATURES.md)
- [docs/product/PRD.md](../../docs/product/PRD.md)
- [docs/product/ROADMAP.md](../../docs/product/ROADMAP.md)
- [docs/quality/TESTING.md](../../docs/quality/TESTING.md)
- [docs/security/AUTHORIZATION.md](../../docs/security/AUTHORIZATION.md)
- [docs/security/PRIVACY.md](../../docs/security/PRIVACY.md)
- [docs/security/SECURITY.md](../../docs/security/SECURITY.md)

## 3. Readiness dan execution
READY: prerequisite dan keputusan tersedia untuk scope dokumen; tetap perlu task approval sebelum eksekusi. CONDITIONAL: dependency/approval/environment belum terpenuhi. BLOCKED: hambatan nyata mencegah mulai. DEFERRED: di luar tahap aktif; evaluasi ulang ketika milestone dibuka. Semua pekerjaan implementasi Not Started. Status TASK-002 tetap Not Started untuk menyelesaikan self-review/approval dokumen secara formal setelah koreksi redaksional. Pending Review bukan P0/P1/P2; task verification saja. Proposed Requirement Detail tidak diimplementasikan sebelum review; Accepted dengan priority Pending Review tetap ditahan.
Execution: Not Started, In Progress, Partial, Blocked, Ready for Review, Completed, Cancelled. Ready for Review bukan merged/released. Fail, Not Run atau Blocked pada gate wajib menghalangi Completed.
Estimasi XS/S/M/L relatif terhadap kompleksitas dan review; bukan durasi pasti. Risiko Tinggi membutuhkan bukti negatif dan review owner.

## 4. Workstream dan dependency register

| Task | Workstream | Priority | Type | Readiness | Effort | Depends on | Title |
|---|---|---|---|---|---|---|---|
| TASK-001 | Foundation | P0 | Verification | CONDITIONAL | S | — | Verifikasi repository dan toolchain |
| TASK-002 | Foundation | P0 | Documentation | READY | S | — | Rekonsiliasi tiga label kebijakan |
| TASK-003 | Foundation | P0 | Verification | CONDITIONAL | S | — | Periksa bukti REV-26 dan gap semantik |
| TASK-004 | Foundation | P0 | Setup | CONDITIONAL | M | TASK-001 | Bootstrap repository dan aplikasi |
| TASK-005 | Foundation | P0 | Verification | CONDITIONAL | M | TASK-001 | Verifikasi kuota dan kelayakan provider |
| TASK-006 | Foundation | P0 | Setup | CONDITIONAL | M | TASK-004, TASK-005 | Isolasi environment dan secret |
| TASK-007 | Foundation | P0 | Verification | CONDITIONAL | M | TASK-003 | Pemetaan tabel dan kontrak P0 |
| TASK-008 | Foundation | P0 | Setup | CONDITIONAL | M | TASK-006, TASK-007 | Database dan migration foundation |
| TASK-009 | Foundation | P0 | Setup | CONDITIONAL | M | TASK-004, TASK-006 | Testing foundation dan CI quality gates |
| TASK-010 | Core Security | P0 | Verification | CONDITIONAL | M | TASK-006, TASK-007, TASK-009 | Verifikasi Better Auth dan session policy |
| TASK-011 | Core Security | P0 | Implementation | CONDITIONAL | M | TASK-008, TASK-010 | Provisioning, login dan logout |
| TASK-012 | Core Security | P0 | Implementation | CONDITIONAL | M | TASK-011 | TOTP dan pemulihan akun |
| TASK-013 | Core Security | P0 | Implementation | CONDITIONAL | M | TASK-012 | Server authorization dan public policy |
| TASK-014 | Core Security | P0 | Implementation | CONDITIONAL | M | TASK-010, TASK-012 | Rate limiting dan audit keamanan |
| TASK-015 | Core Security | P0 | Implementation | CONDITIONAL | M | TASK-012, TASK-013, TASK-014 | Pengaturan akun dan perubahan password |
| TASK-016 | Shared CMS | P0 | Implementation | READY | M | TASK-008, TASK-013 | Root/subtype dan transaksi CMS |
| TASK-017 | Shared CMS | P0 | Implementation | READY | M | TASK-016 | Lifecycle, visibility, preview dan Trash |
| TASK-018 | Shared CMS | P0 | Implementation | READY | M | TASK-016 | Idempotency dan retry mutation |
| TASK-019 | Shared CMS | P0 | Verification | CONDITIONAL | M | TASK-005, TASK-006, TASK-013 | Verifikasi R2 staging/final |
| TASK-020 | Shared CMS | P0 | Implementation | CONDITIONAL | M | TASK-016, TASK-018, TASK-019 | Media upload dan distribusi privat |
| TASK-021 | Shared CMS | P0 | Implementation | CONDITIONAL | M | TASK-017, TASK-020 | Rich text dan CMS dasar |
| TASK-022 | P0 Product | P0 | Implementation | CONDITIONAL | M | TASK-021 | Profile, Now dan pengelolaan profil |
| TASK-023 | P0 Product | P0 | Implementation | CONDITIONAL | M | TASK-021 | Project dan portfolio manual |
| TASK-024 | P0 Product | P0 | Implementation | CONDITIONAL | M | TASK-022, TASK-023 | Home, navigasi dan responsive shell |
| TASK-025 | P0 Product | P0 | Implementation | CONDITIONAL | M | TASK-015, TASK-021, TASK-022, TASK-023 | Admin dashboard dan pengaturan dasar |
| TASK-026 | P0 Product | P0 | Verification | CONDITIONAL | M | TASK-005, TASK-008, TASK-012 | Kebijakan backup dan recovery operasional |
| TASK-027 | P0 Product | P0 | Implementation | CONDITIONAL | M | TASK-020, TASK-026 | Backup dan disaster recovery dasar |
| TASK-028 | Quality & Operations | P0 | Testing | CONDITIONAL | M | TASK-014, TASK-018, TASK-024, TASK-025, TASK-027, TASK-059, TASK-060, TASK-061 | Regresi P0 dan release security gates |
| TASK-029 | Quality & Operations | P0 | Operations | CONDITIONAL | M | TASK-028, TASK-057 | Persiapan domain, HTTPS dan release P0 |
| TASK-030 | P1 Expansion | P1 | Verification | DEFERRED | M | TASK-007, TASK-017 | Kontrak dan data mapping P1 |
| TASK-031 | P1 Expansion | P1 | Implementation | DEFERRED | M | TASK-020, TASK-030 | Campus dan academic resources |
| TASK-032 | P1 Expansion | P1 | Verification | DEFERRED | M | TASK-003 | Verifikasi aturan GPA kampus |
| TASK-033 | P1 Expansion | P1 | Implementation | DEFERRED | M | TASK-030, TASK-032 | GPA calculator browser-local |
| TASK-034 | P1 Expansion | P1 | Implementation | DEFERRED | M | TASK-021, TASK-030 | Personal content dan public roadmap |
| TASK-035 | P1 Expansion | P1 | Implementation | DEFERRED | M | TASK-020, TASK-030 | Digital Library dan izin distribusi |
| TASK-036 | P1 Expansion | P1 | Implementation | DEFERRED | M | TASK-020, TASK-030 | Media Collection dan galeri |
| TASK-037 | P1 Expansion | P1 | Implementation | DEFERRED | M | TASK-014, TASK-030 | Guestbook dan feedback |
| TASK-038 | P1 Expansion | P1 | Implementation | DEFERRED | M | TASK-030, TASK-021 | Website documentation dan statistik aktual |
| TASK-039 | P1 Expansion | P1 | Implementation | DEFERRED | M | TASK-017, TASK-030 | CMS lanjutan P1 |
| TASK-040 | P1 Expansion | P1 | Verification | DEFERRED | M | TASK-005, TASK-030 | Provider identity dan credential lifecycle |
| TASK-041 | P1 Expansion | P1 | Implementation | DEFERRED | M | TASK-014, TASK-040 | Integration foundation dan admin controls |
| TASK-042 | P1 Expansion | P1 | Implementation | DEFERRED | M | TASK-023, TASK-041 | GitHub sync |
| TASK-043 | P1 Expansion | P1 | Implementation | DEFERRED | M | TASK-041 | Spotify/music integration |
| TASK-044 | P1 Expansion | P1 | Implementation | DEFERRED | M | TASK-036, TASK-041 | Anime/manga dan film integration |
| TASK-045 | Quality & Operations | P1 | Testing | DEFERRED | M | TASK-029, TASK-031, TASK-033, TASK-034, TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-042, TASK-043, TASK-044 | Release readiness P1 |
| TASK-046 | P2 Expansion | P2 | Verification | DEFERRED | M | TASK-005, TASK-007, TASK-009 | Kontrak P2 dan compiler proof of concept |
| TASK-047 | P2 Expansion | P2 | Implementation | DEFERRED | M | TASK-046 | Compiler editor dan local persistence |
| TASK-048 | P2 Expansion | P2 | Implementation | DEFERRED | M | TASK-047, TASK-013 | Compiler isolated runtime dan admin controls |
| TASK-049 | P2 Expansion | P2 | Implementation | DEFERRED | M | TASK-021, TASK-046 | Ask About Me FAQ |
| TASK-050 | P2 Expansion | P2 | Implementation | DEFERRED | M | TASK-046, TASK-013 | Discovery graph dan global search |
| TASK-051 | P2 Expansion | P2 | Implementation | DEFERRED | M | TASK-046 | Preferensi dan interaksi lokal |
| TASK-052 | P2 Expansion | P2 | Implementation | DEFERRED | M | TASK-046, TASK-020 | Document viewer, RSS dan localization |
| TASK-053 | P2 Expansion | P2 | Implementation | DEFERRED | M | TASK-046, TASK-013 | PWA dan status layanan |
| TASK-054 | P2 Expansion | P2 | Implementation | DEFERRED | M | TASK-039, TASK-046 | Scheduled publication dan bulk actions |
| TASK-055 | P2 Expansion | P2 | Implementation | DEFERRED | M | TASK-046, TASK-013 | Analytics privacy-safe |
| TASK-056 | Quality & Operations | P2 | Testing | DEFERRED | M | TASK-045, TASK-048, TASK-049, TASK-050, TASK-051, TASK-052, TASK-053, TASK-054, TASK-055, TASK-062, TASK-063 | Release readiness P2 |
| TASK-057 | Quality & Operations | P0 | Operations | CONDITIONAL | M | TASK-027, TASK-028 | Maintenance dan retensi manual |
| TASK-058 | Quality & Operations | Pending Review | Verification | DEFERRED | M | TASK-003 | Review fitur prioritas belum ditentukan |
| TASK-059 | P0 Product | P0 | Implementation | READY | M | TASK-004, TASK-009 | Fondasi tema dan kontrol P0 |
| TASK-060 | P0 Product | P0 | Asset design | READY | S | — | Rekonstruksi manual monogram SVG |
| TASK-061 | P0 Product | P0 | Implementation | CONDITIONAL | S | TASK-024, TASK-060 | Motion logo dan kontrol berhenti P0 |
| TASK-062 | P2 Expansion | P2 | Implementation | DEFERRED | M | TASK-024, TASK-046, TASK-051 | Site Layout Switcher terpisah |
| TASK-063 | P2 Expansion | P2 | Implementation | DEFERRED | M | TASK-015, TASK-025, TASK-046, TASK-059 | Admin Appearance Settings |

## 5. Task detail
Setiap task membaca AGENTS, task ini, requirement dan bagian domain terkait; perluas ke SECURITY/AUTHORIZATION/PRIVACY jika menyentuh data atau akses. Gate mengikuti TESTING sesuai jenis perubahan: docs-only review/link/version; code lint/typecheck/test/build relevan; verification bukti aktual; operations approval dan smoke/rollback. Tidak ada gate yang dinyatakan Pass.

### TASK-001 — Verifikasi repository dan toolchain
- Workstream / Priority / Type: Foundation / P0 / Verification
- Objective: Matriks versi dan bukti kompatibilitas tersedia
- Scope: Inventaris repo, Node LTS/pnpm/stack kompatibel, versi dan dependency kandidat; cek akses GitHub dan kondisi aktual.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; DEV-02/03/07; NFR-008
- Dependencies: Tidak ada task predecessor
- Required Reading: [ENVIRONMENT.md](../../docs/development/ENVIRONMENT.md), [INFRASTRUCTURE.md](../../docs/architecture/INFRASTRUCTURE.md), [TECH_STACK.md](../../docs/architecture/TECH_STACK.md), [README.md](../../README.md), [GIT_WORKFLOW.md](../../docs/development/GIT_WORKFLOW.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Matriks versi dan bukti kompatibilitas tersedia; dependency yang perlu approval terdaftar.
- Verification: Catat versi aktual dan hasil pemeriksaan kompatibilitas. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; Akses repo dan persetujuan memulai implementasi belum diverifikasi
- Status: Not Started
- Effort / Risk: S / Sedang

### TASK-002 — Rekonsiliasi tiga label kebijakan
- Workstream / Priority / Type: Foundation / P0 / Documentation
- Objective: Tiga label membedakan policy approved dari mekanisme pending
- Scope: Koreksi terbatas API recovery, INTEGRATIONS retention, AUTHORIZATION recovery codes; pertahankan OD-03/04 dan history.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; OD-03/04; DEV-08
- Dependencies: Tidak ada task predecessor
- Required Reading: [API.md](../../docs/architecture/API.md), [INTEGRATIONS.md](../../docs/architecture/INTEGRATIONS.md), [AUTHORIZATION.md](../../docs/security/AUTHORIZATION.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Tiga label membedakan policy approved dari mekanisme pending; diff dan versi direview.
- Verification: Review silang tiga dokumen, tanpa klaim test. Gate wajib sesuai TESTING, seluruh hasil awal Not Run. Ketiga label dikoreksi pada Batch 03. Review final/merge mengikuti DEV-08 dan governance.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: READY; scope dokumentasi tersedia; owner menyetujui eksekusi
- Status: Not Started
- Effort / Risk: S / Sedang

### TASK-003 — Periksa bukti REV-26 dan gap semantik
- Workstream / Priority / Type: Foundation / P0 / Verification
- Objective: Register bukti/ketidaktersediaan dan gate modul terdokumentasi, tanpa mengarang status REV-26.
- Scope: Cari laporan sumber REV-26 serta REV-11–18, catat bukti dan disposition hanya jika terbukti; triase BL-01–09 per modul.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; REV-26; DEC-028
- Dependencies: Tidak ada task predecessor
- Required Reading: [PRD.md](../../docs/product/PRD.md), [DECISIONS.md](../../docs/product/DECISIONS.md), [API.md](../../docs/architecture/API.md), [INTEGRATIONS.md](../../docs/architecture/INTEGRATIONS.md), [COMPILER.md](../../docs/architecture/COMPILER.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Register bukti/ketidaktersediaan dan gate modul terdokumentasi, tanpa mengarang status REV-26.
- Verification: Bandingkan sumber dan PRD §24; eskalasi gap. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; Laporan sumber review harus tersedia; jika tidak, catat Pending Verification
- Status: Not Started
- Effort / Risk: S / Sedang

### TASK-004 — Bootstrap repository dan aplikasi
- Workstream / Priority / Type: Foundation / P0 / Setup
- Objective: Build minimal dan scripts lint/typecheck/build dapat dijalankan
- Scope: Single repo, main/feature branch, Next App Router, TypeScript, pnpm lockfile, struktur modular.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; DEV-01–11
- Dependencies: TASK-001
- Required Reading: [ARCHITECTURE.md](../../docs/architecture/ARCHITECTURE.md), [CODING_STANDARDS.md](../../docs/development/CODING_STANDARDS.md), [GIT_WORKFLOW.md](../../docs/development/GIT_WORKFLOW.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Build minimal dan scripts lint/typecheck/build dapat dijalankan; tidak ada konten produksi palsu.
- Verification: Build, lint, typecheck, review lockfile. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Approval dependency dan bootstrap; owner merge
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-005 — Verifikasi kuota dan kelayakan provider
- Workstream / Priority / Type: Foundation / P0 / Verification
- Objective: Bukti batas aktual dan budget guard
- Scope: Cek Vercel Hobby, Neon Free, R2 Standard, biaya/eligibility, batas upload/egress dan alternatif lokal.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; REV-09; NFR-009/016
- Dependencies: TASK-001
- Required Reading: [ENVIRONMENT.md](../../docs/development/ENVIRONMENT.md), [INFRASTRUCTURE.md](../../docs/architecture/INFRASTRUCTURE.md), [TECH_STACK.md](../../docs/architecture/TECH_STACK.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Bukti batas aktual dan budget guard; tidak ada layanan berbayar tanpa persetujuan.
- Verification: Review dokumentasi provider dan konfigurasi saat task dijalankan. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-006 — Isolasi environment dan secret
- Workstream / Priority / Type: Foundation / P0 / Setup
- Objective: Fixture sintetis
- Scope: Dev/Preview/Prod terpisah DB, bucket, auth secret dan kredensial; local PostgreSQL atau nonaktifkan Preview bila tidak terisolasi.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; REV-05; DEV-07
- Dependencies: TASK-004, TASK-005
- Required Reading: [ENVIRONMENT.md](../../docs/development/ENVIRONMENT.md), [INFRASTRUCTURE.md](../../docs/architecture/INFRASTRUCTURE.md), [TECH_STACK.md](../../docs/architecture/TECH_STACK.md), [SECURITY.md](../../docs/security/SECURITY.md), [AUTHORIZATION.md](../../docs/security/AUTHORIZATION.md), [PRIVACY.md](../../docs/security/PRIVACY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Fixture sintetis; tidak ada fallback prod; startup gagal aman bila env salah.
- Verification: Negative test cross-environment, secret scan. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-007 — Pemetaan tabel dan kontrak P0
- Workstream / Priority / Type: Foundation / P0 / Verification
- Objective: Mapping staged schema dan kontrak P0 direview
- Scope: Tentukan tabel P0/P1/P2, validator, DTO dan input/output P0; tutup gap semantik modul sebelum implementasi.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; REV-03/07/11; DEC-028
- Dependencies: TASK-003
- Required Reading: [DATABASE.md](../../docs/architecture/DATABASE.md), [DATA_DICTIONARY.md](../../docs/architecture/DATA_DICTIONARY.md), [API.md](../../docs/architecture/API.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Mapping staged schema dan kontrak P0 direview; tabel P1/P2 tidak diwajibkan P0.
- Verification: Review PRD AC, DD, API dan constraints. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Owner approval bila perubahan kontrak/schema material
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-008 — Database dan migration foundation
- Workstream / Priority / Type: Foundation / P0 / Setup
- Objective: Migration repeatable pada DB kosong
- Scope: Drizzle schema dasar, migration workflow, koneksi lokal, constraints dan fixture sintetis.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-004/AC-004 (FEAT-004, P0, Accepted); NFR-012
- Dependencies: TASK-006, TASK-007
- Required Reading: [DATABASE.md](../../docs/architecture/DATABASE.md), [DATA_DICTIONARY.md](../../docs/architecture/DATA_DICTIONARY.md), [ENVIRONMENT.md](../../docs/development/ENVIRONMENT.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Migration repeatable pada DB kosong; FK/unique dan rollback diuji; tidak ada migration prod.
- Verification: Integration PostgreSQL nyata terisolasi; rollback. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Approval schema dan migration sesuai AGENTS
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-009 — Testing foundation dan CI quality gates
- Workstream / Priority / Type: Foundation / P0 / Setup
- Objective: CI tidak mengakses produksi
- Scope: Vitest, Playwright, scripts, fixture, CI nonproduksi sesuai TESTING; lint/typecheck/test/build.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; DEV-06; NFR-008
- Dependencies: TASK-004, TASK-006
- Required Reading: [TESTING.md](../../docs/quality/TESTING.md), [GIT_WORKFLOW.md](../../docs/development/GIT_WORKFLOW.md), [ENVIRONMENT.md](../../docs/development/ENVIRONMENT.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: CI tidak mengakses produksi; test gagal memblokir gate; bukti nyata tersedia.
- Verification: Run scripts dan negative CI check. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Approval dependency dan konfigurasi CI
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-010 — Verifikasi Better Auth dan session policy
- Workstream / Priority / Type: Core Security / P0 / Verification
- Objective: Bukti PoC nonproduksi dan konfigurasi yang dipilih
- Scope: Physical schema/plugin TOTP/recovery, expiry, revocation, caching, provisioning, rate limiter compatibility.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; REV-04/22/24; OD-03
- Dependencies: TASK-006, TASK-007, TASK-009
- Required Reading: [SECURITY.md](../../docs/security/SECURITY.md), [AUTHORIZATION.md](../../docs/security/AUTHORIZATION.md), [PRIVACY.md](../../docs/security/PRIVACY.md), [TECH_STACK.md](../../docs/architecture/TECH_STACK.md), [API.md](../../docs/architecture/API.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Bukti PoC nonproduksi dan konfigurasi yang dipilih; gap keamanan memblokir implementasi terkait.
- Verification: Uji expiry, revoke, partial session, single-use recovery. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-011 — Provisioning, login dan logout
- Workstream / Priority / Type: Core Security / P0 / Implementation
- Objective: Login salah ditolak
- Scope: Satu admin, no signup publik, credential provider, session server, login/logout/expiry.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-002/AC-002 (FEAT-002, P0, Accepted); FR-091/AC-091 (FEAT-002, P0, Accepted); FR-092/AC-092 (FEAT-002, P0, Accepted); FR-093/AC-093 (FEAT-002, P0, Accepted); FR-094/AC-094 (FEAT-002, P0, Accepted); FR-095/AC-095 (FEAT-002, P0, Accepted); NFR-001
- Dependencies: TASK-008, TASK-010
- Required Reading: [SECURITY.md](../../docs/security/SECURITY.md), [AUTHORIZATION.md](../../docs/security/AUTHORIZATION.md), [PRIVACY.md](../../docs/security/PRIVACY.md), [API.md](../../docs/architecture/API.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Login salah ditolak; logout revoke; partial session tidak FullAdmin.
- Verification: ST/AZT terkait di TESTING; Playwright dan integration. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-012 — TOTP dan pemulihan akun
- Workstream / Priority / Type: Core Security / P0 / Implementation
- Objective: Tidak ada bypass MFA atau admin kedua
- Scope: Enrollment, challenge, recovery codes single-use, controlled local recovery operator sah; revoke sesi dan enroll ulang.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; OD-03 FR-090/AC-090 (FEAT-090, P0, Accepted); DEC-034.
- Dependencies: TASK-011
- Required Reading: [SECURITY.md](../../docs/security/SECURITY.md), [AUTHORIZATION.md](../../docs/security/AUTHORIZATION.md), [PRIVACY.md](../../docs/security/PRIVACY.md), [API.md](../../docs/architecture/API.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Tidak ada bypass MFA atau admin kedua; pemulihan tercatat tanpa secret.
- Verification: QA-009, ST/AZT recovery; replay code dan partial session. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-013 — Server authorization dan public policy
- Workstream / Priority / Type: Core Security / P0 / Implementation
- Objective: Admin sah membaca Draft
- Scope: FullAdmin pada protected operation; public routes tetap public; deny Draft/Private, Unlisted direct saja; DTO allowlist dan parent/media checks.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-005/AC-005 (FEAT-005, P0, Accepted); FR-093/AC-093 (FEAT-002, P0, Accepted); FR-176/AC-176 (FEAT-005, P0, Proposed Requirement Detail); FR-177/AC-177 (FEAT-005, P0, Proposed Requirement Detail); FR-178/AC-178 (FEAT-083, P0, Proposed Requirement Detail); REV-01; NFR-001/002
- Dependencies: TASK-012
- Required Reading: [SECURITY.md](../../docs/security/SECURITY.md), [AUTHORIZATION.md](../../docs/security/AUTHORIZATION.md), [PRIVACY.md](../../docs/security/PRIVACY.md), [ALGORITHMS.md](../../docs/architecture/ALGORITHMS.md), [API.md](../../docs/architecture/API.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Admin sah membaca Draft; partial session ditolak; public discovery tidak bocor.
- Verification: Negative access matrix ST/AZT/PVT; ALG-010. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-014 — Rate limiting dan audit keamanan
- Workstream / Priority / Type: Core Security / P0 / Implementation
- Objective: Throttling lintas instance terbukti
- Scope: Distributed counters untuk login/TOTP/recovery dan operasi sensitif; audit redacted; fail closed operasi sensitif.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; REV-24; NFR-014/016
- Dependencies: TASK-010, TASK-012
- Required Reading: [SECURITY.md](../../docs/security/SECURITY.md), [AUTHORIZATION.md](../../docs/security/AUTHORIZATION.md), [PRIVACY.md](../../docs/security/PRIVACY.md), [API.md](../../docs/architecture/API.md), [INFRASTRUCTURE.md](../../docs/architecture/INFRASTRUCTURE.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Throttling lintas instance terbukti; log tidak memuat secret; biaya dalam budget.
- Verification: ST-01/ST-13 dan cross-instance test. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-015 — Pengaturan akun dan perubahan password
- Workstream / Priority / Type: Core Security / P0 / Implementation
- Objective: Feature disable efektif
- Scope: Settings keamanan dasar, feature disable, perubahan password sesuai detail yang disetujui.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-073/AC-073 (FEAT-073, P0, Accepted); FR-132/AC-132 (FEAT-073, P0, Accepted); FR-175/AC-175 (FEAT-002, P0, Proposed Requirement Detail); DEC-024; REV-22
- Dependencies: TASK-012, TASK-013, TASK-014
- Required Reading: [SECURITY.md](../../docs/security/SECURITY.md), [AUTHORIZATION.md](../../docs/security/AUTHORIZATION.md), [PRIVACY.md](../../docs/security/PRIVACY.md), [API.md](../../docs/architecture/API.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Feature disable efektif; password lama ditolak dan sesi dicabut sesuai policy.
- Verification: Negative session dan settings tests. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; FR-175 Proposed Requirement Detail memerlukan review sebelum implementasi detail
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-016 — Root/subtype dan transaksi CMS
- Workstream / Priority / Type: Shared CMS / P0 / Implementation
- Objective: Tidak ada orphan/wrong/duplicate subtype
- Scope: Root dan subtype sesuai kind atomik termasuk Draft, rollback, lock_version, validator per domain.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-003/AC-003 (FEAT-003, P0, Accepted); FR-096/AC-096 (FEAT-003, P0, Accepted); REV-02/03/12; NFR-012
- Dependencies: TASK-008, TASK-013
- Required Reading: [DATABASE.md](../../docs/architecture/DATABASE.md), [DATA_DICTIONARY.md](../../docs/architecture/DATA_DICTIONARY.md), [API.md](../../docs/architecture/API.md), [ALGORITHMS.md](../../docs/architecture/ALGORITHMS.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Tidak ada orphan/wrong/duplicate subtype; gagal commit rollback; draft tidak dipaksa lengkap publikasi.
- Verification: Integration constraint, concurrent transaction dan guard FullAdmin dengan PostgreSQL disposable. Lihat [mapping dan bukti TASK-016](../architecture/FOUNDATION_MAPPING.md#implementasi-bertahap-task-016).
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: READY; dependency dan approval skema diverifikasi
- Status: Ready for Review
- Effort / Risk: M / Tinggi

### TASK-017 — Lifecycle, visibility, preview dan Trash
- Workstream / Priority / Type: Shared CMS / P0 / Implementation
- Objective: Transisi invalid ditolak
- Scope: Draft/publish/archive/trash/restore; restore Draft pertahankan visibility; admin preview terotorisasi; public DTO.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-077/AC-077 (FEAT-077, P0, Accepted); FR-078/AC-078 (FEAT-078, P0, Accepted); FR-082/AC-082 (FEAT-082, P0, Accepted); FR-083/AC-083 (FEAT-083, P0, Accepted); FR-097/AC-097 (FEAT-077, P0, Accepted); FR-098/AC-098 (FEAT-078, P0, Accepted); FR-099/AC-099 (FEAT-077, P0, Accepted); FR-101/AC-101 (FEAT-077, P0, Accepted); FR-102/AC-102 (FEAT-082, P0, Accepted); FR-103/AC-103 (FEAT-082, P0, Accepted); FR-104/AC-104 (FEAT-083, P0, Accepted); OD-05; DEC-025
- Dependencies: TASK-016
- Required Reading: [DATABASE.md](../../docs/architecture/DATABASE.md), [DATA_DICTIONARY.md](../../docs/architecture/DATA_DICTIONARY.md), [SECURITY.md](../../docs/security/SECURITY.md), [AUTHORIZATION.md](../../docs/security/AUTHORIZATION.md), [PRIVACY.md](../../docs/security/PRIVACY.md), [API.md](../../docs/architecture/API.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Transisi invalid ditolak; tidak auto publish; perubahan visibility menarik distribusi sesuai policy. AC-103: restore menghasilkan Draft dan visibility lama; validasi relasi dan permission. Publikasi ulang terpisah.
- Verification: QA-010, ST/AZT/PVT dan lifecycle tests pada PostgreSQL disposable untuk subset Project teks. Lihat [bukti TASK-017](../architecture/FOUNDATION_MAPPING.md#implementasi-bertahap-task-017).
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: READY; dependency dan persetujuan grant diverifikasi
- Status: Ready for Review
- Effort / Risk: M / Tinggi

### TASK-018 — Idempotency dan retry mutation
- Workstream / Priority / Type: Shared CMS / P0 / Implementation
- Objective: Retry setelah response hilang tidak menggandakan efek
- Scope: Kontrak create/retry, optimistic concurrency, finalize dan backup identity; tidak blind retry restore.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; REV-12
- Dependencies: TASK-016
- Required Reading: [API.md](../../docs/architecture/API.md), [DATABASE.md](../../docs/architecture/DATABASE.md), [DATA_DICTIONARY.md](../../docs/architecture/DATA_DICTIONARY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Retry setelah response hilang tidak menggandakan efek; stale version ditolak.
- Verification: QA-002, simulasi restart, replay, rollback dan concurrency pada PostgreSQL disposable. Finalize, backup dan restore dibuktikan pada tingkat kontrak. Lihat [bukti TASK-018](../architecture/FOUNDATION_MAPPING.md#implementasi-task-018).
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: READY; dependency dan persetujuan schema, grant serta retensi diverifikasi
- Status: Ready for Review
- Effort / Risk: M / Tinggi

### TASK-019 — Verifikasi R2 staging/final
- Workstream / Priority / Type: Shared CMS / P0 / Verification
- Objective: Grant lama tidak dapat mengubah final
- Scope: PoC grant staging scoped, immutable final identity, checksum, conditional promotion, quota.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; REV-18/19/27
- Dependencies: TASK-005, TASK-006, TASK-013
- Required Reading: [API.md](../../docs/architecture/API.md), [SECURITY.md](../../docs/security/SECURITY.md), [PRIVACY.md](../../docs/security/PRIVACY.md), [INFRASTRUCTURE.md](../../docs/architecture/INFRASTRUCTURE.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Grant lama tidak dapat mengubah final; bukti mekanisme R2 dan batas biaya.
- Verification: QA media dan REV-27 scenarios pada nonprod. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-020 — Media upload dan distribusi privat
- Workstream / Priority / Type: Shared CMS / P0 / Implementation
- Objective: Stale grant/concurrent finalize/DB failure tidak mendistribusikan objek belum verified
- Scope: Upload intent, verify final bytes, attach metadata atomik, authorized delivery, orphan cleanup, replacement baru. Picker aman pada editor: pilih aset yang Verified dan berizin, integrasi staging/finalize, penggantian aman. Menu tetap.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-106/AC-106 (FEAT-004, P0, Accepted); OD-04; REV-27 FR-206/AC-206; FDA-10.
- Dependencies: TASK-016, TASK-018, TASK-019
- Required Reading: [API.md](../../docs/architecture/API.md), [DATABASE.md](../../docs/architecture/DATABASE.md), [DATA_DICTIONARY.md](../../docs/architecture/DATA_DICTIONARY.md), [SECURITY.md](../../docs/security/SECURITY.md), [AUTHORIZATION.md](../../docs/security/AUTHORIZATION.md), [PRIVACY.md](../../docs/security/PRIVACY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Stale grant/concurrent finalize/DB failure tidak mendistribusikan objek belum verified; file invalid ditolak. AC-206 menahan penautan dan mempertahankan referensi lama bila gagal.
- Verification: ST-09/10 dan REV-27; integration R2. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-021 — Rich text dan CMS dasar
- Workstream / Priority / Type: Shared CMS / P0 / Implementation
- Objective: Simpan draf tanpa deploy
- Scope: Editor rich text aman, sanitization, empty state, data produksi autentik, admin preview; UI sesuai Phase 06. Integrasikan asset picker editor menurut FR-206/AC-206 dan TASK-020.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-075/AC-075 (FEAT-075, P0, Accepted); FR-127/AC-127 (FEAT-003, P0, Accepted); DEC-025
- Dependencies: TASK-017, TASK-020
- Required Reading: [CONTENT_MODEL.md](../../docs/content/CONTENT_MODEL.md), [CONTENT.md](../../docs/content/CONTENT.md), [SITEMAP.md](../../docs/content/SITEMAP.md), [CODING_STANDARDS.md](../../docs/development/CODING_STANDARDS.md), [SECURITY.md](../../docs/security/SECURITY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Simpan draf tanpa deploy; script berbahaya tidak dirender; tidak ada seed fiktif prod.
- Verification: Unit sanitizer, integration dan E2E. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; UI_UX.md dan DESIGN_SYSTEM.md disetujui; approval editor kandidat
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-022 — Profile, Now dan pengelolaan profil
- Workstream / Priority / Type: P0 Product / P0 / Implementation
- Objective: Data aktual saja, social link konsisten, CV privat ditolak
- Scope: About, Now, social links, certificates, CV, contact; CMS profile; sumber bersama dan izin distribusi.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-009/AC-009 (FEAT-009, P0, Accepted); FR-010/AC-010 (FEAT-010, P0, Accepted); FR-011/AC-011 (FEAT-011, P0, Accepted); FR-012/AC-012 (FEAT-012, P0, Accepted); FR-013/AC-013 (FEAT-013, P0, Accepted); FR-014/AC-014 (FEAT-014, P0, Accepted); FR-061/AC-061 (FEAT-061, P0, Accepted); FR-189/AC-189 (FEAT-061, P0, Proposed Requirement Detail); DEC-024
- Dependencies: TASK-021
- Required Reading: [CONTENT_MODEL.md](../../docs/content/CONTENT_MODEL.md), [CONTENT.md](../../docs/content/CONTENT.md), [SITEMAP.md](../../docs/content/SITEMAP.md), [API.md](../../docs/architecture/API.md), [PRIVACY.md](../../docs/security/PRIVACY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Data aktual saja, social link konsisten, CV privat ditolak; detail FR-189 setelah review.
- Verification: E2E admin/public, media policy. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; Phase 06 UI; FR-189 detail proposed perlu review
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-023 — Project dan portfolio manual
- Workstream / Priority / Type: P0 Product / P0 / Implementation
- Objective: Title/summary/contribution wajib publish
- Scope: Kelola proyek, kontribusi pribadi, AI assistance, teknologi, media, repo manual; versi jika detail disetujui.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-015/AC-015 (FEAT-015, P0, Accepted); FR-016/AC-016 (FEAT-016, P0, Accepted); FR-062/AC-062 (FEAT-062, P0, Accepted); FR-190/AC-190 (FEAT-062, P0, Proposed Requirement Detail); DEC-026/027
- Dependencies: TASK-021
- Required Reading: [CONTENT_MODEL.md](../../docs/content/CONTENT_MODEL.md), [CONTENT.md](../../docs/content/CONTENT.md), [SITEMAP.md](../../docs/content/SITEMAP.md), [DATABASE.md](../../docs/architecture/DATABASE.md), [DATA_DICTIONARY.md](../../docs/architecture/DATA_DICTIONARY.md), [API.md](../../docs/architecture/API.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Title/summary/contribution wajib publish; fallback manual; detail versi tidak duplikat setelah approval.
- Verification: Domain validator, E2E dan DTO privacy. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; Phase 06 UI; FR-190 proposed dan FR-043 priority pending tidak dipromosikan
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-024 — Home, navigasi dan responsive shell
- Workstream / Priority / Type: P0 Product / P0 / Implementation
- Objective: Tidak ada data duplikat atau link aktif palsu
- Scope: Tujuh kelompok navigasi; Home memakai sumber Profile/Projects/Now; halaman kosong dan fitur belum aktif aman. Workspace default dengan sidebar desktop, menu mobile, logo, main dan footer. Integrasi kontrol P0 mengikuti TASK-059/061.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-001/AC-001 (FEAT-001, P0, Accepted); FR-006/AC-006 (FEAT-006, P0, Accepted); FR-008/AC-008 (FEAT-008, P0, Accepted); FR-126/AC-126 (FEAT-001, P0, Accepted); NFR-003/005 FDA-01; NFR-003; [Design System](../design/DESIGN_SYSTEM.md) dan [UI/UX](../design/UI_UX.md).
- Dependencies: TASK-022, TASK-023
- Required Reading: [CONTENT_MODEL.md](../../docs/content/CONTENT_MODEL.md), [CONTENT.md](../../docs/content/CONTENT.md), [SITEMAP.md](../../docs/content/SITEMAP.md), [CODING_STANDARDS.md](../../docs/development/CODING_STANDARDS.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Tidak ada data duplikat atau link aktif palsu; fungsi keyboard dan layar sempit/lebar.
- Verification: Playwright nav, keyboard, responsive. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; FDA-01 sudah disetujui, verifikasi dependency, DoR dan uji responsif
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-025 — Admin dashboard dan pengaturan dasar
- Workstream / Priority / Type: P0 Product / P0 / Implementation
- Objective: FullAdmin wajib
- Scope: Dashboard P0, navigasi domain tersedia, setting dasar; tidak menampilkan fitur P1/P2 sebagai aktif.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-060/AC-060 (FEAT-060, P0, Accepted); DEC-024
- Dependencies: TASK-015, TASK-021, TASK-022, TASK-023
- Required Reading: [API.md](../../docs/architecture/API.md), [AUTHORIZATION.md](../../docs/security/AUTHORIZATION.md), [SITEMAP.md](../../docs/content/SITEMAP.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: FullAdmin wajib; data aktual dan empty state; menu sesuai prioritas.
- Verification: E2E admin dan negative access. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; desain disetujui, verifikasi dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-026 — Kebijakan backup dan recovery operasional
- Workstream / Priority / Type: P0 Product / P0 / Verification
- Objective: Kebijakan disetujui
- Scope: Tetapkan RPO/RTO dan jadwal dengan owner; verifikasi enkripsi, lokasi terpisah, manifest dan kapasitas tiga snapshot.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; OD-04/05; NFR-013
- Dependencies: TASK-005, TASK-008, TASK-012
- Required Reading: [INFRASTRUCTURE.md](../../docs/architecture/INFRASTRUCTURE.md), [DATABASE.md](../../docs/architecture/DATABASE.md), [SECURITY.md](../../docs/security/SECURITY.md), [PRIVACY.md](../../docs/security/PRIVACY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Kebijakan disetujui; prosedur recovery dan key custody terdokumentasi.
- Verification: Review backup/restore plan dan enkripsi nonprod. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Owner approval RPO/RTO, jadwal dan recovery policy operasional
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-027 — Backup dan disaster recovery dasar
- Workstream / Priority / Type: P0 Product / P0 / Implementation
- Objective: Backup rusak ditolak
- Scope: Snapshot DB/media terenkripsi, manifest, restore terisolasi, distribution hold, fresh reauth, no old sessions, manual retention.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-074/AC-074 (FEAT-074, P0, Accepted); FR-130/AC-130 (FEAT-074, P0, Accepted); FR-131/AC-131 (FEAT-074, P0, Accepted); OD-04/05; REV-29; NFR-013
- Dependencies: TASK-020, TASK-026
- Required Reading: [INFRASTRUCTURE.md](../../docs/architecture/INFRASTRUCTURE.md), [DATABASE.md](../../docs/architecture/DATABASE.md), [API.md](../../docs/architecture/API.md), [SECURITY.md](../../docs/security/SECURITY.md), [PRIVACY.md](../../docs/security/PRIVACY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Backup rusak ditolak; restore drill terisolasi berhasil; tiga snapshot verified dipertahankan; promotion owner approved.
- Verification: QA-011, ST-18, restore drill dan privacy checks. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Owner approval promotion; jangan restore produksi dalam task tanpa otorisasi
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-028 — Regresi P0 dan release security gates
- Workstream / Priority / Type: Quality & Operations / P0 / Testing
- Objective: Semua gate wajib P0 Pass
- Scope: Uji auth, CMS, visibility, media, restore, environment, accessibility/browser, Lighthouse baseline dan negative paths. Gate tema, SVG/motion, asset picker, WCAG 2.2 AA, visual regression dan anggaran aset FDA-13.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; NFR-001–010/012–016
- Dependencies: TASK-014, TASK-018, TASK-024, TASK-025, TASK-027, TASK-059, TASK-060, TASK-061
- Required Reading: [TESTING.md](../../docs/quality/TESTING.md), [SECURITY.md](../../docs/security/SECURITY.md), [AUTHORIZATION.md](../../docs/security/AUTHORIZATION.md), [PRIVACY.md](../../docs/security/PRIVACY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Semua gate wajib P0 Pass; N/A beralasan; bukti aktual; tidak ada blocker material.
- Verification: TESTING ST/AZT/PVT/QA terkait; lint/typecheck/test/build; Lighthouse. Gate wajib sesuai TESTING, seluruh hasil awal Not Run. QA-020–026 dan QA-030/031 sesuai TESTING, bukti review SVG, payload aktual dan temuan remediation yang disetujui.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-029 — Persiapan domain, HTTPS dan release P0
- Workstream / Priority / Type: Quality & Operations / P0 / Operations
- Objective: Domain/HTTPS dan release checklist terbukti sebelum release
- Scope: Verifikasi domain davidatha.my.id, eligibility, HTTPS, env prod, deployment plan/rollback, budget dan owner gate.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-007/AC-007 (FEAT-007, P0, Accepted); NFR-016
- Dependencies: TASK-028, TASK-057
- Required Reading: [ENVIRONMENT.md](../../docs/development/ENVIRONMENT.md), [INFRASTRUCTURE.md](../../docs/architecture/INFRASTRUCTURE.md), [TECH_STACK.md](../../docs/architecture/TECH_STACK.md), [GIT_WORKFLOW.md](../../docs/development/GIT_WORKFLOW.md), [PRD.md](../../docs/product/PRD.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Domain/HTTPS dan release checklist terbukti sebelum release; davidatha.my.id menjadi target aktif sesuai DEC-034.
- Verification: Smoke terotorisasi, config review dan release evidence. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Owner approval deployment dan release; tidak otomatis deploy
- Readiness: CONDITIONAL; gate TASK-028 dan TASK-057, verifikasi DNS/HTTPS serta owner release approval
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-030 — Kontrak dan data mapping P1
- Workstream / Priority / Type: P1 Expansion / P1 / Verification
- Objective: Kontrak tiap domain dan prioritas direview, gap/approval terdokumentasi.
- Scope: Tutup BL relevan P1, validators/DTO/API dan tabel bertahap; review proposed detail.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; REV-03/07/11; DEC-028
- Dependencies: TASK-007, TASK-017
- Required Reading: [DATABASE.md](../../docs/architecture/DATABASE.md), [DATA_DICTIONARY.md](../../docs/architecture/DATA_DICTIONARY.md), [API.md](../../docs/architecture/API.md), [PRD.md](../../docs/product/PRD.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Kontrak tiap domain dan prioritas direview, gap/approval terdokumentasi.
- Verification: Review PRD AC dan DD/API. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-031 — Campus dan academic resources
- Workstream / Priority / Type: P1 Expansion / P1 / Implementation
- Objective: Relasi akademik benar
- Scope: Universitas, semester/course, RPS/materi/karya, kegiatan, transkrip private default; XOR file/link OD-01.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-017/AC-017 (FEAT-017, P1, Accepted); FR-018/AC-018 (FEAT-018, P1, Accepted); FR-019/AC-019 (FEAT-019, P1, Accepted); FR-020/AC-020 (FEAT-020, P1, Accepted); FR-063/AC-063 (FEAT-063, P1, Accepted); FR-107/AC-107 (FEAT-018, P1, Accepted); FR-185/AC-185 (FEAT-063, P1, Proposed Requirement Detail); OD-01
- Dependencies: TASK-020, TASK-030
- Required Reading: [CONTENT_MODEL.md](../../docs/content/CONTENT_MODEL.md), [CONTENT.md](../../docs/content/CONTENT.md), [SITEMAP.md](../../docs/content/SITEMAP.md), [DATABASE.md](../../docs/architecture/DATABASE.md), [PRIVACY.md](../../docs/security/PRIVACY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Relasi akademik benar; dua sumber ditolak; transkrip tidak bocor; detail proposed setelah approval.
- Verification: QA-013, integration dan E2E. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI; FR-185 review
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-032 — Verifikasi aturan GPA kampus
- Workstream / Priority / Type: P1 Expansion / P1 / Verification
- Objective: Aturan dan fixture resmi/approved tersedia
- Scope: Konfirmasi skala bobot, repeat policy, rounding dan batas simulasi terhadap aturan kampus.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; DEC-028
- Dependencies: TASK-003
- Required Reading: [ALGORITHMS.md](../../docs/architecture/ALGORITHMS.md), [PRD.md](../../docs/product/PRD.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Aturan dan fixture resmi/approved tersedia; ketidakpastian tidak dipalsukan.
- Verification: Review formula ALG-001–005 dan fixture. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Sumber aturan kampus dan owner approval diperlukan
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-033 — GPA calculator browser-local
- Workstream / Priority / Type: P1 Expansion / P1 / Implementation
- Objective: Zero SKS aman
- Scope: IPS/IPK, target, simulasi, retake, bobot, ekspor dan lokal tanpa server; detail simpan simulasi setelah review.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-021/AC-021 (FEAT-021, P1, Accepted); FR-108/AC-108 (FEAT-021, P1, Accepted); FR-109/AC-109 (FEAT-021, P1, Accepted); FR-110/AC-110 (FEAT-021, P1, Accepted); FR-111/AC-111 (FEAT-021, P1, Accepted); FR-162/AC-162 (FEAT-021, P1, Accepted); FR-163/AC-163 (FEAT-021, P1, Accepted); FR-164/AC-164 (FEAT-021, P1, Accepted); FR-165/AC-165 (FEAT-021, P1, Accepted); FR-166/AC-166 (FEAT-021, P1, Accepted); FR-167/AC-167 (FEAT-021, P1, Accepted); FR-182/AC-182 (FEAT-021, P1, Proposed Requirement Detail); NFR-012
- Dependencies: TASK-030, TASK-032
- Required Reading: [ALGORITHMS.md](../../docs/architecture/ALGORITHMS.md), [PRIVACY.md](../../docs/security/PRIVACY.md), [TESTING.md](../../docs/quality/TESTING.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Zero SKS aman; hasil fixture benar; tidak mengirim nilai privat.
- Verification: Vitest deterministic dan Playwright local reset/export. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI; FR-182 review
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-034 — Personal content dan public roadmap
- Workstream / Priority / Type: P1 Expansion / P1 / Implementation
- Objective: Konten actual, personal roadmap tidak tercampur website roadmap
- Scope: Tulisan, learning notes, target pribadi dan CMS terkait.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-022/AC-022 (FEAT-022, P1, Accepted); FR-023/AC-023 (FEAT-023, P1, Accepted); FR-027/AC-027 (FEAT-027, P1, Accepted); FR-064/AC-064 (FEAT-064, P1, Accepted); FR-066/AC-066 (FEAT-066, P1, Accepted); DEC-024
- Dependencies: TASK-021, TASK-030
- Required Reading: [CONTENT_MODEL.md](../../docs/content/CONTENT_MODEL.md), [CONTENT.md](../../docs/content/CONTENT.md), [SITEMAP.md](../../docs/content/SITEMAP.md), [PRIVACY.md](../../docs/security/PRIVACY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Konten actual, personal roadmap tidak tercampur website roadmap; visibility enforced.
- Verification: E2E publish/private, filters. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-035 — Digital Library dan izin distribusi
- Workstream / Priority / Type: P1 Expansion / P1 / Implementation
- Objective: Berkas tanpa hak distribusi tidak dapat diakses
- Scope: Katalog buku/jurnal/artikel/arsip, media/link berizin dan admin.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-024/AC-024 (FEAT-024, P1, Accepted); FR-065/AC-065 (FEAT-065, P1, Accepted); FR-186/AC-186 (FEAT-065, P1, Proposed Requirement Detail); NFR-002
- Dependencies: TASK-020, TASK-030
- Required Reading: [CONTENT_MODEL.md](../../docs/content/CONTENT_MODEL.md), [CONTENT.md](../../docs/content/CONTENT.md), [SITEMAP.md](../../docs/content/SITEMAP.md), [PRIVACY.md](../../docs/security/PRIVACY.md), [API.md](../../docs/architecture/API.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Berkas tanpa hak distribusi tidak dapat diakses; detail proposed setelah review.
- Verification: Media authorization, DTO dan E2E. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI; FR-186 review
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-036 — Media Collection dan galeri
- Workstream / Priority / Type: P1 Expansion / P1 / Implementation
- Objective: Favorit dinamis, foto berizin, manual ownership
- Scope: Anime/manga/film, rating/review/status/genre/favorit, album foto manual.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-025/AC-025 (FEAT-025, P1, Accepted); FR-026/AC-026 (FEAT-026, P1, Accepted); FR-067/AC-067 (FEAT-067, P1, Accepted); FR-118/AC-118 (FEAT-025, P1, Accepted); FR-187/AC-187 (FEAT-067, P1, Proposed Requirement Detail); OD-02
- Dependencies: TASK-020, TASK-030
- Required Reading: [CONTENT_MODEL.md](../../docs/content/CONTENT_MODEL.md), [CONTENT.md](../../docs/content/CONTENT.md), [SITEMAP.md](../../docs/content/SITEMAP.md), [INTEGRATIONS.md](../../docs/architecture/INTEGRATIONS.md), [PRIVACY.md](../../docs/security/PRIVACY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Favorit dinamis, foto berizin, manual ownership; detail ordering setelah review.
- Verification: E2E CMS/public; privacy tests. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI; FR-187 review
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-037 — Guestbook dan feedback
- Workstream / Priority / Type: P1 Expansion / P1 / Implementation
- Objective: Pending/rejected tidak publik
- Scope: Validasi kiriman, moderasi, feedback privat, kontak tidak publik, rate limiter; proposed detail setelah review.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-036/AC-036 (FEAT-036, P1, Accepted); FR-037/AC-037 (FEAT-037, P1, Accepted); FR-068/AC-068 (FEAT-068, P1, Accepted); FR-119/AC-119 (FEAT-036, P1, Accepted); FR-120/AC-120 (FEAT-036, P1, Accepted); FR-121/AC-121 (FEAT-037, P1, Accepted); FR-181/AC-181 (FEAT-036, P1, Proposed Requirement Detail); FR-183/AC-183 (FEAT-068, P1, Proposed Requirement Detail); FR-184/AC-184 (FEAT-068, P1, Proposed Requirement Detail); DEC-024
- Dependencies: TASK-014, TASK-030
- Required Reading: [API.md](../../docs/architecture/API.md), [SECURITY.md](../../docs/security/SECURITY.md), [AUTHORIZATION.md](../../docs/security/AUTHORIZATION.md), [PRIVACY.md](../../docs/security/PRIVACY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Pending/rejected tidak publik; feedback terpisah; spam dan akses tanpa izin ditolak.
- Verification: E2E visitor/admin, abuse and privacy tests. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI; FR-181/183/184 review
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-038 — Website documentation dan statistik aktual
- Workstream / Priority / Type: P1 Expansion / P1 / Implementation
- Objective: Benchmark mencatat metode/waktu
- Scope: About website, changelog, benchmark, stack/architecture, inspiration, sitemap, statistik aman.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-028/AC-028 (FEAT-028, P1, Accepted); FR-029/AC-029 (FEAT-029, P1, Accepted); FR-030/AC-030 (FEAT-030, P1, Accepted); FR-031/AC-031 (FEAT-031, P1, Accepted); FR-032/AC-032 (FEAT-032, P1, Accepted); FR-033/AC-033 (FEAT-033, P1, Accepted); FR-034/AC-034 (FEAT-034, P1, Accepted); FR-069/AC-069 (FEAT-069, P1, Accepted); FR-128/AC-128 (FEAT-030, P1, Accepted); FR-129/AC-129 (FEAT-034, P1, Accepted); FR-188/AC-188 (FEAT-069, P1, Proposed Requirement Detail); NFR-010
- Dependencies: TASK-030, TASK-021
- Required Reading: [CONTENT_MODEL.md](../../docs/content/CONTENT_MODEL.md), [CONTENT.md](../../docs/content/CONTENT.md), [SITEMAP.md](../../docs/content/SITEMAP.md), [ALGORITHMS.md](../../docs/architecture/ALGORITHMS.md), [PRIVACY.md](../../docs/security/PRIVACY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Benchmark mencatat metode/waktu; statistik tidak bocorkan privat; sitemap hanya eligible.
- Verification: DTO, aggregation privacy, E2E. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI; FR-188 review
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-039 — CMS lanjutan P1
- Workstream / Priority / Type: P1 Expansion / P1 / Implementation
- Objective: Autosave tidak publish
- Scope: Markdown, autosave, revisions, SEO, import/export tervalidasi.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-076/AC-076 (FEAT-076, P1, Accepted); FR-080/AC-080 (FEAT-080, P1, Accepted); FR-081/AC-081 (FEAT-081, P1, Accepted); FR-084/AC-084 (FEAT-084, P1, Accepted); FR-086/AC-086 (FEAT-086, P1, Accepted); FR-105/AC-105 (FEAT-081, P1, Accepted); DEC-025
- Dependencies: TASK-017, TASK-030
- Required Reading: [API.md](../../docs/architecture/API.md), [DATABASE.md](../../docs/architecture/DATABASE.md), [PRIVACY.md](../../docs/security/PRIVACY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Autosave tidak publish; revision history, metadata privacy, import invalid rollback.
- Verification: Integration revision and import tests, E2E. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI; dependency kandidat approval
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-040 — Provider identity dan credential lifecycle
- Workstream / Priority / Type: P1 Expansion / P1 / Verification
- Objective: Provider contract dan ownership matrix approved
- Scope: Verifikasi GitHub stable external ID, OAuth lifecycle, atomic rotation, owner/provider fields, quota dan fallback.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; REV-13/14; OD-02
- Dependencies: TASK-005, TASK-030
- Required Reading: [INTEGRATIONS.md](../../docs/architecture/INTEGRATIONS.md), [DATABASE.md](../../docs/architecture/DATABASE.md), [SECURITY.md](../../docs/security/SECURITY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Provider contract dan ownership matrix approved; tidak merge judul saja; token server-only.
- Verification: Mock rotation/race, verify provider docs dan quota. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-041 — Integration foundation dan admin controls
- Workstream / Priority / Type: P1 Expansion / P1 / Implementation
- Objective: Provider failure tidak hapus data manual
- Scope: Adapter server-side, credential ref, retry, log redacted, status, manual fallback, toggle; detail credential setelah approval.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-072/AC-072 (FEAT-072, P1, Accepted); FR-180/AC-180 (FEAT-072, P1, Proposed Requirement Detail); OD-02; NFR-006/007/014
- Dependencies: TASK-014, TASK-040
- Required Reading: [INTEGRATIONS.md](../../docs/architecture/INTEGRATIONS.md), [API.md](../../docs/architecture/API.md), [SECURITY.md](../../docs/security/SECURITY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Provider failure tidak hapus data manual; visibility tetap; no paid API.
- Verification: Mock 401/429/timeout/partial failure; no secret DTO. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI; FR-180 review
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-042 — GitHub sync
- Workstream / Priority / Type: P1 Expansion / P1 / Implementation
- Objective: Rename tidak duplikasi
- Scope: Stable identity upsert, repo rename, rate limit, fallback manual.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-042/AC-042 (FEAT-042, P1, Accepted); FR-133/AC-133 (FEAT-042, P1, Accepted); FR-134/AC-134 (FEAT-042, P1, Accepted); FR-135/AC-135 (FEAT-042, P1, Accepted); FR-136/AC-136 (FEAT-042, P1, Accepted); FR-137/AC-137 (FEAT-042, P1, Accepted); REV-13; OD-02
- Dependencies: TASK-023, TASK-041
- Required Reading: [INTEGRATIONS.md](../../docs/architecture/INTEGRATIONS.md), [ALGORITHMS.md](../../docs/architecture/ALGORITHMS.md), [DATABASE.md](../../docs/architecture/DATABASE.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Rename tidak duplikasi; 401/429/error aman; data editorial tetap.
- Verification: QA-014 dan provider mock. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-043 — Spotify/music integration
- Workstream / Priority / Type: P1 Expansion / P1 / Implementation
- Objective: Token rotation aman
- Scope: Music links dan sync sesuai provider yang terverifikasi, manual fallback.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-041/AC-041 (FEAT-041, P1, Accepted); FR-148/AC-148 (FEAT-041, P1, Accepted); FR-149/AC-149 (FEAT-041, P1, Accepted); FR-150/AC-150 (FEAT-041, P1, Accepted); FR-151/AC-151 (FEAT-041, P1, Accepted); FR-152/AC-152 (FEAT-041, P1, Accepted); REV-14; OD-02
- Dependencies: TASK-041
- Required Reading: [INTEGRATIONS.md](../../docs/architecture/INTEGRATIONS.md), [SECURITY.md](../../docs/security/SECURITY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Token rotation aman; 401/429 dan fallback benar; tidak aktif tanpa kelayakan.
- Verification: Mock token expiry/rotation dan sync. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-044 — Anime/manga dan film integration
- Workstream / Priority / Type: P1 Expansion / P1 / Implementation
- Objective: Kegagalan satu provider tidak mengganggu lain
- Scope: Adapter terpisah sesuai provider/fallback, ownership dan stable identity.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-046/AC-046 (FEAT-046, P1, Accepted); FR-047/AC-047 (FEAT-047, P1, Accepted); FR-138/AC-138 (FEAT-046, P1, Accepted); FR-139/AC-139 (FEAT-046, P1, Accepted); FR-140/AC-140 (FEAT-046, P1, Accepted); FR-141/AC-141 (FEAT-046, P1, Accepted); FR-142/AC-142 (FEAT-046, P1, Accepted); FR-143/AC-143 (FEAT-047, P1, Accepted); FR-144/AC-144 (FEAT-047, P1, Accepted); FR-145/AC-145 (FEAT-047, P1, Accepted); FR-146/AC-146 (FEAT-047, P1, Accepted); FR-147/AC-147 (FEAT-047, P1, Accepted); OD-02
- Dependencies: TASK-036, TASK-041
- Required Reading: [INTEGRATIONS.md](../../docs/architecture/INTEGRATIONS.md), [DATABASE.md](../../docs/architecture/DATABASE.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Kegagalan satu provider tidak mengganggu lain; manual reviews/favorit tetap.
- Verification: Mock 401/429/timeout, dedup dan merge. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-045 — Release readiness P1
- Workstream / Priority / Type: Quality & Operations / P1 / Testing
- Objective: Gate wajib fitur aktif Pass
- Scope: Regresi P0 dan P1; privacy akademik, media, feedback, integrasi dan GPA; provider yang tidak layak dinonaktifkan dengan disposition.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; NFR-006/007/012
- Dependencies: TASK-029, TASK-031, TASK-033, TASK-034, TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-042, TASK-043, TASK-044
- Required Reading: [TESTING.md](../../docs/quality/TESTING.md), [PRIVACY.md](../../docs/security/PRIVACY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Gate wajib fitur aktif Pass; owner menyetujui release scope; fallback diuji.
- Verification: TESTING suite P1 dan smoke; evidence. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-046 — Kontrak P2 dan compiler proof of concept
- Workstream / Priority / Type: P2 Expansion / P2 / Verification
- Objective: PoC membuktikan no parent access/network leakage, stale messages ditolak
- Scope: Tutup BL-08 terkait; verify CSP/origin, worker disposal, resource limits, message handshake/nonce/runId; kandidat bahasa per hasil.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; REV-16/17/28
- Dependencies: TASK-005, TASK-007, TASK-009
- Required Reading: [COMPILER.md](../../docs/architecture/COMPILER.md), [SECURITY.md](../../docs/security/SECURITY.md), [API.md](../../docs/architecture/API.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: PoC membuktikan no parent access/network leakage, stale messages ditolak; bahasa gagal tidak dirilis.
- Verification: Isolation, timeout, navigation, message protocol tests. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-047 — Compiler editor dan local persistence
- Workstream / Priority / Type: P2 Expansion / P2 / Implementation
- Objective: Editor tidak mengirim code ke backend
- Scope: Trusted editor, language selection, stdin, reset/export/save/example, browser-local storage.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-035/AC-035 (FEAT-035, P2, Accepted); FR-168/AC-168 (FEAT-035, P2, Accepted); FR-169/AC-169 (FEAT-035, P2, Accepted); FR-170/AC-170 (FEAT-035, P2, Accepted); FR-171/AC-171 (FEAT-035, P2, Accepted); FR-172/AC-172 (FEAT-035, P2, Accepted); FR-173/AC-173 (FEAT-035, P2, Accepted); FR-174/AC-174 (FEAT-035, P2, Accepted); REV-21/28
- Dependencies: TASK-046
- Required Reading: [COMPILER.md](../../docs/architecture/COMPILER.md), [PRIVACY.md](../../docs/security/PRIVACY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Editor tidak mengirim code ke backend; runtime tidak membaca storage; reset/export bekerja.
- Verification: Playwright editor/local storage; PVT. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI; approval runtime dependencies
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-048 — Compiler isolated runtime dan admin controls
- Workstream / Priority / Type: P2 Expansion / P2 / Implementation
- Objective: Syntax/runtime errors aman
- Scope: Run/stop, output/errors, timeout, dedicated channel, per-language limits dan feature toggle; browser only.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-070/AC-070 (FEAT-070, P2, Accepted); FR-112/AC-112 (FEAT-035, P2, Accepted); FR-113/AC-113 (FEAT-035, P2, Accepted); FR-114/AC-114 (FEAT-035, P2, Accepted); FR-115/AC-115 (FEAT-035, P2, Accepted); FR-116/AC-116 (FEAT-035, P2, Accepted); FR-117/AC-117 (FEAT-035, P2, Accepted); REV-16/17/28
- Dependencies: TASK-047, TASK-013
- Required Reading: [COMPILER.md](../../docs/architecture/COMPILER.md), [SECURITY.md](../../docs/security/SECURITY.md), [AUTHORIZATION.md](../../docs/security/AUTHORIZATION.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Syntax/runtime errors aman; stop/timeout disposal; isolation verified per bahasa.
- Verification: ST/PVT/QA compiler dan real browser isolation. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-049 — Ask About Me FAQ
- Workstream / Priority / Type: P2 Expansion / P2 / Implementation
- Objective: Jawaban dan pencarian eligible saja
- Scope: FAQ CMS CRUD/order/search, hanya Published+Public termasuk direct; tanpa AI provider.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-040/AC-040 (FEAT-040, P2, Accepted); FR-125/AC-125 (FEAT-040, P2, Accepted); FR-191/AC-191 (FEAT-040, P2, Accepted); FR-192/AC-192 (FEAT-040, P2, Accepted); FR-193/AC-193 (FEAT-040, P2, Accepted); FR-194/AC-194 (FEAT-040, P2, Accepted); FR-195/AC-195 (FEAT-040, P2, Accepted); FR-196/AC-196 (FEAT-040, P2, Accepted); FR-197/AC-197 (FEAT-040, P2, Accepted); FR-198/AC-198 (FEAT-040, P2, Accepted); DEC-029
- Dependencies: TASK-021, TASK-046
- Required Reading: [PRD.md](../../docs/product/PRD.md), [CONTENT_MODEL.md](../../docs/content/CONTENT_MODEL.md), [ALGORITHMS.md](../../docs/architecture/ALGORITHMS.md), [API.md](../../docs/architecture/API.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Jawaban dan pencarian eligible saja; unauthorized mutation ditolak.
- Verification: FAQ E2E, public DTO dan negative authorization. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-050 — Discovery graph dan global search
- Workstream / Priority / Type: P2 Expansion / P2 / Implementation
- Objective: Private, Draft, Unlisted tidak masuk discovery
- Scope: Graph public-only, Ctrl+K, indexing/filtering, stale visibility cleanup.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-038/AC-038 (FEAT-038, P2, Accepted); FR-039/AC-039 (FEAT-039, P2, Accepted); FR-122/AC-122 (FEAT-039, P2, Accepted); NFR-002/003
- Dependencies: TASK-046, TASK-013
- Required Reading: [ALGORITHMS.md](../../docs/architecture/ALGORITHMS.md), [PRIVACY.md](../../docs/security/PRIVACY.md), [API.md](../../docs/architecture/API.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Private, Draft, Unlisted tidak masuk discovery; keyboard usable.
- Verification: Visibility regression dan E2E. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-051 — Preferensi dan interaksi lokal
- Workstream / Priority / Type: P2 Expansion / P2 / Implementation
- Objective: Tanpa akun, data lokal
- Scope: Content View kompatibel dengan kumpulan entri, urutan, filter dan pagination yang sama. Preferensi ekspansi meliputi sort/filter, bookmark, share, reading mode/history, shortcut dan reset lokal. Tema P0 pada TASK-059 dan Site Layout P2 pada TASK-062.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-048/AC-048 (FEAT-048, P2, Accepted); FR-050/AC-050 (FEAT-050, P2, Accepted); FR-051/AC-051 (FEAT-051, P2, Accepted); FR-052/AC-052 (FEAT-052, P2, Accepted); FR-053/AC-053 (FEAT-053, P2, Accepted); FR-055/AC-055 (FEAT-055, P2, Accepted); FR-056/AC-056 (FEAT-056, P2, Accepted); FR-058/AC-058 (FEAT-058, P2, Accepted); FR-123/AC-123 (FEAT-050, P2, Accepted); FR-124/AC-124 (FEAT-050, P2, Accepted); NFR-003
- Dependencies: TASK-046
- Required Reading: [CONTENT_MODEL.md](../../docs/content/CONTENT_MODEL.md), [CONTENT.md](../../docs/content/CONTENT.md), [SITEMAP.md](../../docs/content/SITEMAP.md), [PRIVACY.md](../../docs/security/PRIVACY.md), [ALGORITHMS.md](../../docs/architecture/ALGORITHMS.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Tanpa akun, data lokal; share tidak bocor; keyboard tidak bentrok.
- Verification: E2E local persistence, accessibility. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-052 — Document viewer, RSS dan localization
- Workstream / Priority / Type: P2 Expansion / P2 / Implementation
- Objective: Dokumen privat ditolak
- Scope: Viewer berizin, RSS public, bahasa/translation terpisah; routing setelah review.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-044/AC-044 (FEAT-044, P2, Accepted); FR-045/AC-045 (FEAT-045, P2, Accepted); FR-054/AC-054 (FEAT-054, P2, Accepted); FR-087/AC-087 (FEAT-087, P2, Accepted); NFR-010/011
- Dependencies: TASK-046, TASK-020
- Required Reading: [CONTENT_MODEL.md](../../docs/content/CONTENT_MODEL.md), [CONTENT.md](../../docs/content/CONTENT.md), [SITEMAP.md](../../docs/content/SITEMAP.md), [PRIVACY.md](../../docs/security/PRIVACY.md), [API.md](../../docs/architecture/API.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Dokumen privat ditolak; RSS eligible; terjemahan tidak tercampur.
- Verification: DTO/privacy dan localization tests. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI dan routing localization disetujui
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-053 — PWA dan status layanan
- Workstream / Priority / Type: P2 Expansion / P2 / Implementation
- Objective: Private/admin/Unlisted revocable tidak tersimpan cache
- Scope: Offline fallback public-safe, status layanan aktual, cache invalidation; proposed cache detail setelah review.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-057/AC-057 (FEAT-057, P2, Accepted); FR-059/AC-059 (FEAT-059, P2, Accepted); FR-179/AC-179 (FEAT-057, P2, Proposed Requirement Detail); NFR-006/002
- Dependencies: TASK-046, TASK-013
- Required Reading: [ARCHITECTURE.md](../../docs/architecture/ARCHITECTURE.md), [PRIVACY.md](../../docs/security/PRIVACY.md), [SECURITY.md](../../docs/security/SECURITY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Private/admin/Unlisted revocable tidak tersimpan cache; status aktual bukan fiktif.
- Verification: Offline Playwright, cache/privacy tests. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI; FR-179 review
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-054 — Scheduled publication dan bulk actions
- Workstream / Priority / Type: P2 Expansion / P2 / Implementation
- Objective: Tidak publish sebelum waktu
- Scope: Scheduling dan bulk operation sesuai izin, transactional per policy; scheduler budget verified.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-079/AC-079 (FEAT-079, P2, Accepted); FR-085/AC-085 (FEAT-085, P2, Accepted); FR-100/AC-100 (FEAT-079, P2, Accepted); DEC-025
- Dependencies: TASK-039, TASK-046
- Required Reading: [API.md](../../docs/architecture/API.md), [ALGORITHMS.md](../../docs/architecture/ALGORITHMS.md), [DATABASE.md](../../docs/architecture/DATABASE.md), [SECURITY.md](../../docs/security/SECURITY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Tidak publish sebelum waktu; invalid item tidak melewati policy; audit tersedia.
- Verification: Clock fixture, concurrency, negative auth. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-055 — Analytics privacy-safe
- Workstream / Priority / Type: P2 Expansion / P2 / Implementation
- Objective: Agregat tidak membuka data privat
- Scope: Admin analytics sesuai data yang diizinkan dan requirement yang disetujui; no tracking privat.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-071/AC-071 (FEAT-071, P2, Accepted); DEC-024
- Dependencies: TASK-046, TASK-013
- Required Reading: [PRD.md](../../docs/product/PRD.md), [PRIVACY.md](../../docs/security/PRIVACY.md), [DATABASE.md](../../docs/architecture/DATABASE.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Agregat tidak membuka data privat; no fake metrics.
- Verification: Aggregation, privacy and E2E. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; Phase 06 UI dan detail analytics review
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-056 — Release readiness P2
- Workstream / Priority / Type: Quality & Operations / P2 / Testing
- Objective: Gate wajib Pass
- Scope: Regresi P0/P1/P2, compiler per bahasa, cache, search, FAQ, analytics dan release scope.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; DEV-06
- Dependencies: TASK-045, TASK-048, TASK-049, TASK-050, TASK-051, TASK-052, TASK-053, TASK-054, TASK-055, TASK-062, TASK-063
- Required Reading: [TESTING.md](../../docs/quality/TESTING.md), [COMPILER.md](../../docs/architecture/COMPILER.md), [PRIVACY.md](../../docs/security/PRIVACY.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Gate wajib Pass; compiler gagal tidak aktif; no blocker; owner approval.
- Verification: TESTING, security/privacy, Lighthouse dan E2E. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Scope task oleh pemilik; eskalasi sesuai AGENTS
- Readiness: DEFERRED; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-057 — Maintenance dan retensi manual
- Workstream / Priority / Type: Quality & Operations / P0 / Operations
- Objective: Tidak menghapus referenced media atau backup valid sebelum pengganti verified
- Scope: Checklist kesiapan operasional OD-04: verifikasi retensi manual, dependency check, dry-run terisolasi, custody dan monitoring budget; aktivitas destruktif produksi tetap berjalan hanya setelah rilis dan otorisasi.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: Technical prerequisite; OD-04; NFR-013/014/016
- Dependencies: TASK-027, TASK-028
- Required Reading: [PRIVACY.md](../../docs/security/PRIVACY.md), [INFRASTRUCTURE.md](../../docs/architecture/INFRASTRUCTURE.md), [DATABASE.md](../../docs/architecture/DATABASE.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Tidak menghapus referenced media atau backup valid sebelum pengganti verified; log redacted. TASK-029 menunggu checklist dan bukti dry-run. Jadwal operasi produksi tetap mengikuti persetujuan.
- Verification: Dry-run nonprod, verify retention and backup evidence. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Owner approval destructive/production operations
- Readiness: CONDITIONAL; selesaikan dependency dan DoR
- Status: Not Started
- Effort / Risk: M / Tinggi

### TASK-058 — Review fitur prioritas belum ditentukan
- Workstream / Priority / Type: Quality & Operations / Pending Review / Verification
- Objective: Disposition dan prioritas disetujui atau tetap pending
- Scope: Review versi proyek dan benchmark integration sesuai source; TOTP P0 sudah direkonsiliasi di TASK-012.
- Out of Scope: Fitur lain, perubahan kontrak tanpa approval, produksi
- References: FR-043/AC-043 (FEAT-043, Pending Review, Accepted); FR-088/AC-088 (FEAT-088, Pending Review, Accepted); FR-153/AC-153 (FEAT-088, Pending Review, Accepted); FR-154/AC-154 (FEAT-088, Pending Review, Accepted); FR-155/AC-155 (FEAT-088, Pending Review, Accepted); FR-156/AC-156 (FEAT-088, Pending Review, Accepted); FR-157/AC-157 (FEAT-088, Pending Review, Accepted); DEC-028
- Dependencies: TASK-003
- Required Reading: [PRD.md](../../docs/product/PRD.md), [FEATURES.md](../../docs/product/FEATURES.md), [DECISIONS.md](../../docs/product/DECISIONS.md), [INTEGRATIONS.md](../../docs/architecture/INTEGRATIONS.md); [AGENTS](../../AGENTS.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md). Baca bagian sesuai scope dan AC yang dirujuk.
- Acceptance Criteria: Disposition dan prioritas disetujui atau tetap pending; tidak menjadi gate P0.
- Verification: Review PRD/FEATURES/DECISIONS; dokumentasikan keputusan. Gate wajib sesuai TESTING, seluruh hasil awal Not Run.
- Approval: Owner approval requirement dan prioritas
- Readiness: DEFERRED; Owner decision prioritas; bukan task implementasi
- Status: Not Started
- Effort / Risk: M / Sedang

### TASK-059 — Fondasi tema dan kontrol P0
- Workstream / Priority / Type: P0 Product / P0 / Implementation
- Scope: Light/Dark/System, token semantik, initialization, hydration dan kontrol simpan/reset tanpa akun.
- Out of Scope: Perubahan stack, perluasan scope, deployment.
- References: FR-049/AC-049 (FEAT-049, P0, Accepted); FR-199/AC-199 (FEAT-049, P0, Accepted); FR-200/AC-200 (FEAT-049, P0, Accepted)
- Dependencies: TASK-004, TASK-009
- Required Reading: [Design System](../design/DESIGN_SYSTEM.md), [UI/UX](../design/UI_UX.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md), [AGENTS](../../AGENTS.md).
- Acceptance Criteria: Pilihan bertahan, reset kembali System, Light fallback, kontrol keyboard, tanpa flash teramati atau mismatch hydration.
- Verification dan Evidence: QA-021–023; hasil Playwright, batas verifikasi first paint/CSP rilis dan bukti kontrol ada di [catatan Batch 05](../design/DESIGN_FOUNDATION_IMPLEMENTATION.md#task-059--bukti-acceptance-criteria).
- Definition of Done: AC terpenuhi, bukti tersimpan, gate wajib Pass, review pemilik sesuai scope, dan [DoD](#9-definition-of-ready-dan-done) terpenuhi.
- Approval: Scope dan refinement kontrol tema ditinjau oleh pemilik.
- Readiness: READY
- Status: Ready for Review
- Release Impact: Gate P0 melalui TASK-028.
- Effort: M

### TASK-060 — Rekonstruksi manual monogram SVG
- Workstream / Priority / Type: P0 Product / P0 / Asset design
- Scope: Tracing manual, varian terang/gelap, transparansi, favicon, audit hak dan review visual.
- Out of Scope: Perubahan stack, perluasan scope, deployment.
- References: FR-202/AC-202 (FEAT-091, P0, Accepted)
- Dependencies: Tidak ada task predecessor
- Required Reading: [Design System](../design/DESIGN_SYSTEM.md), [UI/UX](../design/UI_UX.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md), [AGENTS](../../AGENTS.md).
- Acceptance Criteria: Siluet asli lolos review overlay, ukuran kecil terbaca, variasi tema lolos, hak dan persetujuan pemilik tercatat.
- Verification dan Evidence: QA-025; sumber, varian SVG, overlay, ukuran kecil, integrasi favicon dan approval ada di [catatan Batch 05](../design/DESIGN_FOUNDATION_IMPLEMENTATION.md#task-060--aset-dan-persetujuan).
- Definition of Done: AC terpenuhi, bukti tersimpan, gate wajib Pass, review pemilik sesuai scope, dan [DoD](#9-definition-of-ready-dan-done) terpenuhi.
- Approval: Pemilik menyetujui hasil visual dan mengizinkan publikasi tracing di repository serta penggunaan pada situs pada 8 Desember 2026.
- Readiness: READY
- Status: Ready for Review
- Release Impact: Aset wajib sebelum gate P0.
- Effort: S

### TASK-061 — Motion logo dan kontrol berhenti P0
- Workstream / Priority / Type: P0 Product / P0 / Implementation
- Scope: Rotasi CSS 360°, interval 10 detik, tombol berhenti, preferensi lokal terpisah, fokus dan tab visibility.
- Out of Scope: Perubahan stack, perluasan scope, deployment.
- References: FR-201/AC-201 (FEAT-091, P0, Accepted)
- Dependencies: TASK-024, TASK-060
- Required Reading: [Design System](../design/DESIGN_SYSTEM.md), [UI/UX](../design/UI_UX.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md), [AGENTS](../../AGENTS.md).
- Acceptance Criteria: AC-201 terpenuhi pada shell publik tanpa layout shift; login statis, fallback statis aman tidak meluluskan fitur motion.
- Verification dan Evidence: QA-024; rekaman timing, keyboard, reduced motion dan uji tab hidden, CLS. Status awal Not Run.
- Definition of Done: AC terpenuhi, bukti tersimpan, gate wajib Pass, review pemilik sesuai scope, dan [DoD](#9-definition-of-ready-dan-done) terpenuhi.
- Approval: Scope task oleh pemilik; TASK-060 membutuhkan approval visual atas aset aktual.
- Readiness: CONDITIONAL; verifikasi DoR dan otorisasi eksekusi
- Status: Not Started
- Release Impact: Gate P0 melalui TASK-028.
- Effort: S

### TASK-062 — Site Layout Switcher terpisah
- Workstream / Priority / Type: P2 Expansion / P2 / Implementation
- Scope: Tiga shell dengan route/komponen/data bersama, key browser lokal dan reset sendiri, route-specific fallback.
- Out of Scope: Perubahan stack, perluasan scope, deployment.
- References: FR-203/AC-203 (FEAT-092, P2, Accepted)
- Dependencies: TASK-024, TASK-046, TASK-051
- Required Reading: [Design System](../design/DESIGN_SYSTEM.md), [UI/UX](../design/UI_UX.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md), [AGENTS](../../AGENTS.md).
- Acceptance Criteria: AC-203 terpenuhi. Data dan policy tetap, keadaan editor/input terjaga.
- Verification dan Evidence: QA-027; bukti viewport, URL, scroll/fokus, input/editor, reset serta privacy negative test. Status awal Not Run.
- Definition of Done: AC terpenuhi, bukti tersimpan, gate wajib Pass, review pemilik sesuai scope, dan [DoD](#9-definition-of-ready-dan-done) terpenuhi.
- Approval: Scope task oleh pemilik; TASK-060 membutuhkan approval visual atas aset aktual.
- Readiness: DEFERRED; kegiatan P2 menunggu milestone
- Status: Not Started
- Release Impact: Gate P2 melalui TASK-056.
- Effort: M

### TASK-063 — Admin Appearance Settings
- Workstream / Priority / Type: P2 Expansion / P2 / Implementation
- Scope: Preset publik terkurasi, preview, simpan draf, apply atomik, cache, audit dan reset; Settings existing.
- Out of Scope: Perubahan stack, perluasan scope, deployment.
- References: FR-204/AC-204 (FEAT-093, P2, Accepted); FR-205/AC-205 (FEAT-093, P2, Accepted)
- Dependencies: TASK-015, TASK-025, TASK-046, TASK-059
- Required Reading: [Design System](../design/DESIGN_SYSTEM.md), [UI/UX](../design/UI_UX.md), [PRD](PRD.md), [TESTING](../quality/TESTING.md), [AGENTS](../../AGENTS.md).
- Acceptance Criteria: AC-204/205, CMS stabil, invalid/unprivileged ditolak. Model existing ditinjau sebelum implementasi.
- Verification dan Evidence: QA-029; audit sanitized, validasi server, cache/recovery, isolasi preview, tes preset kontras/font. Status awal Not Run.
- Definition of Done: AC terpenuhi, bukti tersimpan, gate wajib Pass, review pemilik sesuai scope, dan [DoD](#9-definition-of-ready-dan-done) terpenuhi.
- Approval: Scope task oleh pemilik; TASK-060 membutuhkan approval visual atas aset aktual.
- Readiness: DEFERRED; kegiatan P2 menunggu milestone
- Status: Not Started
- Release Impact: Gate P2 melalui TASK-056.
- Effort: M


## 6. Requirement traceability
Mapping per FR menggunakan AC aktual dari PRD; Mapped berarti alokasi pekerjaan, bukan semantic coverage atau hasil test. Conditional mencakup detail proposed atau acceptance yang membutuhkan rekonsiliasi. P1/P2 Deferred sampai release scope dibuka.

| Requirement Reference | Task ID | Priority sumber | Coverage Status | Notes |
|---|---|---|---|---|
| FR-001 / AC-001 / FEAT-001 | TASK-024 | P0 | Conditional | Shell Workspace responsif dengan navigasi tujuh kelompok dan footer. — AC: Workspace menjadi default. Logo menuju Home, menu aktif benar, tujuh kelompok mengikuti SITEMAP, main dan footer dapat dijangkau serta theme control tersedia. |
| FR-002 / AC-002 / FEAT-002 | TASK-011 | P0 | Mapped | Capability induk: Satu administrator; login, logout, sesi, perubahan kata sandi dan kontrol akses. — AC: Hasil dinilai pada skenario turunan. |
| FR-003 / AC-003 / FEAT-003 | TASK-016 | P0 | Mapped | Capability induk: Kelola konten dan media tanpa perubahan kode atau deployment ulang. — AC: Draf dapat disimpan dan konten berizin diterbitkan tanpa perubahan kode atau deployment ulang. |
| FR-004 / AC-004 / FEAT-004 | TASK-008 | P0 | Mapped | Simpan data dan media aktual secara konsisten. — AC: Isi dan referensi berkas tetap konsisten. |
| FR-005 / AC-005 / FEAT-005 | TASK-013 | P0 | Mapped | Capability induk: Terapkan akses privat, pemisahan status dan perlindungan kredensial. — AC: Permintaan langsung ke konten privat atau draf ditolak; kredensial tidak terlihat pada keluaran publik. |
| FR-006 / AC-006 / FEAT-006 | TASK-024 | P0 | Mapped | Konten dan fungsi dapat digunakan pada ukuran layar berbeda. — AC: Kontrol dapat dijangkau tanpa kehilangan fungsi, sesuai viewport, reflow dan zoom dalam UI_UX. |
| FR-007 / AC-007 / FEAT-007 | TASK-029 | P0 | Conditional | Siapkan deployment pada domain aktif davidatha.my.id. — AC: Akses melalui davidatha.my.id, DNS dan HTTPS terbukti pada target rilis; bila gagal rilis ditahan. |
| FR-008 / AC-008 / FEAT-008 | TASK-024 | P0 | Mapped | Menggunakan Profile, Projects dan Now Page tanpa duplikasi. — AC: Perubahan profil atau proyek unggulan tampil di Home dari sumber yang sama. |
| FR-009 / AC-009 / FEAT-009 | TASK-022 | P0 | Mapped | Menampilkan aktivitas terkini yang disediakan pemilik. — AC: Aktivitas terkini yang diterbitkan menampilkan periode dan pembaruan terakhir. |
| FR-010 / AC-010 / FEAT-010 | TASK-022 | P0 | Mapped | Menampilkan identitas terverifikasi. — AC: Biografi dan foto yang diizinkan tampil tanpa informasi yang belum disediakan. |
| FR-011 / AC-011 / FEAT-011 | TASK-022 | P0 | Mapped | Menampilkan tautan sosial sah yang digunakan kembali pada Contact dan Footer. — AC: Tautan yang diperbarui tampil konsisten di Social Links, Contact dan Footer. |
| FR-012 / AC-012 / FEAT-012 | TASK-022 | P0 | Mapped | Menampilkan sertifikat nyata dan detail yang diizinkan. — AC: Sertifikat berizin menampilkan penerbit, tanggal dan bukti yang tersedia. |
| FR-013 / AC-013 / FEAT-013 | TASK-022 | P0 | Mapped | Menampilkan CV yang disetujui, tanpa klaim kemampuan palsu. — AC: CV hanya memuat informasi yang disetujui; berkas dapat dibuka jika izin tersedia. |
| FR-014 / AC-014 / FEAT-014 | TASK-022 | P0 | Mapped | Menampilkan metode kontak yang diizinkan. — AC: Metode kontak yang disetujui dapat digunakan tanpa membuka kontak privat. |
| FR-015 / AC-015 / FEAT-015 | TASK-023 | P0 | Mapped | Menampilkan proyek, studi kasus, kontribusi, bantuan AI, media, teknologi dan versi aktual. — AC: Detail proyek menunjukkan kontribusi pribadi, bantuan AI, dokumentasi dan tautan yang tersedia. |
| FR-016 / AC-016 / FEAT-016 | TASK-023 | P0 | Mapped | Menampilkan aktivitas aktual atau informasi repositori manual dengan label sumber. — AC: Repositori manual berlabel sumber tetap tersedia tanpa API; aktivitas sinkron tidak dipalsukan. |
| FR-017 / AC-017 / FEAT-017 | TASK-031 | P1 | Deferred | Informasi universitas dan program studi yang diberikan pemilik. — AC: Informasi universitas dan program studi tampil dari data pemilik yang diterbitkan. |
| FR-018 / AC-018 / FEAT-018 | TASK-031 | P1 | Deferred | Semester → mata kuliah → RPS, materi, tugas, makalah, laporan, presentasi dan proyek; filter semester. — AC: Memilih semester menampilkan mata kuliah dan dokumen terkait tanpa duplikasi karya proyek. |
| FR-019 / AC-019 / FEAT-019 | TASK-031 | P1 | Deferred | Transkrip privat secara default; hanya publik dengan izin eksplisit. — AC: Transkrip baru tidak dapat dibuka publik sampai pemilik secara eksplisit mengizinkan. |
| FR-020 / AC-020 / FEAT-020 | TASK-031 | P1 | Deferred | Arsip kegiatan kampus aktual. — AC: Kegiatan kampus yang diterbitkan menampilkan deskripsi, tanggal dan media berizin. |
| FR-021 / AC-021 / FEAT-021 | TASK-033 | P1 | Deferred | Capability induk: IPS, IPK kumulatif, simulasi nilai/target, pengulangan, bobot, penyimpanan lokal dan ekspor; aturan kampus diverifikasi. — AC: Input sintetis 8 SKS dengan 28 nilai mutu menghasilkan 3,50; input invalid dan nol SKS ditangani. |
| FR-022 / AC-022 / FEAT-022 | TASK-034 | P1 | Deferred | Tulisan pribadi yang diizinkan. — AC: Tulisan terbit dapat dibaca; draf tidak dapat ditemukan melalui URL langsung. |
| FR-023 / AC-023 / FEAT-023 | TASK-034 | P1 | Deferred | Catatan pembelajaran aktual. — AC: Topik pembelajaran menampilkan progres dan sumber yang dicatat pemilik. |
| FR-024 / AC-024 / FEAT-024 | TASK-035 | P1 | Deferred | Buku, jurnal, artikel, dokumen dan arsip; izin distribusi wajib. — AC: Metadata koleksi tampil; berkas tanpa izin distribusi tidak dapat diunduh. |
| FR-025 / AC-025 / FEAT-025 | TASK-036 | P1 | Deferred | Anime, manga, film, rating, ulasan, status, daftar tonton/baca, genre dan favorit dinamis. — AC: Daftar anime, manga dan film menampilkan status serta rating aktual; urutan favorit dapat diubah. |
| FR-026 / AC-026 / FEAT-026 | TASK-036 | P1 | Deferred | Album dan foto dengan izin publikasi. — AC: Album hanya menampilkan foto yang diizinkan dan tidak mengekspos foto privat. |
| FR-027 / AC-027 / FEAT-027 | TASK-034 | P1 | Deferred | Target dan perkembangan pribadi, bukan roadmap website. — AC: Target pribadi menampilkan progres dan status, terpisah dari changelog website. |
| FR-028 / AC-028 / FEAT-028 | TASK-038 | P1 | Deferred | Informasi website aktual. — AC: Informasi website yang diterbitkan tampil tanpa mengarang riwayat. |
| FR-029 / AC-029 / FEAT-029 | TASK-038 | P1 | Deferred | Riwayat perubahan website aktual. — AC: Versi dan catatan perubahan aktual dapat ditelusuri dari daftar changelog. |
| FR-030 / AC-030 / FEAT-030 | TASK-038 | P1 | Deferred | Hasil benchmark aktual, metode dan waktu pengukuran. — AC: Hasil benchmark menunjukkan halaman, metode, waktu dan bukti; tanpa pengukuran tidak ada skor. |
| FR-031 / AC-031 / FEAT-031 | TASK-038 | P1 | Deferred | Gabungan teknologi dan arsitektur aktual. — AC: Teknologi dan arsitektur yang benar-benar digunakan tampil dalam satu halaman. |
| FR-032 / AC-032 / FEAT-032 | TASK-038 | P1 | Deferred | Referensi inspirasi dengan atribusi. — AC: Referensi inspirasi menampilkan atribusi dan tautan sumber yang sah. |
| FR-033 / AC-033 / FEAT-033 | TASK-038 | P1 | Deferred | Peta halaman yang diizinkan. — AC: Graph sitemap hanya menunjukkan halaman yang boleh ditemukan publik. |
| FR-034 / AC-034 / FEAT-034 | TASK-038 | P1 | Deferred | Statistik aktual tanpa membocorkan data privat. — AC: Statistik menampilkan periode dan hasil aktual tanpa mengungkap data privat. |
| FR-035 / AC-035 / FEAT-035 | TASK-047 | P2 | Deferred | Capability induk: Editor, bahasa, input, run/stop, output/error, reset, unduh, simpan lokal dan contoh kode; eksekusi terisolasi. — AC: Program valid menghasilkan output; program gagal, timeout atau dihentikan memiliki status berbeda dan tidak mengakses rahasia. |
| FR-036 / AC-036 / FEAT-036 | TASK-037 | P1 | Deferred | Capability induk: Kiriman pengunjung dimoderasi sebelum publikasi. — AC: Kiriman baru tidak muncul sampai disetujui admin; kontak tidak ikut tampil. |
| FR-037 / AC-037 / FEAT-037 | TASK-037 | P1 | Deferred | Capability induk: Umpan balik terpisah; dapat privat; kontak tidak publik. — AC: Feedback privat dapat ditinjau admin tanpa ditampilkan di halaman publik. |
| FR-038 / AC-038 / FEAT-038 | TASK-050 | P2 | Deferred | Graph interaktif atas konten publik yang diizinkan. — AC: Node dan hubungan yang diizinkan dapat dipilih; node privat tidak muncul. |
| FR-039 / AC-039 / FEAT-039 | TASK-050 | P2 | Deferred | Cari konten publik yang diizinkan melalui Ctrl + K. — AC: Hanya hasil publik yang diizinkan beserta cuplikannya tampil. |
| FR-040 / AC-040 / FEAT-040 | TASK-049 | P2 | Deferred | Menampilkan daftar FAQ terurut — AC: Daftar menampilkan pertanyaan sesuai urutan; tanpa FAQ yang memenuhi izin tampilkan empty state. |
| FR-041 / AC-041 / FEAT-041 | TASK-043 | P1 | Deferred | Tampilkan musik/tautan favorit aktual; fallback manual. — AC: Musik atau tautan favorit aktual tampil dari sumber berlabel; fallback manual tersedia. |
| FR-042 / AC-042 / FEAT-042 | TASK-042 | P1 | Deferred | Sinkronkan aktivitas/repositori aktual; fallback manual. — AC: Sinkronisasi repositori tidak menduplikasi entri; kegagalan meninggalkan status aktual dan fallback manual. |
| FR-043 / AC-043 / FEAT-043 | TASK-058 | Pending Review | Pending Verification | Tampilkan versi proyek sebagai bagian detail proyek. — AC: Versi proyek ditampilkan pada detail proyek terkait, bukan menu utama baru. |
| FR-044 / AC-044 / FEAT-044 | TASK-052 | P2 | Deferred | Tampilkan konten Indonesia dan Inggris; routing TBD. — AC: Pengunjung dapat memilih bahasa yang tersedia; terjemahan yang hilang tidak dianggap tersedia. |
| FR-045 / AC-045 / FEAT-045 | TASK-052 | P2 | Deferred | Sediakan feed konten publik yang diizinkan. — AC: Feed memuat konten publik yang diizinkan dan mengecualikan konten yang ditarik. |
| FR-046 / AC-046 / FEAT-046 | TASK-044 | P1 | Deferred | Sinkronkan anime/manga aktual atau kelola manual. — AC: Anime/manga hasil sinkron dapat dikenali sumbernya dan dikelola manual saat gagal. |
| FR-047 / AC-047 / FEAT-047 | TASK-044 | P1 | Deferred | Sinkronkan film/ulasan aktual atau kelola manual. — AC: Film hasil sinkron dapat dikenali sumbernya dan dikelola manual saat gagal. |
| FR-048 / AC-048 / FEAT-048 | TASK-051 | P2 | Deferred | Ganti Content View pada template kompatibel. — AC: Representasi berubah dengan dataset, isi, jumlah, urutan, filter, halaman dan eligibility yang sama. Preferensi lokal Content View terpisah dan dapat direset. |
| FR-049 / AC-049 / FEAT-049 | TASK-059 | P0 | Conditional | Pilih Warm Ivory Light, Midnight Cobalt Dark atau System. — AC: Tema diterapkan melalui token semantik; System mengikuti OS dan fallback Light jika sinyal tidak tersedia. Uji render awal tanpa flash dan tanpa hydration mismatch. |
| FR-050 / AC-050 / FEAT-050 | TASK-051 | P2 | Deferred | Capability induk: Simpan dan reset preferensi lokal tanpa akun. — AC: Preferensi bertahan setelah reload browser yang sama dan dapat direset tanpa akun. |
| FR-051 / AC-051 / FEAT-051 | TASK-051 | P2 | Deferred | Filter dan urutkan konten yang diizinkan. — AC: Hanya item kategori terpilih tampil dengan urutan yang diminta. |
| FR-052 / AC-052 / FEAT-052 | TASK-051 | P2 | Deferred | Simpan penanda lokal tanpa akun. — AC: Bookmark tersedia pada browser yang sama. |
| FR-053 / AC-053 / FEAT-053 | TASK-051 | P2 | Deferred | Bagikan tautan konten yang diizinkan. — AC: Tautan tidak berisi token atau kredensial. |
| FR-054 / AC-054 / FEAT-054 | TASK-052 | P2 | Deferred | Baca dokumen yang boleh diakses. — AC: Dokumen publik terbaca; dokumen privat ditolak. |
| FR-055 / AC-055 / FEAT-055 | TASK-051 | P2 | Deferred | Tampilkan konten dalam mode baca. — AC: Isi tulisan tetap sama; penyajian mode baca aktif. |
| FR-056 / AC-056 / FEAT-056 | TASK-051 | P2 | Deferred | Catat riwayat dilihat secara lokal. — AC: Riwayat lokal mencatat halaman yang dilihat. |
| FR-057 / AC-057 / FEAT-057 | TASK-053 | P2 | Deferred | Dukung PWA dan offline fallback tanpa menyimpan konten privat. — AC: Fallback tersedia tanpa konten privat atau sesi admin. |
| FR-058 / AC-058 / FEAT-058 | TASK-051 | P2 | Deferred | Gunakan pintasan keyboard yang tidak mengganggu aksesibilitas. — AC: Pengetikan tidak terambil alih oleh pintasan global. |
| FR-059 / AC-059 / FEAT-059 | TASK-053 | P2 | Deferred | Tampilkan status layanan aktual. — AC: Status gagal atau tidak diketahui ditampilkan, bukan sehat palsu. |
| FR-060 / AC-060 / FEAT-060 | TASK-025 | P0 | Mapped | Capability induk: Kelola Dashboard sesuai domain, akses dan prioritas fitur terkait. — AC: Dashboard memperlihatkan ringkasan konten yang tersedia dan status pengelolaan kepada admin saja. |
| FR-061 / AC-061 / FEAT-061 | TASK-022 | P0 | Mapped | Capability induk: Kelola Profile sesuai domain, akses dan prioritas fitur terkait. — AC: Admin dapat memperbarui foto, biografi, tautan sosial, sertifikat, CV dan kontak; hanya data berizin yang tampil. |
| FR-062 / AC-062 / FEAT-062 | TASK-023 | P0 | Mapped | Capability induk: Kelola Project sesuai domain, akses dan prioritas fitur terkait. — AC: Admin menyimpan proyek beserta kontribusi, dokumen, media, tautan, status dan versi terkait. |
| FR-063 / AC-063 / FEAT-063 | TASK-031 | P1 | Deferred | Capability induk: Kelola Campus sesuai domain, akses dan prioritas fitur terkait. — AC: Admin mengaitkan semester, mata kuliah, RPS, materi, tugas, transkrip dan aktivitas; transkrip default privat. |
| FR-064 / AC-064 / FEAT-064 | TASK-034 | P1 | Deferred | Capability induk: Kelola Personal sesuai domain, akses dan prioritas fitur terkait. — AC: Admin dapat mengelola tulisan, pembelajaran dan galeri dengan status serta izin masing-masing. |
| FR-065 / AC-065 / FEAT-065 | TASK-035 | P1 | Deferred | Capability induk: Kelola Digital Library sesuai domain, akses dan prioritas fitur terkait. — AC: Admin menyimpan metadata, sumber, kategori dan izin; distribusi berkas tanpa izin ditolak. |
| FR-066 / AC-066 / FEAT-066 | TASK-034 | P1 | Deferred | Capability induk: Kelola Roadmap sesuai domain, akses dan prioritas fitur terkait. — AC: Admin memperbarui target, progres dan status pribadi tanpa mengubah roadmap pengembangan website. |
| FR-067 / AC-067 / FEAT-067 | TASK-036 | P1 | Deferred | Capability induk: Kelola Media sesuai domain, akses dan prioritas fitur terkait. — AC: Admin menyunting rating, ulasan dan status media serta mengatur jumlah dan urutan koleksi favorit. |
| FR-068 / AC-068 / FEAT-068 | TASK-037 | P1 | Deferred | Capability induk: Kelola Guestbook & Feedback sesuai domain, akses dan prioritas fitur terkait. — AC: Admin menyetujui atau menolak kiriman; feedback dan kontak tidak otomatis menjadi publik. |
| FR-069 / AC-069 / FEAT-069 | TASK-038 | P1 | Deferred | Capability induk: Kelola Website sesuai domain, akses dan prioritas fitur terkait. — AC: Admin memperbarui informasi, changelog, benchmark, overview, inspirasi dan navigasi dari data aktual. |
| FR-070 / AC-070 / FEAT-070 | TASK-048 | P2 | Deferred | Capability induk: Kelola Compiler sesuai domain, akses dan prioritas fitur terkait. — AC: Admin mengaktifkan hanya bahasa yang layak dan contoh kode yang tersedia; fitur dapat dinonaktifkan. |
| FR-071 / AC-071 / FEAT-071 | TASK-055 | P2 | Deferred | Capability induk: Kelola Analytics sesuai domain, akses dan prioritas fitur terkait. — AC: Admin melihat agregat aktual dengan periode, tanpa membuka kontak atau data privat pada statistik publik. |
| FR-072 / AC-072 / FEAT-072 | TASK-041 | P1 | Deferred | Capability induk: Kelola Integrations sesuai domain, akses dan prioritas fitur terkait. — AC: Admin melihat status dan waktu sinkronisasi; kredensial tidak tampil dalam log. |
| FR-073 / AC-073 / FEAT-073 | TASK-015 | P0 | Mapped | Capability induk: Kelola Settings & Security sesuai domain, akses dan prioritas fitur terkait. — AC: Admin dapat mengubah kata sandi, mengelola sesi, konfigurasi dan melihat audit yang tidak memuat rahasia. |
| FR-074 / AC-074 / FEAT-074 | TASK-027 | P0 | Mapped | Capability induk: Kelola Backup & Restore sesuai domain, akses dan prioritas fitur terkait. — AC: Admin dapat memeriksa hasil backup dan restore; kegagalan tidak dilaporkan sukses. |
| FR-075 / AC-075 / FEAT-075 | TASK-021 | P0 | Mapped | Sunting konten kaya tanpa kode. — AC: Format tersimpan tanpa publikasi otomatis. |
| FR-076 / AC-076 / FEAT-076 | TASK-039 | P1 | Deferred | Sunting konten Markdown. — AC: Format Markdown terlihat tanpa mengeksekusi input berbahaya. |
| FR-077 / AC-077 / FEAT-077 | TASK-017 | P0 | Mapped | Capability induk: Simpan draf dan publikasikan setelah validasi. — AC: Draf belum lengkap dapat tersimpan; publikasi hanya berhasil setelah validasi izin dan atribut. |
| FR-078 / AC-078 / FEAT-078 | TASK-017 | P0 | Mapped | Pratinjau tanpa mengubah status publikasi. — AC: Preview hanya bisa diakses admin dan tidak mengubah status konten. |
| FR-079 / AC-079 / FEAT-079 | TASK-054 | P2 | Deferred | Jadwalkan publikasi dan jalankan saat waktunya. — AC: Konten Scheduled tidak terbit sebelum jadwal; kegagalan validasi mencegah publikasi. |
| FR-080 / AC-080 / FEAT-080 | TASK-039 | P1 | Deferred | Simpan perubahan sementara tanpa publikasi otomatis. — AC: Perubahan sementara dapat dipulihkan dan status tetap Draft. |
| FR-081 / AC-081 / FEAT-081 | TASK-039 | P1 | Deferred | Catat dan lihat riwayat perubahan konten. — AC: Riwayat memperlihatkan versi terdahulu dan waktu perubahan. |
| FR-082 / AC-082 / FEAT-082 | TASK-017 | P0 | Mapped | Capability induk: Pindahkan konten ke Trash dan pulihkan sesuai izin. — AC: Item Trash tidak tersedia publik; restore tidak otomatis membuka akses publik. |
| FR-083 / AC-083 / FEAT-083 | TASK-017 | P0 | Mapped | Capability induk: Atur Public, Unlisted, Private terpisah dari status publikasi. — AC: Mengubah visibility ke Private menutup akses langsung dan kanal penemuan yang dikelola website. |
| FR-084 / AC-084 / FEAT-084 | TASK-039 | P1 | Deferred | Kelola metadata SEO tanpa membocorkan konten privat. — AC: Metadata privat tidak tampil. |
| FR-085 / AC-085 / FEAT-085 | TASK-054 | P2 | Deferred | Terapkan tindakan massal hanya pada item yang diizinkan. — AC: Hasil masing-masing dilaporkan; aturan kegagalan parsial Pending Owner Decision. |
| FR-086 / AC-086 / FEAT-086 | TASK-039 | P1 | Deferred | Impor dan ekspor konten dengan validasi dan izin. — AC: Entri invalid tidak dinyatakan sukses; kebijakan parsial masih terbuka. |
| FR-087 / AC-087 / FEAT-087 | TASK-052 | P2 | Deferred | Kelola terjemahan Indonesia dan Inggris tanpa mencampur isi. — AC: Terjemahan terkait sumber yang sama tanpa menimpa isi Indonesia. |
| FR-088 / AC-088 / FEAT-088 | TASK-058 | Pending Review | Pending Verification | Masukkan hasil ukur aktual manual bila integrasi gagal. — AC: Hasil Lighthouse aktual dapat dimasukkan manual bersama tanggal dan bukti. |
| FR-089 / AC-089 / FEAT-089 | — | — | Superseded | AI Provider (historis) — AC: Not Applicable — superseded oleh DEC-029 |
| FR-090 / AC-090 / FEAT-090 | TASK-012 | P0 | Conditional | TOTP P0 untuk FullAdmin, recovery sesuai OD-03. — AC: CMS menolak sesi parsial. Faktor sah baru menerbitkan FullAdmin. Recovery code sekali pakai; pemulihan lokal mencabut sesi lama dan melakukan enrollment serta validasi TOTP ulang. |
| FR-091 / AC-091 / FEAT-002 | TASK-011 | P0 | Mapped | Login valid — AC: Sesi administrator dibuat; hanya admin dapat mengakses fungsi admin |
| FR-092 / AC-092 / FEAT-002 | TASK-011 | P0 | Mapped | Tolak login salah — AC: Tidak ada sesi dan pesan gagal tidak mengungkap rahasia |
| FR-093 / AC-093 / FEAT-002 | TASK-011, TASK-013 | P0 | Mapped | Tolak akses tanpa sesi — AC: Akses ditolak tanpa membocorkan data |
| FR-094 / AC-094 / FEAT-002 | TASK-011 | P0 | Mapped | Sesi kedaluwarsa — AC: Akses ditolak dan autentikasi ulang diperlukan |
| FR-095 / AC-095 / FEAT-002 | TASK-011 | P0 | Mapped | Logout — AC: Sesi tidak dapat digunakan kembali |
| FR-096 / AC-096 / FEAT-003 | TASK-016 | P0 | Mapped | Simpan konten — AC: Konten tersimpan tanpa perubahan kode atau deployment ulang |
| FR-097 / AC-097 / FEAT-077 | TASK-017 | P0 | Mapped | Simpan draf — AC: Konten tidak dapat diakses publik |
| FR-098 / AC-098 / FEAT-078 | TASK-017 | P0 | Mapped | Pratinjau — AC: Isi terlihat oleh admin tanpa mengubah status |
| FR-099 / AC-099 / FEAT-077 | TASK-017 | P0 | Mapped | Publikasi — AC: Status Published; akses sesuai visibility |
| FR-100 / AC-100 / FEAT-079 | TASK-054 | P2 | Deferred | Jadwalkan — AC: Publikasi sesuai visibility; sebelum jadwal tidak publik |
| FR-101 / AC-101 / FEAT-077 | TASK-017 | P0 | Mapped | Arsip — AC: Status Archived dan tidak muncul di permukaan publik |
| FR-102 / AC-102 / FEAT-082 | TASK-017 | P0 | Mapped | Buang — AC: Tidak tersedia publik |
| FR-103 / AC-103 / FEAT-082 | TASK-017 | P0 | Conditional | Pulihkan konten dari Trash sesuai OD-05. — AC: Konten kembali Draft dengan visibility lama. Jika validasi gagal, tampilkan kegagalan dan jangan buka akses publik. Publikasi ulang memerlukan aksi dan validasi terpisah. |
| FR-104 / AC-104 / FEAT-083 | TASK-017 | P0 | Mapped | Ubah visibility — AC: Akses publik langsung dan seluruh kanal penemuan diblokir |
| FR-105 / AC-105 / FEAT-081 | TASK-039 | P1 | Deferred | Simpan riwayat — AC: Versi sebelum perubahan dan waktu perubahan dapat ditinjau |
| FR-106 / AC-106 / FEAT-004 | TASK-020 | P0 | Mapped | Unggah gagal — AC: Tidak ada referensi media rusak; pesan gagal dan konten lama tetap |
| FR-107 / AC-107 / FEAT-018 | TASK-031 | P1 | Deferred | Hubungan akademik — AC: Dokumen dirujuk ke mata kuliah; filter semester sesuai; tidak ada duplikasi proyek |
| FR-108 / AC-108 / FEAT-021 | TASK-033 | P1 | Deferred | Validasi nilai dan SKS — AC: Input ditolak dan hasil tidak menyesatkan |
| FR-109 / AC-109 / FEAT-021 | TASK-033 | P1 | Deferred | Total SKS nol — AC: Tidak membagi nol; tampilkan hasil belum tersedia |
| FR-110 / AC-110 / FEAT-021 | TASK-033 | P1 | Deferred | Pengulangan mata kuliah — AC: Hasil mengikuti aturan resmi tanpa menghitung ganda di luar kebijakan |
| FR-111 / AC-111 / FEAT-021 | TASK-033 | P1 | Deferred | Pemisahan data — AC: Data lokal tidak mengubah transkrip pemilik |
| FR-112 / AC-112 / FEAT-035 | TASK-048 | P2 | Deferred | Eksekusi berhasil — AC: Output program tampil sesuai input |
| FR-113 / AC-113 / FEAT-035 | TASK-048 | P2 | Deferred | Syntax error — AC: Pesan error tampil tanpa mengungkap infrastruktur |
| FR-114 / AC-114 / FEAT-035 | TASK-048 | P2 | Deferred | Runtime error — AC: Kesalahan ditampilkan dan eksekusi berakhir aman |
| FR-115 / AC-115 / FEAT-035 | TASK-048 | P2 | Deferred | Timeout — AC: Eksekusi berhenti dan status timeout tampil |
| FR-116 / AC-116 / FEAT-035 | TASK-048 | P2 | Deferred | Stop — AC: Eksekusi dihentikan dan status tampil |
| FR-117 / AC-117 / FEAT-035 | TASK-048 | P2 | Deferred | Isolasi — AC: Akses ditolak; tidak ada kebocoran atau perubahan data internal |
| FR-118 / AC-118 / FEAT-025 | TASK-036 | P1 | Deferred | Favorit dinamis — AC: Jumlah tidak dibatasi Top 3 dan urutan tersimpan |
| FR-119 / AC-119 / FEAT-036 | TASK-037 | P1 | Deferred | Moderasi — AC: Kiriman tidak publik sampai admin menyetujui |
| FR-120 / AC-120 / FEAT-036 | TASK-037 | P1 | Deferred | Tolak kiriman — AC: Tidak muncul publik; kontak tetap privat |
| FR-121 / AC-121 / FEAT-037 | TASK-037 | P1 | Deferred | Feedback privat — AC: Admin dapat meninjau; kontak tidak tampil publik |
| FR-122 / AC-122 / FEAT-039 | TASK-050 | P2 | Deferred | Filter visibility — AC: Konten tidak muncul pada hasil atau cuplikan |
| FR-123 / AC-123 / FEAT-050 | TASK-051 | P2 | Deferred | Simpan lokal — AC: Preferensi tersedia setelah muat ulang pada browser yang sama |
| FR-124 / AC-124 / FEAT-050 | TASK-051 | P2 | Deferred | Reset — AC: Nilai kembali default tanpa menghapus konten pemilik |
| FR-125 / AC-125 / FEAT-040 | TASK-049 | P2 | Deferred | Membatasi akses FAQ (menggantikan batas sumber AI) — AC: Tidak ada pertanyaan, jawaban atau cuplikan dari FAQ selain Published + Public. |
| FR-126 / AC-126 / FEAT-001 | TASK-024 | P0 | Mapped | Halaman kosong — AC: Empty state/Coming Soon atau menu tersembunyi; akses privat tetap ditolak |
| FR-127 / AC-127 / FEAT-003 | TASK-021 | P0 | Mapped | Inisialisasi produksi — AC: Tidak ada profil, proyek, ulasan atau kiriman dummy; konfigurasi operasional sah diperbolehkan |
| FR-128 / AC-128 / FEAT-030 | TASK-038 | P1 | Deferred | Hasil aktual — AC: Tidak menampilkan skor fiktif |
| FR-129 / AC-129 / FEAT-034 | TASK-038 | P1 | Deferred | Statistik aktual — AC: Tidak menampilkan angka palsu atau informasi privat |
| FR-130 / AC-130 / FEAT-074 | TASK-027 | P0 | Mapped | Cadangan — AC: Cadangan sesuai cakupan dan hasil dicatat |
| FR-131 / AC-131 / FEAT-074 | TASK-027 | P0 | Mapped | Pemulihan — AC: Data sesuai cakupan dipulihkan; kegagalan tidak dinyatakan sukses |
| FR-132 / AC-132 / FEAT-073 | TASK-015 | P0 | Mapped | Nonaktifkan fitur — AC: Fungsi utama tetap tersedia |
| FR-133 / AC-133 / FEAT-042 | TASK-042 | P1 | Deferred | Sinkronisasi berhasil — AC: Data aktual tercatat dengan sumber dan waktu; tidak duplikat |
| FR-134 / AC-134 / FEAT-042 | TASK-042 | P1 | Deferred | Kegagalan sinkronisasi — AC: Status gagal dicatat; tidak mengarang data; fungsi utama tetap tersedia |
| FR-135 / AC-135 / FEAT-042 | TASK-042 | P1 | Deferred | Kredensial kedaluwarsa — AC: Gagal aman; admin diberi status tanpa membocorkan kredensial |
| FR-136 / AC-136 / FEAT-042 | TASK-042 | P1 | Deferred | Rate limit — AC: Hentikan percobaan sesuai kebijakan TBD; tampilkan status aktual |
| FR-137 / AC-137 / FEAT-042 | TASK-042 | P1 | Deferred | Fallback — AC: Data manual berlabel sumber tanpa duplikasi |
| FR-138 / AC-138 / FEAT-046 | TASK-044 | P1 | Deferred | Sinkronisasi berhasil — AC: Data aktual tercatat dengan sumber dan waktu; tidak duplikat |
| FR-139 / AC-139 / FEAT-046 | TASK-044 | P1 | Deferred | Kegagalan sinkronisasi — AC: Status gagal dicatat; tidak mengarang data; fungsi utama tetap tersedia |
| FR-140 / AC-140 / FEAT-046 | TASK-044 | P1 | Deferred | Kredensial kedaluwarsa — AC: Gagal aman; admin diberi status tanpa membocorkan kredensial |
| FR-141 / AC-141 / FEAT-046 | TASK-044 | P1 | Deferred | Rate limit — AC: Hentikan percobaan sesuai kebijakan TBD; tampilkan status aktual |
| FR-142 / AC-142 / FEAT-046 | TASK-044 | P1 | Deferred | Fallback — AC: Data manual berlabel sumber tanpa duplikasi |
| FR-143 / AC-143 / FEAT-047 | TASK-044 | P1 | Deferred | Sinkronisasi berhasil — AC: Data aktual tercatat dengan sumber dan waktu; tidak duplikat |
| FR-144 / AC-144 / FEAT-047 | TASK-044 | P1 | Deferred | Kegagalan sinkronisasi — AC: Status gagal dicatat; tidak mengarang data; fungsi utama tetap tersedia |
| FR-145 / AC-145 / FEAT-047 | TASK-044 | P1 | Deferred | Kredensial kedaluwarsa — AC: Gagal aman; admin diberi status tanpa membocorkan kredensial |
| FR-146 / AC-146 / FEAT-047 | TASK-044 | P1 | Deferred | Rate limit — AC: Hentikan percobaan sesuai kebijakan TBD; tampilkan status aktual |
| FR-147 / AC-147 / FEAT-047 | TASK-044 | P1 | Deferred | Fallback — AC: Data manual berlabel sumber tanpa duplikasi |
| FR-148 / AC-148 / FEAT-041 | TASK-043 | P1 | Deferred | Sinkronisasi berhasil — AC: Data aktual tercatat dengan sumber dan waktu; tidak duplikat |
| FR-149 / AC-149 / FEAT-041 | TASK-043 | P1 | Deferred | Kegagalan sinkronisasi — AC: Status gagal dicatat; tidak mengarang data; fungsi utama tetap tersedia |
| FR-150 / AC-150 / FEAT-041 | TASK-043 | P1 | Deferred | Kredensial kedaluwarsa — AC: Gagal aman; admin diberi status tanpa membocorkan kredensial |
| FR-151 / AC-151 / FEAT-041 | TASK-043 | P1 | Deferred | Rate limit — AC: Hentikan percobaan sesuai kebijakan TBD; tampilkan status aktual |
| FR-152 / AC-152 / FEAT-041 | TASK-043 | P1 | Deferred | Fallback — AC: Data manual berlabel sumber tanpa duplikasi |
| FR-153 / AC-153 / FEAT-088 | TASK-058 | Pending Review | Pending Verification | Sinkronisasi berhasil — AC: Data aktual tercatat dengan sumber dan waktu; tidak duplikat |
| FR-154 / AC-154 / FEAT-088 | TASK-058 | Pending Review | Pending Verification | Kegagalan sinkronisasi — AC: Status gagal dicatat; tidak mengarang data; fungsi utama tetap tersedia |
| FR-155 / AC-155 / FEAT-088 | TASK-058 | Pending Review | Pending Verification | Kredensial kedaluwarsa — AC: Gagal aman; admin diberi status tanpa membocorkan kredensial |
| FR-156 / AC-156 / FEAT-088 | TASK-058 | Pending Review | Pending Verification | Rate limit — AC: Hentikan percobaan sesuai kebijakan TBD; tampilkan status aktual |
| FR-157 / AC-157 / FEAT-088 | TASK-058 | Pending Review | Pending Verification | Fallback — AC: Data manual berlabel sumber tanpa duplikasi |
| FR-158 / AC-158 / FEAT-089 | — | — | Superseded | Kegagalan sinkronisasi AI Provider (historis) — AC: Not Applicable — superseded oleh DEC-029 |
| FR-159 / AC-159 / FEAT-089 | — | — | Superseded | Kredensial kedaluwarsa AI Provider (historis) — AC: Not Applicable — superseded oleh DEC-029 |
| FR-160 / AC-160 / FEAT-089 | — | — | Superseded | Rate limit AI Provider (historis) — AC: Not Applicable — superseded oleh DEC-029 |
| FR-161 / AC-161 / FEAT-089 | — | — | Superseded | Fallback AI Provider (historis) — AC: Not Applicable — superseded oleh DEC-029 |
| FR-162 / AC-162 / FEAT-021 | TASK-033 | P1 | Deferred | Hitung IPS — AC: Total SKS 8, nilai mutu 28, IPS 3,50. |
| FR-163 / AC-163 / FEAT-021 | TASK-033 | P1 | Deferred | Hitung IPK kumulatif — AC: Total mutu 40 / 12 SKS; hasil sebelum pembulatan 3,333…; aturan pembulatan DEC-018. |
| FR-164 / AC-164 / FEAT-021 | TASK-033 | P1 | Deferred | Simulasi nilai — AC: Mutu menjadi 31; rata-rata 3,875 sebelum pembulatan; data asal tetap. |
| FR-165 / AC-165 / FEAT-021 | TASK-033 | P1 | Deferred | Simulasi target IPK — AC: Tambahan mutu yang diperlukan 14; rata-rata bobot 3,50 pada 4 SKS. |
| FR-166 / AC-166 / FEAT-021 | TASK-033 | P1 | Deferred | Konfigurasi bobot nilai — AC: Nilai sah dipetakan ke bobot; nilai tidak dikenal ditolak. |
| FR-167 / AC-167 / FEAT-021 | TASK-033 | P1 | Deferred | Ekspor hasil — AC: Berkas hasil memuat data simulasi, bukan transkrip pemilik. |
| FR-168 / AC-168 / FEAT-035 | TASK-047 | P2 | Deferred | Editor kode — AC: Teks editor memuat perubahan persis sebelum Run. |
| FR-169 / AC-169 / FEAT-035 | TASK-047 | P2 | Deferred | Pilih bahasa — AC: Bahasa aktif sesuai pilihan; bahasa tidak didukung tidak ditawarkan. |
| FR-170 / AC-170 / FEAT-035 | TASK-047 | P2 | Deferred | Input program — AC: Output sesuai input yang diberikan. |
| FR-171 / AC-171 / FEAT-035 | TASK-047 | P2 | Deferred | Reset kode — AC: Kode kembali ke keadaan awal yang ditetapkan; kebijakan konfirmasi Pending Review. |
| FR-172 / AC-172 / FEAT-035 | TASK-047 | P2 | Deferred | Unduh kode — AC: Berkas memuat kode saat ini. |
| FR-173 / AC-173 / FEAT-035 | TASK-047 | P2 | Deferred | Simpan kode lokal — AC: Kode dapat dipulihkan tanpa akun. |
| FR-174 / AC-174 / FEAT-035 | TASK-047 | P2 | Deferred | Contoh kode — AC: Editor memuat contoh yang sesuai bahasa. |
| FR-175 / AC-175 / FEAT-002 | TASK-015 | P0 | Conditional | Perubahan kata sandi — AC: Kata sandi baru dapat dipakai; kata sandi lama ditolak. |
| FR-176 / AC-176 / FEAT-005 | TASK-013 | P0 | Conditional | Akses URL berkas privat — AC: Akses ditolak dan isi berkas tidak dikirim. |
| FR-177 / AC-177 / FEAT-005 | TASK-013 | P0 | Conditional | Akses URL draf — AC: Isi dan metadata draf tidak dikirim. |
| FR-178 / AC-178 / FEAT-083 | TASK-013 | P0 | Conditional | Penarikan distribusi — AC: Akses langsung dan berkas ditolak; Search, RSS, Sitemap, Graph, statistik dan Ask About Me tidak memberi isi atau cuplikan; cache yang dikelola tidak menawarkan salinan. Salinan eksternal tidak dijamin hilang. |
| FR-179 / AC-179 / FEAT-057 | TASK-053 | P2 | Conditional | Cache PWA privat — AC: Salinan dalam kendali website tidak lagi ditawarkan; salinan pihak ketiga/unduhan tidak dapat dijamin hilang. |
| FR-180 / AC-180 / FEAT-072 | TASK-041 | P1 | Conditional | Kredensial integrasi — AC: Kredensial tidak terlihat pada log atau halaman publik. |
| FR-181 / AC-181 / FEAT-036 | TASK-037 | P1 | Conditional | Validasi kiriman — AC: Kiriman invalid ditolak, tidak masuk daftar publik; batas rinci TBD. |
| FR-182 / AC-182 / FEAT-021 | TASK-033 | P1 | Conditional | Penyimpanan simulasi lokal — AC: Input simulasi kembali tanpa mengubah transkrip pemilik. |
| FR-183 / AC-183 / FEAT-068 | TASK-037 | P1 | Conditional | Persetujuan kiriman — AC: Pesan yang diizinkan tampil tanpa informasi kontak. |
| FR-184 / AC-184 / FEAT-068 | TASK-037 | P1 | Conditional | Penghapusan kiriman — AC: Kiriman tidak lagi disediakan oleh website. |
| FR-185 / AC-185 / FEAT-063 | TASK-031 | P1 | Conditional | Pengelolaan transkrip — AC: Catatan terkait course dan semester; default Private. |
| FR-186 / AC-186 / FEAT-065 | TASK-035 | P1 | Conditional | Izin distribusi koleksi — AC: Berkas tidak dipublikasikan; metadata dan tautan sah dapat tersedia. |
| FR-187 / AC-187 / FEAT-067 | TASK-036 | P1 | Conditional | Urutan koleksi favorit — AC: Empat entri dapat tersimpan; peringkat tidak duplikat. |
| FR-188 / AC-188 / FEAT-069 | TASK-038 | P1 | Conditional | Penyimpanan benchmark — AC: Skor sesuai bukti dan periode; tidak ada nilai rekaan. |
| FR-189 / AC-189 / FEAT-061 | TASK-022 | P0 | Conditional | Pengelolaan social link — AC: Social Links, Contact dan Footer menggunakan tautan yang sama. |
| FR-190 / AC-190 / FEAT-062 | TASK-023 | P0 | Conditional | Pengelolaan versi proyek — AC: Versi terkait proyek tersebut; label versi tidak duplikat pada proyek yang sama. |
| FR-191 / AC-191 / FEAT-040 | TASK-049 | P2 | Deferred | Membuka jawaban — AC: Jawaban tersimpan ditampilkan tanpa menghasilkan teks baru. |
| FR-192 / AC-192 / FEAT-040 | TASK-049 | P2 | Deferred | Mencari pertanyaan — AC: Hanya pertanyaan berizin yang cocok ditampilkan; tanpa kecocokan tampilkan keadaan kosong. |
| FR-193 / AC-193 / FEAT-040 | TASK-049 | P2 | Deferred | Membuat FAQ — AC: Entri baru tersimpan sebagai draf sesuai CMS; tidak tampil publik sebelum Published + Public. |
| FR-194 / AC-194 / FEAT-040 | TASK-049 | P2 | Deferred | Mengedit FAQ — AC: Isi tersimpan diperbarui; pengunjung hanya menerima versi berizin sesuai aturan CMS. |
| FR-195 / AC-195 / FEAT-040 | TASK-049 | P2 | Deferred | Menghapus FAQ — AC: FAQ tidak dapat dibaca atau dicari publik; aturan penghapusan permanen mengikuti CMS. |
| FR-196 / AC-196 / FEAT-040 | TASK-049 | P2 | Deferred | Mengurutkan FAQ — AC: Urutan baru tersimpan dan daftar publik mengikuti urutan tersebut untuk entri berizin. |
| FR-197 / AC-197 / FEAT-040 | TASK-049 | P2 | Deferred | Mengatur publikasi FAQ — AC: FAQ tersedia hanya jika Published + Public; input kosong ditolak saat publikasi dan FAQ yang ditarik tidak muncul. |
| FR-198 / AC-198 / FEAT-040 | TASK-049 | P2 | Deferred | Menolak perubahan tanpa sesi — AC: Aksi ditolak dan isi maupun urutan tidak berubah. |
| FR-199 / AC-199 / FEAT-049 | TASK-059 | P0 | Conditional | Simpan preferensi tema — AC: Pilihan valid bertahan dan diselesaikan sebelum paint sejauh tersedia tanpa mismatch hydration. Storage ditolak atau nilai rusak memakai fallback aman, dengan pilihan sementara di memori. |
| FR-200 / AC-200 / FEAT-049 | TASK-059 | P0 | Conditional | Reset preferensi tema — AC: Hanya key tema dihapus. Tema mengikuti System dan tetap berfungsi jika storage tidak tersedia. |
| FR-201 / AC-201 / FEAT-091 | TASK-061 | P0 | Conditional | Rotasi logo dan kontrol motion — AC: Rotasi CSS 360° selama 1,5 detik ease-in-out mulai tiap 10 detik tanpa layout shift. Fokus, tab tidak aktif, reduced motion dan Stop bekerja. Pilihan stop disimpan lokal jika tersedia. Tautan menuju Home. Fallback statis menahan kelulusan AC jika rotasi wajib tidak tersedia. |
| FR-202 / AC-202 / FEAT-091 | TASK-060 | P0 | Conditional | SVG monogram sebelum rilis — AC: Tracing manual mempertahankan siluet, transparansi, varian terang/gelap dan keterbacaan kecil. Bukti hak penggunaan serta approval visual pemilik tersedia. |
| FR-203 / AC-203 / FEAT-092 | TASK-062 | P2 | Deferred | Ganti shell dan reset Site Layout — AC: URL, dataset dan hak tetap. Fokus/scroll dipertahankan sejauh memungkinkan. Input/editor tidak hilang. Route khusus memakai fallback. Preferensi lokal terpisah dapat direset ke Workspace. |
| FR-204 / AC-204 / FEAT-093 | TASK-063 | P2 | Deferred | Pratinjau preset dan simpan draf — AC: Pratinjau Light/Dark langsung terisolasi, publik dan CMS memakai konfigurasi semula. Allowlist, lisensi, anggaran dan kontras diperiksa. Permintaan tanpa izin atau berisi URL font eksternal, CSS/JS atau nilai bebas ditolak. |
| FR-205 / AC-205 / FEAT-093 | TASK-063 | P2 | Deferred | Terapkan dan reset preset publik — AC: Perubahan aktif atomik dan cache konfigurasi publik diperbarui atau fallback aman. CMS tidak berubah. Kegagalan mempertahankan versi aktif yang terbukti valid. Reset memulihkan default; audit mencatat aksi tanpa rahasia. |
| FR-206 / AC-206 / FEAT-004 | TASK-020 | P0 | Conditional | Pilih aset melalui editor CMS — AC: Hanya objek Verified berizin dapat ditautkan. Kegagalan tidak mengubah referensi lama. Orphan ditangani sesuai OD-04 dan distribusi tetap tunduk pada parent serta izin aset. Tidak ada menu utama baru. |

NFR seluruhnya Proposed / target TBD pada PRD; jangan menetapkan target numerik final. Alokasi verifikasi berikut tidak mengubah status.

| NFR | Task | Verification |
|---|---|---|
| NFR-001 | TASK-013, TASK-028 | Akses admin tanpa sesi ditolak; rahasia tidak terekspos |
| NFR-002 | TASK-013, TASK-028, TASK-045, TASK-056 | Private/Draft tidak muncul di kanal publik |
| NFR-003 | TASK-024, TASK-028, TASK-059, TASK-061 | Target WCAG 2.2 AA; bukti otomatis dan manual |
| NFR-004 | TASK-028, TASK-045, TASK-056 | Ukur payload menurut FDA-13 serta waktu respons |
| NFR-005 | TASK-024, TASK-028 | Uji responsif menurut viewport dan pola reflow UI_UX |
| NFR-006 | TASK-041, TASK-045, TASK-053 | Gangguan integrasi tidak mematikan fungsi utama; SLA TBD |
| NFR-007 | TASK-018, TASK-041, TASK-045 | Kegagalan tidak dinyatakan sukses; hasil lama tidak dipalsukan |
| NFR-008 | TASK-004, TASK-009 | Perubahan tercatat dan dapat ditelusuri |
| NFR-009 | TASK-005, TASK-028 | Evaluasi kapasitas berdasarkan beban aktual; target TBD |
| NFR-010 | TASK-038, TASK-052 | Metadata dan indeks hanya untuk konten yang diizinkan |
| NFR-011 | TASK-052 | Konten bahasa Indonesia/Inggris terpisah; routing TBD |
| NFR-012 | TASK-008, TASK-016, TASK-028 | Referensi konten valid; tidak ada duplikasi sumber |
| NFR-013 | TASK-026, TASK-027, TASK-057 | Uji backup/restore sesuai cakupan; RPO/RTO TBD |
| NFR-014 | TASK-014, TASK-041, TASK-057 | Catat status kegagalan tanpa kredensial atau data privat |
| NFR-015 | TASK-028, TASK-045, TASK-056 | Uji browser sasaran yang disetujui; daftar TBD |
| NFR-016 | TASK-005, TASK-029, TASK-057 | Inventaris biaya aktual; penyimpangan Rp0 disetujui pemilik |

## 7. Carry-forward register

| Finding / condition | Task | Status |
|---|---|---|
| REV-03 | TASK-007, TASK-016, TASK-030 | Planned / Pending Verification |
| REV-04 | TASK-010 | Planned / Pending Verification |
| REV-07 | TASK-007, TASK-030 | Planned / Pending Verification |
| REV-09 | TASK-005, TASK-029 | Planned / Pending Verification |
| REV-11 | TASK-007, TASK-030, TASK-046 | Planned / Pending Verification |
| REV-12 | TASK-018 | Foundation CMS diverifikasi. Integrasi efek eksternal tetap mengikuti task terkait. |
| REV-13 | TASK-040, TASK-042 | Planned / Pending Verification |
| REV-14 | TASK-040, TASK-043 | Planned / Pending Verification |
| REV-16 | TASK-046, TASK-048 | Planned / Pending Verification |
| REV-17 | TASK-046, TASK-048 | Planned / Pending Verification |
| REV-22 | TASK-010, TASK-011, TASK-015 | Planned / Pending Verification |
| REV-24 | TASK-010, TASK-014 | Planned / Pending Verification |
| REV-26 | TASK-003 | Pending Verification — belum terkonfirmasi, tanpa disposition |
| REV-27 | TASK-019, TASK-020, TASK-028 | Planned / Pending Verification |
| REV-28 | TASK-046, TASK-048 | Planned / Pending Verification |
| Recovery/retention/recovery codes labels | TASK-002 | Wording direkonsiliasi REC-04; review formal/merge dan verifikasi mekanisme tetap terbuka |
| Toolchain | TASK-001 | Planned / Pending Verification |
| Environment isolation | TASK-006 | Planned / Pending Verification |
| Database constraint enforcement | TASK-008, TASK-016 | Planned / Pending Verification |
| Media integrity | TASK-019, TASK-020 | Planned / Pending Verification |
| Backup encryption/restore drill/RPO/RTO/schedule | TASK-026, TASK-027 | Planned / Pending Verification |
| Domain/HTTPS/provider eligibility/hosting quota | TASK-005, TASK-029 | Planned / Pending Verification |

REV-11–18: alokasi backlog tidak membuktikan bahwa laporan review sumber lengkap atau semua finding telah diverifikasi. OD-01–05 tetap Approved. REV-19 duplikat REV-18; REV-10 tidak memerlukan perbaikan jika referensi jelas.

## 8. Milestones dan critical path
Dependency register bersifat DAG; tidak ada ketergantungan P0 pada task P1/P2. Jalur gating P0 yang panjang secara jumlah dependency (bukan durasi kalender):
TASK-001 → TASK-004 → TASK-006 → TASK-009 → TASK-010 → TASK-011 → TASK-012 → TASK-013 → TASK-016 → TASK-018 → TASK-020 → TASK-021 → TASK-022 → TASK-024 → TASK-061 → TASK-028 → TASK-057 → TASK-029. Cabang backup (26–27), media (19–20), profile/project (22–23), rate limiter (14) dan dashboard (25) juga wajib sebelum 28. Task tanpa predecessor dapat dipersiapkan independen: TASK-001, TASK-002, TASK-003, TASK-060. Solo developer mengerjakan secara serial sesuai risiko; independen bukan asumsi tim paralel.

| Milestone | Criteria |
|---|---|
| Development foundation ready | TASK-001–009 sesuai scope; toolchain, isolasi, schema dan CI verified |
| Security foundation ready | TASK-010–015; MFA, recovery, server access, revocation dan limiter Pass |
| Shared CMS ready | TASK-016–021; invariant, lifecycle, retry dan media gates Pass |
| P0 feature complete | TASK-022–027 dan TASK-059–061, AC dan scope disetujui; belum berarti release |
| P0 release ready | TASK-028, TASK-057 dan TASK-029; security/privacy/backup/HTTPS/budget dan owner approval |
| P1 release ready | TASK-030–045; P0 regression dan gate fitur P1 aktif |
| P2 release ready | TASK-046–056 serta TASK-062/063; compiler per bahasa, PWA privacy, FAQ/search gates; owner approval |
| Maintenance | TASK-057; setelah recovery dan regression tersedia, operasi produksi hanya dengan approval |

TASK-001 adalah verifikasi teknis pertama ketika owner memberikan scope dan akses repo/toolchain. TASK-002 tetap READY untuk review dokumentasi; TASK-003 memerlukan bukti laporan REV-26 atau disposition atas ketiadaannya. TASK-060 independen secara dependensi task. Bukti hak sumber dan persetujuan visual dicatat dalam [catatan Batch 05](../design/DESIGN_FOUNDATION_IMPLEMENTATION.md#task-060--aset-dan-persetujuan). TASK-057 membuktikan kesiapan retensi melalui dry-run, sehingga TASK-029 berada setelah kesiapan retensi. Gate P0 tidak menunggu pekerjaan P2.

## 9. Definition of Ready dan Done
DoR: scope/requirement jelas, dependency selesai, sumber tersedia, AC, environment aman, risiko, gate dan approval teridentifikasi. UI task mengacu pada DESIGN_SYSTEM.md dan UI_UX.md final. Verifikasi dependencies dan keputusan teknis yang masih terbuka.
DoD: approved scope dan AC terpenuhi, gate wajib Pass dengan bukti aktual, N/A hanya alasan sah, tidak ada blocker, diff direview, dokumentasi diperbarui, approval terpenuhi, merge ke main jika diwajibkan. Fail/Not Run/Blocked pada gate wajib bukan Completed. Ikuti AGENTS dan TESTING.

## 10. Task execution template
- Task ID dan objective:
- Required reading dan requirement/AC:
- Approved scope / out of scope:
- Dependency dan DoR:
- Implementation constraints / approval boundaries:
- Quality gates dan expected output:
- Completion report dan handoff: gunakan AGENTS.md.

## 11. Revision history
| Version | Perubahan |
|---|---|
| v0.1.0 | Backlog awal berdasarkan 27 dokumen; mapping FR/AC dan carry-forward; belum final approval. |
| v0.1.1 | Backlog 58 task lama + TASK-059–063 serta urutan gate rilis. |
| v0.1.2 | Rekonsiliasi bukti acceptance criteria dan status review TASK-059–060. |
| v0.1.3 | Catat cakupan dan bukti review TASK-016. |
| v0.1.4 | Catat cakupan dan bukti review TASK-017. |
| v0.1.5 | Catat cakupan, bukti, dan status review TASK-018. |
