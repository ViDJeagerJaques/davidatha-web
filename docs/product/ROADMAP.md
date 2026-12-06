# ROADMAP.md — Lifecycle

## 1. Document Control

| Atribut | Nilai |
|---|---|
| Lokasi | docs/product/ROADMAP.md |
| Versi | v0.1.4 |
| Tanggal | 4 Desember 2026 |
| Status | Approved with Conditions |
| Persetujuan baseline | 4 Desember 2026 — DEC-024–028 (DEC-A–E); DEC-029 (Ask About Me); detail terbuka dan coverage belum terverifikasi tetap berlaku. |
| Sumber | Master Prompt Phase 03; CONTEXT.md, docs/product/FEATURES.md, docs/product/DECISIONS.md |
| Pemilik persetujuan | Pemilik website |

### Riwayat revisi

 v0.1.0 — 4 Desember 2026 — Penyusunan awal.

 v0.1.1 — 4 Desember 2026 — Remediasi A-06–A-07; detail baru menunggu review pemilik.

 v0.1.2 — 4 Desember 2026 — Owner approval dan baseline freeze DEC-024–028; sinkronisasi bagian terdampak, tanpa promosi coverage.

 v0.1.3 — 4 Desember 2026 — DEC-029: perubahan terarah Ask About Me; riwayat ID dipertahankan, tanpa promosi coverage.

v0.1.4 — 6 Desember 2026 — Exit Phase 06, entry Phase 07 dan scope gate rilis.

## 2. Development Roadmap

### PH-01 — Product Discovery

- Status: Completed.
- Tujuan dan ruang lingkup: Product Discovery; lihat aktivitas dan deliverable berikut.
- Prasyarat/dependensi: Arahan pemilik.
- Entry criteria: Arahan pemilik dan tujuan awal tersedia; tidak ada fase pendahulu.
- Exit criteria: Konsep, cakupan, inventaris fitur dan prioritas disetujui.
- Risiko: perubahan cakupan, ketergantungan atau hasil belum tervalidasi; catat dan selesaikan sebelum melanjutkan.

Mencakup konsep, tujuan, inventaris fitur, seleksi fitur, administrator, dan prioritas produk.

### PH-02 — Information Architecture

- Status: Completed.
- Tujuan dan ruang lingkup: Information Architecture; lihat aktivitas dan deliverable berikut.
- Prasyarat/dependensi: PH-01 memenuhi exit criteria.
- Entry criteria: Konsep, fitur dan prioritas disetujui.
- Exit criteria: Sitemap, URL konseptual, inventaris, taksonomi dan model disetujui.
- Risiko: perubahan cakupan, ketergantungan atau hasil belum tervalidasi; catat dan selesaikan sebelum melanjutkan.

Mencakup:

1. Sitemap.
2. Navigasi.
3. URL dan routing.
4. Hubungan antarhalaman.
5. Inventarisasi konten.
6. Kategori dan tag.
7. Content Model.

### PH-03 — Product Documentation

- Status: Completed with Conditions.
- Tujuan dan ruang lingkup: Product Documentation; lihat aktivitas dan deliverable berikut.
- Prasyarat/dependensi: PH-02 memenuhi exit criteria.
- Entry criteria: Sitemap, navigasi, taksonomi dan model konseptual disetujui.
- Exit criteria: Persetujuan bersyarat diberikan 4 Desember 2026 (DEC-028); gap semantik tercatat di PRD §24 dan wajib ditutup sebelum finalisasi rancangan modul terkait.
- Risiko: perubahan cakupan, ketergantungan atau hasil belum tervalidasi; catat dan selesaikan sebelum melanjutkan.

Deliverable:

- CONTEXT.md.
- FEATURES.md.
- DECISIONS.md.
- ROADMAP.md.
- SITEMAP.md.
- CONTENT.md.
- CONTENT_MODEL.md.
- PRD.md.

### PH-04 — Technical Architecture

- Status: In Progress — Planning.
- Tujuan dan ruang lingkup: Technical Architecture; lihat aktivitas dan deliverable berikut.
- Prasyarat/dependensi: PH-03 memenuhi exit criteria.
- Entry criteria: Baseline Approved with Conditions tersedia; perencanaan boleh dimulai. Gap P0 diprioritaskan; finalisasi desain modul menunggu penutupan gap modul terkait.
- Exit criteria: Keputusan teknis, ERD, API, arsitektur, keamanan dan risiko direview; backlog semantik modul terkait ditutup sesuai DEC-028.
- Risiko: perubahan cakupan, ketergantungan atau hasil belum tervalidasi; catat dan selesaikan sebelum melanjutkan.

