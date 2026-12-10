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
| **FR-131 / AC-131** & **ST-18** | Verifikasi `manifest.hmac` terlebih dahulu (`fail-closed`), cek versi schema/migration, penolakan path traversal & dekompresi terbatas (`BACKUP_MAX_DECOMPRESSED_BYTES` default `2 GiB + 128 MiB`), dan penolakan arsip corrupt/HMAC salah/GCM `authTag` salah sebelum mutasi target ([backup-crypto.ts](../../../src/lib/server/backup-crypto.ts)) | Terbukti (`tests/unit/backup-policy.test.ts` & `tests/integration/backup-restore.test.ts`) |
| **QA-011** & **OD-05** | Restore ke target terisolasi membersihkan seluruh `session` dan `verification`, memaksa `website_settings.distribution_hold = { active: true }`, menerapkan ulang least-privilege runtime grants secara otomatis, merekonsiliasi `media_usage_buckets` & `cms_mutation_results`, serta menghitung `privacyDriftCount` dari `audit_logs` (`cms.lifecycle`) dan `postCutOffPrivacyChanges` | Terbukti di disposable PostgreSQL |
| **AZT-14** & **REV-29** | Endpoint `/api/admin/backup` dan `/api/admin/settings` mengembalikan `401 UNAUTHENTICATED` tanpa cookie sesi (tidak disamarkan `503`), menolak sesi parsial (`403 MFA_REQUIRED`), cross-origin (`403 INVALID_ORIGIN`), sesi tidak fresh (`403 REAUTH_REQUIRED`), dan mewajibkan bukti `audit_logs` `backup.restore_drill` `success` (`409 RESTORE_DRILL_AUDIT_REQUIRED`) + `ownerApproved` + `privacyReconciled` sebelum melepas `distribution_hold` ([admin-backup-http.ts](../../../src/lib/server/admin-backup-http.ts)) | Terbukti di integration & E2E (`tests/e2e/admin-backup.spec.ts`) |
| **OD-04** & **NFR-013** | Retensi manual 3 snapshot `verified` (`planManualRetentionCleanup`), deteksi backup terlewat `≤ 24 jam` + eskalasi 2 hari (`detectMissedBackup`), operator CLI `pnpm backup:op` (`create`/`verify`/`restore-drill`), dan drill berwaktu `DR-TIMED-01` | Terbukti di unit, CLI `verify`, & drill sintetis (`643 ms`) |

## Scope

