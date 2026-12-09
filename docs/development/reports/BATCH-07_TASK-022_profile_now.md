# Laporan checkpoint Batch 07 — TASK-022 Profile, Now, dan Pengelolaan Profil

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Fase dan tanggal | Phase 07 — Development · 10 Desember 2026 |
| Status | **TASK-022 Completed** |
| Branch | `codex-independent/task-022-profile-now` → `main` |
| Base | `d52e843cced3ef13845c942d124789d2e72baf27` |
| HEAD yang disetujui | `02fed1a5776bb1fbc1d58731ce8e417344114732` |
| Squash merge | `6c30a1a755644ac803c404baa3a6f2788302f82e` (2026-12-10 01:38 KST / 2026-12-09T16:38:42Z) |
| Statistik PR | 4 commit · 22 file diubah · `+5701` / `-5` baris |
| Pull request | [PR #15](https://github.com/ViDJeagerJaques/davidatha-web/pull/15) |

## 1. Lingkup dan hasil

TASK-022 mengimplementasikan sumber kebenaran tunggal untuk Profile, Now, social links, sertifikat, CV, dan metode kontak yang diizinkan pada layanan server ([profile-service.ts](../../../src/lib/server/profile-service.ts)), validator domain ([profile-validation.ts](../../../src/lib/profile-validation.ts)), endpoint admin & publik, serta halaman `/admin/profile`, `/profile`, `/now`, dan `/contact` sesuai `FR-009`–`FR-014`, `FR-061`, dan `DEC-024`.

[PR #15](https://github.com/ViDJeagerJaques/davidatha-web/pull/15) · [TASKS.md](../../product/TASKS.md) · [Laporan Konsolidasi Batch 07](BATCH-07_content_management.md)

## 2. Database, grants, dan kontrak keamanan

- **Migration `0008` ([0008_profile_now_foundation.sql](../../../drizzle/0008_profile_now_foundation.sql), disetujui pemilik)**: Memperluas `content_items_supported_kind` untuk `project`, `profile`, dan `now_activity` beserta generated ref dan deferred FK; menambahkan tabel `profiles`, `now_activities`, `profile_social_links`, `profile_certificates` (`evidence_id` FK ke `media_assets.id`), dan `profile_contact_methods` (flag `public_allowed`).
- **Least-privilege grants ([profile-runtime-grants.sql](../../../scripts/profile-runtime-grants.sql))**: Memberikan `SELECT`, `INSERT`, dan `UPDATE` tingkat kolom untuk tabel profil tanpa DDL maupun `TRUNCATE`.
- **Kebijakan privasi & media**: CV dan bukti sertifikat disalurkan melalui gateway `/api/media/[id]` sesuai izin distribusi; CV privat dan sertifikat tanpa izin ditolak pada endpoint langsung, metadata publik, maupun unduhan anonim; kontak publik hanya menampilkan entri dengan `public_allowed = true`; empty state autentik ditampilkan tanpa konten dummy.

[Schema](../../../src/db/schema.ts) · [PRIVACY.md](../../security/PRIVACY.md)

## 3. Verifikasi, CI, dan riwayat review

| Check / Pengujian | Cakupan & Target | Hasil |
|---|---|---|
| [Foundation CI PR #15 (#50)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48350611885) | Workflow penuh pada HEAD `02fed1a5776bb1fbc1d58731ce8e417344114732` | Lulus (`success`; unit `37/37`, integration `15/15`) |
| [CI pascamerge `main` (#51)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48351652616) | Verifikasi penuh pada `main` commit `6c30a1a755644ac803c404baa3a6f2788302f82e` | Lulus (`success`) |

- **Tiga putaran perbaikan CI sebelum hijau**:
  1. [Run #47 (48342514060)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48342514060): Kegagalan `Administrator already exists` pada [cms-profile-now.test.ts](../../../tests/integration/cms-profile-now.test.ts) karena sisa data auth di DB disposable bersama CI.
  2. [Run #48 (48345164852)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48345164852): Ekspektasi constraint `content_items_supported_kind` pada [cms-database.test.ts](../../../tests/integration/cms-database.test.ts) belum mencakup `now_activity` pasca-migration `0008`.
  3. [Run #49 (48348426656)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48348426656): Strict mode violation locator heading `"Kontak"` pada [profile-now.spec.ts](../../../tests/e2e/profile-now.spec.ts) ketika `<h1>Kontak</h1>` dan `<h2>Metode Kontak yang Diizinkan</h2>` sama-sama dirender.
- **Metode review**: Tidak menggunakan AI reviewer eksternal; verifikasi dilakukan langsung oleh Badouka terhadap laporan, CI, dan kode.

## 4. Lingkup di luar task dan keterbatasan

- **Pengecualian lingkup**: `FR-189` / `AC-189` (*Proposed Requirement Detail*) dikecualikan karena belum memiliki keputusan detail yang disetujui.
- Migration `0008` hanya diuji pada PostgreSQL disposable dan Foundation CI; database permanen dan produksi belum disentuh.
