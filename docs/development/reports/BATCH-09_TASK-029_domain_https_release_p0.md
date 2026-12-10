# Laporan checkpoint Phase 09 — TASK-029 Persiapan Domain, HTTPS, dan Release P0

## 1. Identitas

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Task ID | `TASK-029` (Phase 09 — Deployment & Release Readiness) |
| Fase dan tanggal | Phase 09 — Operations · 10 Desember 2026 |
| Status | **Ready for Review** (Persiapan & verifikasi selesai; **belum untuk merge tanpa review**, **belum Ready for Release**, **belum Released**) |
| Branch | `codex-independent/task-029-domain-https-release-p0` → `main` |
| Base (`main`) | `4edf2cd235902e8c5a417ab5a5c808f919710a44` (`4edf2cd`) |
| Referensi utama | `FR-007`/`AC-007`, `NFR-016`, `TECH-13`, `DEC-034`, [ENVIRONMENT.md](../ENVIRONMENT.md), [INFRASTRUCTURE.md](../../architecture/INFRASTRUCTURE.md), [TECH_STACK.md](../../architecture/TECH_STACK.md), [GIT_WORKFLOW.md](../GIT_WORKFLOW.md), [PRD.md](../../product/PRD.md), [TESTING.md](../../quality/TESTING.md) |

## 2. Requirement coverage

| ID | Cakupan | Status pada `TASK-029` | Bukti & Catatan |
|---|---|---|---|
| `FR-007` / `AC-007` | Target domain aktif `davidatha.my.id`, DNS, HTTPS, dan release readiness | **Prepared / Conditional** (Pra-deploy) | DNS `davidatha.my.id` terbukti mengarah ke Vercel (`ns1/ns2.vercel-dns.com`, `A` `64.29.17.1` & `216.198.79.1`). HTTP merespons `404 DEPLOYMENT_NOT_FOUND` (`Server: Vercel`) dan HTTPS gagal TLS handshake karena belum ada deployment/project domain aktif. **Rekonsiliasi FR-007:** dokumen historis awal menyebut kandidat `.me`; domain aktual adalah `davidatha.my.id` sesuai keputusan pemilik (`TECH-13`/`DEC-034`, dibeli 4 Des 2026 via Exabytes Indonesia, jatuh tempo 4 Des 2027) tanpa mengedit baseline secara sepihak. |
| `NFR-016` | Efisiensi biaya & target `Rp0` di luar domain | **Verified (Estimasi & Guard)** | Kelayakan Vercel Hobby, Neon Free, dan Cloudflare R2 Standard diverifikasi terhadap dokumentasi resmi terkini; target `Rp0/bulan` dicatat sebagai target operasional dengan trigger `80%`, **bukan jaminan bebas tagihan / hard cap**. |

## 3. Scope

- **Dalam scope (`TASK-029`):** Verifikasi aktual DNS/HTTP/HTTPS `davidatha.my.id`, rekonsiliasi `FR-007`, verifikasi kelayakan provider terkini, inventarisasi environment variable (tanpa nilai), desain isolasi produksi & IAM lintas bucket, rencana migration & recovery (`0000`–`0009`), prosedur bootstrap/MFA/recovery & rotasi secret, verifikasi kesiapan SHA/CI/CSP/privacy/SEO/A11y/perf, estimasi biaya, dan penyusunan **Paket Persetujuan Owner**.
- **Di luar scope:** Deployment ke produksi, perubahan DNS, eksekusi migration ke database permanen/produksi, aktivasi `distribution_hold = false`, pembuatan bucket R2 produksi tanpa persetujuan, pengisian nilai secret, serta fitur Phase 10 / P1.

## 4. Approval (Paket Persetujuan Owner untuk Rilis Produksi)

> **Catatan tata kelola:** Persetujuan squash merge PR `TASK-029` ke `main` **TIDAK SAMA** dengan persetujuan deployment produksi. Eksekusi produksi membutuhkan persetujuan terpisah atas paket di bawah ini, serta penyelesaian blocker pra-rilis kode (`environment.ts` & header keamanan `next.config.ts`).

