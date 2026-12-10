# Laporan checkpoint Batch 06B — TASK-020 Media Upload & Private Distribution

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Fase dan tanggal | Phase 07 — Development · 8 Desember 2026 |
| Status | **TASK-020 Completed** · **Batch 06B Completed** · **Batch 06 Completed** |
| Branch | `codex-independent/task-020-media-distribution` → `main` |
| Base | `917c3e7a7747b8b22cf5b4dc74081017655ccfc7` |
| HEAD yang disetujui | `689f05fe78f73b3536952bf946267c2948a78dd2` |
| Squash merge | `2714bb7e2ef1d53f90b83cc42557dde6ac9aafff` |
| Pull request | [PR #13](https://github.com/ViDJeagerJaques/davidatha-web/pull/13) |

## 1. Lingkup dan hasil

TASK-020 mengimplementasikan media upload terotorisasi, persistent PostgreSQL quota/budget guard, validasi struktural file, promosi kondisional `staging/` ke `final/`, atomic metadata attachment dan replacement, distribusi privat `ALG-010`, serta rekonsiliasi orphan/cleanup manual (`OD-04`) sesuai `FR-106`/`AC-106`, `REV-27`, `FR-206`/`AC-206`, `OD-04`, dan `FDA-10`.

Pemilik memberikan persetujuan squash merge bersyarat setelah empat catatan review terakhir diselesaikan, diverifikasi oleh seluruh quality gates lokal, serta lulus pada [Foundation CI PR #13](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48075913696) dan [CI pascamerge `main`](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48076988818).

[PR #13](https://github.com/ViDJeagerJaques/davidatha-web/pull/13) · [TASKS.md](../../product/TASKS.md) · [Laporan TASK-019](BATCH-06B_TASK-019_r2_verification.md) · [Laporan Konsolidasi Batch 06B](BATCH-06B_media_storage.md)

## 2. Database, grants, dan kontrak server

- **Migration `0006` ([0006_media_assets_and_quota.sql](../../../drizzle/0006_media_assets_and_quota.sql))**: Menambahkan tabel `media_assets`, `content_media`, dan `media_usage_buckets` beserta constraint transisi status (`pending`, `verified`, `rejected`, `orphan`), uniqueness `staging_key`/`object_key`, lock version non-negatif, dan indeks lookup.
- **Least-privilege grants ([media-runtime-grants.sql](../../../scripts/media-runtime-grants.sql))**: Role runtime hanya mendapat `INSERT`/`UPDATE` tingkat kolom pada `media_assets` (melindungi `id`, `staging_key`, `grant_expires_at`, `original_name`), tanpa `DELETE` pada `media_assets` dan `media_usage_buckets`, serta `SELECT` pada `website_settings` untuk membaca `distribution_hold` secara otoritatif.
- **Persistent quota & budget guard ([media-quota.ts](../../../src/lib/server/media-quota.ts))**: Memisahkan bucket global (`reserved_bytes`, `used_bytes`, batas `2 GB`) dan bucket harian (`class_a_ops`, `class_b_ops`), menegakkan batas secara atomik di PostgreSQL lintas instance, menolak underflow (`AccountingInconsistencyError`), dan merekonsiliasi reservasi kedaluwarsa dengan `FOR UPDATE SKIP LOCKED`.
- **Validasi file & batas dekoder ([media-validation.ts](../../../src/lib/server/media-validation.ts))**: Validasi struktur PNG, JPEG, WebP (termasuk chunk/VP8X), dan PDF (`%PDF-`, trailer `%%EOF`, penolakan JavaScript/embedded actions), serta batas dimensi `8192×8192`, `33.554.432` piksel, dan dekompresi PNG `32 MiB` (`inflateSync` `maxOutputLength`); boundary non-full-decoder didokumentasikan.
- **Layanan media & HTTP ([media-service.ts](../../../src/lib/server/media-service.ts), [admin-media-http.ts](../../../src/lib/server/admin-media-http.ts), [media-delivery-http.ts](../../../src/lib/server/media-delivery-http.ts))**:
  - Upload intent replay menggunakan `staging_key` yang tersimpan di DB dan TTL dibatasi sisa expiry original (`F-01`).
  - Finalize memvalidasi idempotency key, aktor, dan fingerprint sebelum status `verified` atau mutasi R2, menegakkan `grantExpiresAt` (`F-10`), membatasi ukuran final ke `asset.sizeBytes` (`F-08`), memverifikasi identitas intent (`expectedFinalKey`) tanpa rekonsiliasi tautologis, dan membersihkan orphan final key jika concurrent finalize menang dengan objek berbeda.
  - Attach/replace (`cover`/`avatar` singleton lock) mendukung replay `mutation.id` (`F-06`).
  - Distribusi privat (`OP-009` / `OP-054`) menegakkan `ALG-010`, header `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `directContextValid: Boolean(contentId)`, serta `distribution_hold` otoritatif dari `website_settings` (fail-closed `404` bila status tidak diketahui atau aktif).
  - Cleanup orphan (`reconcileAndCleanupOrphanMedia`) memperoleh `FOR UPDATE SKIP LOCKED` dan memverifikasi state serta referensi `content_media` **sebelum** penghapusan R2, termasuk membersihkan orphan final object di bawah `final/<assetId>/` pada aset `orphan`/`rejected` maupun key liar (`key !== object_key`) pada aset `verified`.

[R2 Storage Adapter](../../../src/lib/server/r2-storage.ts) · [Schema](../../../src/db/schema.ts) · [ENVIRONMENT.md](../ENVIRONMENT.md)

## 3. Verifikasi & bukti pengujian

| Check / Pengujian | Cakupan & Target | Hasil |
|---|---|---|
| `pnpm lint` | Seluruh codebase (`eslint .`) | Lulus (exit 0) |
| `pnpm typecheck` | `next typegen && tsc --noEmit` | Lulus (exit 0) |
| `pnpm test` | 9 file unit test (`30` test, termasuk [media-validation.test.ts](../../../tests/unit/media-validation.test.ts)) | Lulus (`30/30`) |
| `vitest run tests/poc/media-regression.test.ts` | PostgreSQL 19 disposable + R2 stub (`F-01`–`F-10` dan 4 catatan final) | Lulus (`1/1`) |
| `vitest run tests/poc/media-distribution.test.ts` | PostgreSQL 19 disposable + bucket R2 nonproduksi `davidatha-dev` (cleanup nol objek tersisa) | Lulus (`1/1`) |
| `pnpm build` | Next.js production build lokal | Lulus (exit 0) |
| `git diff --check` | Kebersihan whitespace/diff | Lulus (exit 0) |
| [Foundation CI PR #13](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48075913696) | `lint`, `typecheck`, `test`, `db:migrate`, `test:integration`, `test:e2e`, `build`, `peers check`, `audit` pada `689f05f` | Lulus (`5m10s`) |
| [CI pascamerge `main`](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48076988818) | Verifikasi penuh pada `main` commit `2714bb7e2ef1d53f90b83cc42557dde6ac9aafff` | Lulus |

[API.md](../../architecture/API.md) · [SECURITY.md](../../security/SECURITY.md) · [PRIVACY.md](../../security/PRIVACY.md) · [TESTING.md](../../quality/TESTING.md)

## 4. Batasan dan residual production release gates

- Integrasi editor rich text dan UI CMS penuh tetap mengikuti `TASK-021` (Batch 07).
- Migration `0006` diverifikasi pada PostgreSQL disposable dan Foundation CI sintetis; database permanen/produksi belum disentuh.
- Residual production release gates tetap berlaku sebelum Phase 09: verifikasi konfigurasi cloud R2 produksi (`r2.dev`/custom domain nonaktif, isolasi credential lintas bucket produksi/nonproduksi), verifikasi kuota/biaya aktual `Rp0` di dashboard Cloudflare/Vercel/Neon, serta persetujuan terpisah untuk migration dan deployment produksi.

[MASTER_ROADMAP.md](../MASTER_ROADMAP.md)
