# Laporan penutupan Batch 06A — Shared CMS Foundation

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Fase | Phase 07 — Development |
| Checkpoint | 8 Desember 2026, Asia/Seoul |
| Status | **Batch 06A Completed** pada scope fondasi Shared CMS |
| Baseline penutupan | `517a5024947bd51b451c7c0868d652f77833d817` pada `main` |

## 1. Ringkasan eksekutif

Batch 06A membangun fondasi Project teks yang dapat menyimpan Draft dengan pasangan root/subtype yang konsisten, menjalankan lifecycle yang terotorisasi, dan mengulang mutasi dengan key yang sama tanpa menggandakan efek database. TASK-016, TASK-017 dan TASK-018 masing-masing memiliki bukti verifikasi, persetujuan pemilik, squash merge, dan Foundation CI pascamerge yang lulus. Status batch dan task tercatat pada [MASTER_ROADMAP.md](../MASTER_ROADMAP.md).

## 2. Checkpoint, PR, migration dan CI

| Task | Keputusan utama dan status | Squash merge dan bukti |
|---|---|---|
| TASK-016 — Shared CMS Data Foundation | **Completed.** Migration `0004_cms_content_foundation` menambah root, junction dan subset Projects. Constraint FK komposit dan FK balik deferred mewajibkan tepat satu pasangan saat commit. Draft memakai default draft/private, mencakup validasi relasi, transaksi dan optimistic concurrency. | [PR #8](https://github.com/ViDJeagerJaques/davidatha-web/pull/8) · `2b593ca14bb0b74b0a85db31bd0b8f51eb64f59b` · [CI PR](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48015665738) · [CI main](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48016908722) |
| TASK-017 — Lifecycle, Visibility, Preview dan Trash | **Completed.** Schema `0004` dipakai kembali. Grant diperluas pada empat kolom lifecycle. Perubahan mempertahankan pemisahan status/visibility, audit atomik, konfirmasi distribusi eksplisit, preview FullAdmin no-store, dan restore OD-05. | [PR #9](https://github.com/ViDJeagerJaques/davidatha-web/pull/9) · `f5d96ee96d9d8155500b0b0bcc27ed4bc9220356` · [CI PR](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48022439079) · [CI main](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48024602630) |
| TASK-018 — Idempotency dan Retry Mutation | **Completed.** Migration `0005_cms_mutation_results` menambah ledger dengan hasil minimal dan transaction-scoped lock. Replay CMS diuji. Identitas finalize, backup dan larangan blind retry restore diverifikasi sebagai kontrak. | [PR #10](https://github.com/ViDJeagerJaques/davidatha-web/pull/10) · `517a5024947bd51b451c7c0868d652f77833d817` · [CI PR](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48029364386) · [CI main](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48030866289) |

Migration `0004` dan `0005` serta grants diuji pada PostgreSQL disposable. Tidak ada perubahan schema atau grant pada database pemilik atau produksi saat penutupan. [Migration 0004](../../../drizzle/0004_cms_content_foundation.sql) · [Migration 0005](../../../drizzle/0005_cms_mutation_results.sql) · [Grant runtime](../../../scripts/cms-runtime-grants.sql)

## 3. Keputusan teknis yang disetujui

- **Fondasi Project teks.** Root bersama menyimpan identitas, policy state dan versi. Subset Project menyimpan ID, summary dan contribution, dengan title pada root. Taxonomy memakai FK, constraint unik dan validasi domain/ancestry. Draft dapat belum lengkap. Perluasan subtype memerlukan constraint pasangan sesuai kind.
- **Lifecycle dan visibilitas.** Publish, archive, reopen, Trash dan restore mengikuti state machine P0. Restore mengembalikan Draft dengan visibility lama sesuai OD-05. Publikasi ulang memerlukan tindakan baru. Scheduled Publish tetap P2. Public lookup memisahkan direct dari discovery dan memakai DTO field allowlist. Preview admin bersifat no-store. Hak distribusi Project teks dikonfirmasi secara eksplisit dan terikat pada target, versi, tindakan, visibility tujuan, actor dan waktu di audit.
- **Idempotency CMS.** Key bertimestamp dan UUID terikat pada scope operasi yang ditetapkan server. Fingerprint HMAC-SHA-256 menggunakan serialisasi kanonis. PK ledger dan advisory lock mencegah efek ganda pada key/scope yang sama. Replay berlaku kurang dari 24 jam dengan toleransi waktu masa depan maksimal 5 menit. Cleanup manual eligible setelah 30 hari dan key expired tetap ditolak setelah cleanup.
- **Efek eksternal.** Finalize ditelusuri dengan asset ID, identitas objek final dan SHA-256. Backup ditelusuri melalui backup ID, scope dan SHA-256 manifest. Outcome ambigu memerlukan rekonsiliasi. Restore tidak memakai blind retry. Integrasi provider tetap memiliki gate tersendiri. [Kontrak API](../../architecture/API.md#task-018--idempotency-dan-rekonsiliasi-mutasi)

## 4. Security boundaries dan runtime privilege

Guard FullAdmin memeriksa sesi dan MFA sebelum mutation atau preview, termasuk replay. Same-origin berlaku pada mutasi. Jalur publik memakai policy visitor dan proyeksi eksplisit. Ledger tidak memuat payload mentah, key asli, token atau credential. Perubahan bisnis, audit dan ledger CMS berada di satu transaksi PostgreSQL.

Migration owner terpisah dari runtime. Root/subtype dan junction hanya menerima DML yang diperlukan, termasuk UPDATE terbatas pada kolom status, visibility dan timestamp terkait. Ledger hanya menerima SELECT dan INSERT. Runtime tidak mendapat hak DDL, TEMP, TRUNCATE, perubahan trigger, bypass constraint, maupun UPDATE/DELETE ledger. Secret HMAC khusus disimpan di konfigurasi server, stabil lintas instance dan dirotasi melalui overlap key verifikasi. [Grant runtime](../../../scripts/cms-runtime-grants.sql) · [Prosedur HMAC dan rotasi](../ENVIRONMENT.md#konfigurasi-idempotency-cms)

## 5. Acceptance criteria dan Definition of Done

| Gate | Bukti dan batas |
|---|---|
| TASK-016 · REV-02, QA-001, ST-16 | PostgreSQL disposable menolak orphan, wrong dan duplicate subtype, rollback transaksi gagal, menjaga concurrency dan menerima Draft valid yang belum lengkap. FR-003/096 dan NFR-012 terbukti pada fondasi. |
| TASK-017 · QA-010, OD-05 | Lifecycle, FullAdmin, preview no-store dan penarikan hasil publik diverifikasi. Draft setelah restore mempertahankan visibility, tanpa auto publish. FR-077/078/082/083/097–104 mengikuti batas subset Project teks. |
| TASK-018 · REV-12, QA-002 | Replay setelah respons hilang, concurrency, rollback, expiry, rotasi dan revocation diverifikasi. Version conflict dan audit tunggal dipertahankan. Finalize, backup dan restore masih pada level kontrak. |
| Definition of Done batch | Scope fondasi disetujui, bukti dan batas AC dicatat, ketiga PR terintegrasi, dan Foundation CI pascamerge lulus. Scope batch selesai di development. |

[Mapping fondasi](../../architecture/FOUNDATION_MAPPING.md#implementasi-task-018) · [Definition of Done](../../product/TASKS.md#9-definition-of-ready-dan-done)

## 6. Carry-over dan keterbatasan

- Integrasi R2 staging/final, media dan lisensi, preview UI, search, sitemap dan cache invalidation tetap terbuka. CMS UI lengkap, modul Project lengkap, dan validator domain lain mengikuti task masing-masing.
- Backup aktual, disaster recovery, cleanup produksi, dan gate verifikasi TASK-057 tetap terbuka. Pertahankan OD-04 untuk retensi dan OD-05 untuk restore, serta prosedur rotasi HMAC dan rekonsiliasi outcome ambigu.
- Gate rilis sebelumnya tetap berlaku, termasuk first paint cold/warm, CSP produksi, performance budget, ESLint EOL serta evaluasi branch protection. Persetujuan deployment dan penerapan migration/grant pada lingkungan pemilik tetap terpisah. [Carry-over roadmap](../MASTER_ROADMAP.md#11-carry-over-dan-keputusan-berikutnya) · [Penutupan Batch 05](BATCH-05_design_foundation.md#15-carry-over-menuju-rilis-p0)

## 7. Dependency readiness menuju Batch 06B

Batch 06A menyediakan fondasi CMS dan kontrak finalize. Dependency formal TASK-019, yaitu TASK-005, TASK-006 dan TASK-013, tercatat Completed. TASK-019 tetap memerlukan persetujuan scope dan pemeriksaan Definition of Ready untuk target nonproduksi, isolasi staging/final, serta batas biaya. TASK-020 sudah memiliki TASK-016 dan TASK-018, dan masih bergantung pada hasil TASK-019. Batch 06B dan TASK-019 belum dimulai. [TASK-019](../../product/TASKS.md#task-019--verifikasi-r2-stagingfinal) · [TASK-020](../../product/TASKS.md#task-020--media-upload-dan-distribusi-privat)

## 8. Laporan checkpoint lokal

- [TASK-016 — Shared CMS Data Foundation](BATCH-06A_TASK-016_shared_cms_data_foundation.md)
- [TASK-017 — CMS Lifecycle & Visibility](BATCH-06A_TASK-017_cms_lifecycle_visibility.md)
- [TASK-018 — Idempotency & Retry Mutation](BATCH-06A_TASK-018_idempotency_retry.md)
