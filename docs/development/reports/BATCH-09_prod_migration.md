# Laporan Tooling Migration Produksi Terjaga (Guarded) & Grants

## 1. Identitas

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Cakupan | Pembuatan Production Migration Runner (`scripts/migrate-prod.mjs`) + Grants |
| Tanggal | 11 Desember 2026 |
| Status | **Ready for Review — Tooling Siap, Migration BELUM Dijalankan** (Eksekusi ke `davidatha_prod` menunggu pemilik setelah PR di-merge) |
| Branch | `codex-independent/prod-migration-runner` → `main` |
| Base (`main`) | `8d358e018c33eada80bec105adc468dbb55c6c4f` (`8d358e0`, PR #30 merged, Main CI #86 `success`) |
| Referensi | [environment.ts](../../../src/lib/server/environment.ts), [migrate.mjs](../../../scripts/migrate.mjs), [auth-test-grants.ts](../../../tests/poc/auth-test-grants.ts), [BATCH-09_prod_resources_isolation.md](BATCH-09_prod_resources_isolation.md) |

## 2. Alasan Runner Terpisah & Baseline Database Kosong

- **[migrate.mjs](../../../scripts/migrate.mjs) tidak dapat (dan tidak boleh) dipakai untuk produksi:** skrip tersebut secara sengaja membatasi argumen hanya `development` atau `test`, menolak `VERCEL_ENV`, dan memuat `.env.local`/`.env.test.local` pada `127.0.0.1:5432`. Memisahkan runner produksi ke [migrate-prod.mjs](../../../scripts/migrate-prod.mjs) + [prod-migration.ts](../../../src/lib/server/prod-migration.ts) menjaga jalur dev/test tidak berubah sama sekali.
- **Baseline "backup awal" untuk target kosong:** [backup-operator.mjs](../../../scripts/backup-operator.mjs) juga menolak target produksi by design. Karena database Neon `davidatha_prod` **masih kosong (`0` tabel, `0` entri ledger Drizzle)**, bukti preflight bahwa `pg_tables` (`schemaname = 'public'`) berjumlah `0` dan `drizzle.__drizzle_migrations` belum ada berfungsi sebagai baseline sebelum migration dijalankan.

## 3. Daftar Guard Fail-Closed (`scripts/migrate-prod.mjs`)

Runner akan **berhenti fail-closed (exit code `1`, tanpa menulis apa pun ke DB)** apabila salah satu kondisi berikut tidak terpenuhi:

1. `APP_ENV` bukan `"production"` atau `VERCEL_ENV` bukan `"production"`.
2. `PRODUCTION_ISOLATION_VERIFIED` bukan `"true"`.
3. `DATABASE_URL` tidak ada di environment sesi, bukan host `neon.tech` / `*.neon.tech`, bukan database `/davidatha_prod`, bukan user `davidatha_prod_user` (owner), atau `sslmode` bukan `require`/`verify-full` (memakai validator resmi [environment.ts](../../../src/lib/server/environment.ts)).
4. Identitas PostgreSQL gagal pada `validateDatabaseIdentity(..., "production", "migration")`.
5. Journal `./drizzle/meta/_journal.json` tidak valid, urutan `idx`/`when` rusak, tag tidak valid, atau file SQL `./drizzle/0000`–`0009` hilang/kosong.
6. Target **tidak kosong**: ditemukan tabel di schema `public` atau `drizzle.__drizzle_migrations` sudah berisi baris.

## 4. Grants yang Diterapkan & Gap Dokumentasi

Setelah `migrate()` selesai untuk `0000`–`0009`, runner menerapkan grants secara **idempotent**:
- **4 file SQL domain:** `scripts/cms-runtime-grants.sql`, `scripts/media-runtime-grants.sql`, `scripts/profile-runtime-grants.sql`, dan `scripts/project-runtime-grants.sql` (`:"runtime_role"` → `"davidatha_prod_runtime"`).
- **Auth & baseline grants:** didefinisikan di [prod-migration.ts](../../../src/lib/server/prod-migration.ts) (`buildProductionAuthAndBaselineGrantsSql`) mengikuti definisi resmi [auth-test-grants.ts](../../../tests/poc/auth-test-grants.ts) + `categories`/`tags` dari [connection.ts](../../../src/db/connection.ts). **Catatan gap:** repo sebelumnya belum memiliki file `.sql` mandiri di `scripts/` untuk auth grants (sebelumnya hanya berupa helper TypeScript test untuk `dev_`/`test_`), sehingga disatukan sebagai SQL terparameterisasi pada runner produksi tanpa mengubah helper test existing.

## 5. Cara Eksekusi untuk Pemilik (Setelah PR Ini Di-Merge)

> **Peringatan:** Jalankan **hanya dari terminal pemilik**, setelah PR ini di-merge ke `main`, dengan kredensial `davidatha_prod_user` di environment sesi sementara (jangan simpan ke file ter-commit).

```powershell
$env:APP_ENV = "production"
$env:VERCEL_ENV = "production"
$env:PRODUCTION_ISOLATION_VERIFIED = "true"
$env:DATABASE_URL = "postgresql://davidatha_prod_user:<PASSWORD>@<NEON_HOST>/davidatha_prod?sslmode=require"

node scripts/migrate-prod.mjs
```

Setelah selesai, runner akan mencetak ke stdout: jumlah migration terpasang (`10`), daftar tabel `public`, serta hasil verifikasi privilege `davidatha_prod_runtime` dan `davidatha_prod_operator`.

## 6. Hasil Quality Gates Lokal

| Gate | Perintah | Hasil |
|---|---|---|
| Lint | `pnpm lint` | **PASS** (exit 0) |
| Typecheck | `pnpm typecheck` | **PASS** (exit 0) |
| Unit Tests | `pnpm test` | **PASS** — `19 passed (19)` files, `67 passed (67)` tests (termasuk `5` test baru di [prod-migration.test.ts](../../../tests/unit/prod-migration.test.ts)) |
| Integration Tests | `pnpm test:integration` (`TASK010_PG_BIN=C:\Program Files\PostgreSQL\19\bin`) | **PASS** (aktif) — `10 passed \| 1 skipped (11)` files, `19 passed \| 2 skipped (21)` tests (`runtime-disposable.test.ts` skipped: 2) |
| E2E Tests | `pnpm exec playwright test --workers=1` (`TASK010_PG_BIN=C:\Program Files\PostgreSQL\19\bin`) | **PASS** — `23 passed, 0 failed, 0 skipped` |
| Build | `pnpm build` | **PASS** (exit 0) |
| Diff & Link Check | `git diff --check` & link/anchor check | **PASS** (`LINK_ANCHOR_CHECK_OK`) |

## 7. Status & Residual

- **Status:** Tooling siap (`Ready for Review`), **migration BELUM dijalankan ke `davidatha_prod`**.
- **Residual:**
  1. `BACKUP_ENCRYPTION_KEY` dan `BACKUP_MANIFEST_HMAC_KEY` milik pemilik belum dibuat (pending; bukan blocker migration DB kosong, tetapi wajib dibuat sebelum operasional backup produksi).
  2. `scripts/backup-operator.mjs` masih menolak target produksi by design; operasional backup produksi terenkripsi memerlukan dukungan target produksi terpisah atau eksekusi terotorisasi sesuai kebijakan `BACKUP_RESTORE.md`.
  3. Auth runtime/operator grants sebelumnya hanya tersimpan di `tests/poc/auth-test-grants.ts` (belum berupa file `.sql` terpisah di `scripts/`).
