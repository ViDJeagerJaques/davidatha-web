# PROGRESS — Personal Digital Ecosystem

Checkpoint operasional lokal untuk handoff lintas sesi. Ikuti aturan [AGENTS.md](AGENTS.md) dan verifikasi bukti aktual sebelum melanjutkan. Ubah snapshot ini bertahap saat milestone, blocker, approval atau status pengujian berubah.

## Current checkpoint

| Item | Status |
|---|---|
| Last updated | 25 Desember 2026 (desain Batch 10 diterapkan ke `/` dan seluruh halaman publik pada Draft PR #35; `/prototype` tetap sebagai sandbox; Preview read-only terisolasi aktif) |
| Active phase | Batch 10 — Penerapan Desain Publik & Review PR #35 (Draft) |
| Active batch | Batch 10 — Prototype Homepage (`PR #34` merged pada `70fbe53`; Draft PR `batch-10-homepage-prototype` dibuka). |
| Last completed task | TASK-029 (`63f7411`), Pra-Rilis (`ad7dd5b`), Isolasi (`8d358e0`), Migration Runner (`e8abf4f`), Fix Preflight (`ca3e47a`), Production Auth Operator (`e6f1c31`), & Fix Koneksi Runtime (`70fbe53`) |
| Next task | Pemilik meninjau Preview dan hasil perbaikan review CodeRabbit pada Draft PR #35 sebelum keputusan merge. |
| Main SHA | `70fbe53` |
| Active branch | `codex-independent/batch-10-homepage-prototype` |
| Active PR | Draft PR `codex-independent/batch-10-homepage-prototype` menuju `main` (siap untuk review, belum untuk merge). |
| Last merged PR | [PR #34](https://github.com/ViDJeagerJaques/davidatha-web/pull/34), squash merge pada `70fbe53` (fix koneksi runtime `SQLSTATE 3D000`). Login production setelah deployment belum dikonfirmasi di checkpoint ini. |
| CI status | Hasil CI PR ini belum ada saat checkpoint ditulis; cek tab Checks pada PR di GitHub. Gate lokal: lihat [laporan prototype](docs/development/reports/BATCH-10_homepage_prototype.md). |
| Working tree | Branch `codex-independent/batch-10-homepage-prototype` bersih dari perubahan tak terkait. |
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
| Objective | Menerapkan desain Batch 10 ke `/` dan seluruh halaman publik (`/now`, `/profile`, `/contact`, `/portfolio/projects`, `/portfolio/projects/[slug]`, `/portfolio/github`) dengan `/prototype` sebagai sandbox serta mode Preview read-only terisolasi. |
| Scope | `src/app/page.tsx`, `src/app/{now,profile,contact,portfolio}/**`, `src/app/prototype/**`, `src/instrumentation.ts`, `src/lib/server/environment.ts`, `src/components/shell/WorkspaceShellClient.tsx`, `docs/design/DESIGN_SYSTEM.md`, `docs/development/ENVIRONMENT.md`, `docs/development/reports/BATCH-10_homepage_prototype.md`, dan tes terkait. Schema, migration, auth, database produksi, R2, dan `distribution_hold` (`true`) tidak diubah. |
| Implementation status | **In Review (Draft PR #35)** — seluruh halaman publik telah diselaraskan dan perbaikan review CodeRabbit diterapkan. |
| File relevan | `src/app/prototype/page.tsx`, `src/app/prototype/_components/*`, `src/app/prototype/prototype.module.css`, `tests/e2e/prototype.spec.ts`, `docs/development/reports/BATCH-10_homepage_prototype.md`. |
| Pekerjaan tersisa | Review pemilik; keputusan tentang tipografi (DS-06), motion (DS-11 dan DESIGN_SYSTEM §9), navbar (DS-07), dan pencatatan dependency di TECH_STACK; isi teks masih contoh. |
| Pengujian terakhir | Ronde 2 (head `7f2498c`): `lint`, `typecheck`, `test` (86/86 pada 21 file), `test:integration` (`1 passed, 20 skipped` karena `TASK010_PG_BIN` tidak diset), `test:e2e -- --workers=1` (`34 passed, 2 skipped`), `build`, `git diff --check` lulus. (Catatan historis full-suite sebelumnya saat `TASK010_PG_BIN` tersedia: `test:integration` 19/21, `test:e2e` 32/32 pada `/prototype`.) |
| Pengujian belum dijalankan | Screen reader sungguhan, forced colors, zoom 200%, Safari/Firefox, perangkat sentuh fisik, dan Lighthouse/CLS pada prototype; percobaan login production; drill media R2 nyata `davidatha-dev` (gate `TASK-028`), verifikasi checklist ruang Google Drive `>= 7 GB` & key offline pemilik. |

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

1. Menunggu review pemilik atas Draft PR `codex-independent/batch-10-homepage-prototype` ([laporan prototype](docs/development/reports/BATCH-10_homepage_prototype.md)) beserta hasil Foundation CI, dan umpan balik setelah mencoba `/prototype`.
2. Setelah umpan balik, pemutus keputusan: tipografi (DS-06), motion (DS-11 dan DESIGN_SYSTEM §9), navbar (DS-07), serta pencatatan `motion`, `gsap`, dan `lenis` di TECH_STACK. Perbaikan ronde berikutnya menjadi commit baru pada branch dan PR yang sama.
3. Login production mengikuti PR #34: deployment production memerlukan persetujuan terpisah, lalu pemilik mencoba login dengan prasyarat environment Vercel Production yang terpenuhi.
4. Jangan mengubah DNS, jangan deploy ke produksi, dan jangan memulai Phase 10 / P1 sebelum langkah & persetujuan pemilik selesai.

Pada handoff dengan working tree berbeda, periksa perubahan yang belum dikomit dan status PR/CI sebelum menentukan task aktif. Gunakan branch serta SHA aktual sebagai dasar pembaruan snapshot.

## References

- [AGENTS.md](AGENTS.md) · [Git workflow](docs/development/GIT_WORKFLOW.md) · [Testing](docs/quality/TESTING.md) · [Foundation mapping](docs/architecture/FOUNDATION_MAPPING.md)
- [Penutupan Batch 06A](docs/development/reports/BATCH-06A_shared_cms_foundation.md) dan [checkpoint TASK-018](docs/development/reports/BATCH-06A_TASK-018_idempotency_retry.md), lokal. Buka checkpoint task historis hanya bila bukti spesifik diperlukan.
- [HEAD main di GitHub](https://github.com/ViDJeagerJaques/davidatha-web/commit/30e6235b16c188ccd19752da07396e604b0fa9dd) · [PR #11](https://github.com/ViDJeagerJaques/davidatha-web/pull/11) · [Foundation CI](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48036972297) · [PR #10](https://github.com/ViDJeagerJaques/davidatha-web/pull/10)
- Agent yang hanya memiliki akses GitHub memakai checkout aktual, TASKS.md, dokumen teknis, PR dan CI. PROGRESS.md, MASTER_ROADMAP.md dan laporan lokal memerlukan akses filesystem checkout pemilik.

Status dan bukti yang berlaku untuk checkout ini berada pada checkpoint di atas. Laporan hanya dibuka untuk menelusuri hasil pengujian, batas scope atau riwayat persetujuan yang diperlukan.