Deliverable:

- `docs/architecture/ARCHITECTURE.md`
- `docs/architecture/TECH_STACK.md`
- `docs/architecture/DATABASE.md`
- `docs/architecture/DATA_DICTIONARY.md`
- `docs/architecture/UML.md`
- `docs/architecture/ALGORITHMS.md`
- `docs/architecture/API.md`
- `docs/architecture/INTEGRATIONS.md`
- `docs/architecture/COMPILER.md`
- `docs/architecture/INFRASTRUCTURE.md`
- `docs/security/SECURITY.md`
- `docs/security/AUTHORIZATION.md`
- `docs/security/PRIVACY.md`

Mencakup ERD, UML, algoritma, flowchart, pseudocode, database, API, CMS, FAQ interaktif (DEC-029), integrasi, compiler, keamanan, dan infrastruktur.

Diagram dapat ditempatkan di `docs/diagrams/`.

### PH-05 — Development Preparation

- Status: Not Started.
- Tujuan dan ruang lingkup: Development Preparation; lihat aktivitas dan deliverable berikut.
- Prasyarat/dependensi: PH-04 memenuhi exit criteria.
- Entry criteria: Arsitektur, keamanan dan keputusan teknologi direview.
- Exit criteria: Lingkungan kerja, task breakdown, standar dan panduan agent tersedia.
- Risiko: perubahan cakupan, ketergantungan atau hasil belum tervalidasi; catat dan selesaikan sebelum melanjutkan.

Deliverable:

- `README.md`
- `AGENTS.md`
- `docs/product/TASKS.md`
- `docs/development/CODING_STANDARDS.md`
- `docs/development/GIT_WORKFLOW.md`
- `docs/development/ENVIRONMENT.md`
- `docs/quality/TESTING.md`

### PH-06 — UI/UX Design

- Status: Completed — Design Baseline Approved. FDA-01–13 direkonsiliasi dan kedua spesifikasi v0.2.0 menjadi baseline.
- Tujuan dan ruang lingkup: UI/UX Design; lihat aktivitas dan deliverable berikut.
- Prasyarat/dependensi: PH-05 memenuhi exit criteria.
- Entry criteria: Scope rilis, task breakdown dan standar kerja tersedia.
- Exit criteria: Desain dalam scope rilis disetujui.
- Risiko: perubahan cakupan, ketergantungan atau hasil belum tervalidasi; catat dan selesaikan sebelum melanjutkan.

Deliverable:

- `docs/design/UI_UX.md`
- `docs/design/DESIGN_SYSTEM.md`

Eksplorasi desain dapat dilakukan lebih awal, tetapi keputusan desain harus mengikuti kebutuhan produk.

### PH-07 — Development

- Status: Not Started.
- Tujuan dan ruang lingkup: Development; lihat aktivitas dan deliverable berikut.
- Prasyarat/dependensi: PH-06 memenuhi exit criteria.
- Entry criteria: Baseline desain tersedia. Mulai dari TASK-001 ketika akses dan scope task siap; gate teknis lain mengikuti TASKS.
- Exit criteria: Requirement dalam scope rilis diimplementasikan dan siap diuji.
- Risiko: perubahan cakupan, ketergantungan atau hasil belum tervalidasi; catat dan selesaikan sebelum melanjutkan.

Implementasi berdasarkan prioritas dan dependensi P0, P1, dan P2.

Dokumentasi diperbarui berdasarkan perubahan yang disetujui.

### PH-08 — Quality Assurance

- Status: Not Started.
- Tujuan dan ruang lingkup: Quality Assurance; lihat aktivitas dan deliverable berikut.
- Prasyarat/dependensi: PH-07 memenuhi exit criteria.
- Entry criteria: Implementasi scope rilis tersedia untuk diuji.
- Exit criteria: Pengujian rilis selesai dan temuan material ditangani.
- Risiko: perubahan cakupan, ketergantungan atau hasil belum tervalidasi; catat dan selesaikan sebelum melanjutkan.

Deliverable:

- Pembaruan TESTING.md.
- `docs/quality/BENCHMARK.md`
- `docs/quality/ACCEPTANCE.md`

### PH-09 — Deployment

- Status: Not Started.
- Tujuan dan ruang lingkup: Deployment; lihat aktivitas dan deliverable berikut.
- Prasyarat/dependensi: PH-08 memenuhi exit criteria.
- Entry criteria: Hasil QA dan persetujuan rilis tersedia.
- Exit criteria: Deployment berhasil, akses produksi terverifikasi dan data dummy tidak ada.
- Risiko: perubahan cakupan, ketergantungan atau hasil belum tervalidasi; catat dan selesaikan sebelum melanjutkan.

