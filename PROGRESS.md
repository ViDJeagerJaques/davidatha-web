# PROGRESS — Personal Digital Ecosystem

Checkpoint operasional lokal untuk handoff lintas sesi. Ikuti aturan [AGENTS.md](AGENTS.md) dan verifikasi bukti aktual sebelum melanjutkan. Ubah snapshot ini bertahap saat milestone, blocker, approval atau status pengujian berubah.

## Current checkpoint

| Item | Status |
|---|---|
| Last updated | 10 Desember 2026 (Verifier IAM lintas bucket R2 & panduan isolasi resource produksi disiapkan; pembuatan resource cloud **menunggu David**) |
| Active phase | Phase 09 — Deployment & Release Readiness (Isolasi resource produksi **Ready for Review / Menunggu David**) |
| Active batch | Phase 09 — **Release Readiness P0** (`TASK-029` & PR pra-rilis kode `ad7dd5b` merged; Draft PR isolasi resource produksi dibuka; belum Ready for Release; belum Released). |
| Last completed task | TASK-029 Completed (`PR #28` `63f7411`) & PR Pra-Rilis Kode (`PR #29` merged pada `ad7dd5b`) |
| Next task | Pemilik membuat resource produksi terisolasi (`Neon prod`, `davidatha-prod` R2 + token scoped, Vercel Production env tanpa `PRODUCTION_ISOLATION_VERIFIED=true`) lalu menjalankan `tests/poc/r2-cross-bucket-isolation.test.ts` sebelum migration & deployment. |
| Main SHA | `ad7dd5b` |
| Active branch | `codex-independent/prod-resources-isolation` |
| Active PR | Draft PR isolasi resource produksi menuju `main` (siap untuk review, belum untuk merge). |
| Last merged PR | [PR #29](https://github.com/ViDJeagerJaques/davidatha-web/pull/29), squash merge pada `ad7dd5b` (PR kode pra-rilis Phase 09) |
| CI status | Main CI #84 pada `ad7dd5b`, `success`. |
| Working tree | Branch `codex-independent/pre-release-code-gates` bersih dari perubahan tak terkait. |
| Progress keseluruhan | 33 dari 63 task, **52,4%** |
| Progress P0 | 33 dari 33 task, **100,0%** |

Jumlah task dan status batch mengikuti [MASTER_ROADMAP.md lokal](docs/development/MASTER_ROADMAP.md#3-checkpoint-eksekusi). Snapshot task di TASKS.md dan status eksekusi pascamerge dilacak melalui roadmap serta bukti PR.

## Current implementation state

- **Backend dan CI.** Next.js, Drizzle, PostgreSQL dan pnpm sudah terintegrasi. Pemisahan migration owner, operator dan runtime serta isolasi development/test sudah diuji. Foundation CI memakai database sintetis. [Environment](docs/development/ENVIRONMENT.md)
- **Auth dan security.** Satu admin tanpa signup publik. TOTP per sesi, fixed expiry, recovery codes sekali pakai dan controlled local recovery. FullAdmin dan origin guard dipakai pada mutasi. Rate limit PostgreSQL, audit dan account settings tersedia. Kepatuhan konfigurasi cloud dan bukti limiter multi-instance tetap perlu verifikasi. [PR #6](https://github.com/ViDJeagerJaques/davidatha-web/pull/6)
- **Design Foundation.** Warm Ivory, Midnight Cobalt, System, persistensi dan reset tema, tipografi lokal, monogram SVG yang disetujui serta favicon tersedia. Workspace shell dan motion logo mengikuti TASK-024 dan TASK-061. [Dokumentasi teknis](docs/design/DESIGN_FOUNDATION_IMPLEMENTATION.md)
- **TASK-016.** Migration `0004` menyediakan root, junction dan subset Project teks. FK komposit dan deferred FK memastikan pasangan root/subtype saat commit. Draft dapat belum lengkap. [PR #8](https://github.com/ViDJeagerJaques/davidatha-web/pull/8)
- **TASK-017.** Lifecycle, visibility, preview no-store, Trash dan restore tersedia pada subset Project teks. FullAdmin mengonfirmasi distribusi secara eksplisit. Public DTO memakai allowlist. [PR #9](https://github.com/ViDJeagerJaques/davidatha-web/pull/9)
- **TASK-018.** Migration `0005` menyediakan ledger idempotency untuk mutasi Draft dan lifecycle. Replay memakai key yang sama, authorization terbaru dan hasil minimal. Mutasi, audit dan ledger atomik di PostgreSQL. Finalize, backup dan restore eksternal baru dibuktikan pada tingkat kontrak. [PR #10](https://github.com/ViDJeagerJaques/davidatha-web/pull/10)
- **Backup dan disaster recovery (Batch 09).** Kebijakan & runbook (`TASK-026`, `PR #22`) serta implementasi dasar (`TASK-027`, `PR #23`): manifest `v1.0.0` `HMAC-SHA256`, enkripsi `AES-256-GCM` + KDF `HKDF-SHA256`, operator script `scripts/backup-operator.mjs` (`pnpm backup:op`), gerbang audit `backup.restore_drill` (`REV-29`), dan `distribution_hold` fail-closed tanpa memulihkan sesi lama (`OD-05`). [Laporan Batch 09](docs/development/reports/BATCH-09_backup_disaster_recovery.md)

## Active work

| Item | Checkpoint |
|---|---|
| Objective | Penutupan Batch 09 — Backup & Disaster Recovery (`TASK-026`, `TASK-027` Completed). |
| Scope | Kebijakan `BACKUP_RESTORE.md` (`TASK-026`), `backup-crypto.ts`, `backup-service.ts`, `admin-backup-http.ts`, `/admin/backup`, `scripts/backup-operator.mjs`, serta laporan konsolidasi Batch 09. |
| Implementation status | **Completed** (`PR #22` merged `a262ed6`; `PR #23` merged `25c1211`; CI `main` `#69` / `48478161898` `success`). |
| File relevan | `docs/development/BACKUP_RESTORE.md`, `src/lib/server/backup-crypto.ts`, `src/lib/server/backup-service.ts`, `src/lib/server/admin-backup-http.ts`, `scripts/backup-operator.mjs`, `src/app/admin/backup/page.tsx`. |
| Pekerjaan tersisa | Memulai Phase 08 (`TASK-028` Regresi P0 & release security gates) setelah persetujuan pemilik; residual checklist pemilik `TASK-026` dan drill R2 nyata (`TASK-028`) tetap terbuka. |
| Pengujian terakhir | `lint`, `typecheck`, `test` (51/51), `test:integration` (17/17 aktif; `runtime-disposable.test.ts` 2 skipped), `playwright` (20/20), `build`, `peers check`, `git diff --check`, [PR #23 CI #68](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48476283196), [Main CI #69](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48478161898). |
| Pengujian belum dijalankan | Drill media R2 nyata `davidatha-dev` (gate `TASK-028`), verifikasi checklist ruang Google Drive `>= 7 GB` & key offline pemilik. |

## Approved decisions

| Keputusan | Implikasi saat melanjutkan |
|---|---|
| OD-01 | Sumber akademik memakai satu sumber aktif berupa file atau link. |
| OD-02 | Integrasi mempertahankan data manual dan menggunakan identitas stabil. Konflik ambigu memerlukan review. |
| OD-03, SEC-02, DEC-034 dan AUTH-01–05 | Satu admin, TOTP P0 dan controlled recovery. Sesi tetap 8 jam, challenge 5 menit, freshness 10 menit, cookie cache nonaktif. |
| OD-04 | Cleanup manual P0 dengan eligibility, dependency dan persetujuan yang berlaku. Ledger CMS memiliki kebijakan khusus TASK-018 di bawah verifikasi TASK-057. |
| OD-05 dan DEC-034 | Restore Trash menjadi Draft dengan visibility lama. Disaster recovery memakai target terisolasi dan distribution hold. Promosi memerlukan persetujuan dan gate yang berlaku. |
| DEC-025, DEC-027, DEC-029 | Scheduled Publish tetap P2. Minimum publikasi Project mengikuti DEC-027. FAQ hanya Published/Public. |
| DEC-031 dan FDA-10 | Asset picker dalam CMS tetap P0 dan mengikuti TASK-020/021, dengan aset Verified serta izin target. |
| REV-18/19/27 | Grant hanya untuk staging key. Final key terpisah, verifikasi bytes, ukuran, tipe dan hash sebelum distribusi. Penggantian menghasilkan objek baru. |
| DEV-06–09 | Jalankan gate relevan, minta approval dependency baru, perbarui dokumentasi terdampak dan gunakan squash merge setelah persetujuan pemilik. |

[Register keputusan](docs/product/DECISIONS.md) · [Kontrak storage dan media](docs/architecture/API.md) · [Kebijakan keamanan](docs/security/SECURITY.md)

## Blockers and pending approvals

- **Governance.** PR #11 sudah merged pada `30e6235b16c188ccd19752da07396e604b0fa9dd`; snapshot `PROGRESS.md` ini tetap lokal.
- **TASK-019 Completed (Cakupan PoC, PR #12 merged).**
  - `R2BudgetGuard` bersifat in-memory PoC (`F-01`); tidak ada klaim jaminan biaya `Rp0` atau kesiapan produksi.
  - Gate wajib `TASK-020`: persistent PostgreSQL quota & budget guard; accounting retry, concurrency, dan direct upload; transaksi `media_assets` aktual; finalize dengan bytes berbeda; orphan reconciliation; verifikasi credential isolation & private access (`r2.dev`/custom domain nonaktif); validasi file & asosiasi media; serta pelaporan kegagalan cleanup secara akurat.
- **External service readiness.** Isolasi target R2 nonproduksi, hak akses, quota, billing, dan batas biaya aktual belum dikonfirmasi untuk PoC. Verifikasi publik terdahulu tidak membuktikan konfigurasi akun. Jangan aktifkan layanan berbayar tanpa approval. Pertahankan fallback lokal bila isolasi tidak dapat dibuktikan.
- **Dependency downstream.** TASK-020 sudah memiliki TASK-016 dan TASK-018. TASK-020 masih bergantung pada bukti TASK-019. Media editor/picker mengikuti TASK-021.
- **Gate rilis ke depan.** Gate cloud, performance, backup, retention dan security di bawah ini masih terbuka. Statusnya tidak mengubah bukti CI development Batch 06A. [Definition of Ready dan Done](docs/product/TASKS.md#9-definition-of-ready-dan-done)

## Carry-over and technical boundaries

- **Environment.** Preview dan Production memerlukan isolasi database, storage, auth dan credential, verifikasi provider, serta persetujuan terpisah untuk deployment, migration dan grant. Migration `0004`/ `0005` dan grant CMS dibuktikan di disposable. Database pemilik tetap pada checkpoint lokal sebelumnya.
- **R2 dan lisensi.** Verifikasi staging/final, akses delivery, stale grant, concurrency, conditional promotion, checksum, budget controls, biaya dan fallback masih terbuka. Pertahankan attachment gate dan hak distribusi. Billing alert tidak dianggap spending cap. Ambang budget guard provider masih memerlukan keputusan pemilik.
- **CMS dan distribusi.** Bukti acceptance terbatas pada subset Project teks. Modul Project/Profile lengkap, CMS UI, preview UI, validator/DTO dan aturan domain termasuk taxonomy, serta integrasi search, sitemap, CDN/cache invalidation dan media mengikuti task terkait. Coverage penuh FR-132/AC-132 masih menunggu integrasi modul.
- **Idempotency.** Pertahankan 24 jam replay berbasis waktu server dengan toleransi masa depan maksimal 5 menit. Ledger SELECT/INSERT untuk runtime, cleanup manual eligible setelah 30 hari dan mengikuti TASK-057. Secret HMAC khusus stabil antar-instance per environment dan memakai rotasi overlap. [Prosedur HMAC](docs/development/ENVIRONMENT.md#konfigurasi-idempotency-cms)
- **Backup dan restore.** Kontrak identitas bukan bukti efek eksternal. Rekonsiliasi outcome ambigu sebelum mencoba ulang. Restore drill terisolasi sudah terbukti di `TASK-027` pada dataset sintetis, sementara backup aktual terjadwal, RPO/RTO (masih perkiraan), dan cleanup produksi tetap terbuka. Pertahankan OD-04, OD-05 dan TASK-057 sebelum gate rilis terkait.
- **Retensi dan hak akses.** Pertahankan tiga backup valid terenkripsi terakhir. Cleanup data atau media memerlukan pemeriksaan eligibility dan dependency. Fresh reauthentication berlaku untuk approval/promosi restore melalui CMS. Jalur operator memakai credential dan otorisasi tersendiri.
- **Dependency hasil review.** Versi exact Better Auth dan QR generator mengikuti konfigurasi repository yang disetujui. Perubahan dependency, konfigurasi produksi dan provisioning akun admin asli memerlukan approval sesuai scope.
- **Rilis P0.** First paint cold/warm dengan CSP produksi, performance budget transfer halaman, Lighthouse dan Core Web Vitals, ESLint EOL, serta evaluasi enforcement branch protection/required checks tetap terbuka.
- **Register teknis.** Rujuk disposition aktual sebelum menyimpulkan status REV. Pertahankan item terbuka dan REV-26 yang belum terkonfirmasi. [Carry-over roadmap](docs/development/MASTER_ROADMAP.md#11-carry-over-dan-keputusan-berikutnya) · [Gate handoff modul](docs/architecture/FOUNDATION_MAPPING.md#gate-handoff-sebelum-implementasi-modul)

## Next action

1. Menunggu review pemilik atas Draft PR isolasi resource produksi ([laporan isolasi produksi](docs/development/reports/BATCH-09_prod_resources_isolation.md)) beserta hasil Foundation CI.
2. Pemilik menjalankan langkah dashboard pada laporan tersebut untuk membuat Neon prod (`davidatha_prod`), R2 `davidatha-prod` (private, tanpa `r2.dev`/custom domain, token scoped), dan Vercel Production (`ViDJeagerJaques/davidatha-web`), lalu menjalankan `pnpm exec vitest run tests/poc/r2-cross-bucket-isolation.test.ts` — tanpa mengisi `PRODUCTION_ISOLATION_VERIFIED=true` sebelum uji IAM lulus.
3. Jangan menjalankan migration produksi, jangan ubah DNS, jangan deploy, dan jangan memulai Phase 10 / P1 sebelum persetujuan eksplisit pemilik.

Pada handoff dengan working tree berbeda, periksa perubahan yang belum dikomit dan status PR/CI sebelum menentukan task aktif. Gunakan branch serta SHA aktual sebagai dasar pembaruan snapshot.

## References

- [AGENTS.md](AGENTS.md) · [Git workflow](docs/development/GIT_WORKFLOW.md) · [Testing](docs/quality/TESTING.md) · [Foundation mapping](docs/architecture/FOUNDATION_MAPPING.md)
- [Penutupan Batch 06A](docs/development/reports/BATCH-06A_shared_cms_foundation.md) dan [checkpoint TASK-018](docs/development/reports/BATCH-06A_TASK-018_idempotency_retry.md), lokal. Buka checkpoint task historis hanya bila bukti spesifik diperlukan.
- [HEAD main di GitHub](https://github.com/ViDJeagerJaques/davidatha-web/commit/30e6235b16c188ccd19752da07396e604b0fa9dd) · [PR #11](https://github.com/ViDJeagerJaques/davidatha-web/pull/11) · [Foundation CI](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48036972297) · [PR #10](https://github.com/ViDJeagerJaques/davidatha-web/pull/10)
- Agent yang hanya memiliki akses GitHub memakai checkout aktual, TASKS.md, dokumen teknis, PR dan CI. PROGRESS.md, MASTER_ROADMAP.md dan laporan lokal memerlukan akses filesystem checkout pemilik.

Status dan bukti yang berlaku untuk checkout ini berada pada checkpoint di atas. Laporan hanya dibuka untuk menelusuri hasil pengujian, batas scope atau riwayat persetujuan yang diperlukan.
