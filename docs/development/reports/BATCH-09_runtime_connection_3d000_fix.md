# Laporan Perbaikan Koneksi Runtime (`SQLSTATE 3D000`) — Login Admin 503

## 1. Identitas

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Cakupan | Perbaikan `connectDatabase()` pada [connection.ts](../../../src/db/connection.ts) terhadap database pembanding yang tidak ada (`SQLSTATE 3D000`) di jalur runtime |
| Tanggal | 20 Desember 2026 |
| Status | **Ready for Review — LOGIN BELUM DIPERBAIKI** (perlu merge, deployment production, dan percobaan login pemilik) |
| Branch | `codex-independent/fix-runtime-connection-3d000` → `main` |
| Base (`main`) | `e6f1c31adbb6c7fe475ebbec46e72e6f4f1dbbd3` (`e6f1c31`, PR #33 merged) |
| Referensi | [connection.ts](../../../src/db/connection.ts), [environment.ts](../../../src/lib/server/environment.ts), [prod-migration.ts](../../../src/lib/server/prod-migration.ts), [runtime-connection.test.ts](../../../tests/unit/runtime-connection.test.ts), [BATCH-09_prod_migration_fix_preflight.md](BATCH-09_prod_migration_fix_preflight.md) |

## 2. Gejala

Login admin production mengembalikan `503 {"code":"AUTH_UNAVAILABLE"}` sebelum pengecekan password.

## 3. Akar Masalah

Ditetapkan dari kode `main` pada `e6f1c31`:

1. [route.ts](../../../src/app/api/auth/[...all]/route.ts) baris 13 memanggil `connectDatabase()` sebelum `authRequest`.
2. `src/db/connection.ts` baris 14 (`main`): `otherDb = environment === "test" ? "davidatha_dev" : "davidatha_test"`. Pada production nilai `otherDb` adalah `davidatha_test`.
3. Baris 15 menjalankan `client.query(databaseIdentityQuery, [otherDb])`.
4. [environment.ts](../../../src/lib/server/environment.ts) baris 88: `has_database_privilege(current_user, $1, 'CONNECT') as cross_connect`. PostgreSQL melempar `3D000` (`undefined_database`) bila nama database tidak ada.
5. Menurut pemilik, host Neon production hanya memiliki `davidatha_prod`, sehingga query gagal dengan `database "davidatha_test" does not exist` (`3D000`).
6. `connectDatabase()` menangkap semua error dan melempar `Database connection unavailable or target invalid`; route menangkapnya dan mengembalikan `503 AUTH_UNAVAILABLE`.

- **Sifat:** deterministik pada setiap request production, dan terjadi sebelum pengecekan password.
- **Dampak lebih luas dari login:** 36 file di `src/` memuat `connectDatabase()` (halaman publik, halaman admin, API, SEO, workspace shell) dan semuanya melewati identity query yang sama.
- **Bug sejenis PR #32** (preflight migration). `prod-migration.ts` dan `prod-auth-operator.ts` sudah memiliki fallback `3D000`; `connection.ts` belum.
- **Batas bukti:** penyebab ditetapkan dari analisis kode `main` dan preseden [PR #32](BATCH-09_prod_migration_fix_preflight.md). Agent **tidak** memverifikasi log production dan tidak menjalankan apa pun terhadap Neon, R2, Vercel, atau DNS. `503` disamarkan dari semua error (konfigurasi auth, URL database, koneksi, identitas, grants), sehingga konfigurasi yang salah juga menghasilkan respons yang sama (lihat §7).

## 4. Hasil Pencarian Pola di Seluruh Repo

Metode: `git grep` pada seluruh file ter-track (kode, skrip, test, CI, SQL, dokumen) untuk `databaseIdentityQuery`, `connectDatabase`, `davidatha_(test|dev|prod)`, `has_database_privilege(current_user, $1`, `otherDb`, dan `3D000`.

Pemakai `databaseIdentityQuery` dengan nama database pembanding hardcode:

| Lokasi | Database pembanding | Menjangkau production | Fallback `3D000` | Tindakan |
|---|---|---|---|---|
| `src/db/connection.ts:14-15` | `davidatha_test` (production, development), `davidatha_dev` (test) | Ya (runtime) | Tidak ada | **Diperbaiki** |
| `src/lib/server/prod-migration.ts:123-149` | `davidatha_dev` | Ya | Ada (PR #32) | Tidak diubah |
| `src/lib/server/prod-auth-operator.ts:18-30, 63-74` | `davidatha_dev` | Ya | Ada (PR #33) | Tidak diubah |
| `scripts/migrate.mjs:20-21` | `davidatha_dev`, `davidatha_test` | Tidak | Tidak ada | Tidak diubah |
| `scripts/auth-operator.mjs:22-23` | `davidatha_dev`, `davidatha_test` | Tidak | Tidak ada | Tidak diubah |

Kedua skrip lokal hanya menerima target `development`/`test`, menolak `VERCEL_ENV`, dan `validateDatabaseUrl` untuk environment lokal memaksa `127.0.0.1:5432`. Di lokal dan CI kedua database dibuat oleh [foundation.yml](../../../.github/workflows/foundation.yml) (baris 53-64), sehingga identity query berhasil. Keduanya tidak memiliki jalur production dan bukan penyebab login 503.

Lokasi lain yang memuat nama database dan **bukan** pemanggil `databaseIdentityQuery`:

- `src/lib/server/environment.ts:56, 62, 71-72, 82-83` adalah nilai yang diharapkan di `validateDatabaseUrl` dan `validateDatabaseIdentity` (aturan validasi, bukan query).
- `scripts/migrate-prod.mjs` dan `scripts/auth-operator-prod.mjs` memakai kedua modul production di atas.
- `tests/unit/*.test.ts` (fixture), `tests/integration/runtime-disposable.test.ts:41, 47`, `tests/e2e/p0-release-gates.spec.ts:44-45` (grant role test).
- Laporan `BATCH-09_prod_migration_fix_preflight.md` dan `BATCH-09_prod_auth_operator.md`.

Tidak ada pemakai `databaseIdentityQuery` lain di repo.

## 5. Perubahan

1. **[connection.ts](../../../src/db/connection.ts)** (+26 / −4), satu-satunya file aplikasi yang diubah:
   - Menambah `databaseIdentityWithoutOtherDbQuery` dan `isUndefinedDatabaseError`, pola yang sama dengan [prod-migration.ts](../../../src/lib/server/prod-migration.ts), diduplikasi kecil di file ini. `prod-migration.ts` tidak disentuh.
   - Identity query yang gagal **hanya** dengan `3D000` diulang satu kali tanpa database pembanding (`false as cross_connect`). Error lain dilempar kembali. Bila query ulang juga gagal, errornya menyebar ke penanganan luar dan koneksi tetap ditolak.
   - `validateDatabaseIdentity(..., "runtime")` dan pemeriksaan grants `usage`, `required`, `excessive` tidak diubah.
2. **[runtime-connection.test.ts](../../../tests/unit/runtime-connection.test.ts)** (baru, 12 test): mock `pg` `Client`, tanpa database atau secret sungguhan. URL fixture memakai pola `:fake@` seperti test unit yang sudah ada.
3. **Tidak diubah:** `validateDatabaseUrl`, `validateDatabaseIdentity`, `validateEnvironment`, `environment.ts`, `auth-policy.ts`, `auth-http.ts`, route auth, schema, API, grants, `prod-migration.ts`, `prod-auth-operator.ts`, `migrate-prod.mjs`, `migrate.mjs`, skrip operator, dan test yang sudah ada.

## 6. Test Regresi

| Kasus wajib | Yang diuji |
|---|---|
| `3D000` di identity query pertama, fallback sukses | `connectDatabase()` resolve; query pertama `databaseIdentityQuery` dengan `["davidatha_test"]`; query kedua tanpa parameter dan tanpa `has_database_privilege(current_user, $1`; query ketiga grants |
| Error selain `3D000` ditolak | `42501`, `08006`, `28P01`, `42P01`, `57P03`, `3D001`, `Error` tanpa `code`, string `"3D000"`, `null`; ditolak tanpa query ulang |
| Identitas salah ditolak | `db`, `role`, `owner`, lima flag role, `memberships`, `schema_create`, `db_create`, `db_temp`, baris kosong; dengan dan tanpa fallback |
| Grants `usage` atau `required` kurang ditolak | `usage: false`, `required: false`, keduanya, baris kosong; dengan dan tanpa fallback |
| Grants `excessive` ditolak | `excessive: true`; dengan dan tanpa fallback |

Test tambahan: jalur normal tanpa fallback; `cross_connect: true` tetap ditolak saat database pembanding ada; query fallback yang gagal ditolak; `3D000` di luar identity query tidak diulang; environment `development` dan `test`; validasi environment dan target tetap berjalan sebelum koneksi; kegagalan koneksi awal.

Bukti test menangkap bug: file test yang sama dijalankan terhadap `main` `e6f1c31` menghasilkan **6 gagal / 6 lulus**. Enam yang gagal adalah seluruh skenario `3D000`, dengan pesan persis `Database connection unavailable or target invalid`. Pada kode perbaikan: **12 / 12 lulus**.

## 7. Prasyarat Pemilik dan Status

- **LOGIN BELUM DIPERBAIKI sampai PR di-merge, deployment production berjalan, dan pemilik mencoba login.**
- Perbaikan ini menghapus satu penyebab `503`. `503 AUTH_UNAVAILABLE` juga muncul bila salah satu prasyarat berikut tidak terpenuhi, karena route menyamarkan semua error:

| Variabel | Nilai wajib | Diperiksa oleh |
|---|---|---|
| `APP_ENV` | `production` | `validateEnvironment` |
| `PRODUCTION_ISOLATION_VERIFIED` | `true` | `validateEnvironment` |
| `VERCEL_ENV` | `production` (otomatis pada Vercel Production) | `validateEnvironment` |
| `DATABASE_RUNTIME_URL` | role `davidatha_prod_runtime`, host `*.neon.tech`, database `davidatha_prod`, `sslmode=require` atau `verify-full`, dengan password | `validateDatabaseUrl` |
| `BETTER_AUTH_SECRET` | 64 karakter hex | `authEnvironment` |
| `BETTER_AUTH_URL` | `https://davidatha.my.id` | `authEnvironment` |

Prasyarat database yang tetap ditegak: `current_database()` adalah `davidatha_prod`, `current_user` adalah `davidatha_prod_runtime`, owner `davidatha_prod_user`, tanpa superuser/createdb/createrole/bypassrls/replication, tanpa `CREATE` pada schema `public`, tanpa `CREATE` dan `TEMPORARY` pada database, tanpa membership role, `USAGE` pada schema `public`, `SELECT`/`INSERT`/`UPDATE`/`DELETE` pada `public.categories` dan `public.tags`, dan tanpa `TRUNCATE`/`REFERENCES`/`TRIGGER`/`MAINTAIN` pada keduanya.

Bila login masih `503` setelah deployment yang memuat PR ini, periksa tabel di atas dan prasyarat grants.

## 8. Hasil Quality Gates Lokal

Environment: Windows 10.0.22631 (Git Bash), Node `v24.18.0`, pnpm `11.25.0`, PostgreSQL 19 lokal `127.0.0.1:5432`, `TASK010_PG_BIN=C:\Program Files\PostgreSQL\19\bin`, `main` `e6f1c31` ditambah perubahan branch ini (sebelum commit).

| Gate | Perintah | Hasil |
|---|---|---|
| Lint | `pnpm lint` | **PASS** (exit 0). Run pertama gagal 2 error `react-hooks/rules-of-hooks` karena nama helper test `useEnvironment`; diperbaiki dengan mengganti nama menjadi `setEnvironment`, tanpa menonaktifkan aturan |
| Typecheck | `pnpm typecheck` | **PASS** (exit 0) |
| Unit Tests | `pnpm test` | **PASS** — `21 passed (21)` files, `85 passed (85)` tests (termasuk 12 test di [runtime-connection.test.ts](../../../tests/unit/runtime-connection.test.ts)) |
| Integration Tests | `pnpm test:integration` | **PASS** (exit 0) — `10 passed \| 1 skipped (11)` files, `19 passed \| 2 skipped (21)` tests. `runtime-disposable.test.ts` skipped: 2 (aktif hanya pada CI) |
| Runtime isolation (tambahan) | `CI=true CI_DISPOSABLE_DB=true pnpm exec vitest run tests/integration/runtime-disposable.test.ts` | **PASS** (exit 0) — `2 passed (2)` (development dan test), menjalankan `connectDatabase()` sungguhan |
| E2E Tests | `pnpm test:e2e` | **Tidak stabil; rincian di bawah.** Dua run terakhir pada kode perbaikan: `23 passed` (exit 0) |
| Build | `pnpm build` | **PASS** (exit 0) |
| Diff | `git diff --check` | **PASS** (exit 0) |

Rincian E2E, seluruh run dengan `pnpm test:e2e` kecuali disebut lain:

| Kode | Worker | Kondisi | Hasil |
|---|---|---|---|
| Perbaikan | 6 (default) | Run pertama, cache dev basah | `20 passed, 3 failed` (timeout 30 detik: `admin-backup`, `cms-rich-text`, `logo-motion`) |
| Perbaikan | 1 | Cache hangat | `23 passed` |
| `main` `e6f1c31` | 6 | Cache hangat | `23 passed` |
| `main` `e6f1c31` | 6 | Cache dev dibersihkan | `23 passed` |
| Perbaikan | 6 | Sesaat setelah rebuild cache | `22 passed, 1 failed` (`authentication.spec.ts:74`) |
| Perbaikan | 6 | Stabil | `23 passed` |
| Perbaikan | 6 | Stabil | `23 passed` |
| `main` `e6f1c31` | 6 | Cache dev dibersihkan | `23 passed` |
| `main` `e6f1c31` | 6 | Sesaat setelah rebuild cache | `22 passed, 1 failed` (`authentication.spec.ts:74`, kegagalan identik) |

- `pnpm test:e2e` pada kode perbaikan lulus `23 / 23` pada dua run stabil terakhir.
- Dua run kode perbaikan gagal karena kondisi mesin lokal. Kegagalan `authentication.spec.ts:74` **direproduksi persis pada `main`** tanpa perubahan apa pun, jadi bukan akibat PR ini. Penyebab yang diperiksa: `getByRole("status")` menemukan dua elemen karena indikator kompilasi dev server Next.js (`Compiling...`) masih tampil. Tiga kegagalan run pertama berupa timeout 30 detik saat server dev terlambat merespons.
- Bandingkan dengan PR #32 dan #33 yang melaporkan E2E lokal memakai `--workers=1`.

## 9. Status dan Residual

- **Status:** Ready for Review. **LOGIN BELUM DIPERBAIKI.**
- **Residual:**
  1. `scripts/migrate.mjs` dan `scripts/auth-operator.mjs` belum memiliki fallback `3D000`. Keduanya hanya berjalan pada target lokal dan di luar scope PR ini.
  2. Pola fallback `3D000` kini terduplikasi di tiga modul (`prod-migration.ts`, `prod-auth-operator.ts`, `connection.ts`). Konsolidasi merupakan refactoring terpisah dan memerlukan menyentuh `prod-migration.ts`.
  3. Runtime production memeriksa satu database pembanding (`davidatha_test`), sedangkan dua modul production memeriksa `davidatha_dev`. Perilaku lama dipertahankan; PR ini tidak menambah atau mengurangi pemeriksaan. Database lain di host yang sama tidak diperiksa oleh kode ini. Keputusan untuk memperluas pemeriksaan adalah kebijakan pemilik.
  4. `tests/e2e/authentication.spec.ts:74` rentan terhadap indikator kompilasi dev server Next.js pada mesin lokal dengan worker paralel. Test tidak diubah.
- **Persetujuan yang masih diperlukan:** review dan merge pemilik. Deployment production adalah persetujuan terpisah.
