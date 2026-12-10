# Master Development Roadmap

| Metadata | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem |
| Domain | davidatha.my.id |
| Repository | ViDJeagerJaques/davidatha-web |
| Versi | v0.1.8 |
| Checkpoint | 8 Desember 2026 |
| Status | Proposed execution roadmap — review pemilik |
| Model pengembangan | Solo developer, AI-assisted development |
| Target biaya | Rp0 di luar biaya domain |

## 1. Tujuan dokumen

Dokumen ini memetakan fase proyek, urutan batch prompt, milestone, checkpoint eksekusi, dan mekanisme kelanjutan pekerjaan lintas percakapan atau AI agent. Dokumen ini tidak menggantikan TASKS.md, PRD.md, DECISIONS.md, AGENTS.md, atau kontrak teknis yang telah disetujui. Jika terjadi konflik, gunakan baseline repository aktual dan eskalasi kepada pemilik.

Lokasi repository yang disarankan: `docs/development/MASTER_ROADMAP.md`. Lokasi tersebut belum ditetapkan sebagai keputusan resmi dan file ini belum diunggah ke repository.

## 2. Master phase

| Phase | Nama | Status checkpoint |
|---|---|---|
| 01 | Product Discovery | Completed |
| 02 | Information Architecture | Completed |
| 03 | Product Documentation | Completed |
| 04 | Technical Architecture | Completed with Conditions |
| 05 | Development Planning | Completed |
| 06 | UI/UX & Design System | Completed, berdasarkan baseline koordinasi |
| 07 | Development | In Progress — Batch 06 Completed (TASK-001–020, TASK-059–060); Batch 07 Planned |
| 08 | Testing & Quality Assurance | Pending — pengujian per task sudah berjalan |
| 09 | Deployment & Release | Pending |
| 10 | Maintenance & Operations | Pending |

Phase 07–10 merupakan siklus yang dapat diulang untuk setiap release P0, P1, dan P2. Persiapan backup, maintenance, dan deployment dapat dikerjakan lebih awal sesuai dependency; phase bukan waterfall yang menunda pengujian atau keamanan sampai akhir.

## 3. Checkpoint eksekusi

