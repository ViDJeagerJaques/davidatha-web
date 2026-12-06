# DECISIONS.md — Catatan keputusan

## 1. Document Control

| Atribut | Nilai |
|---|---|
| Lokasi | docs/product/DECISIONS.md |
| Versi | v0.1.4 |
| Tanggal | 4 Desember 2026 |
| Status | Approved with Conditions |
| Persetujuan baseline | 4 Desember 2026 — DEC-024–028 (DEC-A–E); DEC-029 (Ask About Me); detail terbuka dan coverage belum terverifikasi tetap berlaku. |
| Sumber | Master Prompt Phase 03; CONTEXT.md, docs/product/FEATURES.md |
| Pemilik persetujuan | Pemilik website |

### Riwayat revisi

 v0.1.0 — 4 Desember 2026 — Penyusunan awal.

 v0.1.1 — 4 Desember 2026 — Remediasi A-04–A-05; detail baru menunggu review pemilik.

 v0.1.2 — 4 Desember 2026 — Owner approval dan baseline freeze DEC-024–028; sinkronisasi bagian terdampak, tanpa promosi coverage.

 v0.1.3 — 4 Desember 2026 — DEC-029: perubahan terarah Ask About Me; riwayat ID dipertahankan, tanpa promosi coverage.

v0.1.4 — 6 Desember 2026 — DEC-030–034 dan register FDA-01–13.

## 2. Decision Records

### DEC-001 — Identitas dan autentisitas

- Kategori: Product-wide Decision.
- Status: Accepted.
- Konteks dan keputusan: Platform pribadi, karya nyata, kontribusi tim dan AI proporsional; teknologi bukan klaim keterampilan.
- Alasan: Menjaga identitas berdasarkan karya nyata. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Klaim kontribusi dan kemampuan perlu bukti.
- Feature ID: Lintas produk; tidak spesifik fitur.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.1–2.

### DEC-002 — Akses publik dan admin tunggal

- Kategori: Product-wide Decision.
- Status: Accepted.
- Konteks dan keputusan: Tanpa akun pengunjung; satu administrator, CMS tanpa deployment ulang.
- Alasan: Website milik pribadi tidak memerlukan akun pengunjung atau banyak pengelola. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Akses admin wajib terpisah dari publik.
- Feature ID: FEAT-002, FEAT-003.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.3, B.7.

### DEC-003 — Navigasi dan konsolidasi

- Kategori: Domain-specific Decision.
- Status: Accepted.
- Konteks dan keputusan: Tujuh menu, 30 entri; Courses, Media Collection, Technical Overview digabung; Public Roadmap di Personal; tanpa Tools.
- Alasan: Mengurangi pemisahan informasi terkait, termasuk tugas dari mata kuliahnya. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Karya akademik dapat dirujuk tanpa salinan.
- Feature ID: FEAT-008, FEAT-009, FEAT-010, FEAT-011, FEAT-012, FEAT-013, FEAT-014, FEAT-015, FEAT-016, FEAT-017, FEAT-018, FEAT-019, FEAT-020, FEAT-021, FEAT-022, FEAT-023, FEAT-024, FEAT-025, FEAT-026, FEAT-027, FEAT-028, FEAT-029, FEAT-030, FEAT-031, FEAT-032, FEAT-033, FEAT-034, FEAT-035, FEAT-036, FEAT-037.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.4.

### DEC-004 — Fitur lanjutan

- Kategori: Domain-specific Decision.
- Status: Accepted.
- Konteks dan keputusan: 25 fitur lanjutan dipertahankan tanpa duplikasi; P2 bukan syarat rilis awal. Cakupan FEAT-040 diperbarui oleh DEC-029.
- Alasan: Mempertahankan inventaris fitur yang disepakati tanpa mewajibkan P2 pada rilis awal. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Fitur lanjutan dapat ditunda.
- Feature ID: FEAT-038, FEAT-039, FEAT-040, FEAT-041, FEAT-042, FEAT-043, FEAT-044, FEAT-045, FEAT-046, FEAT-047, FEAT-048, FEAT-049, FEAT-050, FEAT-051, FEAT-052, FEAT-053, FEAT-054, FEAT-055, FEAT-056, FEAT-057, FEAT-058, FEAT-059.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.5, B.10.

### DEC-005 — GPA Calculator

- Kategori: Domain-specific Decision.
- Status: Accepted.
- Konteks dan keputusan: Hanya alat IPK dan compiler; aturan kampus diverifikasi; data lokal terpisah dari transkrip.
- Alasan: Memberi alat akademik publik tanpa membuka transkrip pemilik. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Kalkulator harus menggunakan konfigurasi terverifikasi.
- Feature ID: FEAT-021.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.6.

