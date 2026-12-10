# Laporan Isolasi Resource Produksi — Neon Prod, R2 `davidatha-prod`, & Vercel Production

## 1. Identitas

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Cakupan | Pembuatan & Verifikasi Isolasi Resource Produksi (Phase 09) |
| Tanggal | 10 Desember 2026 |
| Status | **Blocked on Owner Dashboard Actions / Ready for Review** (Skrip/test uji IAM lintas bucket tersedia; pembuatan resource cloud & uji IAM langsung **menunggu David** di dashboard provider; **belum Ready for Release**, **belum Released**) |
| Branch | `codex-independent/prod-resources-isolation` → `main` |
| Base (`main`) | `ad7dd5be4e056905542f0d6ee0f6647d5ba44dde` (`ad7dd5b`, PR #29 merged, Main CI #84 `success`) |
| Referensi | [BATCH-09_TASK-029_domain_https_release_p0.md](BATCH-09_TASK-029_domain_https_release_p0.md), [PHASE-09_release_readiness.md](PHASE-09_release_readiness.md), [environment.ts](../../../src/lib/server/environment.ts), [.env.example](../../../.env.example) |

## 2. Status Pemeriksaan Terminal & Apa yang Dibuat vs Menunggu David

Pemeriksaan CLI lokal pada sesi ini menunjukkan:
- `neonctl` / `neon`: **NOT_FOUND** (tidak terpasang dan tidak ada API key Neon di lingkungan lokal).
- `wrangler`: **NOT_FOUND** (tidak terpasang; `.env.test.local` hanya berisi kredensial nonproduksi untuk `davidatha-dev`).
- `vercel`: **FOUND** (`Vercel CLI 65.12.1`, login sebagai `vidjeagerjaques`; `vercel projects ls` hanya menampilkan project `nest-link`).

| Item | Status Aktual | Detail |
|---|---|---|
| **1. Neon Production Project (`davidatha_prod`)** | **Menunggu David** (belum dibuat) | CLI `neonctl` tidak tersedia di terminal. Belum ada project Neon produksi, host `*.neon.tech`, database `davidatha_prod`, maupun role `davidatha_prod_user` / `davidatha_prod_runtime` / `davidatha_prod_operator`. **Database prod kosong (0 migration).** |
| **2. Cloudflare R2 (`davidatha-prod`) & Token Scoped** | **Menunggu David** (belum dibuat) | CLI `wrangler` dan token admin Cloudflare tidak tersedia di terminal. Bucket `davidatha-prod` (private, tanpa `r2.dev`, tanpa custom domain) dan API token bucket-scoped khusus `davidatha-prod` belum dibuat. |
| **3. Vercel Production Project (`davidatha-web`)** | **Menunggu David** (belum dibuat / belum dihubungkan) | Project baru belum dibuat karena env var Production (`DATABASE_RUNTIME_URL`, `R2_*`) bergantung pada pembuatan Neon prod & R2 `davidatha-prod` terlebih dahulu, dan `PRODUCTION_ISOLATION_VERIFIED` **tidak boleh** diisi `true` sebelum uji IAM lolos. |
| **4. Skrip & Test Uji IAM Lintas Bucket (Negatif)** | **Implemented & Unit-Tested** (**Live R2 Run: Menunggu David**) | Menambahkan verifier server-only [r2-isolation.ts](../../../src/lib/server/r2-isolation.ts), unit test [r2-isolation-policy.test.ts](../../../tests/unit/r2-isolation-policy.test.ts) (**PASS**), dan test integrasi R2 berulang [r2-cross-bucket-isolation.test.ts](../../../tests/poc/r2-cross-bucket-isolation.test.ts) (**Skipped** di lokal karena kredensial `R2_PROD_*` belum tersedia). |

## 3. Langkah Persis di Dashboard (Menunggu David)

> **Peringatan keamanan:** Jangan menyalin connection string, password, atau token ke Git, log chat, atau laporan. Jangan mengisi `PRODUCTION_ISOLATION_VERIFIED=true` sampai uji IAM lintas bucket lulus dan disetujui pemilik.

### 3.1 Neon Console (Free Plan — Terpisah dari Dev/Test)

1. Buka Neon Console → **New Project** (Free plan, region terdekat mis. `aws-ap-southeast-1` Singapore), beri nama misalnya `davidatha-web-prod`.
2. Catat **Project Name** dan **Host** (`ep-...neon.tech`) ke catatan operator aman (tanpa secret).
3. Buat database `davidatha_prod` (jika defaultnya `neondb`, buat database `davidatha_prod`).
4. Buat 3 role PostgreSQL dengan password unik berbeda (CSPRNG):
   - `davidatha_prod_user` — **owner** database `davidatha_prod` (khusus migration `drizzle` & pemberian grant).
   - `davidatha_prod_runtime` — role `LOGIN` non-owner **tanpa** `SUPERUSER`, `CREATEDB`, `CREATEROLE`, `BYPASSRLS`, `REPLICATION`, `CREATE` pada schema `public`, `CREATE`/`TEMPORARY` pada database `davidatha_prod`, dan tanpa keanggotaan role lain (`memberships = 0`).
   - `davidatha_prod_operator` — role `LOGIN` non-owner untuk CLI `auth-operator.mjs` & `backup-operator.mjs`.
5. **Jangan jalankan migration dulu** pada langkah ini (biarkan `davidatha_prod` kosong hingga persetujuan migration/deploy).

### 3.2 Cloudflare Dashboard (R2 Standard — `davidatha-prod`)

1. Buka Cloudflare Dashboard → **R2 Object Storage** → **Create bucket**:
   - Nama bucket persis: `davidatha-prod` (Private).
2. Pastikan pada tab **Settings** bucket `davidatha-prod`:
   - **Public Development URL (`r2.dev`):** **Disabled**.
   - **Custom Domains:** **None / Disabled**.
3. Buka **Manage R2 API Tokens** → **Create API token**:
   - Permissions: **Object Read & Write** (atau Admin Read & Write terbatas bucket).
   - **Specify bucket(s):** pilih **Apply to specific buckets only** → pilih **`davidatha-prod` saja** (jangan pilih `davidatha-dev` atau All buckets).
   - Catat **Token ID** ke laporan setelah dibuat (nilai `Access Key ID` dan `Secret Access Key` hanya disimpan ke Vercel Production / brankas operator aman).

### 3.3 Uji IAM Lintas Bucket (Wajib Lulus Sebelum Isi `PRODUCTION_ISOLATION_VERIFIED=true`)

Setelah `davidatha-prod` dan token bucket-scoped tersedia, jalankan di terminal lokal operator dengan kredensial `davidatha-dev` dan `davidatha-prod` di environment sesi sementara:

```powershell
pnpm exec vitest run tests/poc/r2-cross-bucket-isolation.test.ts
```

Test ini memverifikasi 4 syarat wajib:
1. Token prod (`R2_PROD_*`) **DITOLAK (`403 AccessDenied`)** saat `HeadBucket`, `ListObjectsV2`, dan `PutObject` ke `davidatha-dev`.
2. Token dev (`R2_*`) **DITOLAK (`403 AccessDenied`)** saat `HeadBucket`, `ListObjectsV2`, dan `PutObject` ke `davidatha-prod`.
3. Token prod diterima (`HeadBucket`) di `davidatha-prod`, dan token dev diterima di `davidatha-dev`.
4. `r2.dev` dan custom domain tetap nonaktif (`false`) pada bucket produksi.

Jika salah satu dari 4 pemeriksaan di atas gagal, **BERHENTI** dan perbaiki scope token R2 di Cloudflare Dashboard sebelum melanjutkan.

### 3.4 Vercel Dashboard (Hobby — Project Production `davidatha-web`)

1. Buka Vercel Dashboard (`vidjeagerjaques`) → **Add New… → Project** → Import repo `ViDJeagerJaques/davidatha-web` (Framework: Next.js, Package Manager: `pnpm`).
2. **Jangan aktifkan deployment otomatis / jangan hubungkan domain dulu** sampai env var Production siap dan disetujui.
3. Pada **Settings → Environment Variables**, isi **khusus scope `Production`** (jangan centang Preview/Development; jangan pernah memakai nilai `dev`/`test`):
   - Wajib P0: `APP_ENV` (`production`), `DATABASE_RUNTIME_URL` (pooled Neon `davidatha_prod_runtime` dengan `sslmode=require`), `BETTER_AUTH_SECRET` (64 hex baru), `BETTER_AUTH_URL` (`https://davidatha.my.id`), `APP_ORIGIN` (`https://davidatha.my.id`), `TRUSTED_PROXY_PLATFORM` (`vercel`), `CMS_IDEMPOTENCY_HMAC_KEY` (64 hex baru), `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID` (token `davidatha-prod`), `R2_SECRET_ACCESS_KEY` (token `davidatha-prod`), `R2_BUCKET` (`davidatha-prod`).
   - Opsional saat rotasi: `CMS_IDEMPOTENCY_HMAC_VERIFY_KEY`.
   - **JANGAN isi `PRODUCTION_ISOLATION_VERIFIED=true` terlebih dahulu** — baru diisi setelah uji IAM lintas bucket (`§3.3`) lulus dan David menyetujui aktivasi.
   - **Tidak di Vercel Runtime (hanya CLI operator lokal):** `DATABASE_URL` (`davidatha_prod_user`), `DATABASE_OPERATOR_URL` (`davidatha_prod_operator`), `BACKUP_ENCRYPTION_KEY`, `BACKUP_MANIFEST_HMAC_KEY`, `BACKUP_KEY_ID`, `BACKUP_MAX_DECOMPRESSED_BYTES`.

## 4. Hasil Pengujian & Quality Gates Lokal

| Gate | Perintah | Hasil |
|---|---|---|
| Lint | `pnpm lint` | **PASS** (exit 0) |
| Typecheck | `pnpm typecheck` | **PASS** (exit 0) |
| Unit Tests | `pnpm test` | **PASS** — `18 passed (18)` files, `62 passed (62)` tests (termasuk [r2-isolation-policy.test.ts](../../../tests/unit/r2-isolation-policy.test.ts)) |
| Live Cross-Bucket IAM Test | `pnpm exec vitest run tests/poc/r2-cross-bucket-isolation.test.ts` | **Skipped (1 skipped)** — kredensial `R2_PROD_*` belum tersedia (**menunggu David**) |
| Integration Tests | `pnpm test:integration` (`TASK010_PG_BIN=C:\Program Files\PostgreSQL\19\bin`) | **PASS** (aktif) — `10 passed \| 1 skipped (11)` files, `19 passed \| 2 skipped (21)` tests (`runtime-disposable.test.ts` skipped: 2) |
| E2E Tests | `pnpm exec playwright test --workers=1` (`TASK010_PG_BIN=C:\Program Files\PostgreSQL\19\bin`) | **PASS** — `23 passed, 0 failed, 0 skipped` |
| Build | `pnpm build` | **PASS** (exit 0) |
| Diff & Link Check | `git diff --check` & link/anchor check | **PASS** (`LINK_ANCHOR_CHECK_OK`) |

## 5. Catatan Status & Batas Operasi

- **Completed development:** `33/63` task (`33/33` P0) pada `main` `ad7dd5b`.
- **Ready for Review:** Draft PR `codex-independent/prod-resources-isolation` menunggu review pemilik.
- **Ready for Release / Released:** **Belum** — pembuatan resource produksi Neon, R2 `davidatha-prod`, Vercel Production, uji IAM lintas bucket live, migration produksi, DNS, dan deployment tetap **menunggu David**.