- Phase aktif: 07 — Development.
- Batch terakhir: 06B — Media Storage (**Completed**; `TASK-019` dan `TASK-020` Completed; keseluruhan **Batch 06 Completed**). [Laporan TASK-020](reports/BATCH-06B_TASK-020_media_upload_private_distribution.md) · [Laporan Konsolidasi Batch 06B](reports/BATCH-06B_media_storage.md)
- Task selesai: TASK-001–020, TASK-059 dan TASK-060.
- TASK-020 Completed. [PR #13](https://github.com/ViDJeagerJaques/davidatha-web/pull/13) di-squash merge pada `2714bb7e2ef1d53f90b83cc42557dde6ac9aafff` dari HEAD `689f05fe78f73b3536952bf946267c2948a78dd2`. [CI PR #13](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48075913696) dan [CI main #48076988818](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48076988818) lulus. Main lokal sinkron dengan `origin/main`. Implementasi mencakup migration `0006`, least-privilege `media-runtime-grants.sql`, persistent PostgreSQL quota/ops accounting, validasi struktur & bounds gambar/PDF, staging-to-final promotion, `ALG-010` + `distribution_hold` otoritatif fail-closed dari `website_settings`, serta lock-first orphan cleanup. Residual production release gates (verifikasi R2 dashboard produksi, kuota/biaya aktual `Rp0`, integrasi UI `TASK-021`, migration/deployment produksi) tetap dipertahankan.
- TASK-019 Completed (cakupan PoC R2 nonproduksi). [PR #12](https://github.com/ViDJeagerJaques/davidatha-web/pull/12) di-squash merge pada `917c3e7a7747b8b22cf5b4dc74081017655ccfc7` dari HEAD `93e29e079e46cf3e5a48f3d1666f4b4e1b9a3c52`. [CI PR #12](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48062159662) lulus; CI pascamerge `main` (`48064272590`) diverifikasi. PoC pada `davidatha-dev` membuktikan `REV-18/19/27` dengan bounded streaming, re-verifikasi objek final, dan cleanup nol objek tersisa; tidak mengklaim jaminan biaya Rp0 atau kesiapan produksi. Gate wajib `TASK-020`: persistent PostgreSQL quota/budget guard, accounting retry/concurrency/direct upload, transaksi `media_assets` aktual, finalize dengan bytes berbeda, orphan reconciliation, verifikasi credential isolation & private access, validasi file/asosiasi media, serta pelaporan kegagalan cleanup akurat.
- TASK-018 Completed. Idempotency mutasi CMS Project teks, replay, expiry, rotasi HMAC dan constraint transaksi diverifikasi pada PostgreSQL disposable. Finalize, backup, dan restore terbatas pada kontrak identitas serta rekonsiliasi. [Laporan checkpoint](reports/BATCH-06A_TASK-018_idempotency_retry.md)
- [PR #10](https://github.com/ViDJeagerJaques/davidatha-web/pull/10) di-squash merge pada `517a5024947bd51b451c7c0868d652f77833d817` dari HEAD `aa25a805f4713a07bd8e4823318e03e736add302`. [CI PR](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48029364386) dan [CI main](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48030866289) lulus. Main lokal sinkron dengan `origin/main`.
- TASK-017 Completed. Lifecycle, visibility, preview FullAdmin, Trash dan restore dibuktikan pada subset Project teks. [Laporan checkpoint](reports/BATCH-06A_TASK-017_cms_lifecycle_visibility.md)
- [PR #9](https://github.com/ViDJeagerJaques/davidatha-web/pull/9) di-squash merge pada `f5d96ee96d9d8155500b0b0bcc27ed4bc9220356` dari HEAD yang disetujui `f60fecf1559a5d56a9f5fac1d17e8aebeab9f693`. [CI PR](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48022439079) dan [CI main](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48024602630) lulus. Main lokal sinkron dengan `origin/main`.
- TASK-016 Completed. Root/subtype, transaksi Draft, validasi relasi, FullAdmin, least privilege, dan optimistic concurrency terverifikasi pada cakupan subset Project. [Laporan checkpoint](reports/BATCH-06A_TASK-016_shared_cms_data_foundation.md)
- [PR #8](https://github.com/ViDJeagerJaques/davidatha-web/pull/8) di-squash merge pada `2b593ca14bb0b74b0a85db31bd0b8f51eb64f59b` dari HEAD yang disetujui `87c88dec48392a891faf40c51a27f3c8b42ffc22`. [CI PR](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48015665738) dan [CI main](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48016908722) lulus. Main lokal sinkron dengan `origin/main`.
- TASK-059 Completed. Tema P0, persistensi, reset, akses keyboard, dan perilaku 320 px diverifikasi pada cakupan development. Bukti tercatat sebagai QA-021–023.
- TASK-060 Completed. Pemilik menyetujui visual, memberi izin publikasi hasil tracing di repository dan penggunaan di davidatha.my.id, serta tetap memegang hak kepemilikan. Varian SVG dan favicon terintegrasi sesuai QA-025.
- [PR #7](https://github.com/ViDJeagerJaques/davidatha-web/pull/7) di-squash merge setelah persetujuan pemilik. HEAD yang disetujui `039d2da5170d05a919458e66b3eedcac6f4190e2`. Squash merge commit `017d377a4e84c27f84b0a988f38df314d505b5e6`.
- [Foundation CI pada PR](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/47871458022) dan [Foundation CI pascamerge pada main](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/47872510545) lulus. Main lokal sinkron dengan `origin/main`. Roadmap dan raster asli tetap lokal.
- PostgreSQL lokal development dan testing telah menerapkan migration `0003_security_rate_limit_audit_settings` beserta least-privilege grants (`rate_limit`, `audit_logs` INSERT/SELECT saja, `website_settings`, dan `account` UPDATE `password, updated_at`). Development tetap memiliki `0` akun administrator asli.
- Migration `0004_cms_content_foundation` dan grant TASK-016 diverifikasi pada PostgreSQL disposable. Database milik pemilik tetap pada checkpoint lokal terdahulu.
- Grant TASK-017 hanya diverifikasi pada PostgreSQL disposable. Lingkup bukti tetap pada Project teks. Media, lisensi, preview UI, search, sitemap, dan cache invalidation tetap gate integrasi. Scheduled Publish tetap P2.
- Migration `0005_cms_mutation_results` dan grant TASK-018 diverifikasi pada PostgreSQL disposable. Pertahankan konfigurasi server HMAC dan prosedur rotasi. Cleanup produksi masih mengikuti TASK-057 dan OD-04. Pertahankan OD-05 untuk restore.
- Berikutnya: Batch 06B dan TASK-019 tetap Planned. Dependency formal TASK-019 tercatat Completed. Persetujuan scope, isolasi R2 nonproduksi, dan Definition of Ready tetap diperlukan. TASK-020 masih menunggu hasil TASK-019. Coverage penuh `FR-132`/`AC-132` menunggu integrasi modul terkait.

| Prioritas | Selesai | Total | Tersisa |
|---|---:|---:|---:|
| P0 | 22 | 33 | 11 |
| P1 | 0 | 16 | 16 |
| P2 | 0 | 13 | 13 |
| Pending Review | 0 | 1 | 1 |
| Total | 22 | 63 | 41 |

Progress keseluruhan 34,9% dan progress P0 66,7%. Persentase dihitung dari jumlah task. TASKS.md merupakan snapshot backlog dan bukti eksekusi aktual dicatat pada PR. Periksa kembali status setiap memulai sesi.

## 4. Phase 07 — Development P0

| Batch | Task | Fokus | Status / output |
|---|---|---|---|
| 01–02 | 001–005 | Repository, toolchain, baseline, bootstrap, provider feasibility | Completed berdasarkan riwayat eksekusi |
| 03 | 006–009 | Environment, mapping, PostgreSQL, migration, testing dan CI | Completed; PR #3 merged |
| 04A | 010 | Better Auth, session policy, PoC PostgreSQL | Completed; PR #4 merged |
| 04B | 011–012 | Provisioning, login/logout, TOTP, recovery | Completed; PR #5 merged dan verifikasi lokal lulus |
| 04C | 013–015 | Server authorization, rate limiting, audit, pengaturan akun | Completed; PR #6 merged (SEC-01–07) |
| 05 | 059–060 | Theme tokens, Light/Dark/System, monogram SVG dan favicon | Completed; PR #7 merged dan Foundation CI main lulus |
| 06A | 016–018 | CMS root/subtype, lifecycle, visibility, idempotency | Completed. PR #8, #9 dan #10 merged dan Foundation CI main lulus pada setiap checkpoint. |
| 06B | 019–020 | Verifikasi R2, staging/final, media privat | Completed; PR #12 dan PR #13 merged, Foundation CI main lulus |
| 07 | 021–023 | Rich text, asset picker, Profile, Now, Projects | Planned; content management |
| 08 | 024–025, 061 | Home, navigasi, workspace, admin dashboard, logo motion | Planned; website UI |
| 09 | 026–027 | Backup policy, backup dan disaster recovery | Planned; recovery readiness |

Batch 04B menyelesaikan TASK-011 dan TASK-012 secara berurutan. Batch 05 telah memenuhi dependency TASK-004/009 untuk TASK-059 serta persyaratan sumber dan persetujuan visual pemilik untuk TASK-060. Batch lainnya mengikuti dependency aktual.

### Milestone visual

- Batch 04B: autentikasi administrator lokal; UI login sesuai cakupan yang disetujui.
- Batch 05: fondasi tema dan identitas visual.
- Batch 07: pengelolaan konten asli melalui CMS.
- Batch 08: homepage, navigasi Workspace, dan dashboard.
- Phase 09: website publik setelah release gate dan persetujuan deployment.

## 5. Phase 08 — Testing & Quality Assurance P0

Usulan pembagian prompt Phase 08 (sepadan dengan Batch 10 pada roadmap development sebelumnya):

| Batch phase | Fokus | Task terkait |
|---|---|---|
| 01 | Functional, integration, E2E dan regression testing | TASK-028 |
| 02 | Security, privacy, accessibility, performance, ESLint EOL | TASK-028 |
| 03 | User acceptance, release readiness dan kesiapan retensi | TASK-028, TASK-057 |

Output dokumentasi: `BENCHMARK.md`, `ACCEPTANCE.md`.

TASK-028 membutuhkan TASK-014, 018, 024, 025, 027, 059, 060, dan 061. TASK-057 membutuhkan TASK-027/028 dan harus membuktikan kesiapan maintenance/retensi sebelum TASK-029. Pembagian tersebut merupakan usulan paket eksekusi, bukan task baru atau pengganti pengujian wajib per task.

## 6. Phase 09 — Deployment & Release P0

Usulan pembagian prompt Phase 09 (Batch 11 pada roadmap sebelumnya):

| Batch phase | Fokus |
|---|---|
| 01 | Infrastructure, provider eligibility, kuota, environment isolation, release plan |
| 02 | Deployment, domain davidatha.my.id, HTTPS, migration operator dan rollback plan |
| 03 | Production smoke test, release evidence dan persetujuan pemilik |

Task utama: TASK-029, setelah TASK-028 dan TASK-057. Output dokumentasi: `DEPLOYMENT.md`.

Target stack deployment: Vercel Hobby, Neon PostgreSQL Free, Cloudflare R2, domain pribadi. Eligibility, kuota, biaya, konfigurasi, isolasi cloud, dan HTTPS harus dibuktikan sebelum aktivasi. Tidak ada deployment atau migration produksi tanpa approval eksplisit.

## 7. Phase 10 — Maintenance & Operations

| Batch phase | Fokus | Task terkait |
|---|---|---|
| 01 | Backup terenkripsi, restore drill, disaster recovery, runbook | TASK-026–027 |
| 02 | Retensi, cleanup manual, monitoring, incident response, operational handover | TASK-057 |

Output dokumentasi: `BACKUP_RESTORE.md`, `MAINTENANCE.md`.

Persiapan teknis backup dan retensi merupakan prerequisite release P0, bukan pekerjaan yang baru dimulai setelah website online. Operasi rutin dilanjutkan setelah deployment dengan approval sesuai kebutuhan. RPO/RTO dan jadwal backup belum ditetapkan sebagai kebijakan final.

## 8. Siklus P1 — Expansion

Mulai setelah release P0 sesuai rencana; task independen hanya boleh dipersiapkan lebih awal jika disetujui. Nomor batch berikut adalah usulan urutan global development.

| Batch | Task | Fokus |
|---|---|---|
| 12 | 030–033 | Kontrak P1, Campus, Academic Resources, aturan GPA dan calculator |
| 13 | 034–036 | Personal Content, Public Roadmap, Digital Library, Media Collection, Gallery |
| 14 | 037–039 | Guestbook, Feedback, Website documentation/statistics, CMS lanjutan |
| 15 | 040–042 | Provider identity, integration foundation, GitHub sync |
| 16 | 043–044 | Spotify/music, anime/manga dan film integration, jika keputusan dan eligibility terpenuhi |
| 17 | 045 | P1 regression dan release readiness |

Total 16 task. Setelah implementation Phase 07 P1, ulangi QA Phase 08, release Phase 09, dan maintenance Phase 10 sesuai cakupan. Jangan menganggap integrasi yang masih Pending Review otomatis disetujui.

## 9. Siklus P2 — Advanced

| Batch | Task | Fokus |
|---|---|---|
| 18 | 046–048 | Compiler PoC, editor, local persistence, isolated runtime |
| 19 | 049–050 | FAQ, discovery graph, global search |
| 20 | 051, 062–063 | Content View, Site Layout Switcher, Admin Appearance Settings |
| 21 | 052–053 | Document viewer, RSS, localization, PWA, status layanan |
| 22 | 054–055 | Scheduled publishing, bulk actions, privacy-safe analytics |
| 23 | 056 | P2 regression dan release readiness |

Total 13 task. Urutan batch harus menghormati dependency, termasuk TASK-039 untuk TASK-054 dan TASK-015/025/046/059 untuk TASK-063. Compiler tetap browser-first dengan runtime terisolasi; jangan menjalankan kode pengunjung pada backend. TASK-058 (Pending Review) tetap terpisah dan tidak otomatis dipromosikan.

## 10. Critical path P0

Berdasarkan dependency register TASKS.md yang dibaca pada checkpoint:

`TASK-001 → 004 → 006 → 009 → 010 → 011 → 012 → 013 → 016 → 018 → 020 → 021 → 022 → 024 → 061 → 028 → 057 → 029`

Cabang media (019–020), profile/project (022–023), rate limiter (014), dashboard (025), backup (026–027), dan design (059–060) juga wajib sesuai gate. Jalur tersebut didasarkan pada jumlah dependency, bukan estimasi durasi kalender.

## 11. Carry-over dan keputusan berikutnya

| Area | Ketentuan |
|---|---|
| AUTH-01 | Schema, migration aditif, singleton dan grant lokal telah diverifikasi. Migration Preview/Production memerlukan persetujuan dan gate tersendiri. |
| AUTH-02 | Sesi PostgreSQL tetap 8 jam tanpa refresh, challenge 5 menit, freshness 10 menit, cookie cache nonaktif, dan bukti faktor kedua per sesi. Enforcement pada operasi terkait mengikuti TASK-013 dan TASK-015. |
| AUTH-03 | Recovery lokal terkontrol, revocation, enrollment ulang, dan audit tanpa secret dibuktikan pada PostgreSQL disposable. Operasi pemulihan akun asli memerlukan persetujuan pemilik. |
| AUTH-04 | Satu admin, tanpa public signup, provisioning terpisah, FullAdmin hanya setelah MFA; trusted device bypass nonaktif sebagai baseline P0 yang diterima |
| AUTH-05 | PostgreSQL-backed limiter kandidat; verifikasi seluruh jalur sensitif, concurrency, failure behavior dan deployment multi-instance pada TASK-014 |
| Dependency | Better Auth 1.7.29 dan qrcode-generator 2.0.4 adalah dependency exact yang disetujui untuk Batch 04B. |
| Database | Role owner, runtime dan operator terpisah. Migration dan grant auth lokal telah diverifikasi. Pertahankan credential existing. |
| ESLint | 9.39.5 sementara; penyelesaian EOL atau exception yang disetujui sebelum release P0 |
| First paint dan CSP | QA-022 memiliki bukti lokal. Verifikasi first paint pada cold/warm load dengan CSP produksi tetap menjadi gate P0. |
| Performance budget | Ukuran per aset telah dicatat. Transfer halaman, anggaran performa menyeluruh, Lighthouse, dan Core Web Vitals masih perlu diverifikasi pada lingkungan rilis. |
| CMS | Validator, DTO, aturan domain, cycle prevention dan mapping detail pada task terkait |
| Cloud | Preview/Production belum diverifikasi; jangan aktifkan tanpa approval dan bukti isolasi |
| GitHub | API GitHub saat penutupan Batch 05 menunjukkan main tanpa aturan proteksi atau required checks. Foundation CI diverifikasi sebelum dan setelah merge. Evaluasi penegakan branch protection sebelum release. |

## 12. Mekanisme batch prompt dan review

1. Baca AGENTS.md, task yang disetujui, dan dokumen domain relevan pada branch aktual.
2. Verifikasi main, checkpoint, dependency, DoR, dan scope; jangan memulai task berikutnya tanpa otorisasi.
3. Buat branch sesuai GitHub Flow. Ajukan dependency/keputusan material sebelum perubahan yang memerlukannya.
4. Implementasikan atau lakukan PoC hanya sesuai scope, dengan data sintetis dan environment terisolasi.
5. Jalankan gate pengujian yang relevan dan wajib; simpan bukti aktual, bedakan Pass, Fail, Not Run, dan Blocked.
6. Commit, push, dan ajukan PR. Periksa CI pada HEAD terbaru dan pastikan tidak ada secret.
7. Final code review pada HEAD yang sama. Remediasi temuan nyata tanpa membuka siklus audit yang tidak diperlukan.
8. Setelah approval pemilik, squash merge, sinkronkan main, verifikasi post-merge CI, dan catat checkpoint.
9. Perbarui roadmap dan status eksekusi berdasarkan bukti. Jangan mengubah TASKS.md sebagai snapshot historis tanpa keputusan pemilik.
10. Simpan laporan penutupan setiap batch di `docs/development/reports/`. Laporan penutupan disimpan sebagai file lokal di luar commit.

Satu batch boleh memiliki beberapa task yang berurutan secara dependency; pecah jika perubahan terlalu besar atau review keamanan memerlukannya. Jangan menganggap jumlah batch sebagai target tetap. Hindari pengujian berulang tanpa alasan, tetapi jangan menghilangkan gate yang diwajibkan.

## 13. Dokumentasi tersisa

Baseline koordinasi sebelumnya: 30 dari 35 dokumen perencanaan selesai. Lima dokumen output yang direncanakan:

| Phase | Dokumen |
|---|---|
| 08 | BENCHMARK.md, ACCEPTANCE.md |
| 09 | DEPLOYMENT.md |
| 10 | BACKUP_RESTORE.md, MAINTENANCE.md |

Jumlah ini adalah baseline perencanaan, bukan hasil inventaris repository terbaru. MASTER_ROADMAP.md merupakan dokumen koordinasi tambahan yang diusulkan, sehingga tidak otomatis mengubah denominator 35 dokumen resmi.

## 14. Prompt untuk melanjutkan di chat baru

> Lanjutkan proyek Personal Digital Ecosystem berdasarkan AGENTS.md, MASTER_ROADMAP.md, TASKS.md, dan baseline repository aktual. Checkpoint terakhir adalah Batch 06A Completed, PR #10 merged pada 517a5024947bd51b451c7c0868d652f77833d817. Verifikasi checkpoint aktual. Batch 06B dan TASK-019 hanya dimulai setelah persetujuan scope pemilik dan pemeriksaan Definition of Ready. Pertahankan batas Project teks, gate integrasi media/lisensi/preview UI/search/sitemap/cache invalidation, konfigurasi serta rotasi HMAC, OD-04/05, TASK-057, Scheduled Publish P2 dan gate rilis yang berlaku.

## 15. Sumber dan batasan

- [TASKS.md](https://github.com/ViDJeagerJaques/davidatha-web/blob/main/docs/product/TASKS.md): daftar 63 task, prioritas, dependency, milestone dan gate yang dibaca pada checkpoint.
- [PR #3](https://github.com/ViDJeagerJaques/davidatha-web/pull/3): Backend Foundation.
- [PR #4](https://github.com/ViDJeagerJaques/davidatha-web/pull/4): Better Auth verification dan bukti remediasi.
- [PR #5](https://github.com/ViDJeagerJaques/davidatha-web/pull/5): Implementasi autentikasi Batch 04B, verifikasi lokal, perbaikan origin Next.js dan penutupan TASK-011–012.
- [PR #7](https://github.com/ViDJeagerJaques/davidatha-web/pull/7): Design Foundation, acceptance evidence, persetujuan visual pemilik dan penutupan TASK-059–060.
- [ENVIRONMENT.md](https://github.com/ViDJeagerJaques/davidatha-web/blob/main/docs/development/ENVIRONMENT.md): disposition AUTH dan environment.
- Riwayat koordinasi proyek: pembagian phase, usulan batch, dan laporan lokal pengguna.

Dokumen ini tidak mengklaim audit independen seluruh kode, inventaris dokumen terbaru, atau production readiness. Pembagian batch dan phase 08–10 merupakan usulan koordinasi untuk review pemilik. Status lokal dan hasil eksekusi yang tidak dapat diperiksa langsung mengikuti laporan terakhir. Tidak ada perubahan repository melalui pembuatan file ini.

## 16. Revision history

| Versi | Tanggal | Perubahan |
|---|---|---|
| v0.1.0 | 7 Desember 2026 | Master phase, batch roadmap P0/P1/P2, checkpoint Batch 04A, carry-over dan prosedur handoff |
| v0.1.1 | 7 Desember 2026 | Tutup Batch 04B berdasarkan PR #5, rekonsiliasi kebijakan sesi dan progres, serta siapkan checkpoint Batch 04C. |
| v0.1.2 | 7 Desember 2026 | Tutup Batch 04C berdasarkan PR #6, catat SEC-01–07, migration 0003 lokal, dan siapkan checkpoint Batch 05. |
| v0.1.3 | 8 Desember 2026 | Tutup Batch 05 berdasarkan PR #7 dan CI pascamerge. Catat TASK-059–060 Completed serta gate rilis yang masih terbuka. |
| v0.1.4 | 8 Desember 2026 | Tutup checkpoint TASK-016 pada Batch 06A berdasarkan PR #8 dan CI pascamerge. Pertahankan TASK-017–018 Planned. |
| v0.1.5 | 8 Desember 2026 | Tutup checkpoint TASK-017 pada Batch 06A berdasarkan PR #9 dan CI pascamerge. Pertahankan TASK-018 Planned dan gate integrasi. |
| v0.1.6 | 8 Desember 2026 | Tutup TASK-018 dan Batch 06A berdasarkan PR #10 serta CI pascamerge. Batch 06B dan TASK-019 tetap Planned. |
| v0.1.7 | 8 Desember 2026 | Tutup TASK-019 (cakupan PoC R2 nonproduksi) melalui PR #12, catat gate wajib TASK-020, Batch 06B In Progress. |