### DEC-006 — Online Compiler

- Kategori: Domain-specific Decision.
- Status: Accepted.
- Konteks dan keputusan: Cakupan editor dan eksekusi terisolasi; bahasa final dan batas TBD Phase 04.
- Alasan: Memberi alat belajar kode tanpa membuka infrastruktur. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Compiler harus terisolasi sebelum diaktifkan.
- Feature ID: FEAT-035.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.6.

### DEC-007 — Administrator dan CMS

- Kategori: Domain-specific Decision.
- Status: Accepted.
- Konteks dan keputusan: 15 kelompok dan 13 kemampuan; tidak ada role tambahan.
- Alasan: Memungkinkan pemilik memperbarui isi tanpa deployment. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: CMS memerlukan akses admin dan validasi publikasi.
- Feature ID: FEAT-002, FEAT-003, FEAT-060, FEAT-061, FEAT-062, FEAT-063, FEAT-064, FEAT-065, FEAT-066, FEAT-067, FEAT-068, FEAT-069, FEAT-070, FEAT-071, FEAT-072, FEAT-073, FEAT-074, FEAT-075, FEAT-076, FEAT-077, FEAT-078, FEAT-079, FEAT-080, FEAT-081, FEAT-082, FEAT-083, FEAT-084, FEAT-085, FEAT-086, FEAT-087, FEAT-088, FEAT-089, FEAT-090.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.7.

### DEC-008 — Integrasi dan fallback

- Kategori: Domain-specific Decision.
- Status: Accepted.
- Konteks dan keputusan: Enam integrasi dicatat pada baseline awal B.8; DEC-029 menggantikan bagian AI Provider saja, sehingga lima integrasi tetap aktif. Hasil aktual, fungsi utama tidak tergantung API.
- Alasan: Mengurangi ketergantungan terhadap layanan luar. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Data manual tetap dapat dipakai dengan label sumber.
- Feature ID: FEAT-041, FEAT-042, FEAT-046, FEAT-047, FEAT-072, FEAT-088, FEAT-089.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.8.

### DEC-009 — Media dan favorit

- Kategori: Domain-specific Decision.
- Status: Accepted.
- Konteks dan keputusan: Anime, manga, film; koleksi favorit dapat diurutkan dan jumlah dinamis.
- Alasan: Mengelompokkan koleksi dengan jumlah favorit fleksibel. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Urutan koleksi tidak dikunci pada tiga item.
- Feature ID: FEAT-025.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.9.

### DEC-010 — Prioritas

- Kategori: Product-wide Decision.
- Status: Accepted.
- Konteks dan keputusan: P0 fondasi, P1 pengembangan utama, P2 lanjutan; prioritas khusus mengalahkan kelompok.
- Alasan: Memisahkan fondasi dari pengembangan lanjutan. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Rilis pertama tidak menunggu P2.
- Feature ID: FEAT-001, FEAT-002, FEAT-003, FEAT-004, FEAT-005, FEAT-006, FEAT-007, FEAT-008, FEAT-009, FEAT-010, FEAT-011, FEAT-012, FEAT-013, FEAT-014, FEAT-015, FEAT-016, FEAT-017, FEAT-018, FEAT-019, FEAT-020, FEAT-021, FEAT-022, FEAT-023, FEAT-024, FEAT-025, FEAT-026, FEAT-027, FEAT-028, FEAT-029, FEAT-030, FEAT-031, FEAT-032, FEAT-033, FEAT-034, FEAT-035, FEAT-036, FEAT-037, FEAT-038, FEAT-039, FEAT-040, FEAT-041, FEAT-042, FEAT-043, FEAT-044, FEAT-045, FEAT-046, FEAT-047, FEAT-048, FEAT-049, FEAT-050, FEAT-051, FEAT-052, FEAT-053, FEAT-054, FEAT-055, FEAT-056, FEAT-057, FEAT-058, FEAT-059, FEAT-060, FEAT-061, FEAT-062, FEAT-063, FEAT-064, FEAT-065, FEAT-066, FEAT-067, FEAT-068, FEAT-069, FEAT-070, FEAT-071, FEAT-072, FEAT-073, FEAT-074, FEAT-075, FEAT-076, FEAT-077, FEAT-078, FEAT-079, FEAT-080, FEAT-081, FEAT-082, FEAT-083, FEAT-084, FEAT-085, FEAT-086, FEAT-087, FEAT-088, FEAT-089, FEAT-090.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.10.

### DEC-011 — Fitur dikeluarkan

