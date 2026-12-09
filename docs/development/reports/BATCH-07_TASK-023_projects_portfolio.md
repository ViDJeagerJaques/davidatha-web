# Laporan checkpoint Batch 07 — TASK-023 Project dan Portfolio Manual

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Fase dan tanggal | Phase 07 — Development · 10 Desember 2026 |
| Status | **TASK-023 Completed** · **Batch 07 Completed** |
| Branch | `codex-independent/task-023-projects-portfolio` → `main` |
| Base | `6c30a1a755644ac803c404baa3a6f2788302f82e` |
| HEAD yang disetujui | `060b7094ba3ec07590afc47b86283f61553bdeb4` |
| Squash merge | `675c594685e6ca9fe19b3ca25b776abcc7c20370` (2026-12-10 02:18 KST / 2026-12-09T17:18:44Z) |
| Statistik PR | 1 commit · 30 file diubah · `+6889` / `-16` baris |
| Pull request | [PR #16](https://github.com/ViDJeagerJaques/davidatha-web/pull/16) |

## 1. Lingkup dan hasil

TASK-023 mengimplementasikan modul Project dan portfolio manual di atas root/subtype `content_items`/`projects`, lifecycle `TASK-017`, idempotency `TASK-018`, rich text `TASK-021`, dan media gateway `TASK-020`. Implementasi mencakup validator domain ([project-validation.ts](../../../src/lib/project-validation.ts)), layanan proyek ([project-service.ts](../../../src/lib/server/project-service.ts)), handler admin ([admin-project-http.ts](../../../src/lib/server/admin-project-http.ts)), halaman admin `/admin/projects` dan `/admin/projects/[id]`, serta halaman publik `/portfolio/projects`, `/portfolio/projects/[slug]`, dan `/portfolio/github` sesuai `FR-015`/`AC-015`, `FR-016`/`AC-016`, `FR-062`/`AC-062`, `DEC-026`, dan `DEC-027`.

[PR #16](https://github.com/ViDJeagerJaques/davidatha-web/pull/16) · [TASKS.md](../../product/TASKS.md) · [Laporan Konsolidasi Batch 07](BATCH-07_content_management.md)

## 2. Database, grants, dan aturan domain

- **Migration `0009` ([0009_project_portfolio_foundation.sql](../../../drizzle/0009_project_portfolio_foundation.sql), disetujui pemilik)**: Menambahkan kolom opsional pada `projects` (`team`, `ai_assistance`, `background`, `objective`, `method`, `started_on`, `completed_on`, `domain_status`, `documentation`, `demo_url`, `download_url`, `featured`, `cover_media_id` FK ke `media_assets.id`), constraint urutan tanggal `projects_period_order`, serta tabel `project_technologies` dan `repository_references` (`source = 'manual'`).
- **Least-privilege grants ([project-runtime-grants.sql](../../../scripts/project-runtime-grants.sql))**: Memberikan `SELECT`, `INSERT`, dan `UPDATE` tingkat kolom pada kolom baru `projects` tanpa `DELETE` pada `projects` atau `content_items`, serta `SELECT, INSERT, UPDATE, DELETE` pada `project_technologies` dan `repository_references`.
- **Aturan publikasi & privasi**: Publish mewajibkan `title`, `summary`, dan `contribution` autentik (`DEC-027`); draft yang belum lengkap tetap dapat disimpan; unlisted hanya dapat diakses melalui `direct` context tanpa masuk listing/GitHub Activity; penggantian `cover_media_id` yang gagal me-rollback transaksi dan mempertahankan referensi lama.

[Schema](../../../src/db/schema.ts) · [API.md](../../architecture/API.md)

## 3. Verifikasi, CI, dan audit kode

| Check / Pengujian | Cakupan & Target | Hasil |
|---|---|---|
| [Foundation CI PR #16 (#52)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48355503795) | Workflow penuh pada HEAD `060b7094ba3ec07590afc47b86283f61553bdeb4` | Attempt #1 gagal pada instalasi Chromium Playwright (masalah infrastruktur apt/font runner, bukan kode); Attempt #2 re-run **Lulus** (`success`; unit `40/40`, integration `16` test, E2E `12 passed`) |
| [CI pascamerge `main` (#53)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48360057238) | Verifikasi penuh pada `main` commit `675c594685e6ca9fe19b3ca25b776abcc7c20370` | Lulus (`success`) |

- **Audit kode sebelum merge**: Audit penuh oleh Badouka menghasilkan status **MERGE-READY** tanpa temuan Critical, High, atau Medium; tidak menggunakan AI reviewer.

## 4. Lingkup di luar task dan tindak lanjut Low

- **Pengecualian lingkup**: `FR-190`/`AC-190` dan `FR-043`/`ROUTE-033` (Project versions), `FR-042`/`TASK-042` (GitHub API sync `P1`), serta `FEAT-031`/`ROUTE-024` (Technical Overview `MOD-011` `P1`) tidak diimplementasikan.
- **Catatan tindak lanjut Low (4 item)**:
  1. `canPublishProject` di [project-validation.ts](../../../src/lib/project-validation.ts) berstatus dead code karena validasi publish server dilakukan langsung di `mutateProjectLifecycle`.
  2. Spec E2E [projects-portfolio.spec.ts](../../../tests/e2e/projects-portfolio.spec.ts) (`24` baris) masih berupa smoke test sementara cakupan publish/unlisted/media berada di integration test ([cms-projects.test.ts](../../../tests/integration/cms-projects.test.ts)).
  3. Penggunaan non-null assertion (`!`) pada beberapa proyeksi baris di [project-service.ts](../../../src/lib/server/project-service.ts).
  4. Deduplikasi URL pada `repository_references` masih bersifat case-sensitive.
- Migration `0009` hanya diuji pada PostgreSQL disposable dan Foundation CI; database permanen dan produksi belum disentuh.
