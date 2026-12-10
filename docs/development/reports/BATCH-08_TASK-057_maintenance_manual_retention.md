# Laporan checkpoint Phase 08 — TASK-057 Maintenance dan Retensi Manual

## Identitas

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Task ID | `TASK-057` (Phase 08 — QA & Maintenance Readiness) |
| Fase dan tanggal | Phase 08 — Operations · 10 Desember 2026 |
| Status | **Ready for Review** (Menunggu review & persetujuan squash merge pemilik; belum untuk merge, belum memulai `TASK-029` / Phase 09) |
| Branch | `codex-independent/task-057-maintenance-manual-retention` → `main` |
| Base (`main`) | `724215eadbecb3538714778aad77d4726d453e61` (`724215e`, Main CI #74 `48535014407` `success`) |
| Referensi utama | `OD-04`, `OD-05`, `NFR-013`, `NFR-014`, `NFR-016`, [PRIVACY.md](../../security/PRIVACY.md), [INFRASTRUCTURE.md](../../architecture/INFRASTRUCTURE.md), [BACKUP_RESTORE.md](../BACKUP_RESTORE.md) |

## 1. Ringkasan Implementasi (Read-Only Dry-Run `OD-04`)

1. **Planner Dry-Run Read-Only ([maintenance-retention.ts](../../../src/lib/server/maintenance-retention.ts)):**
   - Mengimplementasikan `runMaintenanceDryRun`, `evaluateTrashRetentionDryRun`, `evaluateMediaRetentionDryRun`, dan `assertLogsRedacted` tanpa `DELETE`/`UPDATE` dan tanpa cron otomatis.
   - Memvalidasi lingkungan nonproduksi (`validateEnvironment` menolak `VERCEL_ENV` & `production`), memeriksa referensi lintas tabel (`content_media`, `projects.cover_media_id`, `profile_certificates.evidence_id`, `profiles.cv_media_id`), dan bersikap **fail-closed** bila state ambigu (mis. `trashed_at` null, `pending` sudah punya `object_key`, atau `orphan` masih direferensikan).
2. **Operator CLI Dry-Run ([maintenance-dry-run.mjs](../../../scripts/maintenance-dry-run.mjs), `pnpm maintenance:dry-run`):**
   - Menjalankan `runMaintenanceDryRun` terhadap target nonproduksi lokal/disposable (`destructiveActionsExecuted: 0`), membaca `manifest.json`, `backup-ledger.jsonl`, dan `backup-operations.log.jsonl`, serta memverifikasi tidak ada pola secret/DSN di log.

## 2. Checklist Operasional Resmi `OD-04` (9 Area)

| # | Area | Kebijakan Resmi (`OD-04` / `OD-05` / `PRIVACY.md`) | Aturan Eksekusi Manual & Fail-Closed |
|---|---|---|---|
| 1 | **Trash** | Retensi `30 hari` sebelum eligible dihapus permanen; restore (`OD-05`) kembali ke `draft` dengan mempertahankan `visibility` lama. | Eligibility Trash hanya ditentukan oleh umur `trashed_at >= 30 hari` (`referenceCount` hanya informatif). Purge konten Trash **tidak** otomatis menghapus medianya; media yang kehilangan seluruh referensi akan menjadi orphan dan mengikuti aturan `7 hari`. Bila `trashed_at` null -> tolak fail-closed. |
| 2 | **Orphan media** | Retensi `7 hari` setelah dependency check. | Cek `referenceCount === 0` di 4 tabel (`content_media`, `projects.cover_media_id`, `profile_certificates.evidence_id`, `profiles.cv_media_id`) + umur `updated_at >= 7 hari` baik pada dry-run maupun `reconcileAndCleanupOrphanMedia` (`FOR UPDATE SKIP LOCKED`). Aset `verified` tanpa referensi ditandai `VERIFIED_UNREFERENCED_REVIEW` (`eligible: false`) untuk konfirmasi manual operator. |
| 3 | **Failed staging** | Retensi `24 jam` atau setelah `grant_expires_at` berakhir, mana yang lebih lama. | Hanya eligible bila `referenceCount === 0`, `object_key IS NULL`, dan `now > max(created_at + 24h, grant_expires_at)`. Partial failure (`object_key` sudah terisi) -> fail-closed & dilaporkan. |
| 4 | **Log & Ledger** | Log operasional (`backup-ledger.jsonl`, `backup-operations.log.jsonl`) `30 hari`; `audit_logs` `90 hari`; ledger `cms_mutation_results` `30 hari`. | Kedua log operasional dan ledger diperiksa `assertLogsRedacted` (mendeteksi `postgresql://`, `BACKUP_ENCRYPTION_KEY`, `R2_SECRET_ACCESS_KEY`, `R2_ACCESS_KEY_ID`, `BETTER_AUTH_SECRET`, dan `X-Amz-Signature`). **Justifikasi ledger:** retensi `cms_mutation_results` (`30 hari`) dipinjam dari jendela log operasional karena tabel resmi [PRIVACY.md](../../security/PRIVACY.md) tidak mencantumkannya, dan memerlukan konfirmasi pemilik. |
| 5 | **Feedback** | Review penghapusan setelah `90 hari` setelah selesai ditangani ([PRIVACY.md](../../security/PRIVACY.md)). | Fitur feedback/guestbook merupakan P1 (`activeInP0: false`); belum ada tabel feedback di skema P0. |
| 6 | **Backup** | Pertahankan `3` snapshot `verified` terakhir (`n`, `n-1`, `n-2`). | `planManualRetentionCleanup` mengabaikan snapshot gagal/parsial dan **tidak pernah** menandai snapshot valid eligible sebelum `3` pengganti `verified` tersedia. |
| 7 | **Dependency check** | Evaluasi tanpa perubahan dependency tanpa approval (`DEV-07`). | `pnpm peers check` bersih; `pnpm audit` bersih di CI; `eslint@9.39.5` (EOL Okt 2026) dipertahankan sampai `eslint-config-next` mendukung ESLint 10. |
| 8 | **Restore cadence** | Verifikasi ulang `3` snapshot aktif `1×/bulan`, uji pemulihan kunci per triwulan, dan drill restore R2 nonprod berkala. | Drill berikutnya memakai `scripts/backup-operator.mjs restore-drill --restore-prefix=restore-drill/... --cleanup-restore-prefix=true` pada `davidatha-dev`. |
| 9 | **Monitoring budget** | Target `Rp0` di luar domain: Vercel Hobby (`100 GB` bandwidth), Neon Free (`0,5 GB` storage / `191,9` compute hours), Cloudflare R2 (`10 GB` storage, `1 jt` Class A, `10 jt` Class B; batas aplikasi P0 `2 GB`). | Cek dashboard manual mingguan/bulanan; **escalation trigger pada `80%` kuota** (bekukan upload/rilis sementara & audit trafik). |

### Batas Observability Provider & Residual Cost Risk

- Tier gratis provider (**Vercel Hobby**, **Neon Free**, **Cloudflare R2 Standard**) **tidak menyediakan hard spending cap otomatis dari sisi aplikasi** untuk request publik masuk atau retry klien eksternal terhadap presigned URL.
- **Target `Rp0` adalah target operasional, bukan jaminan bebas tagihan.** Apabila batas kuota `80%` terlampaui, pemilik wajib melakukan intervensi manual di dashboard provider atau mengaktifkan `distribution_hold = true`.

## 3. Bukti Dry-Run Terisolasi ([maintenance-dry-run.test.ts](../../../tests/integration/maintenance-dry-run.test.ts))

Pengujian pada PostgreSQL 19 disposable dengan role `runtime` membuktikan:
- `destructiveActionsExecuted === 0` dan jumlah baris `media_assets` (`8`) serta `content_items` (`3`) tetap identik sebelum & sesudah dry-run.
- Media `verified` yang direferensikan (`IN_USE_REFERENCED`) dan media `orphan` yang masih direferensikan (`ORPHAN_STILL_REFERENCED_FAIL_CLOSED`) **tidak terpilih** sebagai kandidat hapus; media `verified` tanpa referensi (`VERIFIED_UNREFERENCED_REVIEW`) muncul sebagai kandidat tinjauan manual (`eligible: false`) dengan `ageDays` informatif.
- `reconcileAndCleanupOrphanMedia` menegakkan gate umur `7 hari` dari `updated_at` dan pengecekan 4 tabel referensi: orphan `< 7 hari` dan orphan ter-referensi tidak dihapus dari R2, sedangkan orphan `>= 7 hari` tanpa referensi dibersihkan (`cleanedCount: 1`).
- Staging `pending` dengan `object_key` terisi ditolak fail-closed (`STAGING_AMBIGUOUS_FINAL_KEY_FAIL_CLOSED`); hanya staging kedaluwarsa (`>= 24 jam` & grant berakhir) dan orphan tak-direferensikan `>= 7 hari` yang ditandai eligible.
- `planManualRetentionCleanup` mempertahankan `3` snapshot `verified` terbaru (`b4`, `b3`, `b2`), mengabaikan snapshot parsial (`b5-partial`), dan hanya menandai `b1` eligible.
- `quotaReconciliation.consistent === true` (`usedBytes: 2800`, `reservedBytes: 1050`) dan `operationalLogsRedacted === true` (serta mendeteksi `X-Amz-Signature` pada `backup-ledger.jsonl` sebagai `false`).
- CLI `scripts/maintenance-dry-run.mjs` berjalan bersih dengan role `runtime` dan `--allow-disposable=true`.
- Perbaikan Ronde 2:
  1. **FK-safe cleanup ([maintenance-dry-run.test.ts](../../../tests/integration/maintenance-dry-run.test.ts)):** `beforeAll` dan `afterAll` menghapus `profile_certificates`, `profile_social_links`, `profile_contact_methods`, `profiles`, dan `now_activities` sebelum `project_technologies`, `repository_references`, `projects`, `content_media`, dan `content_items` agar aman terhadap FK `profiles_matching_root_fk` ketika test lain meninggalkan baris `profiles`.
  2. **Keselarasan kontrak 7 hari & grant pada test PoC ([media-regression.test.ts](../../../tests/poc/media-regression.test.ts), [media-distribution.test.ts](../../../tests/poc/media-distribution.test.ts)):** menambahkan `scripts/profile-runtime-grants.sql` dan `scripts/project-runtime-grants.sql` pada setup fixture (karena `reconcileAndCleanupOrphanMedia` memeriksa `projects`, `profile_certificates`, dan `profiles`), memverifikasi orphan 0 hari (`now = expiredAt`/`future`) tidak dibersihkan (`cleanedCount === 0`), dan meneruskan `now + 8 hari` untuk skenario pembersihan orphan.

## 4. Quality Gates Lokal

| Gate | Perintah | Hasil |
|---|---|---|
| Lint | `pnpm lint` | **PASS** (`0 errors, 0 warnings`) |
| Typecheck | `pnpm typecheck` | **PASS** (exit 0) |
| Unit Tests | `pnpm test` | **PASS** — `16 passed (16)` files, `54 passed (54)` tests (termasuk `tests/unit/maintenance-retention.test.ts`) |
| Integration Tests | `pnpm test:integration` (`TASK010_PG_BIN=C:\Program Files\PostgreSQL\19\bin`) | **PASS** (aktif) — `10 passed \| 1 skipped (11)` files, `19 passed \| 2 skipped (21)` tests (`runtime-disposable.test.ts` skipped: 2) |
| PoC Media Tests | `pnpm exec vitest run tests/poc/media-regression.test.ts tests/poc/media-distribution.test.ts` | **PASS** — `2 passed (2)` files, `2 passed (2)` tests (menguji kontrak 7 hari & R2 nonprod `davidatha-dev`) |
| E2E Tests | `pnpm exec playwright test --workers=1` | **PASS** — `22 passed, 0 failed, 0 skipped` |
| Build | `pnpm build` | **PASS** (exit 0) |
| Peer Dependencies | `pnpm peers check` | **PASS** (`No peer dependency issues found`) |
| Diff & Link Check | `git diff --check` & link/anchor check | **PASS** (`LINK_CHECK_OK`) |

## 5. Residual & Batas Operasi

1. Seluruh tindakan destruktif (penghapusan permanen Trash, penghapusan objek orphan R2, penghapusan snapshot lama, atau cleanup di produksi) **membutuhkan persetujuan eksplisit pemilik** dan **tidak dieksekusi** dalam `TASK-057`.
2. Evaluasi dashboard provider produksi aktual (Vercel Hobby, Neon Free, Cloudflare R2) tetap menjadi gate `TASK-029` (Phase 09).