- Kategori: Product-wide Decision.
- Status: Rejected.
- Konteks dan keputusan: Tidak menghidupkan fitur B.11 sebagai halaman atau alat baru.
- Alasan: Menjaga batas cakupan yang telah dipilih. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Fitur yang dikeluarkan tidak dibuat sebagai menu.
- Feature ID: Lintas produk; tidak spesifik fitur.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.11.

### DEC-012 — Publikasi dan privasi

- Kategori: Product-wide Decision.
- Status: Accepted.
- Konteks dan keputusan: Status publikasi, visibilitas dan status domain terpisah; transkrip privat; unlisted bukan private; larangan bocor; izin distribusi.
- Alasan: Memisahkan publikasi dari hak akses. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Private dan Draft dikecualikan dari semua kanal publik.
- Feature ID: FEAT-001, FEAT-002, FEAT-003, FEAT-004, FEAT-005, FEAT-006, FEAT-007, FEAT-008, FEAT-009, FEAT-010, FEAT-011, FEAT-012, FEAT-013, FEAT-014, FEAT-015, FEAT-016, FEAT-017, FEAT-018, FEAT-019, FEAT-020, FEAT-021, FEAT-022, FEAT-023, FEAT-024, FEAT-025, FEAT-026, FEAT-027, FEAT-028, FEAT-029, FEAT-030, FEAT-031, FEAT-032, FEAT-033, FEAT-034, FEAT-035, FEAT-036, FEAT-037, FEAT-038, FEAT-039, FEAT-040, FEAT-041, FEAT-042, FEAT-043, FEAT-044, FEAT-045, FEAT-046, FEAT-047, FEAT-048, FEAT-049, FEAT-050, FEAT-051, FEAT-052, FEAT-053, FEAT-054, FEAT-055, FEAT-056, FEAT-057, FEAT-058, FEAT-059, FEAT-060, FEAT-061, FEAT-062, FEAT-063, FEAT-064, FEAT-065, FEAT-066, FEAT-067, FEAT-068, FEAT-069, FEAT-070, FEAT-071, FEAT-072, FEAT-073, FEAT-074, FEAT-075, FEAT-076, FEAT-077, FEAT-078, FEAT-079, FEAT-080, FEAT-081, FEAT-082, FEAT-083, FEAT-084, FEAT-085, FEAT-086, FEAT-087, FEAT-088, FEAT-089, FEAT-090.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.12.

### DEC-013 — Moderasi dan feedback

- Kategori: Domain-specific Decision.
- Status: Accepted.
- Konteks dan keputusan: Guestbook harus dimoderasi; feedback dapat privat; kontak pengunjung tidak publik.
- Alasan: Mencegah pesan tidak dimoderasi dan kontak terekspos. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Kiriman menunggu moderasi; kontak tetap terlindungi.
- Feature ID: FEAT-036, FEAT-037, FEAT-068.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.4.

### DEC-014 — Inisialisasi produksi

- Kategori: Product-wide Decision.
- Status: Accepted.
- Konteks dan keputusan: Tidak ada konten pribadi palsu; data operasional sah diperbolehkan.
- Alasan: Menjaga autentisitas produksi. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Produksi kosong kecuali konfigurasi operasional.
- Feature ID: FEAT-001, FEAT-002, FEAT-003, FEAT-004, FEAT-005, FEAT-006, FEAT-007, FEAT-008, FEAT-009, FEAT-010, FEAT-011, FEAT-012, FEAT-013, FEAT-014, FEAT-015, FEAT-016, FEAT-017, FEAT-018, FEAT-019, FEAT-020, FEAT-021, FEAT-022, FEAT-023, FEAT-024, FEAT-025, FEAT-026, FEAT-027, FEAT-028, FEAT-029, FEAT-030, FEAT-031, FEAT-032, FEAT-033, FEAT-034, FEAT-035, FEAT-036, FEAT-037, FEAT-038, FEAT-039, FEAT-040, FEAT-041, FEAT-042, FEAT-043, FEAT-044, FEAT-045, FEAT-046, FEAT-047, FEAT-048, FEAT-049, FEAT-050, FEAT-051, FEAT-052, FEAT-053, FEAT-054, FEAT-055, FEAT-056, FEAT-057, FEAT-058, FEAT-059, FEAT-060, FEAT-061, FEAT-062, FEAT-063, FEAT-064, FEAT-065, FEAT-066, FEAT-067, FEAT-068, FEAT-069, FEAT-070, FEAT-071, FEAT-072, FEAT-073, FEAT-074, FEAT-075, FEAT-076, FEAT-077, FEAT-078, FEAT-079, FEAT-080, FEAT-081, FEAT-082, FEAT-083, FEAT-084, FEAT-085, FEAT-086, FEAT-087, FEAT-088, FEAT-089, FEAT-090.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.3.