| Komponen Paket | Usulan / Nilai yang Diajukan untuk Persetujuan Owner |
|---|---|
| **Target SHA & Release Version** | Baseline `main` pascamerge PR pra-rilis (`environment.ts` prod support + security headers `next.config.ts`), ditandai tag SemVer `v0.1.0` (`DEV-10`) setelah seluruh gate lulus. |
| **Resource & Biaya** | Vercel Hobby (`$0`, personal non-komersial), Neon Free (`$0`, 1 project prod terpisah), Cloudflare R2 Standard bucket produksi baru (`davidatha-prod`, `$0` dalam allowance `10 GB` / `1M` Class A / `10M` Class B; pay-as-you-go di atas kuota). Domain `davidatha.my.id` existing (`Rp3.000` promo daftar baru tahun ke-1, harga normal renewal `Rp29.900/thn` di Exabytes jatuh tempo 4 Des 2027). |
| **Perubahan DNS** | Menghubungkan `davidatha.my.id` (apex) dan menambahkan `CNAME www.davidatha.my.id` → `cname.vercel-dns.com` (redirect canonical `www` → `https://davidatha.my.id`) pada Vercel project produksi agar sertifikat TLS Let's Encrypt terbit otomatis. |
| **Migration & Grants** | Menjalankan `drizzle` `0000`–`0009` pada Neon produksi **hanya setelah** preflight target + backup awal terverifikasi, memakai role `owner`, diikuti penerapan `scripts/cms-runtime-grants.sql`, `scripts/media-runtime-grants.sql`, `scripts/profile-runtime-grants.sql`, `scripts/project-runtime-grants.sql`, serta auth runtime/operator grants. |
| **Urutan Deployment** | (1) Selesaikan PR pra-rilis (`environment.ts` + security headers + `robots.ts`/`sitemap.ts`), (2) Buat resource terisolasi (Neon prod, `davidatha-prod` R2 + API token bucket-scoped + uji IAM lintas bucket), (3) Isi env var di Vercel Production, (4) Jalankan migration & grants + bootstrap admin + `distribution_hold = true`, (5) Deploy Vercel Production & hubungkan domain `davidatha.my.id`, (6) Jalankan smoke checks & Lighthouse produksi, (7) Owner menandatangani aktivasi (`distribution_hold = false` bila siap). |
| **Smoke Checks** | `GET https://davidatha.my.id/` (`200`, TLS valid, header CSP/HSTS), redirect `http://` & `www.` → `https://davidatha.my.id`, `GET /api/admin/*` anonim (`401 no-store`), login + TOTP `FullAdmin`, upload & akses media privat (`ALG-010`, `r2.dev` nonaktif), dan dry-run `pnpm maintenance:dry-run` non-destruktif. |
| **Rollback & Recovery** | Rollback deployment Vercel ke rilis stabil sebelumnya; untuk database/media **tidak memakai `git revert`**, melainkan forward-fix atau restore snapshot terverifikasi ke target terisolasi (`OD-05`) dengan `distribution_hold = true` dan persetujuan owner. |
| **Kondisi Stop (Hold Release)** | DNS/HTTPS gagal, `APP_ENV`/DB target salah, migration/grant error, kebocoran data Draft/Private/Unlisted, `r2.dev` aktif, atau test smoke gagal. |
| **Otorisasi** | **Project Owner (David Atha)** sebagai satu-satunya pemegang otorisasi merge, pembuatan resource cloud, migration produksi, dan release publik (`DEV-04`, `DEV-09`). |
| **Residual Risks** | Lihat Bagian 10 (termasuk belum adanya hard spending cap di R2, belum terbuktinya IAM lintas bucket secara empiris, `environment.ts` masih memblokir `VERCEL_ENV`/prod, serta `next.config.ts` belum menetapkan CSP/HSTS). |

## 5. Implementasi (Hasil Verifikasi Teknis & Inventaris)

