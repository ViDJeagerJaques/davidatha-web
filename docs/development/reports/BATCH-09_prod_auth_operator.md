# Laporan Production Auth Operator (`scripts/auth-operator-prod.mjs`)

## 1. Identitas

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Cakupan | Script Operator Pembuatan Admin Produksi Pertama & Inisialisasi `distribution_hold = true` |
| Tanggal | 11 Desember 2026 |
| Status | **Ready for Review — ADMIN BELUM DIBUAT** (Eksekusi ke `davidatha_prod` menunggu pemilik dari terminalnya setelah PR ini di-merge) |
| Branch | `codex-independent/prod-auth-operator` → `main` |
| Base (`main`) | `ca3e47a4594aaaadd1680a5a64e3245b84c283e1` (`ca3e47a`, PR #32 merged) |
| Referensi | [auth-operator-prod.mjs](../../../scripts/auth-operator-prod.mjs), [prod-auth-operator.ts](../../../src/lib/server/prod-auth-operator.ts), [auth-provider.ts](../../../src/lib/server/auth-provider.ts), [auth-policy.ts](../../../src/lib/server/auth-policy.ts) |

## 2. Apa yang Dibuat

1. **[prod-auth-operator.ts](../../../src/lib/server/prod-auth-operator.ts):**
   - `validateProdAuthOperatorEnv`: menolak apabila `VERCEL_ENV` terisi, menolak non-TTY, mewajibkan `APP_ENV=production`, `PRODUCTION_ISOLATION_VERIFIED=true`, `APP_ORIGIN=https://davidatha.my.id`, `BETTER_AUTH_URL=https://davidatha.my.id`, 64-hex `BETTER_AUTH_SECRET` via `authEnvironment`, serta `DATABASE_OPERATOR_URL` valid via `validateDatabaseUrl(..., "production", "operator")` (`davidatha_prod_operator`, `davidatha_prod`, `*.neon.tech`, `sslmode=require|verify-full`).
   - `verifyProdOperatorIdentity`: menjalankan `databaseIdentityQuery` dengan argumen `"davidatha_dev"` dan fallback `SQLSTATE 3D000` (`false as cross_connect`) seperti pola [prod-migration.ts](../../../src/lib/server/prod-migration.ts), lalu memvalidasi identitas `davidatha_prod` / `davidatha_prod_operator`.
   - `assertNoExistingAdmin`: menolak fail-closed jika sudah ada baris di `"user"` sebelum meminta password.
   - `ensureDistributionHoldActive`: memastikan `website_settings.setting_key = 'distribution_hold'` bernilai `{ active: true }` (`INSERT` jika belum ada, `UPDATE` jika `false`, lalu baca ulang untuk verifikasi).
2. **[auth-operator-prod.mjs](../../../scripts/auth-operator-prod.mjs):**
   - Menolak argumen CLI, meminta email admin (terlihat) dan password (tersembunyi, 2x konfirmasi, min 12 karakter) lewat TTY, lalu memanggil `provisionAdministrator` (Better Auth `signUpEmail` internal — tanpa hashing manual atau SQL `INSERT` manual ke `user`/`account`).
   - Tidak mengubah `scripts/auth-operator.mjs`, `scripts/migrate-prod.mjs`, `scripts/migrate.mjs`, schema, API, atau runtime.
3. **[prod-auth-operator.test.ts](../../../tests/unit/prod-auth-operator.test.ts):**
   - `5` unit test dengan mock DB client mencakup seluruh kasus negatif dan positif.

## 3. Prasyarat Grant & Cara Pakai (Untuk Pemilik Setelah PR Di-Merge)

- **Prasyarat SQL Grant Operator pada `website_settings`:** Migration runner (`migrate-prod.mjs`) baru memberikan hak `SELECT, INSERT, UPDATE ON website_settings` kepada `davidatha_prod_runtime`, belum kepada `davidatha_prod_operator`. Sebelum menjalankan `auth-operator-prod.mjs`, pemilik (`davidatha_prod_user`) perlu menjalankan satu perintah idempotent:
  `GRANT SELECT, INSERT, UPDATE ON TABLE public.website_settings TO davidatha_prod_operator;`
- **Perintah Eksekusi di Terminal Interaktif Pemilik:**

```powershell
Remove-Item Env:VERCEL_ENV -ErrorAction SilentlyContinue
$env:APP_ENV = "production"
$env:PRODUCTION_ISOLATION_VERIFIED = "true"
$env:APP_ORIGIN = "https://davidatha.my.id"
$env:BETTER_AUTH_URL = "https://davidatha.my.id"
$env:BETTER_AUTH_SECRET = "<64-CHAR-HEX-PROD-SECRET>"
$env:DATABASE_OPERATOR_URL = "postgresql://davidatha_prod_operator:<PASSWORD>@<NEON_HOST>/davidatha_prod?sslmode=require"

node scripts/auth-operator-prod.mjs
```

## 4. Hasil Quality Gates Lokal

| Gate | Perintah | Hasil |
|---|---|---|
| Lint | `pnpm lint` | **PASS** (exit 0) |
| Typecheck | `pnpm typecheck` | **PASS** (exit 0) |
| Unit Tests | `pnpm test` | **PASS** — `20 passed (20)` files, `73 passed (73)` tests (termasuk `5` test di [prod-auth-operator.test.ts](../../../tests/unit/prod-auth-operator.test.ts)) |
| Integration Tests | `pnpm test:integration` (`TASK010_PG_BIN=C:\Program Files\PostgreSQL\19\bin`) | **PASS** (aktif) — `10 passed \| 1 skipped (11)` files, `19 passed \| 2 skipped (21)` test (`runtime-disposable.test.ts` skipped: 2) |
| E2E Tests | `pnpm exec playwright test --workers=1` (`TASK010_PG_BIN=C:\Program Files\PostgreSQL\19\bin`) | **PASS** — `23 passed, 0 failed, 0 skipped` |
| Build | `pnpm build` | **PASS** (exit 0) |
| Diff & Link Check | `git diff --check` & link/anchor check | **PASS** (`LINK_ANCHOR_CHECK_OK`) |

## 5. Status & Residual

- **Status:** **ADMIN BELUM DIBUAT.** Eksekusi `node scripts/auth-operator-prod.mjs` menunggu pemilik setelah PR ini di-merge dan grant `website_settings` untuk `davidatha_prod_operator` diterapkan.
- **Tindak Lanjut Pasca-Provisioning & Deploy:** Login melalui `https://davidatha.my.id/admin/login`, lakukan enrollment TOTP MFA, dan simpan single-use recovery codes secara offline sebelum akses penuh CMS.
