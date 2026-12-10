# Laporan penutupan checkpoint Batch 06A — TASK-017 CMS Lifecycle & Visibility

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Fase | Phase 07 — Development |
| Checkpoint | 8 Desember 2026, Asia/Seoul |
| Task | TASK-017 — Lifecycle, visibility, preview dan Trash |
| Branch | `codex/batch-06a-cms-lifecycle` → `main` |
| Base | `2b593ca14bb0b74b0a85db31bd0b8f51eb64f59b` |
| HEAD yang disetujui | `f60fecf1559a5d56a9f5fac1d17e8aebeab9f693` |
| Squash merge commit | `f5d96ee96d9d8155500b0b0bcc27ed4bc9220356` |
| Pull request | [PR #9](https://github.com/ViDJeagerJaques/davidatha-web/pull/9) |
| Disposition | TASK-017 Completed untuk scope fondasi Project teks. Batch 06A tetap In Progress. |

## 1. Ringkasan eksekutif

TASK-017 menambahkan lifecycle Project teks, kebijakan pembacaan publik, preview FullAdmin, Trash dan restore di atas fondasi TASK-016. Pemilik menyetujui perubahan grant, mekanisme konfirmasi hak distribusi, dan squash merge pada HEAD yang tercatat. PR #9 bebas konflik, dipindahkan dari Draft ke Ready for Review, lalu di-squash merge setelah Foundation CI lulus. Tree squash identik dengan HEAD yang disetujui dan Foundation CI pascamerge lulus. [PR #9](https://github.com/ViDJeagerJaques/davidatha-web/pull/9) · [CI main](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48024602630)

## 2. Scope dan dependency

TASK-016 menyediakan schema, integritas root/subtype, penulisan Draft, taxonomy, dan `lock_version`. TASK-017 menambahkan fondasi lifecycle untuk subset Project teks dengan memakai kembali guard FullAdmin, validasi same-origin dan role runtime terpisah. UI CMS, penulisan media, dan integrasi publik lintas modul mengikuti task terkait. [Checkpoint TASK-016](BATCH-06A_TASK-016_shared_cms_data_foundation.md#2-tujuan-scope-dan-dependency) · [TASKS.md](../../product/TASKS.md#task-017--lifecycle-visibility-preview-dan-trash)

## 3. Implementasi dan keputusan teknis

| Tindakan | Transisi dan efek |
|---|---|
| Publish | Draft → Published. Validasi judul, ringkasan, kontribusi, root/subtype, taxonomy, versi dan konfirmasi distribusi. Tetapkan `published_at`. |
| Archive dan Reopen | Published → Archived → Draft. Archive menutup lookup publik. Reopen mengosongkan `published_at`. |
| Trash | Draft, Published, Archived atau Scheduled existing → Trash. Tetapkan `trashed_at`, pertahankan subtype, relasi dan visibility. |
| Restore | Trash → Draft. Validasi relasi, pertahankan visibility lama, kosongkan `trashed_at` dan `published_at`. Publikasi ulang memerlukan tindakan dan konfirmasi baru sesuai OD-05. |
| Visibility | Perubahan pada Draft, Published atau Archived mempertahankan status. Pelebaran pada Published memerlukan konfirmasi dan validasi. Pembatasan berlaku pada lookup publik setelah commit. |

- Publish dan pelebaran visibility pada Published menerima konfirmasi eksplisit. ID, versi awal, tindakan dan visibility tujuan harus cocok. Audit atomik mencatat actor dari sesi server, waktu dari database, serta versi awal dan hasil. Perubahan material melalui jalur Draft menaikkan versi sehingga konfirmasi lama ditolak.
- Lookup berbasis slug memfilter status dan visibility sebelum membentuk DTO. Published/Public memenuhi policy publik. Published/Unlisted hanya dapat diakses melalui lookup langsung. Private dan status non-Published ditolak. DTO publik hanya memuat kind, slug, title, summary dan publishedAt.
- Preview terbatas ke FullAdmin untuk Project tersimpan, dengan DTO admin terbatas dan respons `private, no-store`. Preview tidak mengubah status atau visibility.
- Runtime mendapat UPDATE pada `publication_status`, `visibility`, `published_at` dan `trashed_at`. `lock_version` dan `updated_at` memakai grant existing. Tidak ada migration schema baru. Grant diverifikasi pada PostgreSQL disposable.

[Kontrak konfirmasi dan DTO](../../architecture/API.md#implementasi-task-017-untuk-subset-project-teks) · [Matriks lifecycle](../../architecture/API.md#matriks-lifecycle-project-p0) · [Service](../../../src/lib/server/cms-lifecycle.ts) · [Grant runtime](../../../scripts/cms-runtime-grants.sql)

## 4. Acceptance criteria dan batas cakupan

| Referensi | Bukti pada scope TASK-017 |
|---|---|
| FR/AC-077, 097, 099 | Draft belum lengkap tersimpan. Publish memerlukan atribut wajib, relasi valid, versi tepat, FullAdmin dan konfirmasi eksplisit. |
| FR/AC-078, 098 | Preview no-store dengan FullAdmin. Sesi anonim dan parsial ditolak. State tidak berubah. |
| FR/AC-082, 101–103 dan OD-05 | Archive dan Trash dikeluarkan dari lookup publik. Relasi gagal memblokir restore. Restore valid kembali Draft dengan visibility lama dan tanpa publikasi ulang. |
| FR/AC-083, 104 | Lookup langsung dan discovery membedakan Published/Public, Published/Unlisted dan Private. Perubahan menjadi Private segera efektif pada lookup yang tidak memakai cache. |
| QA-010 dan bukti keamanan terkait | PostgreSQL disposable menguji restore, privilege, stale write, dua mutasi paralel, penolakan konfirmasi lama dan rollback audit. |

Bukti berlaku untuk fondasi Project teks. Hak media, lisensi yang membutuhkan verifikasi tersendiri, referensi di luar taxonomy, dan kebijakan domain lain memiliki gate integrasi masing-masing. [Jejak TASK-017](../../architecture/FOUNDATION_MAPPING.md#implementasi-bertahap-task-017) · [TESTING.md](../../quality/TESTING.md)

## 5. Hasil pengujian

| Pemeriksaan | Hasil |
|---|---|
| PostgreSQL disposable lokal | 9 tes lulus. Mencakup lifecycle, matriks status/visibility, authorization, audit rollback, concurrency dan least privilege. |
| Regresi lokal | 19 unit dan 9 skenario browser lulus. Tes pengaturan akun awalnya terganggu oleh indikator kompilasi dev dan lulus saat diulang terhadap build lokal. Frozen install, lint, typecheck, build, peer check, audit dan pemeriksaan staged diff lulus. |
| Foundation CI pada HEAD PR | Lulus. 19 unit, 11 integrasi dan 7 E2E lulus. Dua E2E yang dilewati CI lulus secara lokal dengan PostgreSQL disposable. [Run 48022439079](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48022439079) |
| Foundation CI pascamerge | Lulus pada squash SHA. Frozen install, lint, typecheck, unit, migration/grant fixture CI, integrasi, E2E, build, peer check dan audit lulus. [Run 48024602630](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48024602630) |

Database CI dan verifikasi lokal bersifat disposable. Penutupan ini tidak menerapkan grant atau migration pada database pemilik maupun produksi.

## 6. Perubahan file dan histori Git

HEAD PR `f60fecf1559a5d56a9f5fac1d17e8aebeab9f693` mencakup sebelas file. Diff meliputi service lifecycle dan Draft, audit, grant runtime, pengujian integrasi serta fixture authorization, dan dokumentasi API, mapping, task, dan pengujian. Schema Drizzle, migration, serta lockfile dipertahankan. Squash merge dilakukan pada 8 Desember 2026 pukul 17.58 Asia/Seoul. [Daftar perubahan](https://github.com/ViDJeagerJaques/davidatha-web/pull/9/files) · [Squash commit](https://github.com/ViDJeagerJaques/davidatha-web/commit/f5d96ee96d9d8155500b0b0bcc27ed4bc9220356)

Main lokal sinkron dengan `origin/main`. Roadmap, laporan ini, laporan sebelumnya, dan raster asli tetap lokal.

## 7. Carry-over dan batas rilis

- Integrasi media, pemeriksaan lisensi yang relevan, preview UI, search, sitemap, dan cache invalidation termasuk CDN tetap perlu dibuktikan pada surface masing-masing.
- Scheduled Publish tetap P2 sesuai DEC-025. TASK-018 untuk idempotency dan retry mutation tetap Planned.
- Gate sebelumnya tetap berlaku, termasuk first paint cold/warm, CSP produksi, performance budget, ESLint EOL, dan evaluasi branch protection. Penerapan grant atau migration pada lingkungan rilis memerlukan persetujuan tersendiri. [Carry-over roadmap](../MASTER_ROADMAP.md#11-carry-over-dan-keputusan-berikutnya) · [Penutupan Batch 05](BATCH-05_design_foundation.md#15-carry-over-menuju-rilis-p0)

## 8. Definition of Done dan checkpoint berikutnya

**TASK-017 Completed** pada scope fondasi Project teks. Acceptance criteria subset dan keterbatasannya didokumentasikan, pemilik memberi persetujuan untuk HEAD final, perubahan terintegrasi ke `main`, dan Foundation CI pascamerge lulus. Entri Ready for Review di TASKS.md tetap sebagai snapshot PR. Status pascamerge dicatat di roadmap lokal.

**Batch 06A tetap In Progress.** TASK-018 belum dimulai. [Definition of Done](../../product/TASKS.md#9-definition-of-ready-dan-done) · [Checkpoint roadmap](../MASTER_ROADMAP.md#3-checkpoint-eksekusi)