### DEC-015 — Biaya dan teknologi

- Kategori: Product-wide Decision.
- Status: Accepted.
- Konteks dan keputusan: Riwayat: domain .me sempat direncanakan. Domain aktif kini davidatha.my.id (DEC-034); target biaya Rp0 kondisional dan verifikasi stack tetap mengikuti baseline teknis.
- Alasan: Mengendalikan biaya tanpa menjanjikan layanan gratis. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Kelayakan dan biaya harus diperiksa Phase 04.
- Feature ID: FEAT-007.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.13, B.3.

### DEC-016 — Lifecycle

- Kategori: Product-wide Decision.
- Status: Accepted.
- Konteks dan keputusan: 10 fase; Phase 01–02 Completed perencanaan; Phase 03 awalnya In Progress; status terbaru mengikuti DEC-028.
- Alasan: Memisahkan perencanaan dari implementasi. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Fase 03 tidak selesai tanpa review pemilik.
- Feature ID: Lintas produk; tidak spesifik fitur.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt C.

### DEC-017 — Routing bilingual

- Kategori: Pending Technical / Owner Decision.
- Status: Pending.
- Konteks dan keputusan: Konvensi URL dan routing bilingual final TBD.
- Alasan: Strategi bahasa dan URL belum disepakati. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Tidak menetapkan URL bilingual final.
- Feature ID: Lintas produk; tidak spesifik fitur.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.4.

### DEC-018 — Aturan IPK

- Kategori: Pending Technical / Owner Decision.
- Status: Pending.
- Konteks dan keputusan: Skala, pembulatan dan pengulangan menurut aturan kampus yang belum diverifikasi.
- Alasan: Aturan kampus belum diverifikasi. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Tidak menetapkan pembulatan atau pengulangan resmi.
- Feature ID: FEAT-021.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.6.

### DEC-019 — Eksekusi compiler

- Kategori: Pending Technical / Owner Decision.
- Status: Pending.
- Konteks dan keputusan: Bahasa, isolasi, timeout, resource limit dan metode Phase 04.
- Alasan: Isolasi dan batas eksekusi belum dievaluasi. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Tidak menetapkan runtime atau timeout final.
- Feature ID: FEAT-035.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.6.

### DEC-020 — Kelayakan integrasi

- Kategori: Pending Technical / Owner Decision.
- Status: Pending.
- Konteks dan keputusan: API, kuota, biaya, kredensial dan sinkronisasi Phase 04.
- Alasan: API, kuota dan biaya belum diperiksa. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Fungsi inti tetap bekerja tanpa integrasi.
- Feature ID: FEAT-041, FEAT-042, FEAT-046, FEAT-047, FEAT-072, FEAT-088, FEAT-089.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.8.

### DEC-021 — 2FA dan prioritas subfitur

- Kategori: Pending Technical / Owner Decision.
- Status: Pending.
- Konteks dan keputusan: Pada pencatatan awal, prioritas detail dan 2FA belum diputuskan. Pembaruan: prioritas administrator dan CMS telah disetujui melalui DEC-024 dan DEC-025; TOTP P0 ditetapkan SEC-02 dan direkonsiliasi melalui DEC-034. Mekanisme teknis dan detail lain yang belum terjawab tetap terbuka.
- Alasan: Kebutuhan 2FA masih belum disetujui; prioritas yang telah disetujui tidak dibuka kembali. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Tidak memaksakan 2FA sebagai syarat rilis.
- Feature ID: FEAT-090.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.7, B.10.

### DEC-022 — Musik dalam Media Collection

- Kategori: Pending Technical / Owner Decision.
- Status: Pending.
- Konteks dan keputusan: Kategori musik opsional; Spotify tetap disetujui.
- Alasan: Spotify tidak otomatis menyetujui kategori musik. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Tidak memasukkan musik ke Media Collection sebelum keputusan.
- Feature ID: FEAT-025.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt B.9.

### DEC-023 — Target kualitas dan retensi

- Kategori: Pending Technical / Owner Decision.
- Status: Pending.
- Konteks dan keputusan: Target numerik, spam, retensi, backup scope dan biaya belum disetujui.
- Alasan: Target kualitas dan retensi belum disepakati. Alasan historis tambahan tidak tersedia.
- Alternatif: tidak diketahui kecuali tercantum dalam keputusan.
- Konsekuensi: Metode evaluasi perlu disepakati sebelum gate QA.
- Feature ID: Lintas produk; tidak spesifik fitur.
- Dokumen terdampak: CONTEXT.md, FEATURES.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md sesuai ruang lingkup.
- Sumber: Master Prompt D.1, D.8.

### DEC-024 — Prioritas administrator