Deliverable:

- `docs/operations/DEPLOYMENT.md`

### PH-10 — Maintenance

- Status: Not Started.
- Tujuan dan ruang lingkup: Maintenance; lihat aktivitas dan deliverable berikut.
- Prasyarat/dependensi: PH-09 memenuhi exit criteria.
- Entry criteria: Akses produksi dan prosedur pemulihan tersedia.
- Exit criteria: Gate berkala: monitoring, pemeliharaan dan pemulihan berjalan; bukan penyelesaian permanen.
- Risiko: perubahan cakupan, ketergantungan atau hasil belum tervalidasi; catat dan selesaikan sebelum melanjutkan.

Deliverable:

- `docs/operations/BACKUP_RESTORE.md`
- `docs/operations/MAINTENANCE.md`

## 3. Deliverable Matrix dan Documentation Roadmap

| Fase | Artefak |
|---|---|
| PH-01 | Artefak aktivitas sesuai baseline |
| PH-02 | Artefak aktivitas sesuai baseline |
| PH-03 | Delapan dokumen Phase 03 |
| PH-04 | docs/architecture/ARCHITECTURE.md, docs/architecture/TECH_STACK.md, docs/architecture/DATABASE.md, docs/architecture/DATA_DICTIONARY.md, docs/architecture/UML.md, docs/architecture/ALGORITHMS.md, docs/architecture/API.md, docs/architecture/INTEGRATIONS.md, docs/architecture/COMPILER.md, docs/architecture/INFRASTRUCTURE.md, docs/security/SECURITY.md, docs/security/AUTHORIZATION.md, docs/security/PRIVACY.md |
| PH-05 | README.md, AGENTS.md, docs/product/TASKS.md, docs/development/CODING_STANDARDS.md, docs/development/GIT_WORKFLOW.md, docs/development/ENVIRONMENT.md, docs/quality/TESTING.md |
| PH-06 | docs/design/UI_UX.md, docs/design/DESIGN_SYSTEM.md |
| PH-07 | Artefak aktivitas sesuai baseline |
| PH-08 | docs/quality/BENCHMARK.md, docs/quality/ACCEPTANCE.md |
| PH-09 | docs/operations/DEPLOYMENT.md |
| PH-10 | docs/operations/BACKUP_RESTORE.md, docs/operations/MAINTENANCE.md |

## 4. Dependency Matrix

| Fase | Dependensi |
|---|---|
| PH-01 | — |
| PH-02 | PH-01 |
| PH-03 | PH-02 |
| PH-04 | PH-03 |
| PH-05 | PH-04 |
| PH-06 | PH-05 |
| PH-07 | PH-06 |
| PH-08 | PH-07 |
| PH-09 | PH-08 |
| PH-10 | PH-09 |

## 5. Release Strategy

P0 fondasi → P1 perluasan → P2 lanjutan. Fitur P2 bukan syarat rilis awal. Prioritas khusus mengalahkan kelompok. Tidak ada tanggal atau estimasi durasi. Fitur dengan prioritas Pending Review menunggu keputusan.

## 6. Progress Tracking

Phase 01–03 mengikuti persetujuan bersyarat; Phase 04 selesai bersyarat untuk persiapan; dokumen Phase 05 tersedia dengan verifikasi lingkungan, tooling dan readiness terbuka. Phase 06 Completed — Design Baseline Approved. Phase 07–10 Not Started.

## 7. Risks and Mitigation

API tidak tersedia: fallback; biaya melebihi target: review; compiler tidak aman: tunda rilis; konten tidak berizin: jangan publikasi; perubahan cakupan: audit dampak.

## 8. Change Management

Catat perubahan di DECISIONS, evaluasi Feature ID dan requirement terkait, minta persetujuan, perbarui versi sekali per rangkaian.

### Milestone rilis (rekomendasi)

Foundation Release P0 mencakup Workspace, tema/persistensi/reset, SVG dan motion logo, asset picker CMS, TOTP, privasi, konten produksi autentik, serta gate aksesibilitas, payload dan retensi. Core Feature Release: P1 setelah fondasi, dengan QA untuk akademik, moderasi dan fallback. Advanced Feature Releases: P2 secara bertahap setelah dependensi dan keamanan siap; compiler dan Ask About Me tidak memblokir rilis pertama. Desain–development–QA–deployment diulang per rilis. Tidak ada tanggal atau durasi yang ditetapkan.