- **Dalam scope:**
  - Modul kriptografi & framing arsip terbatas (`AES-256-GCM`, `HKDF-SHA256`, `HMAC-SHA256` canonical JSON, anti-path-traversal, `BACKUP_MAX_DECOMPRESSED_BYTES` default `2 GiB + 128 MiB`): [backup-crypto.ts](../../../src/lib/server/backup-crypto.ts).
  - Layanan snapshot `cutOffAt` tunggal, verifikasi fail-closed, restore terisolasi `OD-05` dengan penerapan ulang runtime grants otomatis & perhitungan `privacyDriftCount` dari `audit_logs`, rekonsiliasi quota/ledger/privasi, ledger eksternal, log eksternal, deteksi terlewat, dan perencana retensi `OD-04`: [backup-service.ts](../../../src/lib/server/backup-service.ts).
  - Operator CLI fail-closed (`pnpm backup:op`: `create`, `verify`, `restore-drill` dengan adapter R2 nonproduksi terisolasi `restore-drill/` dan cleanup terverifikasi): [backup-operator.mjs](../../../scripts/backup-operator.mjs), [package.json](../../../package.json), [.env.example](../../../.env.example), dan [BACKUP_RESTORE.md](../BACKUP_RESTORE.md#71-operator-cli--batas-memori-implementasi-task-027).
  - Fix `401` unauthenticated tanpa masker `503` dan audit action backup: [authorization.ts](../../../src/lib/server/authorization.ts), [route.ts](../../../src/app/api/admin/backup/route.ts), [settings route.ts](../../../src/app/api/admin/settings/route.ts), dan [audit-log.ts](../../../src/lib/server/audit-log.ts).
  - Endpoint & UI admin `ROUTE-076` + tautan navigasi admin di `/admin`, `/admin/content`, `/admin/profile`, `/admin/projects`: [admin-backup-http.ts](../../../src/lib/server/admin-backup-http.ts), [page.tsx](../../../src/app/admin/backup/page.tsx), [AdminBackupClient.tsx](../../../src/components/admin/AdminBackupClient.tsx), dan [AdminDashboardClient.tsx](../../../src/components/admin/AdminDashboardClient.tsx).
  - Unit, integration, dan E2E tests: [backup-policy.test.ts](../../../tests/unit/backup-policy.test.ts), [backup-restore.test.ts](../../../tests/integration/backup-restore.test.ts), dan [admin-backup.spec.ts](../../../tests/e2e/admin-backup.spec.ts).
- **Di luar scope:**
  - Migration database baru atau dependency npm baru.
  - Restore/backup database produksi, bucket R2 produksi, atau Google Drive aktual.

## Approval

- Mengikuti kebijakan `TASK-026` ([BACKUP_RESTORE.md](../BACKUP_RESTORE.md)) yang telah di-merge di `main` (`a262ed6`).
- Tidak ada perubahan schema database atau dependency baru.

## Implementasi

- **Fix `401` Unauthenticated (CI E2E):** Ditambahkan `hasSessionCookie` di `authorization.ts` dan pengecekan origin + cookie sebelum `authEnvironment`/`connectDatabase` pada `/api/admin/backup` dan `/api/admin/settings` sehingga caller anonim tanpa cookie selalu menerima `401 UNAUTHENTICATED` (tidak disamarkan `503` saat `BETTER_AUTH_SECRET` belum di-provision di env E2E CI).
- **Operator CLI & Adapter R2 Nyata:** `scripts/backup-operator.mjs` (`pnpm backup:op`) menghubungkan layanan backup ke disk lokal, env keys, dan adapter R2 nonproduksi (`davidatha-dev`/`davidatha-test`) dengan prefix terisolasi `restore-drill/` dan pembersihan terverifikasi (`--cleanup-restore-prefix`).
- **Auto Runtime Grants & Drill Audit Gate:** `restoreBackupToIsolatedTarget` menerima `runtimeGrants` untuk menerapkan ulang seluruh `scripts/*-runtime-grants.sql` secara otomatis pasca-`pg_restore --clean`, dan `approve-promotion` wajib memverifikasi keberadaan `audit_logs` `backup.restore_drill` `success` untuk `backupId` terkait sebelum melepas `distribution_hold`.

## Pengujian

Seluruh quality gate dijalankan pada checkout setelah seluruh perbaikan:

| Gate | Hasil | Bukti / Catatan |
|---|---|---|
| `pnpm lint` | **PASS** | `0 errors, 0 warnings` |
| `pnpm typecheck` | **PASS** | `next typegen && tsc --noEmit` exit 0 |
| `pnpm test` | **PASS** | `15 passed (15)` test files, `51 passed (51)` tests |
| `pnpm test:integration` (`TASK010_PG_BIN=C:\Program Files\PostgreSQL\19\bin`) | **PASS** (aktif) | `8 passed \| 1 skipped (9)` files, `17 passed \| 2 skipped (19)` tests (`tests/integration/runtime-disposable.test.ts` skipped: 2 tests) |
| `pnpm exec playwright test --workers=1` | **PASS** | `20 passed, 0 failed, 0 skipped` |
| `pnpm build` | **PASS** | `/admin/backup` dan `/api/admin/backup` ter-build |
| `pnpm peers check` | **PASS** | `No peer dependency issues found` |
| `git diff --check` | **PASS** | exit 0 |

### Hasil `DR-TIMED-01` (Drill Terisolasi Sintetis pada PostgreSQL Disposable 19)

| Tahap | Waktu Aktual (Sintetis) | Catatan |
|---|---|---|
| Verifikasi HMAC & dekripsi (`verifyMs`) | `6 ms` | 1 dump `pg_dump --format=custom` + 1 aset PDF sintetis |
| Restore DB terisolasi & grants (`dbRestoreMs`) | `612 ms` | `pg_restore --clean --single-transaction` + auto runtime grants |
| Restore media terisolasi (`mediaRestoreMs`) | `0 ms` | Adapter penyimpanan sintetis in-memory |
| Rekonsiliasi & `OD-05` (`reconcileMs`) | `23 ms` | Clear `session`/`verification`, force `distribution_hold`, rekonsiliasi quota, ledger, & `audit_logs` privacy drift |
| **Total otomatis (`totalMs`)** | **`643 ms`** | Belum mencakup transfer R2/Google Drive 2 GB & latensi persetujuan pemilik (`≤ 90 menit`) |

## Review

- Kegagalan CI run #67 (`tests/e2e/admin-backup.spec.ts:5`, 503 vs 401) dan seluruh 8 temuan review telah diperbaiki di branch `codex-independent/task-027-backup-disaster-recovery`.
- `PROGRESS.md` tidak diubah di PR #23.

## Operasi

- Tidak ada database permanen, database produksi, maupun bucket R2 produksi yang disentuh.

## Merge

- Branch `codex-independent/task-027-backup-disaster-recovery` siap untuk review pada Draft PR #23 menuju `main`; **belum untuk merge** dan **tidak melanjutkan ke `TASK-028`** sebelum persetujuan eksplisit pemilik.

## Residual

1. **Asumsi Checklist Pemilik `TASK-026` Belum Terkonfirmasi:** Ketersediaan ruang kosong Google Drive minimal `7 GB`, akun Google khusus dengan MFA, drive eksternal terenkripsi, dan media offline cadangan key belum dikonfirmasi oleh pemilik di luar repository.
2. **Restore Media ke R2 Nyata Belum Diuji dalam Drill Otomatis:** Drill otomatis `tests/integration/backup-restore.test.ts` memakai adapter media in-memory; `scripts/backup-operator.mjs` telah menghubungkan adapter R2 nyata (`davidatha-dev` dengan prefix `restore-drill/` dan cleanup), namun eksekusi drill langsung terhadap R2 `davidatha-dev` tetap menjadi item verifikasi lanjutan (`TASK-028`).
3. **Batas Memori Packing/Unpacking Arsip (`~2 GB`):** `packBackupEntries` dan `decryptBackupArchiveFromFile` saat ini masih merakit buffer payload di memori Node.js sebelum/sesudah streaming `gzip`/`AES-256-GCM`; untuk arsip mendekati `2 GB`, operator memerlukan heap memadai (`--max-old-space-size=4096`). Streaming pack/unpack per-entry penuh dicatat sebagai tindak lanjut konkret.
4. **Skala Volume & Latensi Manusia pada `DR-TIMED-01`:** Waktu `643 ms` diukur pada dataset sintetis kecil; transfer penuh hingga `2 GB` dan latensi persetujuan pemilik (`≤ 90 menit`) tetap berada dalam perkiraan RTO `4 jam` untuk verifikasi lanjutan pada `TASK-028`.
5. **Pembaruan `PROGRESS.md`:** Ditunda ke PR penutupan Batch 09 sesuai pola repository.