- Identitas persetujuan pemilik: DEC-A.
- Tanggal: 4 Desember 2026.
- Kategori: Domain-specific Decision.
- Status: Accepted.
- Keputusan:

- FEAT-060 — Dashboard: P0
- FEAT-061 — Profile Management: P0
- FEAT-062 — Project Management: P0
- FEAT-063 — Campus Management: P1
- FEAT-064 — Personal Management: P1
- FEAT-065 — Digital Library Management: P1
- FEAT-066 — Roadmap Management: P1
- FEAT-067 — Media Management: P1
- FEAT-068 — Guestbook & Feedback: P1
- FEAT-069 — Website Management: P1
- FEAT-070 — Compiler Management: P2
- FEAT-071 — Analytics: P2
- FEAT-072 — Integrations: P1
- FEAT-073 — Settings & Security: P0
- FEAT-074 — Backup & Restore: P0 (dasar; kemampuan lanjutan bertahap, prioritas detail belum ditetapkan)

- Konsekuensi: Menetapkan urutan pengelolaan sesuai kebutuhan rilis; backup dasar tidak ditunda.
- Feature ID terkait: FEAT-060–FEAT-074.
- Dokumen terdampak: seluruh baseline sesuai domain.
- Sumber: PHASE 03 — OWNER APPROVAL & BASELINE FREEZE, DEC-A.

### DEC-025 — Prioritas kemampuan CMS

- Identitas persetujuan pemilik: DEC-B.
- Tanggal: 4 Desember 2026.
- Kategori: Domain-specific Decision.
- Status: Accepted.
- Keputusan:

- FEAT-075 — Rich Text Editor: P0
- FEAT-076 — Markdown Editor: P1
- FEAT-077 — Draft & Publish: P0
- FEAT-078 — Preview: P0
- FEAT-079 — Scheduled Publish: P2
- FEAT-080 — Auto Save: P1
- FEAT-081 — Revision History: P1
- FEAT-082 — Trash: P0
- FEAT-083 — Privacy Control: P0
- FEAT-084 — SEO Management: P1
- FEAT-085 — Bulk Actions: P2
- FEAT-086 — Import & Export: P1
- FEAT-087 — Bilingual Content: P2

- Konsekuensi: Rilis P0 mencakup pengelolaan dasar, preview, trash dan privasi; kemampuan lain mengikuti prioritasnya.
- Feature ID terkait: FEAT-075–FEAT-087.
- Dokumen terdampak: seluruh baseline sesuai domain.
- Sumber: PHASE 03 — OWNER APPROVAL & BASELINE FREEZE, DEC-B.

### DEC-026 — GitHub manual dan API

- Identitas persetujuan pemilik: DEC-C.
- Tanggal: 4 Desember 2026.
- Kategori: Feature-specific Decision.
- Status: Accepted.
- Keputusan:

P0 menyediakan informasi proyek dan tautan repositori manual (FEAT-016); P1 menyediakan integrasi GitHub API apabila layak (FEAT-042). Kegagalan integrasi tidak mengganggu portofolio utama.

- Konsekuensi: Portofolio tidak bergantung pada ketersediaan API.
- Feature ID terkait: FEAT-015, FEAT-016, FEAT-042.
- Dokumen terdampak: seluruh baseline sesuai domain.
- Sumber: PHASE 03 — OWNER APPROVAL & BASELINE FREEZE, DEC-C.

### DEC-027 — Kewajiban atribut proporsional

- Identitas persetujuan pemilik: DEC-D.
- Tanggal: 4 Desember 2026.
- Kategori: Product-wide Decision.
- Status: Accepted.
- Keputusan:

Minimum publikasi Project: judul, ringkasan, kontribusi pribadi. Latar belakang, tujuan, teknologi, dokumentasi lengkap, tanggal selesai, demo, repository URL dan download URL tidak wajib secara umum. Atribut keamanan, integritas, relasi dan izin distribusi tetap wajib sesuai kondisi. Terapkan prinsip yang sama pada model lain tanpa menghapus aturan bisnis.

- Konsekuensi: Proyek kecil dapat dipublikasikan tanpa dokumen lengkap; detail atribut yang belum ditinjau tetap backlog.
- Feature ID terkait: FEAT-003, FEAT-015, FEAT-062, FEAT-077.
- Dokumen terdampak: seluruh baseline sesuai domain.
- Sumber: PHASE 03 — OWNER APPROVAL & BASELINE FREEZE, DEC-D.

### DEC-028 — Persetujuan bersyarat dan backlog

- Identitas persetujuan pemilik: DEC-E.
- Tanggal: 4 Desember 2026.
- Kategori: Product-wide Decision.
- Status: Accepted.
- Keputusan:

