# Laporan checkpoint Phase 08 — TASK-028 Regresi P0 dan Release Security Gates

## Identitas

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Task ID | `TASK-028` (Phase 08 — Testing & Release Preparation) |
| Fase dan tanggal | Phase 08 — Testing · 10 Desember 2026 |
| Status | **Ready for Review** (Menunggu review & persetujuan squash merge pemilik; belum untuk merge, belum memulai `TASK-057`) |
| Branch | `codex-independent/task-028-regression-release-gates` → `main` |
| Base (`main`) | `b5c3861f5160793bbf15ff8c3cfcfda90735e866` (`b5c3861`, Main CI #72 `48481360534` `success`) |
| Migration baseline | `0000`–`0009` (`0009_project_portfolio_foundation`) |
| Lingkungan & perangkat uji | Windows 11 · Node.js `v24.18.0` · PostgreSQL `19` disposable (`TASK010_PG_BIN`) · Chromium (`chromium-1255`, `320px`/`390px`/`1280px`) · Bucket nonprod R2 `davidatha-dev` |

## 1. Perubahan & Penutupan Gap dalam Scope `TASK-028`

1. **Pre-check `401 UNAUTHENTICATED` di seluruh route `/api/admin/*`:** Menambahkan helper `enforceAdminRoutePrecheck` pada [authorization.ts](../../../src/lib/server/authorization.ts) dan menerapkannya ke seluruh 12 route handler `/api/admin/*` (`dashboard`, `content`, `content/[id]`, `content/[id]/preview`, `media`, `media/[id]`, `profile`, `projects`, `projects/[id]`, `projects/[id]/preview`, `backup`, `settings`), sehingga request anonim tanpa cookie sesi selalu mengembalikan `401` (`no-store`) dan mutasi lintas-origin mengembalikan `403`, termasuk di CI tanpa `BETTER_AUTH_SECRET`.
2. **Drill restore media ke R2 nyata (`davidatha-dev`):** Menambahkan dan menjalankan [r2-backup-drill.test.ts](../../../tests/poc/r2-backup-drill.test.ts) menggunakan `scripts/backup-operator.mjs` (`create` → `restore-drill --restore-prefix=restore-drill/... --cleanup-restore-prefix=true`) terhadap PostgreSQL 19 disposable + bucket nonprod `davidatha-dev`.
3. **Verifikasi formal residual `TASK-021` & regresi CMS:** Menambahkan [p0-release-gates.test.ts](../../../tests/integration/p0-release-gates.test.ts) yang membuktikan pemisahan tautan media milik body vs lampiran independen (`purpose = 'attachment'`) saat body dihapus, serta replay idempotency `archive` tanpa duplikasi audit atau kenaikan `lockVersion`.
4. **Audit `/portfolio/projects/[slug]` di viewport HP `390px` & metrik performa awal:** Menambahkan [p0-release-gates.spec.ts](../../../tests/e2e/p0-release-gates.spec.ts) yang menyemai proyek sintetis terpublikasi pada transaksi SQL, memverifikasi `401` pada seluruh `/api/admin/*`, serta mengaudit `/portfolio/projects/[slug]` pada `390×844` (nol overflow horizontal, `main` + skip link, `firstPaint`/`FCP` cold & warm, dan `observedContentLengthKiB`).

## 2. Matriks Release Gates (`ST`, `AZT`, `PVT`, `QA`, `NFR`)

### 2.1 Security (`ST-01`–`ST-20`)

| ID | Skenario | Status | Bukti / Alasan |
|---|---|---|---|
| `ST-01` | Login salah/berulang | **Pass** | Rate limit PostgreSQL & kegagalan generik di `tests/unit/rate-limit-audit.test.ts` & `tests/integration/cms-database.test.ts` |
| `ST-02` | Password valid tanpa TOTP | **Pass** | Sesi parsial ditolak (`403 MFA_REQUIRED`) di `tests/unit/authorization-policy.test.ts` & `tests/integration/admin-dashboard.test.ts` |
| `ST-03` | Recovery code replay / reset password tanpa MFA | **Pass** | Single-use recovery & `change_password` tetap mewajibkan TOTP di `tests/e2e/account-settings.spec.ts` |
| `ST-04` | Direct URL draft/private vs FullAdmin | **Pass** | Publik ditolak, preview admin `no-store` di `tests/integration/cms-rich-text.test.ts` & `cms-projects.test.ts` |
| `ST-05` | Input search/filter tidak sah | **N/A** | Fitur Search publik belum dirilis pada P0 (dikendalikan flag `public_search = false` di `feature-flags.ts`) |
| `ST-06` | Konten dengan markup aktif | **Pass** | Allowlist AST Tiptap & blokir skema URL berbahaya tanpa `dangerouslySetInnerHTML` di `tests/unit/rich-text.test.ts` |
| `ST-07` | Cross-origin publish action | **Pass** | `verifySameOriginMutation` diuji di `tests/unit/authorization-policy.test.ts` & `tests/integration/backup-restore.test.ts` |
| `ST-08` | Metadata fetch SSRF | **N/A** | P0 tidak memiliki server-side URL metadata fetcher (GitHub sync P1 belum aktif) |
| `ST-09` | Upload MIME palsu, oversize, finalize gagal | **Pass** | `tests/unit/media-validation.test.ts` & `tests/unit/r2-policy.test.ts` |
| `ST-10` | Private media & grant kedaluwarsa | **Pass** | `tests/poc/media-regression.test.ts` & `tests/poc/media-distribution.test.ts` (`davidatha-dev`) |
| `ST-11` | Inspect build/log/DTO dari secret | **Pass** | Audit redaksi di `tests/unit/rate-limit-audit.test.ts`, `backup-restore.test.ts`, dan `pnpm build` bersih |
| `ST-12` | Dependency scan | **Pass** | `pnpm audit` lulus pada CI PR & `pnpm peers check` lulus lokal |
| `ST-13` | Kiriman invalid / spam | **N/A** | Guestbook / feedback publik merupakan fitur P1 (belum dirilis di P0) |
| `ST-14` | Public menjadi Private | **Pass** |Lookup publik langsung `no-store` menarik akses di `cms-projects.test.ts` & `cms-profile-now.test.ts` |
| `ST-15` | Compiler isolation | **N/A** | Compiler merupakan fitur P2 (belum tersedia di P0 per `TESTING.md §11`) |
| `ST-16` | Root/subtype mismatch & stale `lockVersion` | **Pass** | `tests/integration/cms-database.test.ts` (10/10) |
| `ST-17` | Preview dengan production credential | **Pass** | `validateEnvironment` & `validateDatabaseUrl` menolak `VERCEL_ENV` & non-loopback di `tests/unit/environment.test.ts` |
| `ST-18` | Restore backup rusak/dimanipulasi | **Pass** | `tests/unit/backup-policy.test.ts` & `tests/integration/backup-restore.test.ts` (`MANIFEST_HMAC_INVALID`, GCM authTag) |
| `ST-19` | Expired/revoked/logout session | **Pass** | `tests/e2e/authentication.spec.ts` & `tests/e2e/account-settings.spec.ts` |
| `ST-20` | FAQ Draft/Unlisted/Private | **N/A** | Modul FAQ merupakan fitur P2 (belum tersedia di P0) |

### 2.2 Authorization (`AZT-01`–`AZT-15`)

| ID | Skenario | Status | Bukti / Alasan |
|---|---|---|---|
| `AZT-01` | Registrasi publik via auth provider | **Pass** | Single-admin invariant di `auth-provider.ts` & `cms-profile-now.test.ts` |
| `AZT-02` | Invalid password | **Pass** | `tests/unit/auth-http.test.ts` & `tests/e2e/authentication.spec.ts` |
| `AZT-03` | Password benar sebelum TOTP akses admin | **Pass** | `403 MFA_REQUIRED` di `admin-dashboard.test.ts` & `backup-restore.test.ts` |
| `AZT-04` | Replay expired challenge / OTP | **Pass** | Challenge 5 menit & replay TOTP ditolak di `tests/integration/cms-database.test.ts` |
| `AZT-05` | FullAdmin reads Draft vs public deny | **Pass** | `cms-rich-text.test.ts`, `cms-projects.test.ts`, `home-discovery.test.ts` |
| `AZT-06` | Expired/revoked cookie calls publish | **Pass** | `account-settings.spec.ts` & `authorization.ts` |
| `AZT-07` | Forged admin flag / kind mismatch | **Pass** | `cms-database.test.ts` (role/kind constraint PostgreSQL) |
| `AZT-08` | Cross-origin mutation with cookie | **Pass** | `backup-restore.test.ts` & `authorization-policy.test.ts` |
| `AZT-09` | Private media ID / arbitrary object key | **Pass** | `media-delivery-http.ts` & `cms-profile-now.test.ts` (private CV ditolak) |
| `AZT-10` | Published Unlisted FAQ | **N/A** | FAQ belum tersedia di P0 |
| `AZT-11` | Password reset without second factor | **Pass** | `account-settings.spec.ts` & `auth-recovery.ts` |
| `AZT-12` | Recovery code replay | **Pass** | `cms-database.test.ts` (recovery code single-use) |
| `AZT-13` | Preview with production credentials | **Pass** | `environment.test.ts` & `r2-policy.test.ts` |
| `AZT-14` | Anonymous approve restore / sync | **Pass** | `401`/`403` di `backup-restore.test.ts` & `admin-backup.spec.ts` (sync P1 belum aktif) |
| `AZT-15` | Restore private record (`distribution_hold`) | **Pass** | `backup-restore.test.ts` (`distribution_hold = true` memblokir distribusi publik) |

### 2.3 Privacy (`PVT-01`–`PVT-18`)

| ID | Skenario | Status | Bukti / Alasan |
|---|---|---|---|
| `PVT-01` | Direct Draft slug without session | **Pass** | `cms-projects.test.ts` & `cms-profile-now.test.ts` |
| `PVT-02` | FullAdmin protected preview of Draft | **Pass** | `cms-rich-text.test.ts` & `cms-projects.test.ts` (`private, no-store`) |
| `PVT-03` | Published Unlisted isolation | **Pass** | `home-discovery.test.ts` & `cms-projects.test.ts` (search/RSS belum dirilis P0) |
| `PVT-04` | FAQ Unlisted/Private | **N/A** | FAQ belum tersedia di P0 |
| `PVT-05` | Public parent with private media | **Pass** | `cms-projects.test.ts` & `cms-profile-now.test.ts` |
| `PVT-06` | Public to Private transition | **Pass** | `cms-projects.test.ts` & `home-discovery.test.ts` |
| `PVT-07` | Offline PWA cache revocation | **N/A** | PWA / service worker belum dirilis di P0 |
| `PVT-08`–`PVT-12` | Guestbook (`08`–`09`), GPA (`10`), Academic Transcript (`11`), Digital Library (`12`) | **N/A** | Seluruhnya modul P1/P2 (kecuali CV/sertifikat profil yang diuji `Pass` di `cms-profile-now.test.ts`) |
| `PVT-13` | Credentials in logs/public output | **Pass** | `rate-limit-audit.test.ts` & `backup-restore.test.ts` |
| `PVT-14` | Restore private records & hold | **Pass** | `backup-restore.test.ts` |
| `PVT-15` | Preview with production credentials | **Pass** | `environment.test.ts` |
| `PVT-16` | Compiler inspection | **N/A** | Compiler merupakan P2 |
| `PVT-17` | Root/subtype mismatch & private edge | **Pass** | `cms-database.test.ts` & `cms-projects.test.ts` |
| `PVT-18` | Expired/revoked media grant | **Pass** | `media-regression.test.ts` |

### 2.4 Critical Cases (`QA-001`–`QA-031`) & `NFR`

| ID | Fokus | Status | Bukti / Alasan |
|---|---|---|---|
| `QA-001`–`QA-003` | Root/subtype, lost-response idempotency, stale `lockVersion` | **Pass** | `cms-database.test.ts`, `cms-rich-text.test.ts`, `p0-release-gates.test.ts` |
| `QA-004`–`QA-008` | Staging/final R2, concurrent finalize, orphan, replacement | **Pass** | `r2-verification.test.ts`, `media-regression.test.ts`, `media-distribution.test.ts` (`davidatha-dev`) |
| `QA-009`–`QA-012` | Controlled recovery, Trash restore, DR hold, rate limiter | **Pass** | `cms-database.test.ts`, `cms-projects.test.ts`, `backup-restore.test.ts`, `rate-limit-audit.test.ts` |
| `QA-013`–`QA-019` | P1/P2 cases (Academic, GitHub API, GPA, Compiler, FAQ) | **N/A** | Fitur P1/P2 di luar scope rilis P0 |
| `QA-020`–`QA-025` | Workspace nav/keyboard, Tema, startup/CSP lokal, reload/reset, logo motion, SVG | **Pass** | `navigation-shell.spec.ts`, `theme.spec.ts`, `logo-motion.spec.ts` (390px + reduced motion) |
| `QA-026` | Picker invalid & replacement failure | **Pass** | `cms-rich-text.test.ts` & `cms-projects.test.ts` |
| `QA-027`–`QA-029` | P2 Shell switcher, Content View, Appearance | **N/A** | Fitur P2 di luar scope P0 |
| `QA-030` | Otomasi A11y/viewport + audit manual A11y & cold-cache | **Partial (Otomasi Pass · Manual Terbuka)** | Otomasi Chromium (`320px`/`390px`/`1280px`, `Tab`/skip-link/Escape/landmark/`prefers-reduced-motion`, cold `firstPaintMs: 1712 ms` dev, warm `292 ms`, `100.8 KiB`) lulus; **audit manual screen reader, contrast/forced-colors penuh, & Lighthouse produksi** tetap gate terbuka sebelum rilis publik |
| `QA-031` | TOTP, partial session, recovery replay, Trash restore | **Pass** | `authentication.spec.ts`, `account-settings.spec.ts`, `cms-projects.test.ts` |
| `NFR-001`–`NFR-014` | Security, Privacy, A11y (otomasi), Perf (dev baseline), Responsiveness, Reliability, Data Integrity, DR, Observability | **Pass (Nonprod)** | Terbukti pada unit, PostgreSQL 19 disposable, `davidatha-dev`, dan Chromium; **produksi** menunggu `TASK-029` |
| `NFR-015` | Browser compatibility | **Partial (Chromium Pass · Firefox/WebKit Not Run)** | Hanya `chromium-1255` yang terpasang lokal; Firefox & WebKit belum dijalankan |
| `NFR-016` | Cost efficiency (`Rp0` target) | **Pass (Nonprod)** | Seluruh resource nonprod memakai tier gratis lokal/R2 nonprod; biaya produksi menunggu verifikasi `TASK-029` |

## 3. Drill Restore Media R2 Nyata (`davidatha-dev`) & Pengukuran `390px`

- **Drill R2 Nyata ([r2-backup-drill.test.ts](../../../tests/poc/r2-backup-drill.test.ts)):**
  - Target: PostgreSQL 19 disposable + bucket R2 nonproduksi `davidatha-dev` (1 aset PDF sintetis terverifikasi).
  - `createMs`: `10.950 ms` · `verifyMs`: `11 ms` · `dbRestoreMs`: `4.497 ms` · **`mediaRestoreMs`: `654 ms`** · `reconcileMs`: `28 ms` · **Total `restore-drill`: `5.190 ms`** (`cleanedObjects: 1`, `remainingRestorePrefixObjects: 0`, `runtimeGrantsApplied: true`).
- **Audit `/portfolio/projects/[slug]` pada `390×844` ([p0-release-gates.spec.ts](../../../tests/e2e/p0-release-gates.spec.ts)):**
  - `scrollWidth`: `390` === `innerWidth`: `390` (nol overflow horizontal) · `fontCount`: `10` · `hasMainLandmark`: `true` · `hasSkipLink`: `true` · Cold `firstPaintMs` / `fcpMs` (dev server): `1.712 ms` · Warm `fcpMs`: `292 ms` · `observedContentLengthKiB`: `100.8 KiB`.

## 4. Rekonsiliasi Residual Batch Sebelumnya

1. **`/portfolio/projects/[slug]` di `390px`:** **Selesai** — dibuktikan via `p0-release-gates.spec.ts` (`390 === 390`).
2. **E2E `TASK-025` tipis:** **Selesai sebagian** — seluruh 12 route `/api/admin/*` kini teruji `401` di E2E (`p0-release-gates.spec.ts`), perilaku `FullAdmin` teruji di integration (`admin-dashboard.test.ts`).
3. **Tiga residual `TASK-021`:** **Selesai diverifikasi** — `draftEditingDisabled` terverifikasi pada `AdminContentEditorClient.tsx`, dan pemisahan attachment independen serta replay `archive` terbukti di `p0-release-gates.test.ts`.
4. **Anchor `#social`, `#certificates`, `#cv` (`aria-current`):** **Dikonfirmasi perilaku desain** — anchor hash pada `/profile` menjaga highlight pada route `/profile` (fragment `#hash` tidak dikirim dalam pathname SSR).
5. **Pintasan Bagian Aktif Home saat kosong:** **Dikonfirmasi perilaku desain** — tautan mengarah ke route P0 valid yang merender empty state autentik tanpa link rusak.
6. **Pre-check `401` di route admin lain:** **Selesai** — `enforceAdminRoutePrecheck` diterapkan di seluruh 12 route `/api/admin/*`.
7. **RTO `4 jam` (volume `2 GB` & latensi pemilik):** Tetap menjadi **estimasi/asumsi operasional**; drill R2 nyata terbukti `5,19 detik` untuk 1 objek sintetis, belum menguji transfer penuh `2 GB` maupun respons manusia `≤ 90 menit`.

## 5. Quality Gates & Tata Kelola (`ESLint EOL` & `Branch Protection`)

| Gate | Hasil | Rincian |
|---|---|---|
| `pnpm lint` | **PASS** | `0 errors, 0 warnings` (`eslint 9.39.5`) |
| `pnpm typecheck` | **PASS** | `next typegen && tsc --noEmit` exit 0 |
| `pnpm test` | **PASS** | `15 passed (15)` files, `51 passed (51)` tests |
| `pnpm test:integration` (`TASK010_PG_BIN=C:\Program Files\PostgreSQL\19\bin`) | **PASS** (aktif) | `9 passed \| 1 skipped (10)` files, `18 passed \| 2 skipped (20)` tests (`runtime-disposable.test.ts` skipped: 2) |
| `pnpm vitest run tests/poc/r2-backup-drill.test.ts` | **PASS** | `1 passed (1)` pada `davidatha-dev` (cleanup nol sisa terverifikasi) |
| `pnpm exec playwright test --workers=1` | **PASS** | `22 passed, 0 failed, 0 skipped` |
| `pnpm build` | **PASS** | exit 0 |
| `pnpm peers check` | **PASS** | `No peer dependency issues found` |
| `git diff --check` | **PASS** | exit 0 |

- **ESLint EOL:** Repository memakai `eslint@9.39.5` (EOL Oktober 2026) sesuai baseline yang disetujui; upgrade mayor ke ESLint 10 ditangguhkan sampai `eslint-config-next` mendukungnya (`DEV-07`).
- **Branch Protection `main`:** Pemeriksaan `gh api repos/ViDJeagerJaques/davidatha-web/branches/main/protection` mengembalikan **`HTTP 404 — Branch not protected`**. Aktivasi branch protection & required checks (`Foundation checks`) tetap menjadi **gate terbuka untuk pemilik sebelum `TASK-029`**.

## 6. Residual Production-Only Verification

1. Pengukuran **Lighthouse** penuh pada URL produksi/preview terisolasi dengan CSP produksi dan aset produksi aktual (`TASK-029`).
2. Review **manual screen reader** (NVDA/VoiceOver) dan uji lintas browser **Firefox/WebKit** (`NFR-015`).
3. Konfirmasi **checklist pemilik `TASK-026`** (ruang Google Drive `≥ 7 GB`, akun MFA terpisah, drive eksternal terenkripsi, media kunci offline) dan aktivasi **branch protection `main`** di GitHub.
4. Verifikasi dashboard cloud produksi (Vercel Hobby, Neon Free, Cloudflare R2 `r2.dev` nonaktif, `Rp0` billing alert) pada `TASK-029` setelah `TASK-057`.