### 5.1 Verifikasi Domain `davidatha.my.id` (Aktual, 10 Desember 2026)

| Pemeriksaan | Perintah / Target | Bukti Aktual |
|---|---|---|
| Nameserver | `Resolve-DnsName -Name davidatha.my.id -Type NS` | `ns1.vercel-dns.com`, `ns2.vercel-dns.com` (TTL `21600`) |
| Apex `A` Record | `Resolve-DnsName -Name davidatha.my.id -Type A` | `64.29.17.1`, `216.198.79.1` (TTL `1800`, Vercel Edge) |
| `www` CNAME | `Resolve-DnsName -Name www.davidatha.my.id -Type CNAME` | Belum ada record `CNAME` (mengembalikan SOA `davidatha.my.id`, TTL `600`) |
| HTTP (`:80`) | `curl.exe -sI http://davidatha.my.id` | `HTTP/1.1 404 Not Found`, `Server: Vercel`, `X-Vercel-Error: DEPLOYMENT_NOT_FOUND` (`X-Vercel-Id: sin1::...`) |
| HTTPS (`:443`) | `curl.exe -vI https://davidatha.my.id` | `curl: (35) schannel: failed to receive handshake, SSL/TLS connection failed` (belum ada project domain mapping & sertifikat TLS di Vercel) |

### 5.2 Kelayakan Provider Terkini & Pemakaian Aktual

| Provider | Batas Resmi Terkini (Sumber Dokumentasi Provider) | Pemakaian Aktual |
|---|---|---|
| **Vercel Hobby** | Khusus personal non-komersial. `100 GB/bulan` Fast Data Transfer, `4,5 MB` default request body limit (dihindari via direct presigned PUT ke R2), `1.000.000` invocation/bulan, `4 CPU hours`, `360 GB-hours`, max `300s` durasi. | Produksi: `0` (belum ada deployment). |
| **Neon Free** | Per project: `1 GB` storage (`20 GB` total akun), `100 CU-hours/bulan` (auto-scale-to-zero setelah 5 menit inaktif), `10` branches, `5 GB` egress/bulan, `6 jam` instant restore. | Produksi: `0` (belum ada DB produksi). |
| **Cloudflare R2 Standard** | Free tier bulanan: `10 GB-month` storage, `1 juta` Class A, `10 juta` Class B, `$0` egress. Di atas allowance: pay-as-you-go (`$0,015–$0,0185/GB-month`, `$4,50/jt` Class A, `$0,36/jt` Class B). | Nonprod `davidatha-dev`: hanya uji PoC/drill sementara & dibersihkan; produksi: `0` (bucket belum dibuat). |

### 5.3 Inventory Environment Variables (Tanpa Nilai)