Phase 03 Completed with Conditions; Phase 04 In Progress — Planning. Gap semantik tetap backlog, P0 didahulukan, dan gap modul wajib ditutup sebelum rancangan teknis modul difinalisasi. Tidak mengubah coverage menjadi Fully Covered tanpa verifikasi.

- Konsekuensi: Baseline dapat dipakai untuk perencanaan; persetujuan bukan bukti kelengkapan semantik atau persetujuan detail terbuka.
- Feature ID terkait: Lintas produk.
- Dokumen terdampak: seluruh baseline sesuai domain.
- Sumber: PHASE 03 — OWNER APPROVAL & BASELINE FREEZE, DEC-E.

### DEC-029 — Ask About Me sebagai FAQ interaktif

- Status: Accepted — 4 Desember 2026.
- Kategori: Feature-specific Decision.
- Sumber: persetujuan eksplisit pemilik, PRODUCT CHANGE — ASK ABOUT ME.
- Konteks: FEAT-040 sebelumnya AI — Ask About Me dan bergantung pada FEAT-089 AI Provider. Pemilik mengganti cakupan, bukan menambah fitur.
- Keputusan: Ask About Me P2 berupa FAQ interaktif; pengunjung melihat, membuka dan mencari pertanyaan berdasarkan kata kunci; administrator membuat, mengedit, menghapus, mengurutkan dan mengatur publikasi. Hanya Published + Public dapat diakses pengunjung.
- Di luar cakupan fitur: AI API, LLM, RAG, embeddings, vector database dan AI Provider. FEAT-089 Superseded; ID historis tetap tersimpan. AI-assisted development dan dokumentasi kontribusi AI tetap dipertahankan.
- Alasan: pemilik memilih FAQ sederhana tanpa AI generatif; alasan tambahan tidak dinyatakan.
- Konsekuensi: tidak membutuhkan penyedia AI; jawaban berasal dari FAQ yang dikelola admin; kebutuhan akses dan validasi CMS tetap berlaku. DEC-004, DEC-008, DEC-020 tetap berlaku di luar bagian AI Provider. Online Compiler dan fitur lain tidak berubah.
- Feature ID: FEAT-040 (aktif), FEAT-089 (historis).
- Dokumen terdampak: CONTEXT.md, FEATURES.md, DECISIONS.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md.

### DEC-030 — Shell, tema dan representasi konten

Status: Accepted · Phase 06 Batch 03 (6 Desember 2026).

Workspace dan tema serta simpan/reset tema masuk P0. Site Layout P2 mengubah shell dan memiliki preferensi tersendiri. Content View P2 mempertahankan FEAT-048 dan hanya mengubah representasi daftar. FEAT-050 tetap P2 untuk preferensi ekspansi.

### DEC-031 — Identitas monogram dan pemilih aset CMS

Status: Accepted · Phase 06 Batch 03 (6 Desember 2026).

Rilis P0 memerlukan tracing manual SVG yang disetujui pemilik dan motion terkontrol pada logo. Pemilih aset P0 memakai CMS serta OP-050–052 sesuai izin, dengan menu publik dan admin tetap.

### DEC-032 — Konfigurasi Appearance P2

Status: Accepted · Phase 06 Batch 03 (6 Desember 2026).

FullAdmin mengelola preset publik, draf dan apply/reset terisolasi melalui Settings. Konfigurasi tervalidasi, menggunakan konfigurasi existing bila sesuai, tetap berada dalam modular monolith, dan tidak mengubah CMS.

### DEC-033 — Token, aksesibilitas dan anggaran aset

Status: Accepted · Phase 06 Batch 03 (6 Desember 2026).

Arah Cobalt Editorial, token Midnight Cobalt, target WCAG 2.2 AA serta anggaran aset Batch 02 disetujui. Pengujian aplikasi dan ukuran aktual belum tersedia.

### DEC-034 — Rekonsiliasi domain, MFA dan Trash

Status: Accepted · Phase 06 Batch 03 (6 Desember 2026).

Domain aktif davidatha.my.id. TOTP P0 mengikuti SEC-02 dan OD-03. Restore dari Trash mengikuti OD-05 menjadi Draft dengan visibility lama dan validasi ulang sebelum publikasi. AC-103 dan riwayat konflik ditautkan tanpa perubahan kebijakan.

### Register persetujuan Phase 06

