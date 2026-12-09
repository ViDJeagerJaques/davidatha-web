# Laporan konsolidasi Batch 07 — Content Management

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Fase dan tanggal | Phase 07 — Development · 10 Desember 2026 |
| Status | **Batch 07 Completed** (`TASK-021`, `TASK-022`, `TASK-023` Completed) |
| Baseline `main` akhir | `675c594685e6ca9fe19b3ca25b776abcc7c20370` |
| Pull request | [PR #14](https://github.com/ViDJeagerJaques/davidatha-web/pull/14) (`TASK-021`), [PR #15](https://github.com/ViDJeagerJaques/davidatha-web/pull/15) (`TASK-022`), [PR #16](https://github.com/ViDJeagerJaques/davidatha-web/pull/16) (`TASK-023`) |

## 1. Ringkasan eksekutif

Batch 07 menyelesaikan tiga modul utama pengelolaan konten P0: editor rich text & CMS dasar (`TASK-021`), Profile & Now dengan sumber data tunggal (`TASK-022`), serta Project & portfolio manual (`TASK-023`). Seluruh pekerjaan memanfaatkan fondasi CMS bersama (`TASK-016`–`TASK-018`) dan penyimpanan media privat (`TASK-019`–`TASK-020`).

Setelah seluruh tiga PR di-squash merge ke `main` dan CI pascamerge pada `675c594685e6ca9fe19b3ca25b776abcc7c20370` lulus, progress proyek mencapai **25 dari 63 task (39,7%)** secara keseluruhan dan **25 dari 33 task P0 (75,8%)**.

## 2. Ringkasan deliverables per task

| Task | Fokus | PR, HEAD, & Merge Commit | CI Evidence | Laporan Detail |
|---|---|---|---|---|
| `TASK-021` | Rich text editor Tiptap `3.35.2`, AST validator server, `0007_cms_rich_text_body`, CMS draft & preview `no-store` | [PR #14](https://github.com/ViDJeagerJaques/davidatha-web/pull/14) · `64ca021` → `d52e843cced3ef13845c942d124789d2e72baf27` | [PR CI #45 (48330199263)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48330199263) · [Main CI #46 (48333154688)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48333154688) | [TASK-021 Report](BATCH-07_TASK-021_rich_text_cms.md) |
| `TASK-022` | Single source of truth Profile, Now, social, sertifikat, CV, kontak publik (`0008_profile_now_foundation`, `profile-runtime-grants.sql`) | [PR #15](https://github.com/ViDJeagerJaques/davidatha-web/pull/15) · `02fed1a` → `6c30a1a755644ac803c404baa3a6f2788302f82e` | [PR CI #50 (48350611885)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48350611885) · [Main CI #51 (48351652616)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48351652616) | [TASK-022 Report](BATCH-07_TASK-022_profile_now.md) |
| `TASK-023` | Project & portfolio manual (`0009_project_portfolio_foundation`, `project-runtime-grants.sql`), `DEC-026`/`DEC-027`, listing & detail publik | [PR #16](https://github.com/ViDJeagerJaques/davidatha-web/pull/16) · `060b709` → `675c594685e6ca9fe19b3ca25b776abcc7c20370` | [PR CI #52 (48355503795)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48355503795) · [Main CI #53 (48360057238)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48360057238) | [TASK-023 Report](BATCH-07_TASK-023_projects_portfolio.md) |

## 3. Keputusan tata kelola & arsitektur selama Batch 07

1. **Perubahan metode review**: Setelah loop review AI pada `PR #14` (CodeRabbit 18 temuan, Copilot Lite 4 + 4 temuan, Codex receipt) dinilai tidak efisien, pemilik memutuskan menghentikan pemanggilan AI reviewer pada PR berikutnya (`PR #15` dan `PR #16`); audit kode dan keputusan merge dilakukan langsung oleh pemilik dan Badouka.
2. **Persetujuan dependency & migration**: Pemilik menyetujui paket `@tiptap/*` (`3.35.2`) pada `TASK-021`, migration `0007` (`TASK-021`), migration `0008` + `profile-runtime-grants.sql` (`TASK-022`), dan migration `0009` + `project-runtime-grants.sql` (`TASK-023`).
3. **Batas lingkup & penundaan**: `FR-189` (`TASK-022`), `FR-190`/`FR-043` (`TASK-023`), serta fitur P1/P2 (`FR-042` GitHub API sync, `FEAT-031` Technical Overview, Scheduled Publish) tetap tidak dipromosikan.

## 4. Residual, tindak lanjut, dan langkah berikutnya

- **Residual `TASK-021` (belum diverifikasi putaran review ulang sebelum merge)**: (1) menonaktifkan kontrol edit draf & penyisipan aset saat publikasi pending; (2) memisahkan link media body dari attachment independen saat delete; (3) memakai ulang `idempotencyKey` saat retry Archive. Pola ini tercatat **ditangani di kode, menunggu verifikasi formal** pada implementasi `TASK-023`.
- **Tindak lanjut Low `TASK-023`**: pembersihan dead code `canPublishProject`, penguatan E2E [projects-portfolio.spec.ts](../../../tests/e2e/projects-portfolio.spec.ts), penghapusan non-null assertion di [project-service.ts](../../../src/lib/server/project-service.ts), serta normalisasi case-insensitive untuk dedup URL repositori.
- **Database permanen & produksi**: Seluruh migration (`0007`–`0009`) dan grants baru diverifikasi pada PostgreSQL disposable dan Foundation CI; database permanen dan produksi belum disentuh.
- **Langkah berikutnya**: **Batch 08** dan **Batch 09** belum dimulai dan hanya akan dijalankan setelah instruksi eksplisit dari pemilik.

[TASKS.md](../../product/TASKS.md) · [DECISIONS.md](../../product/DECISIONS.md) · [ENVIRONMENT.md](../ENVIRONMENT.md)