| Variabel | Purpose | Target | Wajib/Opsional |
|---|---|---|---|
| `APP_ENV` | Penentu mode environment (`production` di Vercel Prod) | Vercel Runtime & CLI | Wajib P0 |
| `DATABASE_URL` | Koneksi pooled/direct owner untuk migration (`0000`–`0009`) | CLI Migration Owner (bukan runtime web) | Wajib P0 (ops) |
| `DATABASE_RUNTIME_URL` | Koneksi pooled least-privilege runtime aplikasi | Vercel Runtime (`Secret`) | Wajib P0 |
| `DATABASE_OPERATOR_URL` | Koneksi role operator auth & backup (`auth-operator.mjs`, `backup-operator.mjs`) | CLI Operator Lokal (tidak di Vercel) | Wajib P0 (ops) |
| `BETTER_AUTH_SECRET` | Secret signing/enkripsi sesi Better Auth (32-byte CSPRNG) | Vercel Runtime (`Secret`) | Wajib P0 |
| `BETTER_AUTH_URL` | Canonical auth origin (`https://davidatha.my.id`) | Vercel Runtime | Wajib P0 |
| `APP_ORIGIN` | Origin validation guard untuk mutasi same-origin (`https://davidatha.my.id`) | Vercel Runtime | Wajib P0 |
| `TRUSTED_PROXY_PLATFORM` | Mengaktifkan pembacaan `x-vercel-forwarded-for` (`vercel`, `SEC-06`) | Vercel Runtime | Wajib P0 di Vercel |
| `CMS_IDEMPOTENCY_HMAC_KEY` | Kunci HMAC-SHA256 32-byte untuk ledger idempotency CMS | Vercel Runtime (`Secret`) | Wajib P0 |
| `CMS_IDEMPOTENCY_HMAC_VERIFY_KEY` | Kunci sekunder sementara selama rotasi overlap (24 jam + 5 menit) | Vercel Runtime (`Secret`) | Opsional (rotasi) |
| `R2_ACCOUNT_ID` | ID akun Cloudflare R2 (32-char hex) | Vercel Runtime & CLI | Wajib P0 |
| `R2_ACCESS_KEY_ID` | Access key ID scoped ke bucket produksi | Vercel Runtime (`Secret`) | Wajib P0 |
| `R2_SECRET_ACCESS_KEY` | Secret access key scoped ke bucket produksi | Vercel Runtime (`Secret`) | Wajib P0 |
| `R2_BUCKET` | Nama bucket R2 privat produksi (terpisah dari `davidatha-dev`) | Vercel Runtime | Wajib P0 |
| `BACKUP_ENCRYPTION_KEY` | Kunci enkripsi arsip backup AES-256-GCM (256-bit CSPRNG) | CLI Operator Lokal & Brankas Offline | Wajib P0 (ops) |
| `BACKUP_MANIFEST_HMAC_KEY` | Kunci HMAC-SHA256 manifest backup (terpisah dari encryption key) | CLI Operator Lokal & Brankas Offline | Wajib P0 (ops) |
| `BACKUP_KEY_ID` | Identitas kunci aktif pada `manifest.json` | CLI Operator Lokal | Wajib P0 (ops) |
| `BACKUP_MAX_DECOMPRESSED_BYTES` | Batas dekompresi aman (default `2281701376` = 2 GiB + 128 MiB) | CLI Operator Lokal | Opsional |

### 5.4 Isolasi Lingkungan, IAM Lintas Bucket, Migration, Bootstrap, & Kesiapan Kode

- **Kesiapan Kode (`environment.ts` & `next.config.ts`):**
  1. [environment.ts](../../../src/lib/server/environment.ts) saat ini **memblokir** `VERCEL_ENV` serta `APP_ENV=production` dan mewajibkan `127.0.0.1:5432` (`/davidatha_dev` atau `/davidatha_test`). Diperlukan PR kode terpisah dengan persetujuan pemilik sebelum deploy produksi.
  2. [next.config.ts](../../../next.config.ts) belum menetapkan header keamanan HTTP produksi (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `Referrer-Policy`).
  3. `src/app/sitemap.ts` dan `src/app/robots.ts` belum tersedia di `src/app/`.
- **Isolasi R2 & IAM Lintas Bucket:** Bucket produksi terpisah (`davidatha-prod`) beserta API token bucket-scoped **belum dibuat** dan membutuhkan persetujuan pemilik. Uji isolasi IAM lintas dua bucket eksisting (memastikan token prod ditolak oleh `davidatha-dev` dan sebaliknya, serta `r2.dev` + custom domain nonaktif) wajib dijalankan saat bucket produksi disetujui.
- **Migration Plan (`0000`–`0009`):** Preflight target Neon prod → backup terverifikasi (`pnpm backup:op create` + `verify`) → jalankan 10 migration aditif dengan role `owner` → terapkan 4 file `scripts/*-runtime-grants.sql` + auth runtime/operator grants. **Tidak dijalankan pada `TASK-029`.**
- **Bootstrap, Hold, & Rotasi:** Provision admin tunggal via `scripts/auth-operator.mjs`, wajib enrollment TOTP + penyimpanan single-use recovery codes offline, set `website_settings.distribution_hold = { active: true }` hingga smoke test lulus, dan ikuti prosedur rotasi overlap 24 jam + 5 menit untuk `CMS_IDEMPOTENCY_HMAC_KEY` serta rotasi terpisah untuk `BETTER_AUTH_SECRET` dan kunci backup.