| FDA | Keputusan | DEC | DS | Requirement | Task | Status |
|---|---|---|---|---|---|---|
| FDA-01 | Workspace default P0 | DEC-030 | DS-07 | FR-001/006 | TASK-024 | Approved · implementasi belum diverifikasi |
| FDA-02 | Light, Dark, System dan Theme Switcher P0 | DEC-030 | DS-10 | FEAT-049 / FR-049 | TASK-059 | Approved · implementasi belum diverifikasi |
| FDA-03 | Simpan dan reset tema P0 | DEC-030 | DS-09/10 | FEAT-049 / FR-199/200 | TASK-059 | Approved · implementasi belum diverifikasi |
| FDA-04 | Rotasi logo setiap 10 detik P0 | DEC-031 | DS-05/11 | FEAT-091 / FR-201 | TASK-061 | Approved · implementasi belum diverifikasi |
| FDA-05 | SVG manual sebelum rilis P0 | DEC-031 | DS-04 | FEAT-091 / FR-202 | TASK-060 | Approved · implementasi belum diverifikasi |
| FDA-06 | Site Layout Switcher P2 | DEC-030 | DS-08/09 | FEAT-092 / FR-203 | TASK-062 | Approved · implementasi belum diverifikasi |
| FDA-07 | Content View Switcher P2 | DEC-030 | DS-08/09 | FEAT-048 / FR-048 | TASK-051 | Approved · implementasi belum diverifikasi |
| FDA-08 | Admin Appearance Settings P2 | DEC-032 | DS-06/10/14 | FEAT-093 / FR-204/205 | TASK-063 | Approved · implementasi belum diverifikasi |
| FDA-09 | Token turunan Midnight Cobalt | DEC-033 | DS-03/10 | FR-049 | TASK-059, TASK-028 | Approved · implementasi belum diverifikasi |
| FDA-10 | Asset picker dalam CMS P0 | DEC-031 | DS-14 | FEAT-004 / FR-206 | TASK-020, TASK-021 | Approved · implementasi belum diverifikasi |
| FDA-11 | WCAG 2.2 AA sebagai target | DEC-033 | DS-13 | NFR-003 | TASK-024, TASK-028 | Approved · implementasi belum diverifikasi |
| FDA-12 | Rekonsiliasi domain, TOTP dan Trash restore | DEC-034 | — | FR-007/090/103 | TASK-029, TASK-012, TASK-017 | Approved · implementasi belum diverifikasi |
| FDA-13 | Performance budget awal | DEC-033 | DS-12/13 | NFR-004 | TASK-028, TASK-060 | Approved · implementasi belum diverifikasi |

### Change register Phase 06 Batch 03

