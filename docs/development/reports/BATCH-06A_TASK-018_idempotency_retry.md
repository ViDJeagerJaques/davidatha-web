# Laporan checkpoint Batch 06A — TASK-018 Idempotency & Retry Mutation

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Fase dan tanggal | Phase 07 — Development · 8 Desember 2026, Asia/Seoul |
| Status | **TASK-018 Completed** pada fondasi Shared CMS subset Project teks |
| Branch | `codex/batch-06a-idempotency-retry` → `main` |
| Base | `f5d96ee96d9d8155500b0b0bcc27ed4bc9220356` |
| HEAD yang disetujui | `aa25a805f4713a07bd8e4823318e03e736add302` |
| Squash merge | `517a5024947bd51b451c7c0868d652f77833d817` |
| Pull request | [PR #10](https://github.com/ViDJeagerJaques/davidatha-web/pull/10) |

## 1. Lingkup dan hasil

TASK-018 menutup kebutuhan REV-12 untuk Create Draft, Update Draft, dan mutasi lifecycle Project teks di atas transaksi dan `lock_version` TASK-016 serta lifecycle TASK-017. Pemilik menyetujui skema, scope key, fingerprint, retensi, grant runtime, dan squash merge. GitHub melaporkan PR bebas konflik, Foundation CI lulus sebelum dan sesudah merge, dan tree squash identik dengan HEAD yang disetujui. [Checkpoint TASK-016](BATCH-06A_TASK-016_shared_cms_data_foundation.md) · [Checkpoint TASK-017](BATCH-06A_TASK-017_cms_lifecycle_visibility.md) · [PR #10](https://github.com/ViDJeagerJaques/davidatha-web/pull/10)

## 2. Implementasi dan keamanan

- Migration `0005` menambahkan ledger `cms_mutation_results` dengan PK `(operation, key_digest)` dan indeks waktu. Runtime hanya mendapat SELECT dan INSERT. Ledger menyimpan referensi actor, fingerprint, ID/versi hasil, serta timestamp. Payload mentah, key asli dan credential tetap di luar ledger.
- Scope ditetapkan server dan actor berasal dari sesi FullAdmin. Same-origin dan authorization berjalan sebelum lookup hasil. Fingerprint HMAC-SHA-256 memakai representasi kanonis input, target, versi dan konfirmasi distribusi jika relevan. Timestamp key divalidasi terhadap jam PostgreSQL dengan replay window kurang dari 24 jam dan toleransi masa depan maksimal 5 menit.
- Transaction-scoped lock, PK, mutasi, audit, dan ledger bekerja dalam batas satu transaksi PostgreSQL. Retry identik mengembalikan hasil lama tanpa perubahan versi atau audit kedua. Key yang sama dalam scope yang sama dengan actor, target atau payload valid berbeda menghasilkan conflict. Mutation baru dengan versi stale tetap ditolak.
- Secret HMAC khusus dipisahkan antar-environment dan disamakan antar-instance dalam satu environment. Rotasi bertahap memakai key verifikasi sekunder dan tidak mengubah digest pencarian. Replay yang tidak dapat diverifikasi gagal tertutup. Untuk outcome ambigu, periksa ledger melalui retry eksplisit dengan key dan input yang sama selama masih valid. Jika kedaluwarsa atau state ledger setelah pemulihan belum pasti, cocokkan state dan audit sebelum menentukan tindakan baru.
- Catatan eligible untuk cleanup manual setelah 30 hari. Key kedaluwarsa tetap ditolak setelah catatan dihapus. Operator administratif berizin menangani cleanup sesuai persetujuan TASK-018, dengan verifikasi TASK-057. Retensi audit dan log OD-04 tetap berlaku.

[Migration 0005](../../../drizzle/0005_cms_mutation_results.sql) · [Grant](../../../scripts/cms-runtime-grants.sql) · [Kontrak retry](../../architecture/API.md#task-018--idempotency-dan-rekonsiliasi-mutasi) · [Konfigurasi dan rotasi HMAC](../ENVIRONMENT.md#konfigurasi-idempotency-cms)

## 3. Acceptance criteria dan bukti

| Gate | Hasil |
|---|---|
| REV-12 dan QA-002 | PostgreSQL disposable membuktikan simulasi respons hilang, replay kanonis, reload modul dengan koneksi baru, rotasi secret dan request duplikat paralel. |
| Atomicity dan optimistic concurrency | Rollback FK deferred serta kegagalan audit tidak meninggalkan hasil sukses palsu. Retry tidak menaikkan versi dan tidak menduplikasi audit. Mutation baru dengan versi stale ditolak. |
| Security dan expiry | Key salah atau kedaluwarsa, timestamp terlalu jauh di masa depan, perubahan actor atau payload, replay setelah revocation, dan privilege berlebih diuji. Penghapusan record expired oleh owner fixture tidak membuka kembali replay. |
| Operasi eksternal | Kontrak finalize memakai asset ID dan identitas objek final terverifikasi beserta SHA-256. Kontrak backup memakai backup ID, scope, dan SHA-256 manifest. Restore memerlukan rekonsiliasi dan otorisasi sebelum tindakan lanjutan. Pengujian ini terbatas pada kontrak. |
| Lokal | 21 unit, 11 tes PostgreSQL disposable, dan 9 Playwright lulus. Frozen install, lint, typecheck, build, peer check, audit, pemeriksaan staged diff dan pola credential lulus. |
| GitHub Actions | Foundation CI lulus pada HEAD PR dan squash commit, termasuk unit, integrasi, E2E, build, peer check dan audit. Dua E2E yang dilewati CI lulus secara lokal menggunakan PostgreSQL disposable. [CI PR](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48029364386) · [CI main](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48030866289) |

[Traceability TASK-018](../../architecture/FOUNDATION_MAPPING.md#implementasi-task-018) · [TESTING.md](../../quality/TESTING.md)

## 4. Definition of Done dan keterbatasan

Scope yang disetujui telah terintegrasi pada `main`, acceptance criteria CMS dibuktikan, kontrak eksternal terdokumentasi, dan gate relevan lulus. [MASTER_ROADMAP.md](../MASTER_ROADMAP.md) mencatat TASK-018 Completed. Status Ready for Review pada TASKS.md merupakan snapshot PR.

Transaksi PostgreSQL hanya melindungi efek database CMS. Integrasi R2, backup aktual, restore provider, cleanup produksi, dan rollout HMAC ke lingkungan rilis tetap memerlukan gate dan persetujuan yang berlaku. Migration dan grant tidak diterapkan pada database pemilik atau produksi dalam penutupan ini. File laporan dan roadmap tetap lokal. [Definition of Done](../../product/TASKS.md#9-definition-of-ready-dan-done) · [Penutupan Batch 06A](BATCH-06A_shared_cms_foundation.md)