### 5.5 Estimasi Biaya & Monitoring

- **Target operasional:** `Rp0/bulan` untuk infrastruktur (Vercel Hobby + Neon Free + R2 Free Tier), dengan biaya domain terpisah (`Rp3.000` promo daftar baru tahun ke-1, harga normal renewal `Rp29.900/tahun` di Exabytes jatuh tempo 4 Des 2027).
- **Monitoring & Trigger:** Pemeriksaan dashboard mingguan/bulanan; **trigger eskalasi pada `80%` kuota** (aktifkan `distribution_hold = true`, bekukan upload/grant baru, dan audit trafik/log). Tidak ada klaim hard spending cap atau jaminan `Rp0` pasti.

## 6. Pengujian

| Gate | Perintah | Hasil |
|---|---|---|
| Lint | `pnpm lint` | **PASS** (exit 0) |
| Typecheck | `pnpm typecheck` | **PASS** (exit 0) |
| Unit Tests | `pnpm test` | **PASS** — `16 passed (16)` files, `54 passed (54)` tests |
| Integration Tests | `pnpm test:integration` | **Not Run (lokal pada branch ini)** — tidak ada perubahan kode/DB/test; diverifikasi di Foundation CI PR |
| E2E Tests | `pnpm test:e2e` | **Not Run (lokal pada branch ini)** — tidak ada perubahan kode/UI/test; diverifikasi di Foundation CI PR |
| Build | `pnpm build` | **PASS** (exit 0) |
| Diff & Link Check | `git diff --check` & link/anchor check | **PASS** (`LINK_CHECK_OK`) |
| Verifikasi DNS/HTTPS | `Resolve-DnsName` & `curl.exe` terhadap `davidatha.my.id` | **Executed (Pra-Deploy)** — DNS aktif ke Vercel; HTTPS gagal handshake karena belum ada deployment |

## 7. Review

- `TASK-029` berfokus pada verifikasi kesiapan dan penyusunan Paket Persetujuan Owner tanpa mengubah kode aplikasi, schema database, atau konfigurasi produksi.
- Seluruh dokumen yang dihasilkan bebas dari secret, token, password, connection string, atau path absolut lokal.

## 8. Operasi

- Tidak ada operasi destruktif, migration permanen, perubahan DNS, atau deployment produksi yang dijalankan pada task ini.

## 9. Merge

- **Status PR:** Draft PR menuju `main` pada `codex-independent/task-029-domain-https-release-p0` (**Ready for Review**, **belum di-merge**, **belum Ready for Release**, **belum Released**).
- Progres di [PROGRESS.md](../../../PROGRESS.md) dipertahankan `32 dari 63 task (50,8%)` dan `P0 32 dari 33 task (97,0%)` hingga PR di-merge oleh pemilik.

## 10. Residual

1. **Blocker kode pra-rilis:** `src/lib/server/environment.ts` masih menolak `VERCEL_ENV` dan `APP_ENV=production`; `next.config.ts` belum memiliki header `CSP`/`HSTS`; `robots.ts` dan `sitemap.ts` belum tersedia.
2. **Isolasi IAM lintas bucket & bucket produksi:** Bucket `davidatha-prod` dan uji negatif token lintas bucket belum dibuat/dijalankan karena menunggu persetujuan pemilik.
3. **Sertifikat TLS & mapping Vercel:** `https://davidatha.my.id` dan `www.davidatha.my.id` belum aktif sampai Vercel project dibuat dan dihubungkan.
4. **Pengukuran rilis produksi:** Lighthouse produksi, Core Web Vitals produksi, audit manual screen reader/forced-colors, dan uji Firefox/WebKit masih terbuka sampai environment rilis tersedia.
5. **Biaya:** Tidak ada hard spending cap otomatis di Cloudflare R2 Standard; target `Rp0` bergantung pada monitoring kuota dan trigger `80%`.