| Change ID | Approved Decision | Document | Section | Previous State | New State | Reason | Verification |
|---|---|---|---|---|---|---|---|
| B03-01 | FDA-01–13 | CONTEXT.md | Constraints dan lifecycle | Domain sementara, PH-06 belum mulai | Domain aktif, desain PH-06 approved | FDA-12 dan persetujuan fase | Versi, status dan domain diperiksa |
| B03-02 | FDA-01–13 | README.md | Release scope, inventaris, handoff | 28 dokumen, desain menunggu | 30 dokumen, status dan scope fase aktual | Handoff dokumentasi | Inventaris dan versi diperiksa |
| B03-03 | FDA-01–13 | AGENTS.md | Selective context dan DoD | Acuan desain belum final | Dua sumber UI authoritative, token dan prioritas | Governance coding | Link dan versi diperiksa |
| B03-04 | FDA-01–13 | DESIGN_SYSTEM.md | Register, token, logo, tema, shell, aksesibilitas, budget | Draft v0.1.1 | v0.2.0 approved; scope P0/P2 final | FDA-01–13 | 39 pasangan sRGB per tema, palet/budget sama; runtime Not Run |
| B03-05 | FDA-01–13 | UI_UX.md | Shell, kontrol, CMS, flows dan traceability | Draft v0.1.0 | v0.2.0 approved; route lama terjaga | FDA-01–13 | 76 mapping route dan prioritas diperiksa |
| B03-06 | FDA-01–13 | DECISIONS.md | Decision Records dan FDA | 29 DEC, TBD historis | 34 DEC, 13 FDA dengan mapping | Satu register untuk persetujuan dan riwayat | Identifier unik |
| B03-07 | FDA-01–08/12 | FEATURES.md | Feature Catalog / Priority | Tema P2, TOTP pending, shell/layout ambigu | Tema dan TOTP P0, 3 FEAT baru, Content View P2 | Scope dan koreksi yang disetujui | Feature dan prioritas dicocokkan |
| B03-08 | FDA-01–13 | PRD.md | FR, AC, NFR, RTM | 198 FR/AC; domain .me, AC-103 ambigu | 206 FR/AC; target WCAG dan payload; domain/TOTP/Trash terkoreksi | FDA dan REC-01–03 | FR↔AC, RTM dan task coverage diperiksa |
| B03-09 | FDA-01–13 | ROADMAP.md | PH-06/07 dan release | PH-06 Not Started | Desain approved; development belum mulai | Batas fase dan gate | Scope P0/P2 diperiksa |
| B03-10 | FDA-01–03/06/08/10 | SITEMAP.md | Route Catalog dan akses | Tema P2, placement belum final | ROUTE-072 P0, Settings dan editor existing | Hindari route/menu baru | 76 route yang sama |
| B03-11 | FDA-03/05/08/10 | CONTENT.md | Inventaris dan governance | Aset dan pengaturan umum | Hak aset, CNT-048/058 serta pembagian P0/P2 | Gunakan inventaris existing | Referensi CNT/MOD diperiksa |
| B03-12 | FDA-08/10 | CONTENT_MODEL.md | MOD-048 dan aset | Website Settings umum | Reuse untuk draft/live Appearance, picker memakai MOD-044 | Konfigurasi existing secara logis | 56 model, schema fisik belum diverifikasi |
| B03-13 | FDA-01–08/10 | ARCHITECTURE.md | Rekonsiliasi antarmuka | Fondasi umum | Shared shell, storage, cache, preview dan fallback | Reuse modular monolith | Scope dan batas arsitektur direview |
| B03-14 | FDA-08/10/12 | API.md | Recovery dan operasi existing | Label recovery ambigu | OD-03 jelas, picker memakai OP-050–052, Appearance menilai OP-043 | REC-04 dan reuse | Review dokumen; endpoint runtime Not Run |
| B03-15 | FDA-12 | INTEGRATIONS.md | Retention | Retensi tampak seluruhnya Pending | OD-04 berlaku; detail di luar kebijakan tetap terbuka | REC-04 | Wording silang OD-04 |
| B03-16 | FDA-08/10/12 | AUTHORIZATION.md | Recovery, Appearance dan picker | Recovery code kandidat | OD-03 disetujui dan FullAdmin gate eksplisit | REC-04 dan batas capability | Wording silang SEC-02; implementasi Not Run |
| B03-17 | FDA-03/06/07/08 | PRIVACY.md | Storage dan preview | Aturan umum | Keys terpisah, no-store preview/draf | Minimisasi dan proyeksi aman | Review aturan distribusi |
| B03-18 | FDA-01/09/11/13 | CODING_STANDARDS.md | UI dan carry-forward | Desain final menunggu | Token dan sumber visual mengikat; REC-04 tercatat | DEV-08 | Link internal dan versi |
| B03-19 | FDA-12 | GIT_WORKFLOW.md | Persiapan task | Kalimat menunggu TASKS | Gunakan Task ID yang tersedia | REC-05 | Patch atas versi authoritative v0.1.2 |
| B03-20 | FDA-01–13 | TASKS.md | Backlog, traceability dan gates | 58 task, gate UI/retensi belum lengkap | 63 task, TASK-057 dry-run sebelum rilis, mapping P0/P2 | Target dan requirement baru | Dependency DAG, readiness dan mapping diperiksa |
| B03-21 | FDA-01–13 | TESTING.md | Case matrix dan release | QA-001–019 | QA-020–031, visual, aksesibilitas, payload | Metode pembuktian | Kasus ber-ID unik dan status Not Run |

### Rekonsiliasi REC-01–05

| Koreksi | Hasil | Kondisi lanjutan |
|---|---|---|
| REC-01 | CON-07, FEAT-007, FR-007/AC-007 dan task memakai davidatha.my.id. .me menjadi riwayat. | DNS, HTTPS, mapping deployment belum diverifikasi. |
| REC-02 | FEAT-090, FR-090/AC-090 dan FR-091/093 menjaga gate TOTP P0/FullAdmin, sesi parsial dan OD-03. | Better Auth, plugin, konsumsi kode dan revocation diuji sebelum rilis. |
| REC-03 | FR-103/AC-103 menetapkan Draft, visibility lama, validasi relasi/permission dan publikasi terpisah. | Disaster Recovery tetap isolasi, distribution hold dan owner approval. |
| REC-04 | Tiga label di API, INTEGRATIONS dan AUTHORIZATION telah diselaraskan. | Review formal TASK-002 dan verifikasi teknis tetap terbuka. |
| REC-05 | TASK-057 dry-run retensi sebelum TASK-029; GIT_WORKFLOW menggunakan TASKS aktual. AGENTS diperiksa, tidak ada hitungan 28 yang perlu diubah. | Operasi destruktif produksi tetap mengikuti approval. |

## 3. Open Questions

DEC-017–023 tetap terbuka sejauh belum diselesaikan oleh DEC-024–028; DEC-021 terselesaikan sebagian; OQ lama tetap pada CONTEXT.md.
