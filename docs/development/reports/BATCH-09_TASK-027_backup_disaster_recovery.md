# Laporan checkpoint Batch 09 — TASK-027 Backup dan Disaster Recovery Dasar

## Identitas

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Task ID | `TASK-027` (Batch 09 — Maintenance & Recovery Readiness) |
| Fase dan tanggal | Phase 07 — Development · 10 Desember 2026 |
| Status | **Ready for Review** (Menunggu review & persetujuan squash merge pemilik; belum untuk merge) |
| Branch | `codex-independent/task-027-backup-disaster-recovery` → `main` |
| Base (`main`) | `a262ed6c19030c5e76254b190a81a66266714d8f` (`a262ed6`) |
| Kebijakan rujukan | [BACKUP_RESTORE.md](../BACKUP_RESTORE.md) (`TASK-026`, PR #22) |

## Requirement coverage

| Referensi | Implementasi & Bukti | Status |
|---|---|---|
| **FR-074 / AC-074** & **FR-130 / AC-130** | Snapshot konsisten `cutOffAt` tunggal (kunci daftar media `verified` → `pg_dump --format=custom --exclude-table-data=public.session --exclude-table-data=public.verification` → verifikasi silang drift → `AES-256-GCM` + `HKDF-SHA256` + `manifest.json` `v1.0.0` + `manifest.hmac` `HMAC-SHA256` + verifikasi ulang sebelum `verified`), ledger `backup-ledger.jsonl`, dan log `backup-operations.log.jsonl` ([backup-service.ts](../../../src/lib/server/backup-service.ts)) | Terbukti di unit & disposable PostgreSQL |
| **FR-131 / AC-131** & **ST-18** | Verifikasi `manifest.hmac` terlebih dahulu (`fail-closed`), cek versi schema/migration, penolakan path traversal & dekompresi terbatas (`maxDecompressedBytes`), dan penolakan arsip corrupt/HMAC salah/GCM `authTag` salah sebelum mutasi target ([backup-crypto.ts](../../../src/lib/server/backup-crypto.ts)) | Terbukti (`tests/unit/backup-policy.test.ts` & `tests/integration/backup-restore.test.ts`) |
| **QA-011** & **OD-05** | Restore ke target terisolasi membersihkan seluruh `session` dan `verification`, memaksa `website_settings.distribution_hold = { active: true }`, merekonsiliasi `media_usage_buckets` & `cms_mutation_results`, serta mendeteksi `privacyDriftCount` pasca-`cutOffAt` | Terbukti di disposable PostgreSQL |
| **AZT-14** & **REV-29** | Endpoint `/api/admin/backup` dan halaman `/admin/backup` menolak anonim (`401`), sesi parsial (`403 MFA_REQUIRED`), cross-origin (`403 INVALID_ORIGIN`), dan sesi tidak fresh (`403 REAUTH_REQUIRED`), serta mewajibkan `ownerApproved` + `privacyReconciled` sebelum melepas `distribution_hold` ([admin-backup-http.ts](../../../src/lib/server/admin-backup-http.ts)) | Terbukti di integration & E2E (`tests/e2e/admin-backup.spec.ts`) |
| **OD-04** & **NFR-013** | Retensi manual 3 snapshot `verified` (`planManualRetentionCleanup`), deteksi backup terlewat `≤ 24 jam` + eskalasi 2 hari (`detectMissedBackup`), dan drill berwaktu `DR-TIMED-01` | Terbukti di unit & drill sintetis (`815 ms`) |

## Scope

- **Dalam scope:**
  - Modul kriptografi & framing arsip terbatas (`AES-256-GCM`, `HKDF-SHA256`, `HMAC-SHA256` canonical JSON, anti-path-traversal, bounded streaming decompression): [backup-crypto.ts](../../../src/lib/server/backup-crypto.ts).
  - Layanan snapshot `cutOffAt` tunggal, verifikasi fail-closed, restore terisolasi `OD-05`, rekonsiliasi quota/ledger/privasi, ledger eksternal, log eksternal, deteksi terlewat, dan perencana retensi `OD-04`: [backup-service.ts](../../../src/lib/server/backup-service.ts).
  - Audit action backup pada [audit-log.ts](../../../src/lib/server/audit-log.ts).
  - Endpoint & UI admin `ROUTE-076` dengan `REV-29` fresh reauth tanpa tombol restore produksi langsung: [admin-backup-http.ts](../../../src/lib/server/admin-backup-http.ts), [route.ts](../../../src/app/api/admin/backup/route.ts), [page.tsx](../../../src/app/admin/backup/page.tsx), dan [AdminBackupClient.tsx](../../../src/components/admin/AdminBackupClient.tsx).
  - Unit, integration, dan E2E tests: [backup-policy.test.ts](../../../tests/unit/backup-policy.test.ts), [backup-restore.test.ts](../../../tests/integration/backup-restore.test.ts), dan [admin-backup.spec.ts](../../../tests/e2e/admin-backup.spec.ts).
- **Di luar scope:**
  - Migration database baru (tidak diperlukan karena memakai tabel existing `website_settings`, `audit_logs`, `cms_mutation_results`, `media_assets`, `media_usage_buckets`, `session`, `verification`).
  - Dependency npm baru (tidak ada; seluruh kriptografi dan kompresi memakai `node:crypto` dan `node:zlib`).
  - Restore/backup database produksi, bucket R2 produksi, atau Google Drive aktual.

## Approval

- Mengikuti kebijakan `TASK-026` ([BACKUP_RESTORE.md](../BACKUP_RESTORE.md)) yang telah di-merge di `main` (`a262ed6`).
- Tidak ada perubahan schema database, tidak ada dependency baru, dan tidak ada perubahan kontrak API/keamanan di luar cakupan `TASK-027`.

## Implementasi

- **Single Cut-Off & Secret Exclusion:** `createVerifiedBackupSnapshot` mengunci daftar objek `verified` terlebih dahulu, menjalankan `pg_dump --format=custom --exclude-table-data=public.session --exclude-table-data=public.verification`, lalu memverifikasi silang bahwa daftar media tidak berubah selama jendela dump (`CUTOFF_MEDIA_DRIFT` jika berubah).
- **Verify-First Fail-Closed:** `verifyBackupPackage` memverifikasi `manifest.hmac` dengan `BACKUP_MANIFEST_HMAC_KEY` (`timingSafeEqual`) sebelum memercayai checksum atau metadata di `manifest.json`, lalu mendekripsi `AES-256-GCM` dengan batas `maxDecompressedBytes` dan mengecek `SHA-256` dump DB serta setiap objek media.
- **Isolated Restore & Post-`pg_restore` Grants:** `restoreBackupToIsolatedTarget` membersihkan `session` & `verification`, mengaktifkan `distribution_hold = true`, dan merekonsiliasi `media_usage_buckets` (`global:p0_media`) serta `cms_mutation_results`. Dalam drill `pg_restore --clean --no-privileges` lokal, least-privilege runtime grants diterapkan ulang pada database terisolasi setelah restore selesai.

## Pengujian

Seluruh quality gate dijalankan pada checkout sebelum commit dan push:

| Gate | Hasil | Bukti / Catatan |
|---|---|---|
| `pnpm lint` | **PASS** | `0 errors, 0 warnings` |
| `pnpm typecheck` | **PASS** | `next typegen && tsc --noEmit` exit 0 |
| `pnpm test` | **PASS** | `15 passed (15)` test files, `50 passed (50)` tests |
| `pnpm test:integration` (`TASK010_PG_BIN=C:\Program Files\PostgreSQL\19\bin`) | **PASS** (aktif) | `8 passed \| 1 skipped (9)` files, `17 passed \| 2 skipped (19)` tests (`tests/integration/runtime-disposable.test.ts` skipped: 2 tests) |
| `pnpm exec playwright test --workers=1` | **PASS** | `20 passed, 0 failed, 0 skipped` |
| `pnpm build` | **PASS** | `/admin/backup` dan `/api/admin/backup` ter-build |
| `pnpm peers check` | **PASS** | `No peer dependency issues found` |
| `git diff --check` | **PASS** | exit 0 |

### Hasil `DR-TIMED-01` (Drill Terisolasi Sintetis pada PostgreSQL Disposable 19)

| Tahap | Waktu Aktual (Sintetis) | Catatan |
|---|---|---|
| Verifikasi HMAC & dekripsi (`verifyMs`) | `6 ms` | 1 dump `pg_dump --format=custom` + 1 aset PDF sintetis |
| Restore DB terisolasi (`dbRestoreMs`) | `782 ms` | `pg_restore --clean --single-transaction` ke PostgreSQL 19 disposable |
| Restore media terisolasi (`mediaRestoreMs`) | `0 ms` | Adapter penyimpanan sintetis in-memory |
| Rekonsiliasi & `OD-05` (`reconcileMs`) | `27 ms` | Clear `session`/`verification`, force `distribution_hold`, rekonsiliasi quota & ledger |
| **Total otomatis (`totalMs`)** | **`815 ms`** | Belum mencakup transfer R2/Google Drive 2 GB & latensi persetujuan pemilik (`≤ 90 menit`) |

## Review

- Self-review diff terhadap seluruh checklist kontrak dilakukan sebelum push: tidak ada secret/key/DSN yang dicetak ke log atau manifest, tidak ada perubahan file di luar scope, dan `PROGRESS.md` tidak diubah di PR ini.
- Tidak memanggil AI reviewer eksternal; siap untuk review pemilik dan Badouka.

## Operasi

- Tidak ada database permanen, database produksi, maupun bucket R2 produksi yang disentuh.
- Seluruh pengujian memakai PostgreSQL disposable lokal dan storage sintetis terisolasi.

## Merge

- Branch `codex-independent/task-027-backup-disaster-recovery` siap untuk review pada Draft PR menuju `main`; **belum untuk merge** dan **tidak melanjutkan ke `TASK-028`** sebelum persetujuan eksplisit pemilik.

## Residual

1. **Asumsi Checklist Pemilik `TASK-026` Belum Terkonfirmasi:** Ketersediaan ruang kosong Google Drive minimal `7 GB`, akun Google khusus dengan MFA, drive eksternal terenkripsi, dan media offline cadangan key belum dikonfirmasi oleh pemilik di luar repository; drill nonproduksi tidak bergantung pada item tersebut.
2. **Skala Volume & Latensi Manusia pada `DR-TIMED-01`:** Waktu `815 ms` diukur pada dataset sintetis kecil dengan storage in-memory. Transfer penuh hingga `2 GB` dari Google Drive/R2 serta respons persetujuan pemilik (`90 menit` asumsi) masih berada dalam perkiraan RTO `4 jam` yang perlu diverifikasi pada `TASK-028` / uji staging.
3. **Penerapan Ulang Runtime Grants Pasca-`pg_restore --clean`:** Jika `pg_restore --clean --no-privileges` dijalankan pada target terisolasi baru, operator wajib menerapkan ulang skrip runtime grants (`scripts/*-runtime-grants.sql`) setelah restore sebelum aplikasi runtime dijalankan.
4. **Pembaruan `PROGRESS.md`:** Ditunda ke PR penutupan Batch 09 sesuai pola repository agar PR implementasi tetap bersih dari file pelacakan lokal.
