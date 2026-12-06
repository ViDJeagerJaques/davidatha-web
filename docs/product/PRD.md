# PRD.md — Product Requirements Document

## 1. Document Control

| Atribut | Nilai |
|---|---|
| Lokasi | docs/product/PRD.md |
| Versi | v0.2.4 |
| Tanggal | 4 Desember 2026 |
| Status | Approved with Conditions |
| Persetujuan baseline | 4 Desember 2026 — DEC-024–028 (DEC-A–E); DEC-029 (Ask About Me); detail terbuka dan coverage belum terverifikasi tetap berlaku. |
| Sumber | Master Prompt Phase 03; CONTEXT.md, docs/product/FEATURES.md, docs/product/DECISIONS.md, docs/product/ROADMAP.md, docs/content/SITEMAP.md, docs/content/CONTENT.md, docs/content/CONTENT_MODEL.md |
| Pemilik persetujuan | Pemilik website |

### Riwayat revisi

 v0.1.0 — 4 Desember 2026 — Penyusunan awal.

 v0.2.0 — 4 Desember 2026 — Remediasi A-15–A-20; detail baru menunggu review pemilik.

 v0.2.1 — 4 Desember 2026 — A-15–A-20: klasifikasi capability, autentikasi, pemetaan admin dan penarikan distribusi. Detail usulan tetap Pending Owner Decision.

 v0.2.2 — 4 Desember 2026 — Owner approval dan baseline freeze DEC-024–028; sinkronisasi bagian terdampak, tanpa promosi coverage.

 v0.2.3 — 4 Desember 2026 — DEC-029: perubahan terarah Ask About Me; riwayat ID dipertahankan, tanpa promosi coverage.

v0.2.4 — 6 Desember 2026 — FR/AC-199–206, NFR-003/004/005, perubahan AC dan RTM Phase 06.

## 2. Executive Summary

Personal Digital Ecosystem adalah platform pribadi dinamis; pengunjung tanpa akun, administrator tunggal. Phase 03 merupakan dokumentasi, bukan implementasi.

## 3. Product Background

Lihat CONTEXT.md §3–4; kebutuhan pusat pengelolaan identitas, karya, akademik dan koleksi autentik.

## 4. Product Vision and Objectives

Lihat CONTEXT.md OBJ-01–08. Konten aktual, CMS, alat publik, keberlanjutan biaya.

## 5. Success Criteria

Lihat CONTEXT.md SC-01–10; target numerik belum disetujui.

## 6. Target Users and Actors

Pengunjung tanpa akun, administrator tunggal, sistem dan layanan eksternal sebagai aktor pendukung; bukan role tambahan.

## 7. Product Scope

Seluruh katalog FEATURES.md; 30 entri publik, 25 fitur lanjutan, 15 kelompok admin, 13 kemampuan. Hanya dua utilities.

## 8. Out of Scope

- Academic Journey.
- Life Timeline.
- Digital Garden.
- Uses Page.
- Skills & Tools sebagai halaman tersendiri.
- Project Case Studies sebagai menu tersendiri.
- Academic Repository sebagai halaman tersendiri.
- Tools Directory.
- Public tools tambahan selain GPA Calculator dan Online Compiler yang belum memperoleh persetujuan.

Jangan menghidupkan kembali fitur tersebut secara sepihak.

- AI generatif untuk Ask About Me, AI API, LLM, RAG, embeddings, vector database, AI Provider (DEC-029). Riwayat FR-089, FR-158–FR-161 dan AC terkait dipertahankan sebagai Superseded.

## 9. Information Architecture Summary

SITEMAP.md merupakan acuan route; Public Roadmap di Personal, GPA di Campus, Compiler di Website. Courses dan Academic Repository digabung.

## 10. User Journeys

Pengunjung → navigasi → konten yang diizinkan atau utility; admin → login → kelola draf → preview → publikasi; kiriman → moderasi → publikasi; integrasi gagal → fallback.

## 11. Functional Requirements

Baris aktif merupakan kebutuhan; baris Superseded hanya riwayat dan tidak dihitung sebagai kebutuhan aktif; alur normal, acceptance dan kegagalan spesifik berada pada §19. Untuk kebutuhan informasi sederhana, pemicu membuka halaman; input berupa rute dan data yang diizinkan. Prasyarat, akses, postcondition dan dependensi tercatat pada tabel. Detail kebutuhan kompleks yang belum atomik dicatat sebagai gap di §24.

| Requirement ID | Feature ID | Nama / perilaku | Aktor | Prioritas | Prasyarat | Pemicu / input | Postcondition | Dependensi | Status | Decision ID |
|---|---|---|---|---|---|---|---|---|---|---|
| FR-001 | FEAT-001 | Shell Workspace responsif dengan navigasi tujuh kelompok dan footer. | Pengunjung | P0 | Pengunjung tanpa akun | Buka Home dan navigasi desktop/mobile | Workspace menjadi default. Logo menuju Home, menu aktif benar, tujuh kelompok mengikuti SITEMAP, main dan footer dapat dijangkau serta theme control tersedia. | — | Accepted | DEC-010, DEC-012, DEC-014, DEC-030 |
| FR-002 | FEAT-002 | Capability induk: Satu administrator; login, logout, sesi, perubahan kata sandi dan kontrol akses. | Administrator | P0 | Tidak berlaku untuk capability; lihat requirement turunan | FR-090, FR-091, FR-092, FR-093, FR-094, FR-095, FR-175 | Hasil dinilai pada acceptance criteria turunan; tidak mensyaratkan sesi untuk login. | — | Accepted | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 |
| FR-003 | FEAT-003 | Capability induk: Kelola konten dan media tanpa perubahan kode atau deployment ulang. | Administrator | P0 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada CMS dasar | Draf dapat disimpan dan konten berizin diterbitkan tanpa perubahan kode atau deployment ulang. | FEAT-002, FEAT-004, FEAT-005 | Accepted | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 |
| FR-004 | FEAT-004 | Simpan data dan media aktual secara konsisten. | Sistem | P0 | Admin telah menyimpan entri dan media berizin | Muat ulang konten | Isi dan referensi berkas tetap konsisten. | FEAT-001 | Accepted | DEC-010, DEC-012, DEC-014 |
| FR-005 | FEAT-005 | Capability induk: Terapkan akses privat, pemisahan status dan perlindungan kredensial. | Sistem | P0 | Data contoh yang sah tersedia untuk Keamanan dan privasi | Buka atau jalankan Keamanan dan privasi | Permintaan langsung ke konten privat atau draf ditolak; kredensial tidak terlihat pada keluaran publik. | FEAT-001 | Accepted | DEC-010, DEC-012, DEC-014 |
| FR-006 | FEAT-006 | Konten dan fungsi dapat digunakan pada ukuran layar berbeda. | Sistem | P0 | Halaman pada layar sempit dan lebar | Navigasi dan jalankan fungsi utama | Kontrol dapat dijangkau tanpa kehilangan fungsi, sesuai viewport, reflow dan zoom dalam UI_UX. | FEAT-001 | Accepted | DEC-010, DEC-012, DEC-014 |
| FR-007 | FEAT-007 | Siapkan deployment pada domain aktif davidatha.my.id. | Sistem | P0 | Target rilis dan domain disetujui | Verifikasi deployment, DNS dan HTTPS | Akses melalui davidatha.my.id, DNS dan HTTPS terbukti pada target rilis; bila gagal rilis ditahan. | FEAT-001 | Accepted | DEC-010, DEC-012, DEC-014, DEC-015, DEC-034 |
| FR-008 | FEAT-008 | Menggunakan Profile, Projects dan Now Page tanpa duplikasi. | Pengunjung | P0 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Home | Perubahan profil atau proyek unggulan tampil di Home dari sumber yang sama. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-009 | FEAT-009 | Menampilkan aktivitas terkini yang disediakan pemilik. | Pengunjung | P0 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Now Page | Aktivitas terkini yang diterbitkan menampilkan periode dan pembaruan terakhir. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-010 | FEAT-010 | Menampilkan identitas terverifikasi. | Pengunjung | P0 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka About Me | Biografi dan foto yang diizinkan tampil tanpa informasi yang belum disediakan. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-011 | FEAT-011 | Menampilkan tautan sosial sah yang digunakan kembali pada Contact dan Footer. | Pengunjung | P0 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Social Links | Tautan yang diperbarui tampil konsisten di Social Links, Contact dan Footer. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-012 | FEAT-012 | Menampilkan sertifikat nyata dan detail yang diizinkan. | Pengunjung | P0 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Certificates | Sertifikat berizin menampilkan penerbit, tanggal dan bukti yang tersedia. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-013 | FEAT-013 | Menampilkan CV yang disetujui, tanpa klaim kemampuan palsu. | Pengunjung | P0 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Curriculum Vitae | CV hanya memuat informasi yang disetujui; berkas dapat dibuka jika izin tersedia. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-014 | FEAT-014 | Menampilkan metode kontak yang diizinkan. | Pengunjung | P0 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Contact | Metode kontak yang disetujui dapat digunakan tanpa membuka kontak privat. | FEAT-003, FEAT-011 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-015 | FEAT-015 | Menampilkan proyek, studi kasus, kontribusi, bantuan AI, media, teknologi dan versi aktual. | Pengunjung | P0 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Projects | Detail proyek menunjukkan kontribusi pribadi, bantuan AI, dokumentasi dan tautan yang tersedia. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014, DEC-027 |
| FR-016 | FEAT-016 | Menampilkan aktivitas aktual atau informasi repositori manual dengan label sumber. | Pengunjung | P0 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka GitHub Activity | Repositori manual berlabel sumber tetap tersedia tanpa API; aktivitas sinkron tidak dipalsukan. | FEAT-003, FEAT-005 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014, DEC-026 |
| FR-017 | FEAT-017 | Informasi universitas dan program studi yang diberikan pemilik. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka College | Informasi universitas dan program studi tampil dari data pemilik yang diterbitkan. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-018 | FEAT-018 | Semester → mata kuliah → RPS, materi, tugas, makalah, laporan, presentasi dan proyek; filter semester. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Courses | Memilih semester menampilkan mata kuliah dan dokumen terkait tanpa duplikasi karya proyek. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-019 | FEAT-019 | Transkrip privat secara default; hanya publik dengan izin eksplisit. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Academic Transcript | Transkrip baru tidak dapat dibuka publik sampai pemilik secara eksplisit mengizinkan. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-020 | FEAT-020 | Arsip kegiatan kampus aktual. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Campus Activities | Kegiatan kampus yang diterbitkan menampilkan deskripsi, tanggal dan media berizin. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-021 | FEAT-021 | Capability induk: IPS, IPK kumulatif, simulasi nilai/target, pengulangan, bobot, penyimpanan lokal dan ekspor; aturan kampus diverifikasi. | Pengunjung | P1 | Data contoh yang sah tersedia untuk GPA Calculator | Buka atau jalankan GPA Calculator | Input sintetis 8 SKS dengan 28 nilai mutu menghasilkan 3,50; input invalid dan nol SKS ditangani. | FEAT-001 | Accepted | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 |
| FR-022 | FEAT-022 | Tulisan pribadi yang diizinkan. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Personal Thoughts | Tulisan terbit dapat dibaca; draf tidak dapat ditemukan melalui URL langsung. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-023 | FEAT-023 | Catatan pembelajaran aktual. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Learning Tracker | Topik pembelajaran menampilkan progres dan sumber yang dicatat pemilik. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-024 | FEAT-024 | Buku, jurnal, artikel, dokumen dan arsip; izin distribusi wajib. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Digital Library | Metadata koleksi tampil; berkas tanpa izin distribusi tidak dapat diunduh. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-025 | FEAT-025 | Anime, manga, film, rating, ulasan, status, daftar tonton/baca, genre dan favorit dinamis. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Media Collection | Daftar anime, manga dan film menampilkan status serta rating aktual; urutan favorit dapat diubah. | FEAT-003 | Accepted | DEC-003, DEC-009, DEC-010, DEC-012, DEC-014, DEC-022 |
| FR-026 | FEAT-026 | Album dan foto dengan izin publikasi. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Personal Gallery | Album hanya menampilkan foto yang diizinkan dan tidak mengekspos foto privat. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-027 | FEAT-027 | Target dan perkembangan pribadi, bukan roadmap website. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Public Roadmap | Target pribadi menampilkan progres dan status, terpisah dari changelog website. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-028 | FEAT-028 | Informasi website aktual. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka About Website | Informasi website yang diterbitkan tampil tanpa mengarang riwayat. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-029 | FEAT-029 | Riwayat perubahan website aktual. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Changelog | Versi dan catatan perubahan aktual dapat ditelusuri dari daftar changelog. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-030 | FEAT-030 | Hasil benchmark aktual, metode dan waktu pengukuran. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Benchmark | Hasil benchmark menunjukkan halaman, metode, waktu dan bukti; tanpa pengukuran tidak ada skor. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-031 | FEAT-031 | Gabungan teknologi dan arsitektur aktual. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Technical Overview | Teknologi dan arsitektur yang benar-benar digunakan tampil dalam satu halaman. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-032 | FEAT-032 | Referensi inspirasi dengan atribusi. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Inspirations | Referensi inspirasi menampilkan atribusi dan tautan sumber yang sah. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-033 | FEAT-033 | Peta halaman yang diizinkan. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Sitemap Graph | Graph sitemap hanya menunjukkan halaman yang boleh ditemukan publik. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-034 | FEAT-034 | Statistik aktual tanpa membocorkan data privat. | Pengunjung | P1 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Website Statistics | Statistik menampilkan periode dan hasil aktual tanpa mengungkap data privat. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-035 | FEAT-035 | Capability induk: Editor, bahasa, input, run/stop, output/error, reset, unduh, simpan lokal dan contoh kode; eksekusi terisolasi. | Pengunjung | P2 | Data contoh yang sah tersedia untuk Online Compiler | Buka atau jalankan Online Compiler | Program valid menghasilkan output; program gagal, timeout atau dihentikan memiliki status berbeda dan tidak mengakses rahasia. | FEAT-001 | Accepted | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 |
| FR-036 | FEAT-036 | Capability induk: Kiriman pengunjung dimoderasi sebelum publikasi. | Pengunjung | P1 | Data contoh yang sah tersedia untuk Guestbook | Buka atau jalankan Guestbook | Kiriman baru tidak muncul sampai disetujui admin; kontak tidak ikut tampil. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-013, DEC-014 |
| FR-037 | FEAT-037 | Capability induk: Umpan balik terpisah; dapat privat; kontak tidak publik. | Pengunjung | P1 | Data contoh yang sah tersedia untuk Feedback | Buka atau jalankan Feedback | Feedback privat dapat ditinjau admin tanpa ditampilkan di halaman publik. | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-013, DEC-014 |
| FR-038 | FEAT-038 | Graph interaktif atas konten publik yang diizinkan. | Pengunjung / Sistem | P2 | Data contoh yang sah tersedia untuk Interactive Knowledge Graph | Buka atau jalankan Interactive Knowledge Graph | Node dan hubungan yang diizinkan dapat dipilih; node privat tidak muncul. | FEAT-003, FEAT-005 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-039 | FEAT-039 | Cari konten publik yang diizinkan melalui Ctrl + K. | Pengunjung / Sistem | P2 | Konten publik dan privat memiliki istilah yang sama | Tekan Ctrl + K dan cari istilah | Hanya hasil publik yang diizinkan beserta cuplikannya tampil. | FEAT-003, FEAT-005 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-040 | FEAT-040 | Menampilkan daftar FAQ terurut | Pengunjung | P2 | FAQ Published + Public tersedia dengan urutan tersimpan | Buka Ask About Me | Daftar menampilkan pertanyaan sesuai urutan; tanpa FAQ yang memenuhi izin tampilkan empty state. | FEAT-003, FEAT-005 | Accepted | DEC-012, DEC-029 |
| FR-041 | FEAT-041 | Tampilkan musik/tautan favorit aktual; fallback manual. | Pengunjung / Sistem | P1 | Data contoh yang sah tersedia untuk Spotify Integration | Buka atau jalankan Spotify Integration | Musik atau tautan favorit aktual tampil dari sumber berlabel; fallback manual tersedia. | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-042 | FEAT-042 | Sinkronkan aktivitas/repositori aktual; fallback manual. | Pengunjung / Sistem | P1 | Data contoh yang sah tersedia untuk GitHub Integration | Buka atau jalankan GitHub Integration | Sinkronisasi repositori tidak menduplikasi entri; kegagalan meninggalkan status aktual dan fallback manual. | FEAT-016, FEAT-005 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020, DEC-026 |
| FR-043 | FEAT-043 | Tampilkan versi proyek sebagai bagian detail proyek. | Pengunjung / Sistem | Pending Review | Data contoh yang sah tersedia untuk Project Version History | Buka atau jalankan Project Version History | Versi proyek ditampilkan pada detail proyek terkait, bukan menu utama baru. | FEAT-015, FEAT-003, FEAT-005 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-044 | FEAT-044 | Tampilkan konten Indonesia dan Inggris; routing TBD. | Pengunjung / Sistem | P2 | Data contoh yang sah tersedia untuk Bilingual Website | Buka atau jalankan Bilingual Website | Pengunjung dapat memilih bahasa yang tersedia; terjemahan yang hilang tidak dianggap tersedia. | FEAT-001 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-045 | FEAT-045 | Sediakan feed konten publik yang diizinkan. | Pengunjung / Sistem | P2 | Data contoh yang sah tersedia untuk RSS Feed | Buka atau jalankan RSS Feed | Feed memuat konten publik yang diizinkan dan mengecualikan konten yang ditarik. | FEAT-003, FEAT-005 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-046 | FEAT-046 | Sinkronkan anime/manga aktual atau kelola manual. | Pengunjung / Sistem | P1 | Data contoh yang sah tersedia untuk MyAnimeList Integration | Buka atau jalankan MyAnimeList Integration | Anime/manga hasil sinkron dapat dikenali sumbernya dan dikelola manual saat gagal. | FEAT-025, FEAT-005 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-047 | FEAT-047 | Sinkronkan film/ulasan aktual atau kelola manual. | Pengunjung / Sistem | P1 | Data contoh yang sah tersedia untuk Letterboxd Integration | Buka atau jalankan Letterboxd Integration | Film hasil sinkron dapat dikenali sumbernya dan dikelola manual saat gagal. | FEAT-025, FEAT-005 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-048 | FEAT-048 | Ganti Content View pada template kompatibel. | Pengunjung / Sistem | P2 | Daftar berizin dengan filter, sorting dan pagination aktif | Pilih List, Grid, Table, Timeline atau Masonry yang tersedia | Representasi berubah dengan dataset, isi, jumlah, urutan, filter, halaman dan eligibility yang sama. Preferensi lokal Content View terpisah dan dapat direset. | FEAT-001 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014, DEC-030 |
| FR-049 | FEAT-049 | Pilih Warm Ivory Light, Midnight Cobalt Dark atau System. | Pengunjung / Sistem | P0 | Browser menyediakan atau tidak menyediakan preferensi OS | Buka situs, pilih Dark, lalu System | Tema diterapkan melalui token semantik; System mengikuti OS dan fallback Light jika sinyal tidak tersedia. Uji render awal tanpa flash dan tanpa hydration mismatch. | FEAT-001 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014, DEC-030 |
| FR-050 | FEAT-050 | Capability induk: Simpan dan reset preferensi lokal tanpa akun. | Pengunjung / Sistem | P2 | Data contoh yang sah tersedia untuk Website Preferences | Buka atau jalankan Website Preferences | Preferensi bertahan setelah reload browser yang sama dan dapat direset tanpa akun. | FEAT-001 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-051 | FEAT-051 | Filter dan urutkan konten yang diizinkan. | Pengunjung / Sistem | P2 | Daftar berisi beberapa kategori | Pilih kategori dan urutkan | Hanya item kategori terpilih tampil dengan urutan yang diminta. | FEAT-001 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-052 | FEAT-052 | Simpan penanda lokal tanpa akun. | Pengunjung / Sistem | P2 | Halaman publik terbuka | Tambah bookmark lalu reload | Bookmark tersedia pada browser yang sama. | FEAT-001 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-053 | FEAT-053 | Bagikan tautan konten yang diizinkan. | Pengunjung / Sistem | P2 | Halaman publik terbuka | Bagikan halaman | Tautan tidak berisi token atau kredensial. | FEAT-001 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-054 | FEAT-054 | Baca dokumen yang boleh diakses. | Pengunjung / Sistem | P2 | Dokumen publik berizin dan dokumen privat tersedia | Buka masing-masing URL dokumen | Dokumen publik terbaca; dokumen privat ditolak. | FEAT-004, FEAT-005 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-055 | FEAT-055 | Tampilkan konten dalam mode baca. | Pengunjung / Sistem | P2 | Tulisan publik terbuka | Aktifkan mode baca | Isi tulisan tetap sama; penyajian mode baca aktif. | FEAT-001 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-056 | FEAT-056 | Catat riwayat dilihat secara lokal. | Pengunjung / Sistem | P2 | Pengunjung membuka dua halaman publik | Buka recently viewed | Riwayat lokal mencatat halaman yang dilihat. | FEAT-001 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-057 | FEAT-057 | Dukung PWA dan offline fallback tanpa menyimpan konten privat. | Pengunjung / Sistem | P2 | Pengunjung pernah membuka halaman publik | Putus koneksi dan buka kembali | Fallback tersedia tanpa konten privat atau sesi admin. | FEAT-005 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-058 | FEAT-058 | Gunakan pintasan keyboard yang tidak mengganggu aksesibilitas. | Pengunjung / Sistem | P2 | Fokus berada pada editor | Ketik pintasan yang konflik | Pengetikan tidak terambil alih oleh pintasan global. | FEAT-001 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-059 | FEAT-059 | Tampilkan status layanan aktual. | Pengunjung / Sistem | P2 | Pemeriksaan layanan gagal atau belum tersedia | Buka status | Status gagal atau tidak diketahui ditampilkan, bukan sehat palsu. | FEAT-001 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-060 | FEAT-060 | Capability induk: Kelola Dashboard sesuai domain, akses dan prioritas fitur terkait. | Administrator | P0 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Dashboard | Dashboard memperlihatkan ringkasan konten yang tersedia dan status pengelolaan kepada admin saja. | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 |
| FR-061 | FEAT-061 | Capability induk: Kelola Profile sesuai domain, akses dan prioritas fitur terkait. | Administrator | P0 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Profile Management | Admin dapat memperbarui foto, biografi, tautan sosial, sertifikat, CV dan kontak; hanya data berizin yang tampil. | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 |
| FR-062 | FEAT-062 | Capability induk: Kelola Project sesuai domain, akses dan prioritas fitur terkait. | Administrator | P0 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Project Management | Admin menyimpan proyek beserta kontribusi, dokumen, media, tautan, status dan versi terkait. | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024, DEC-027 |
| FR-063 | FEAT-063 | Capability induk: Kelola Campus sesuai domain, akses dan prioritas fitur terkait. | Administrator | P1 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Campus Management | Admin mengaitkan semester, mata kuliah, RPS, materi, tugas, transkrip dan aktivitas; transkrip default privat. | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 |
| FR-064 | FEAT-064 | Capability induk: Kelola Personal sesuai domain, akses dan prioritas fitur terkait. | Administrator | P1 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Personal Management | Admin dapat mengelola tulisan, pembelajaran dan galeri dengan status serta izin masing-masing. | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 |
| FR-065 | FEAT-065 | Capability induk: Kelola Digital Library sesuai domain, akses dan prioritas fitur terkait. | Administrator | P1 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Digital Library Management | Admin menyimpan metadata, sumber, kategori dan izin; distribusi berkas tanpa izin ditolak. | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 |
| FR-066 | FEAT-066 | Capability induk: Kelola Roadmap sesuai domain, akses dan prioritas fitur terkait. | Administrator | P1 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Roadmap Management | Admin memperbarui target, progres dan status pribadi tanpa mengubah roadmap pengembangan website. | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 |
| FR-067 | FEAT-067 | Capability induk: Kelola Media sesuai domain, akses dan prioritas fitur terkait. | Administrator | P1 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Media Management | Admin menyunting rating, ulasan dan status media serta mengatur jumlah dan urutan koleksi favorit. | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 |
| FR-068 | FEAT-068 | Capability induk: Kelola Guestbook & Feedback sesuai domain, akses dan prioritas fitur terkait. | Administrator | P1 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Guestbook & Feedback | Admin menyetujui atau menolak kiriman; feedback dan kontak tidak otomatis menjadi publik. | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-013, DEC-014, DEC-024 |
| FR-069 | FEAT-069 | Capability induk: Kelola Website sesuai domain, akses dan prioritas fitur terkait. | Administrator | P1 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Website Management | Admin memperbarui informasi, changelog, benchmark, overview, inspirasi dan navigasi dari data aktual. | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 |
| FR-070 | FEAT-070 | Capability induk: Kelola Compiler sesuai domain, akses dan prioritas fitur terkait. | Administrator | P2 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Compiler Management | Admin mengaktifkan hanya bahasa yang layak dan contoh kode yang tersedia; fitur dapat dinonaktifkan. | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 |
| FR-071 | FEAT-071 | Capability induk: Kelola Analytics sesuai domain, akses dan prioritas fitur terkait. | Administrator | P2 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Analytics | Admin melihat agregat aktual dengan periode, tanpa membuka kontak atau data privat pada statistik publik. | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 |
| FR-072 | FEAT-072 | Capability induk: Kelola Integrations sesuai domain, akses dan prioritas fitur terkait. | Administrator | P1 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Integrations | Admin melihat status dan waktu sinkronisasi; kredensial tidak tampil dalam log. | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020, DEC-024 |
| FR-073 | FEAT-073 | Capability induk: Kelola Settings & Security sesuai domain, akses dan prioritas fitur terkait. | Administrator | P0 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Settings & Security | Admin dapat mengubah kata sandi, mengelola sesi, konfigurasi dan melihat audit yang tidak memuat rahasia. | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 |
| FR-074 | FEAT-074 | Capability induk: Kelola Backup & Restore sesuai domain, akses dan prioritas fitur terkait. | Administrator | P0 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Backup & Restore | Admin dapat memeriksa hasil backup dan restore; kegagalan tidak dilaporkan sukses. | FEAT-002, FEAT-003, FEAT-004, FEAT-005 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 |
| FR-075 | FEAT-075 | Sunting konten kaya tanpa kode. | Administrator | P0 | Admin menyunting teks dengan format | Simpan dan preview | Format tersimpan tanpa publikasi otomatis. | FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-076 | FEAT-076 | Sunting konten Markdown. | Administrator | P1 | Admin memasukkan Markdown | Preview | Format Markdown terlihat tanpa mengeksekusi input berbahaya. | FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-077 | FEAT-077 | Capability induk: Simpan draf dan publikasikan setelah validasi. | Administrator | P0 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Draft & Publish | Draf belum lengkap dapat tersimpan; publikasi hanya berhasil setelah validasi izin dan atribut. | FEAT-003, FEAT-005 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025, DEC-027 |
| FR-078 | FEAT-078 | Pratinjau tanpa mengubah status publikasi. | Administrator | P0 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Preview | Preview hanya bisa diakses admin dan tidak mengubah status konten. | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-079 | FEAT-079 | Jadwalkan publikasi dan jalankan saat waktunya. | Administrator | P2 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Scheduled Publish | Konten Scheduled tidak terbit sebelum jadwal; kegagalan validasi mencegah publikasi. | FEAT-077 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-080 | FEAT-080 | Simpan perubahan sementara tanpa publikasi otomatis. | Administrator | P1 | Draf diedit tanpa publish | Muat ulang setelah autosave berhasil | Perubahan sementara dapat dipulihkan dan status tetap Draft. | FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-081 | FEAT-081 | Catat dan lihat riwayat perubahan konten. | Administrator | P1 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Revision History | Riwayat memperlihatkan versi terdahulu dan waktu perubahan. | FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-082 | FEAT-082 | Capability induk: Pindahkan konten ke Trash dan pulihkan sesuai izin. | Administrator | P0 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Trash | Item Trash tidak tersedia publik; restore tidak otomatis membuka akses publik. | FEAT-077 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-083 | FEAT-083 | Capability induk: Atur Public, Unlisted, Private terpisah dari status publikasi. | Administrator | P0 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Privacy Control | Mengubah visibility ke Private menutup akses langsung dan kanal penemuan yang dikelola website. | FEAT-003, FEAT-005 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-084 | FEAT-084 | Kelola metadata SEO tanpa membocorkan konten privat. | Administrator | P1 | Admin mengisi SEO untuk draf privat | Periksa metadata publik | Metadata privat tidak tampil. | FEAT-083 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-085 | FEAT-085 | Terapkan tindakan massal hanya pada item yang diizinkan. | Administrator | P2 | Admin memilih tiga proyek yang dapat dikelola | Arsipkan massal | Hasil masing-masing dilaporkan; aturan kegagalan parsial Pending Owner Decision. | FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-086 | FEAT-086 | Impor dan ekspor konten dengan validasi dan izin. | Administrator | P1 | Admin mengimpor data dengan entri invalid | Jalankan impor | Entri invalid tidak dinyatakan sukses; kebijakan parsial masih terbuka. | FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-087 | FEAT-087 | Kelola terjemahan Indonesia dan Inggris tanpa mencampur isi. | Administrator | P2 | Konten Indonesia sudah ada | Simpan terjemahan Inggris | Terjemahan terkait sumber yang sama tanpa menimpa isi Indonesia. | FEAT-003, FEAT-044 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-088 | FEAT-088 | Masukkan hasil ukur aktual manual bila integrasi gagal. | Administrator / Sistem | Pending Review | Data contoh yang sah tersedia untuk Lighthouse Integration | Buka atau jalankan Lighthouse Integration | Hasil Lighthouse aktual dapat dimasukkan manual bersama tanggal dan bukti. | FEAT-030 | Accepted | DEC-007, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-089 | FEAT-089 | AI Provider (historis) | — | — | — | — | Tidak diimplementasikan; DEC-029 | — | Superseded | DEC-029 |
| FR-090 | FEAT-090 | TOTP P0 untuk FullAdmin, recovery sesuai OD-03. | Administrator / Sistem | P0 | Password benar, faktor kedua belum valid | Coba CMS sebelum dan sesudah faktor valid atau jalankan pemulihan yang sah | CMS menolak sesi parsial. Faktor sah baru menerbitkan FullAdmin. Recovery code sekali pakai; pemulihan lokal mencabut sesi lama dan melakukan enrollment serta validasi TOTP ulang. | FEAT-002 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-021, DEC-034 |
| FR-091 | FEAT-002 | Login valid | Administrator | P0 | Password administrator valid dan faktor kedua sah | Login dan selesaikan challenge | Sesi FullAdmin dibuat hanya setelah faktor kedua sah | — | Accepted | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 |
| FR-092 | FEAT-002 | Tolak login salah | Administrator | P0 | Kredensial salah | Login | Tidak ada sesi dan pesan gagal tidak mengungkap rahasia | — | Accepted | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 |
| FR-093 | FEAT-002 | Tolak akses tanpa sesi | Administrator | P0 | Tidak ada FullAdmin, termasuk sesi parsial | Buka fungsi admin | Akses ditolak tanpa membocorkan data | — | Accepted | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 |
| FR-094 | FEAT-002 | Sesi kedaluwarsa | Administrator | P0 | Sesi telah habis | Akses admin | Akses ditolak dan autentikasi ulang diperlukan | — | Accepted | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 |
| FR-095 | FEAT-002 | Logout | Administrator | P0 | Sesi aktif | Logout | Sesi tidak dapat digunakan kembali | — | Accepted | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 |
| FR-096 | FEAT-003 | Simpan konten | Administrator | P0 | Admin terautentikasi dan input valid | Simpan konten | Konten tersimpan tanpa perubahan kode atau deployment ulang | — | Accepted | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 |
| FR-097 | FEAT-077 | Simpan draf | Administrator | P0 | Admin mengisi konten | Simpan Draft | Konten tidak dapat diakses publik | FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025, DEC-027 |
| FR-098 | FEAT-078 | Pratinjau | Administrator | P0 | Konten Draft | Admin meminta preview | Isi terlihat oleh admin tanpa mengubah status | FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-099 | FEAT-077 | Publikasi | Administrator | P0 | Konten valid dan berizin | Admin memilih Publish | Status Published; akses sesuai visibility | FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025, DEC-027 |
| FR-100 | FEAT-079 | Jadwalkan | Administrator | P2 | Konten valid dan jadwal sah | Waktu jadwal tercapai | Publikasi sesuai visibility; sebelum jadwal tidak publik | FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-101 | FEAT-077 | Arsip | Administrator | P0 | Konten Published | Admin mengarsipkan | Status Archived dan tidak muncul di permukaan publik | FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025, DEC-027 |
| FR-102 | FEAT-082 | Buang | Administrator | P0 | Konten tersedia | Admin memindah ke Trash | Tidak tersedia publik | FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-103 | FEAT-082 | Pulihkan konten dari Trash sesuai OD-05. | Administrator | P0 | Konten di Trash, administrator berizin | Jalankan restore dan validasi relasi serta permission | Konten kembali Draft dengan visibility lama. Jika validasi gagal, tampilkan kegagalan dan jangan buka akses publik. Publikasi ulang memerlukan aksi dan validasi terpisah. | FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025, DEC-034 |
| FR-104 | FEAT-083 | Ubah visibility | Administrator | P0 | Konten Published Public | Admin menjadikan Private | Akses publik langsung dan seluruh kanal penemuan diblokir | FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-105 | FEAT-081 | Simpan riwayat | Administrator | P1 | Konten tersedia | Admin mengubah konten | Versi sebelum perubahan dan waktu perubahan dapat ditinjau | FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 |
| FR-106 | FEAT-004 | Unggah gagal | Sistem | P0 | Berkas tidak valid atau penyimpanan gagal | Unggah | Tidak ada referensi media rusak; pesan gagal dan konten lama tetap | FEAT-001 | Accepted | DEC-010, DEC-012, DEC-014 |
| FR-107 | FEAT-018 | Hubungan akademik | Pengunjung | P1 | Semester dan mata kuliah valid | Admin menambah dokumen akademik | Dokumen dirujuk ke mata kuliah; filter semester sesuai; tidak ada duplikasi proyek | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-108 | FEAT-021 | Validasi nilai dan SKS | Pengunjung | P1 | Bobot resmi telah diverifikasi | Masukkan nilai atau SKS tidak valid | Input ditolak dan hasil tidak menyesatkan | FEAT-001 | Accepted | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 |
| FR-109 | FEAT-021 | Total SKS nol | Pengunjung | P1 | Tidak ada SKS yang dihitung | Hitung | Tidak membagi nol; tampilkan hasil belum tersedia | FEAT-001 | Accepted | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 |
| FR-110 | FEAT-021 | Pengulangan mata kuliah | Pengunjung | P1 | Aturan kampus telah disetujui | Simulasikan pengulangan | Hasil mengikuti aturan resmi tanpa menghitung ganda di luar kebijakan | FEAT-001 | Accepted | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 |
| FR-111 | FEAT-021 | Pemisahan data | Pengunjung | P1 | Pengunjung mengisi simulasi | Simpan atau ekspor | Data lokal tidak mengubah transkrip pemilik | FEAT-001 | Accepted | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 |
| FR-112 | FEAT-035 | Eksekusi berhasil | Pengunjung | P2 | Bahasa didukung dan program valid | Run | Output program tampil sesuai input | FEAT-001 | Accepted | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 |
| FR-113 | FEAT-035 | Syntax error | Pengunjung | P2 | Kode tidak valid secara sintaks | Run | Pesan error tampil tanpa mengungkap infrastruktur | FEAT-001 | Accepted | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 |
| FR-114 | FEAT-035 | Runtime error | Pengunjung | P2 | Program gagal saat berjalan | Run | Kesalahan ditampilkan dan eksekusi berakhir aman | FEAT-001 | Accepted | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 |
| FR-115 | FEAT-035 | Timeout | Pengunjung | P2 | Program melampaui batas yang disetujui | Run | Eksekusi berhenti dan status timeout tampil | FEAT-001 | Accepted | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 |
| FR-116 | FEAT-035 | Stop | Pengunjung | P2 | Program berjalan | Stop | Eksekusi dihentikan dan status tampil | FEAT-001 | Accepted | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 |
| FR-117 | FEAT-035 | Isolasi | Pengunjung | P2 | Kode mencoba mengakses rahasia/sesi/data privat | Run | Akses ditolak; tidak ada kebocoran atau perubahan data internal | FEAT-001 | Accepted | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 |
| FR-118 | FEAT-025 | Favorit dinamis | Pengunjung | P1 | Koleksi memiliki item sah | Admin ubah jumlah atau urutan | Jumlah tidak dibatasi Top 3 dan urutan tersimpan | FEAT-003 | Accepted | DEC-003, DEC-009, DEC-010, DEC-012, DEC-014, DEC-022 |
| FR-119 | FEAT-036 | Moderasi | Pengunjung | P1 | Kiriman baru valid | Pengunjung mengirim | Kiriman tidak publik sampai admin menyetujui | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-013, DEC-014 |
| FR-120 | FEAT-036 | Tolak kiriman | Pengunjung | P1 | Kiriman menunggu moderasi | Admin menolak | Tidak muncul publik; kontak tetap privat | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-013, DEC-014 |
| FR-121 | FEAT-037 | Feedback privat | Pengunjung | P1 | Pengunjung mengisi pesan dan kontak | Kirim | Admin dapat meninjau; kontak tidak tampil publik | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-013, DEC-014 |
| FR-122 | FEAT-039 | Filter visibility | Pengunjung / Sistem | P2 | Konten Private/Draft tersedia | Cari kata yang cocok | Konten tidak muncul pada hasil atau cuplikan | FEAT-001 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-123 | FEAT-050 | Simpan lokal | Pengunjung / Sistem | P2 | Pengunjung tanpa akun | Ubah preferensi | Preferensi tersedia setelah muat ulang pada browser yang sama | FEAT-001 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-124 | FEAT-050 | Reset | Pengunjung / Sistem | P2 | Preferensi lokal tersimpan | Reset | Nilai kembali default tanpa menghapus konten pemilik | FEAT-001 | Accepted | DEC-004, DEC-010, DEC-012, DEC-014 |
| FR-125 | FEAT-040 | Membatasi akses FAQ (menggantikan batas sumber AI) | Pengunjung / Sistem | P2 | Ada FAQ Draft, Private, Unlisted, Archived atau Trash | Buka daftar, cari kata kunci atau akses langsung | Tidak ada pertanyaan, jawaban atau cuplikan dari FAQ selain Published + Public. | FEAT-005 | Accepted | DEC-012, DEC-029 |
| FR-126 | FEAT-001 | Halaman kosong | Pengunjung | P0 | Halaman tidak memiliki konten | Pengunjung membuka atau admin menyembunyikan | Empty state/Coming Soon atau menu tersembunyi; akses privat tetap ditolak | — | Accepted | DEC-010, DEC-012, DEC-014 |
| FR-127 | FEAT-003 | Inisialisasi produksi | Administrator | P0 | Lingkungan produksi baru | Inisialisasi | Tidak ada profil, proyek, ulasan atau kiriman dummy; konfigurasi operasional sah diperbolehkan | — | Accepted | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 |
| FR-128 | FEAT-030 | Hasil aktual | Pengunjung | P1 | Belum ada pengukuran | Buka Benchmark | Tidak menampilkan skor fiktif | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-129 | FEAT-034 | Statistik aktual | Pengunjung | P1 | Tidak ada statistik terukur | Buka statistik | Tidak menampilkan angka palsu atau informasi privat | FEAT-003 | Accepted | DEC-003, DEC-010, DEC-012, DEC-014 |
| FR-130 | FEAT-074 | Cadangan | Administrator | P0 | Admin sah dan cakupan disetujui | Backup | Cadangan sesuai cakupan dan hasil dicatat | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 |
| FR-131 | FEAT-074 | Pemulihan | Administrator | P0 | Cadangan valid dan admin sah | Restore | Data sesuai cakupan dipulihkan; kegagalan tidak dinyatakan sukses | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 |
| FR-132 | FEAT-073 | Nonaktifkan fitur | Administrator | P0 | Fitur belum siap | Admin menonaktifkan | Fungsi utama tetap tersedia | FEAT-002, FEAT-003 | Accepted | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 |
| FR-133 | FEAT-042 | Sinkronisasi berhasil | Pengunjung / Sistem | P1 | Layanan aktif dan data sah | Sinkronisasi | Data aktual tercatat dengan sumber dan waktu; tidak duplikat | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020, DEC-026 |
| FR-134 | FEAT-042 | Kegagalan sinkronisasi | Pengunjung / Sistem | P1 | Layanan gagal atau timeout | Sinkronisasi | Status gagal dicatat; tidak mengarang data; fungsi utama tetap tersedia | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020, DEC-026 |
| FR-135 | FEAT-042 | Kredensial kedaluwarsa | Pengunjung / Sistem | P1 | Kredensial tidak berlaku | Panggil layanan | Gagal aman; admin diberi status tanpa membocorkan kredensial | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020, DEC-026 |
| FR-136 | FEAT-042 | Rate limit | Pengunjung / Sistem | P1 | Kuota terlampaui | Panggil layanan | Hentikan percobaan sesuai kebijakan TBD; tampilkan status aktual | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020, DEC-026 |
| FR-137 | FEAT-042 | Fallback | Pengunjung / Sistem | P1 | Layanan tidak tersedia | Admin gunakan alternatif | Data manual berlabel sumber tanpa duplikasi | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020, DEC-026 |
| FR-138 | FEAT-046 | Sinkronisasi berhasil | Pengunjung / Sistem | P1 | Layanan aktif dan data sah | Sinkronisasi | Data aktual tercatat dengan sumber dan waktu; tidak duplikat | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-139 | FEAT-046 | Kegagalan sinkronisasi | Pengunjung / Sistem | P1 | Layanan gagal atau timeout | Sinkronisasi | Status gagal dicatat; tidak mengarang data; fungsi utama tetap tersedia | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-140 | FEAT-046 | Kredensial kedaluwarsa | Pengunjung / Sistem | P1 | Kredensial tidak berlaku | Panggil layanan | Gagal aman; admin diberi status tanpa membocorkan kredensial | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-141 | FEAT-046 | Rate limit | Pengunjung / Sistem | P1 | Kuota terlampaui | Panggil layanan | Hentikan percobaan sesuai kebijakan TBD; tampilkan status aktual | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-142 | FEAT-046 | Fallback | Pengunjung / Sistem | P1 | Layanan tidak tersedia | Admin gunakan alternatif | Data manual berlabel sumber tanpa duplikasi | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-143 | FEAT-047 | Sinkronisasi berhasil | Pengunjung / Sistem | P1 | Layanan aktif dan data sah | Sinkronisasi | Data aktual tercatat dengan sumber dan waktu; tidak duplikat | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-144 | FEAT-047 | Kegagalan sinkronisasi | Pengunjung / Sistem | P1 | Layanan gagal atau timeout | Sinkronisasi | Status gagal dicatat; tidak mengarang data; fungsi utama tetap tersedia | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-145 | FEAT-047 | Kredensial kedaluwarsa | Pengunjung / Sistem | P1 | Kredensial tidak berlaku | Panggil layanan | Gagal aman; admin diberi status tanpa membocorkan kredensial | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-146 | FEAT-047 | Rate limit | Pengunjung / Sistem | P1 | Kuota terlampaui | Panggil layanan | Hentikan percobaan sesuai kebijakan TBD; tampilkan status aktual | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-147 | FEAT-047 | Fallback | Pengunjung / Sistem | P1 | Layanan tidak tersedia | Admin gunakan alternatif | Data manual berlabel sumber tanpa duplikasi | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-148 | FEAT-041 | Sinkronisasi berhasil | Pengunjung / Sistem | P1 | Layanan aktif dan data sah | Sinkronisasi | Data aktual tercatat dengan sumber dan waktu; tidak duplikat | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-149 | FEAT-041 | Kegagalan sinkronisasi | Pengunjung / Sistem | P1 | Layanan gagal atau timeout | Sinkronisasi | Status gagal dicatat; tidak mengarang data; fungsi utama tetap tersedia | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-150 | FEAT-041 | Kredensial kedaluwarsa | Pengunjung / Sistem | P1 | Kredensial tidak berlaku | Panggil layanan | Gagal aman; admin diberi status tanpa membocorkan kredensial | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-151 | FEAT-041 | Rate limit | Pengunjung / Sistem | P1 | Kuota terlampaui | Panggil layanan | Hentikan percobaan sesuai kebijakan TBD; tampilkan status aktual | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-152 | FEAT-041 | Fallback | Pengunjung / Sistem | P1 | Layanan tidak tersedia | Admin gunakan alternatif | Data manual berlabel sumber tanpa duplikasi | FEAT-001 | Accepted | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-153 | FEAT-088 | Sinkronisasi berhasil | Administrator / Sistem | Pending Review | Layanan aktif dan data sah | Sinkronisasi | Data aktual tercatat dengan sumber dan waktu; tidak duplikat | FEAT-002 | Accepted | DEC-007, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-154 | FEAT-088 | Kegagalan sinkronisasi | Administrator / Sistem | Pending Review | Layanan gagal atau timeout | Sinkronisasi | Status gagal dicatat; tidak mengarang data; fungsi utama tetap tersedia | FEAT-002 | Accepted | DEC-007, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-155 | FEAT-088 | Kredensial kedaluwarsa | Administrator / Sistem | Pending Review | Kredensial tidak berlaku | Panggil layanan | Gagal aman; admin diberi status tanpa membocorkan kredensial | FEAT-002 | Accepted | DEC-007, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-156 | FEAT-088 | Rate limit | Administrator / Sistem | Pending Review | Kuota terlampaui | Panggil layanan | Hentikan percobaan sesuai kebijakan TBD; tampilkan status aktual | FEAT-002 | Accepted | DEC-007, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-157 | FEAT-088 | Fallback | Administrator / Sistem | Pending Review | Layanan tidak tersedia | Admin gunakan alternatif | Data manual berlabel sumber tanpa duplikasi | FEAT-002 | Accepted | DEC-007, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 |
| FR-158 | FEAT-089 | Kegagalan sinkronisasi AI Provider (historis) | — | — | — | — | Tidak diimplementasikan; DEC-029 | — | Superseded | DEC-029 |
| FR-159 | FEAT-089 | Kredensial kedaluwarsa AI Provider (historis) | — | — | — | — | Tidak diimplementasikan; DEC-029 | — | Superseded | DEC-029 |
| FR-160 | FEAT-089 | Rate limit AI Provider (historis) | — | — | — | — | Tidak diimplementasikan; DEC-029 | — | Superseded | DEC-029 |
| FR-161 | FEAT-089 | Fallback AI Provider (historis) | — | — | — | — | Tidak diimplementasikan; DEC-029 | — | Superseded | DEC-029 |
| FR-162 | FEAT-021 | Hitung IPS | Pengunjung | P1 | Fixture satu semester: SKS 3,3,2 dan bobot 4,3,3.5 | Hitung IPS | Total SKS 8, nilai mutu 28, IPS 3,50. | FEAT-001 | Accepted | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 |
| FR-163 | FEAT-021 | Hitung IPK kumulatif | Pengunjung | P1 | Dua semester: 8 SKS mutu 28 dan 4 SKS mutu 12 | Hitung IPK kumulatif | Total mutu 40 / 12 SKS; hasil sebelum pembulatan 3,333…; aturan pembulatan DEC-018. | FEAT-001 | Accepted | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 |
| FR-164 | FEAT-021 | Simulasi nilai | Pengunjung | P1 | Fixture IPS 8 SKS, mutu 28 | Ubah bobot mata kuliah 3 SKS dari 3 ke 4 | Mutu menjadi 31; rata-rata 3,875 sebelum pembulatan; data asal tetap. | FEAT-001 | Accepted | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 |
| FR-165 | FEAT-021 | Simulasi target IPK | Pengunjung | P1 | Fixture 8 SKS mutu 28 dan rencana 4 SKS | Simulasikan target IPK 3,50 | Tambahan mutu yang diperlukan 14; rata-rata bobot 3,50 pada 4 SKS. | FEAT-001 | Accepted | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 |
| FR-166 | FEAT-021 | Konfigurasi bobot nilai | Pengunjung | P1 | Konfigurasi bobot telah diverifikasi | Masukkan nilai yang ada dan yang tidak ada pada skala | Nilai sah dipetakan ke bobot; nilai tidak dikenal ditolak. | FEAT-001 | Accepted | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 |
| FR-167 | FEAT-021 | Ekspor hasil | Pengunjung | P1 | Hasil simulasi berisi SKS, bobot dan rata-rata | Ekspor hasil | Berkas hasil memuat data simulasi, bukan transkrip pemilik. | FEAT-001 | Accepted | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 |
| FR-168 | FEAT-035 | Editor kode | Pengunjung | P2 | Editor kosong | Ketik kode contoh | Teks editor memuat perubahan persis sebelum Run. | FEAT-001 | Accepted | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 |
| FR-169 | FEAT-035 | Pilih bahasa | Pengunjung | P2 | Daftar bahasa didukung tersedia | Pilih bahasa yang tersedia | Bahasa aktif sesuai pilihan; bahasa tidak didukung tidak ditawarkan. | FEAT-001 | Accepted | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 |
| FR-170 | FEAT-035 | Input program | Pengunjung | P2 | Program contoh menerima input | Masukkan input dan Run | Output sesuai input yang diberikan. | FEAT-001 | Accepted | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 |
| FR-171 | FEAT-035 | Reset kode | Pengunjung | P2 | Editor berisi kode | Reset | Kode kembali ke keadaan awal yang ditetapkan; kebijakan konfirmasi Pending Review. | FEAT-001 | Accepted | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 |
| FR-172 | FEAT-035 | Unduh kode | Pengunjung | P2 | Editor berisi kode | Unduh | Berkas memuat kode saat ini. | FEAT-001 | Accepted | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 |
| FR-173 | FEAT-035 | Simpan kode lokal | Pengunjung | P2 | Kode tersimpan lokal | Muat ulang browser yang sama | Kode dapat dipulihkan tanpa akun. | FEAT-001 | Accepted | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 |
| FR-174 | FEAT-035 | Contoh kode | Pengunjung | P2 | Contoh kode tersedia untuk bahasa aktif | Pilih contoh | Editor memuat contoh yang sesuai bahasa. | FEAT-001 | Accepted | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 |
| FR-175 | FEAT-002 | Perubahan kata sandi | Administrator | P0 | Admin bersesi sah dan kata sandi saat ini valid | Ubah kata sandi | Kata sandi baru dapat dipakai; kata sandi lama ditolak. | — | Proposed Requirement Detail | DEC-002, DEC-007 |
| FR-176 | FEAT-005 | Akses URL berkas privat | Sistem | P0 | Berkas privat memiliki URL yang diketahui pengunjung | Buka URL tanpa sesi | Akses ditolak dan isi berkas tidak dikirim. | FEAT-001 | Proposed Requirement Detail | DEC-012 |
| FR-177 | FEAT-005 | Akses URL draf | Sistem | P0 | Draf memiliki slug yang diketahui | Buka URL langsung tanpa sesi | Isi dan metadata draf tidak dikirim. | FEAT-001 | Proposed Requirement Detail | DEC-012 |
| FR-178 | FEAT-083 | Penarikan distribusi | Administrator | P0 | Konten sebelumnya Published Public | Ubah ke Private atau tarik publikasi | Setelah pencabutan berlaku, akses langsung, berkas, indeks Search, RSS, Sitemap, Graph, statistik dan Ask About Me dalam kendali website tidak mengirim isi atau cuplikan; cache yang dikelola tidak lagi menawarkan salinan. Salinan eksternal tidak dijamin hilang. | FEAT-003, FEAT-005 | Proposed Requirement Detail | DEC-007, DEC-012, DEC-025 |
| FR-179 | FEAT-057 | Cache PWA privat | Pengunjung / Sistem | P2 | Konten telah ditarik dari akses publik | Buka ulang melalui PWA setelah aplikasi menerima perubahan akses | Salinan dalam kendali website tidak lagi ditawarkan; salinan pihak ketiga/unduhan tidak dapat dijamin hilang. | FEAT-005 | Proposed Requirement Detail | DEC-012 |
| FR-180 | FEAT-072 | Kredensial integrasi | Administrator | P1 | Admin telah memasukkan kredensial layanan | Buka log dan keluaran publik | Kredensial tidak terlihat pada log atau halaman publik. | FEAT-002, FEAT-003 | Proposed Requirement Detail | DEC-007, DEC-012, DEC-024 |
| FR-181 | FEAT-036 | Validasi kiriman | Pengunjung | P1 | Pengunjung mengirim pesan kosong atau input yang tidak memenuhi aturan | Kirim | Kiriman invalid ditolak, tidak masuk daftar publik; batas rinci TBD. | FEAT-003 | Proposed Requirement Detail | DEC-013 |
| FR-182 | FEAT-021 | Penyimpanan simulasi lokal | Pengunjung | P1 | Pengunjung mengisi simulasi tanpa akun | Simpan dan muat ulang browser yang sama | Input simulasi kembali tanpa mengubah transkrip pemilik. | FEAT-001 | Proposed Requirement Detail | DEC-005, DEC-018 |
| FR-183 | FEAT-068 | Persetujuan kiriman | Administrator | P1 | Kiriman valid menunggu moderasi | Admin menyetujui | Pesan yang diizinkan tampil tanpa informasi kontak. | FEAT-002, FEAT-003 | Proposed Requirement Detail | DEC-007, DEC-012, DEC-024 |
| FR-184 | FEAT-068 | Penghapusan kiriman | Administrator | P1 | Kiriman pernah tampil publik | Admin menghapus | Kiriman tidak lagi disediakan oleh website. | FEAT-002, FEAT-003 | Proposed Requirement Detail | DEC-007, DEC-012, DEC-024 |
| FR-185 | FEAT-063 | Pengelolaan transkrip | Administrator | P1 | Admin membuat catatan nilai untuk course dan semester | Simpan | Catatan terkait course dan semester; default Private. | FEAT-002, FEAT-003 | Proposed Requirement Detail | DEC-007, DEC-012, DEC-024 |
| FR-186 | FEAT-065 | Izin distribusi koleksi | Administrator | P1 | Item memiliki berkas tanpa izin distribusi | Admin mencoba publikasi berkas | Berkas tidak dipublikasikan; metadata dan tautan sah dapat tersedia. | FEAT-002, FEAT-003 | Proposed Requirement Detail | DEC-007, DEC-012, DEC-024 |
| FR-187 | FEAT-067 | Urutan koleksi favorit | Administrator | P1 | Koleksi memiliki empat entri | Admin mengubah peringkat | Empat entri dapat tersimpan; peringkat tidak duplikat. | FEAT-002, FEAT-003 | Proposed Requirement Detail | DEC-007, DEC-012, DEC-024 |
| FR-188 | FEAT-069 | Penyimpanan benchmark | Administrator | P1 | Admin memiliki laporan aktual dari alat ukur | Simpan hasil dengan halaman dan tanggal | Skor sesuai bukti dan periode; tidak ada nilai rekaan. | FEAT-002, FEAT-003 | Proposed Requirement Detail | DEC-007, DEC-012, DEC-024 |
| FR-189 | FEAT-061 | Pengelolaan social link | Administrator | P0 | Admin mengubah satu tautan sosial yang diizinkan | Simpan | Social Links, Contact dan Footer menggunakan tautan yang sama. | FEAT-002, FEAT-003 | Proposed Requirement Detail | DEC-007, DEC-012, DEC-024 |
| FR-190 | FEAT-062 | Pengelolaan versi proyek | Administrator | P0 | Admin memilih proyek yang ada | Tambah catatan versi | Versi terkait proyek tersebut; label versi tidak duplikat pada proyek yang sama. | FEAT-002, FEAT-003 | Proposed Requirement Detail | DEC-007, DEC-012, DEC-024, DEC-027 |
| FR-191 | FEAT-040 | Membuka jawaban | Pengunjung | P2 | FAQ Published + Public terdaftar | Buka pertanyaan | Jawaban tersimpan ditampilkan tanpa menghasilkan teks baru. | FEAT-005 | Accepted | DEC-012, DEC-029 |
| FR-192 | FEAT-040 | Mencari pertanyaan | Pengunjung | P2 | FAQ berizin memuat kata kunci pada pertanyaan | Masukkan kata kunci | Hanya pertanyaan berizin yang cocok ditampilkan; tanpa kecocokan tampilkan keadaan kosong. | FEAT-003, FEAT-005 | Accepted | DEC-012, DEC-029 |
| FR-193 | FEAT-040 | Membuat FAQ | Administrator | P2 | Sesi sah; pertanyaan dan jawaban baru | Simpan FAQ | Entri baru tersimpan sebagai draf sesuai CMS; tidak tampil publik sebelum Published + Public. | FEAT-002, FEAT-003 | Accepted | DEC-012, DEC-029 |
| FR-194 | FEAT-040 | Mengedit FAQ | Administrator | P2 | Sesi sah dan FAQ tersedia | Simpan perubahan pertanyaan atau jawaban | Isi tersimpan diperbarui; pengunjung hanya menerima versi berizin sesuai aturan CMS. | FEAT-002, FEAT-003 | Accepted | DEC-012, DEC-029 |
| FR-195 | FEAT-040 | Menghapus FAQ | Administrator | P2 | Sesi sah dan FAQ tersedia | Hapus FAQ sesuai alur Trash CMS | FAQ tidak dapat dibaca atau dicari publik; aturan penghapusan permanen mengikuti CMS. | FEAT-002, FEAT-082 | Accepted | DEC-012, DEC-029 |
| FR-196 | FEAT-040 | Mengurutkan FAQ | Administrator | P2 | Sesi sah; dua FAQ tersedia | Ubah posisi dan simpan | Urutan baru tersimpan dan daftar publik mengikuti urutan tersebut untuk entri berizin. | FEAT-002, FEAT-003 | Accepted | DEC-012, DEC-029 |
| FR-197 | FEAT-040 | Mengatur publikasi FAQ | Administrator | P2 | Sesi sah; FAQ memiliki pertanyaan dan jawaban valid | Publikasikan, tarik publikasi atau ubah visibilitas | FAQ tersedia hanya jika Published + Public; input kosong ditolak saat publikasi dan FAQ yang ditarik tidak muncul. | FEAT-002, FEAT-077, FEAT-083 | Accepted | DEC-012, DEC-029 |
| FR-198 | FEAT-040 | Menolak perubahan tanpa sesi | Sistem | P2 | Tidak ada sesi administrator sah | Coba membuat, mengubah, menghapus, mengurutkan atau menerbitkan FAQ | Aksi ditolak dan isi maupun urutan tidak berubah. | FEAT-002, FEAT-005 | Accepted | DEC-012, DEC-029 |
| FR-199 | FEAT-049 | Simpan preferensi tema | Pengunjung / Sistem | P0 | Pengunjung tanpa akun memilih tema | Muat ulang di browser yang sama | Pilihan valid bertahan dan diselesaikan sebelum paint sejauh tersedia tanpa mismatch hydration. Storage ditolak atau nilai rusak memakai fallback aman, dengan pilihan sementara di memori. | FEAT-001 | Accepted | DEC-030 |
| FR-200 | FEAT-049 | Reset preferensi tema | Pengunjung / Sistem | P0 | Tema eksplisit tersimpan | Reset tema | Hanya key tema dihapus. Tema mengikuti System dan tetap berfungsi jika storage tidak tersedia. | FEAT-001 | Accepted | DEC-030 |
| FR-201 | FEAT-091 | Rotasi logo dan kontrol motion | Pengunjung / Sistem | P0 | Shell publik tampil, motion diizinkan | Tunggu siklus, fokuskan logo atau hentikan animasi | Rotasi CSS 360° selama 1,5 detik ease-in-out mulai tiap 10 detik tanpa layout shift. Fokus, tab tidak aktif, reduced motion dan Stop bekerja. Pilihan stop disimpan lokal jika tersedia. Tautan menuju Home. Fallback statis menahan kelulusan AC jika rotasi wajib tidak tersedia. | FEAT-001 | Accepted | DEC-031 |
| FR-202 | FEAT-091 | SVG monogram sebelum rilis | Sistem | P0 | Raster monogram lama tersedia | Review SVG dan favicon sebelum P0 | Tracing manual mempertahankan siluet, transparansi, varian terang/gelap dan keterbacaan kecil. Bukti hak penggunaan serta approval visual pemilik tersedia. | FEAT-001 | Accepted | DEC-031 |
| FR-203 | FEAT-092 | Ganti shell dan reset Site Layout | Pengunjung / Sistem | P2 | Route publik aktif dan preferensi Workspace | Pilih Editorial atau Explorer, reload, kemudian reset | URL, dataset dan hak tetap. Fokus/scroll dipertahankan sejauh memungkinkan. Input/editor tidak hilang. Route khusus memakai fallback. Preferensi lokal terpisah dapat direset ke Workspace. | FEAT-001, FEAT-050 | Accepted | DEC-030 |
| FR-204 | FEAT-093 | Pratinjau preset dan simpan draf | Administrator | P2 | FullAdmin membuka Settings → Appearance | Ubah preset font, skala atau palet, lalu simpan draf | Pratinjau Light/Dark langsung terisolasi, publik dan CMS memakai konfigurasi semula. Allowlist, lisensi, anggaran dan kontras diperiksa. Permintaan tanpa izin atau berisi URL font eksternal, CSS/JS atau nilai bebas ditolak. | FEAT-002, FEAT-073 | Accepted | DEC-032 |
| FR-205 | FEAT-093 | Terapkan dan reset preset publik | Administrator | P2 | FullAdmin meninjau konfigurasi tervalidasi | Apply, kemudian reset ke default | Perubahan aktif atomik dan cache konfigurasi publik diperbarui atau fallback aman. CMS tidak berubah. Kegagalan mempertahankan versi aktif yang terbukti valid. Reset memulihkan default; audit mencatat aksi tanpa rahasia. | FEAT-002, FEAT-073 | Accepted | DEC-032 |
| FR-206 | FEAT-004 | Pilih aset melalui editor CMS | Administrator | P0 | FullAdmin membuka editor profil atau proyek | Pilih aset atau unggah melalui staging dan finalize | Hanya objek Verified berizin dapat ditautkan. Kegagalan tidak mengubah referensi lama. Orphan ditangani sesuai OD-04 dan distribusi tetap tunduk pada parent serta izin aset. Tidak ada menu utama baru. | FEAT-002, FEAT-003 | Accepted | DEC-031 |

### Hierarki capability

- FR-002: FR-091–FR-095. Capability tidak dihitung sebagai requirement atomik independen.
- FR-003: FR-096–FR-106, FR-127. Capability tidak dihitung sebagai requirement atomik independen.
- FR-005: FR-104, FR-117, FR-122, FR-125. Capability tidak dihitung sebagai requirement atomik independen.
- FR-021: FR-108–FR-111, FR-162–FR-167. Capability tidak dihitung sebagai requirement atomik independen.
- FR-035: FR-112–FR-117, FR-168–FR-174. Capability tidak dihitung sebagai requirement atomik independen.
- FR-036: FR-119–FR-120. Capability tidak dihitung sebagai requirement atomik independen.
- FR-037: FR-121. Capability tidak dihitung sebagai requirement atomik independen.
- FR-050: FR-123–FR-124 untuk preferensi ekspansi P2. Tema P0 disimpan/reset menurut FR-199/200 pada FEAT-049; motion P0 menurut FR-201 pada FEAT-091. Capability tidak dihitung sebagai requirement atomik independen.
- FR-077: FR-097, FR-099, FR-101. Capability tidak dihitung sebagai requirement atomik independen.
- FR-082: FR-102–FR-103. Capability tidak dihitung sebagai requirement atomik independen.
- FR-083: FR-104. Capability tidak dihitung sebagai requirement atomik independen.
- FR-060: FR-096 dan aturan domain §12; cakupan atomik belum lengkap. Capability tidak dihitung sebagai requirement atomik independen.
- FR-061: FR-096 dan aturan domain §12; cakupan atomik belum lengkap. Capability tidak dihitung sebagai requirement atomik independen.
- FR-062: FR-096 dan aturan domain §12; cakupan atomik belum lengkap. Capability tidak dihitung sebagai requirement atomik independen.
- FR-063: FR-096 dan aturan domain §12; cakupan atomik belum lengkap. Capability tidak dihitung sebagai requirement atomik independen.
- FR-064: FR-096 dan aturan domain §12; cakupan atomik belum lengkap. Capability tidak dihitung sebagai requirement atomik independen.
- FR-065: FR-096 dan aturan domain §12; cakupan atomik belum lengkap. Capability tidak dihitung sebagai requirement atomik independen.
- FR-066: FR-096 dan aturan domain §12; cakupan atomik belum lengkap. Capability tidak dihitung sebagai requirement atomik independen.
- FR-067: FR-096 dan aturan domain §12; cakupan atomik belum lengkap. Capability tidak dihitung sebagai requirement atomik independen.
- FR-068: FR-096 dan aturan domain §12; cakupan atomik belum lengkap. Capability tidak dihitung sebagai requirement atomik independen.
- FR-069: FR-096 dan aturan domain §12; cakupan atomik belum lengkap. Capability tidak dihitung sebagai requirement atomik independen.
- FR-070: FR-096 dan aturan domain §12; cakupan atomik belum lengkap. Capability tidak dihitung sebagai requirement atomik independen.
- FR-071: FR-096 dan aturan domain §12; cakupan atomik belum lengkap. Capability tidak dihitung sebagai requirement atomik independen.
- FR-072: FR-096 dan aturan domain §12; cakupan atomik belum lengkap. Capability tidak dihitung sebagai requirement atomik independen.
- FR-073: FR-096 dan aturan domain §12; cakupan atomik belum lengkap. Capability tidak dihitung sebagai requirement atomik independen.
- FR-074: FR-096 dan aturan domain §12; cakupan atomik belum lengkap. Capability tidak dihitung sebagai requirement atomik independen.

### Klasifikasi kebutuhan

Capability induk mempertahankan ID historis, tidak dihitung sebagai requirement atomik. AC induk merupakan ringkasan dan tidak dihitung sebagai bukti uji mandiri. Kandidat requirement lain tetap perlu evaluasi atomisitas.

## 12. Administrator Requirements

Fungsi pengelolaan memerlukan sesi sah; login justru dilakukan tanpa sesi. Satu akun admin. TOTP P0 menurut SEC-02/OD-03; sesi parsial tidak memberi akses CMS. Gunakan FR-096–FR-106 sebagai aturan CMS bersama; domain berikut membatasi informasi yang dikelola, bukan CRUD baru.

- FR-061: profil, foto, biografi, tautan sosial, sertifikat, CV dan kontak; hanya informasi berizin diterbitkan.
- FR-062: proyek, kontribusi, dokumentasi opsional, tautan, media dan versi; minimum publikasi judul, ringkasan, kontribusi pribadi (DEC-027); versi harus merujuk proyek yang ada.
- FR-063: college, semester, mata kuliah, RPS, materi, karya, transkrip, kegiatan dan konfigurasi GPA; transkrip tetap privat.
- FR-065: metadata, kategori, sumber, berkas, lisensi dan izin distribusi; tanpa izin hanya metadata dan tautan sah.
- FR-067: data manual atau integrasi, rating, ulasan, status dan koleksi favorit; pengurutan dapat diubah tanpa batas tiga entri.
- FR-068: moderasi kiriman, persetujuan, penolakan dan penghapusan; kontak dan feedback privat tidak terbit bersama pesan.
- FR-069: informasi, changelog, benchmark, overview, inspirasi dan navigasi; hasil ukur tidak boleh direkayasa.

- FEAT-040: FAQ Item melalui CMS dengan sesi sah; FR-193–FR-198 dan FR-096–FR-104 berlaku. Tidak ada modul admin utama baru; penempatan kontrol detail TBD. Prioritas FAQ tetap P2.

Kekurangan pengujian domain yang belum terurai tetap dicatat sebagai gap; daftar ini tidak menggantikan acceptance criteria atomik.

## 13. Business Rules

Pisahkan tiga konsep:

### Publication Status

- Draft.
- Scheduled.
- Published.
- Archived.
- Trash.

Preview merupakan tindakan, bukan status publikasi.

### Visibility

- Public.
- Unlisted.
- Private.

Unlisted bukan Private.

### Domain Status

Status khusus proyek, roadmap, pembelajaran, tontonan, dan jenis konten lain.

Konten privat dan draf tidak boleh muncul melalui:

- Halaman publik.
- Global Search.
- RSS Feed.
- Sitemap publik.
- Knowledge Graph.
- Ask About Me (FAQ; hanya Published dan Public, DEC-029).
- Statistik publik yang mengungkap informasi privat.

Penyembunyian menu bukan kontrol akses.

Penghapusan kategori tidak boleh otomatis menghapus konten.

Semester dan mata kuliah merupakan data terstruktur, bukan sekadar tag.

Berkas akademik dan koleksi digital hanya dipublikasikan jika memiliki izin yang sesuai.

Konten berhak cipta tanpa izin distribusi cukup menampilkan metadata dan tautan sumber yang sah.

Model koleksi mendukung:

- Anime.
- Manga.
- Film.
- Rating pribadi.
- Ulasan pribadi.
- Status tontonan atau bacaan.
- Watchlist dan reading list.
- Genre.
- Koleksi favorit.

Administrator dapat membuat koleksi seperti:

- Top 3 Anime.
- Top 10 Film.
- Episode favorit.
- Chapter favorit.
- Karakter favorit.
- Adegan favorit.

Jumlah dan urutan koleksi dapat dikonfigurasi.

Jangan membuat fitur Top 3 sebagai struktur yang kaku.

Kategori musik dalam Media Collection masih opsional dan membutuhkan persetujuan lebih lanjut. Spotify Integration tetap termasuk fitur yang disetujui.

## 14. Non-Functional Requirements

| NFR ID | Aspek | Kriteria verifikasi | Status |
|---|---|---|---|
| NFR-001 | Security | Akses admin tanpa sesi ditolak; rahasia tidak terekspos | Proposed / target TBD |
| NFR-002 | Privacy | Private/Draft tidak muncul di kanal publik | Proposed / target TBD |
| NFR-003 | Accessibility | Target WCAG 2.2 Level AA sesuai FDA-11. Target sentuh internal 44 × 44 CSS px. Uji otomatis dan manual termasuk autentikasi, keyboard, fokus dan reflow. | Approved target / implementasi Not Run |
| NFR-004 | Performance | FDA-13 menyetujui anggaran aset awal Design System. Ukur payload cold-cache mobile dan desktop serta waktu respons; ambang di luar anggaran aset masih TBD. | Approved asset budget / implementasi Not Run |
| NFR-005 | Responsiveness | Uji fungsi pada viewport yang ditetapkan di UI_UX, reflow, zoom dan keyboard. | Design baseline / implementasi Not Run |
| NFR-006 | Availability | Gangguan integrasi tidak mematikan fungsi utama; SLA TBD | Proposed / target TBD |
| NFR-007 | Reliability | Kegagalan tidak dinyatakan sukses; hasil lama tidak dipalsukan | Proposed / target TBD |
| NFR-008 | Maintainability | Perubahan tercatat dan dapat ditelusuri | Proposed / target TBD |
| NFR-009 | Scalability | Evaluasi kapasitas berdasarkan beban aktual; target TBD | Proposed / target TBD |
| NFR-010 | SEO | Metadata dan indeks hanya untuk konten yang diizinkan | Proposed / target TBD |
| NFR-011 | Localization | Konten bahasa Indonesia/Inggris terpisah; routing TBD | Proposed / target TBD |
| NFR-012 | Data Integrity | Referensi konten valid; tidak ada duplikasi sumber | Proposed / target TBD |
| NFR-013 | Backup and Recovery | Uji backup/restore sesuai cakupan; RPO/RTO TBD | Proposed / target TBD |
| NFR-014 | Observability | Catat status kegagalan tanpa kredensial atau data privat | Proposed / target TBD |
| NFR-015 | Browser Compatibility | Uji browser sasaran yang disetujui; daftar TBD | Proposed / target TBD |
| NFR-016 | Cost Efficiency | Inventaris biaya aktual; penyimpangan Rp0 disetujui pemilik | Proposed / target TBD |


FDA-13 menetapkan anggaran payload [Design System](../design/DESIGN_SYSTEM.md) sebagai target awal NFR-004. Lampirkan hasil pengukuran aktual sebelum gate P0.

## 15. Content and Data Requirements

CONTENT.md dan CONTENT_MODEL.md adalah acuan konseptual. Data produksi tanpa konten pribadi palsu; sumber aktual; data browser terpisah. Hak distribusi diverifikasi.

## 16. External Integration Requirements

Integrasi yang telah dibahas:

| Integrasi | Alternatif |
|---|---|
| GitHub | Informasi proyek dan repositori manual |
| MyAnimeList | Koleksi anime dan manga manual |
| Letterboxd | Koleksi film dan ulasan manual |
| Spotify | Koleksi musik dan tautan favorit manual |
| Lighthouse | Hasil benchmark aktual yang dimasukkan manual |


Jangan membuat informasi sinkronisasi, statistik, atau aktivitas palsu.

Kelayakan API, kuota, biaya, dan metode sinkronisasi belum diverifikasi.

Integrasi tidak boleh menjadi penghalang bagi fungsi utama website. DEC-026: repositori manual P0; sinkronisasi API P1 jika layak.

## 17. Security and Privacy Requirements

FR-176–FR-181 memperjelas akses langsung, penarikan distribusi, cache PWA, kredensial dan validasi input. Salinan pihak ketiga atau unduhan yang telah terjadi tidak dapat dijamin dihapus. Mekanisme cache, rate limit, isolasi dan timeout ditentukan Phase 04; tidak boleh menghalangi pengujian perilaku akses.

Private dan Draft tidak dapat ditemukan atau diakses publik; Unlisted bukan Private. Kontak pengunjung tidak publik, kredensial tidak terekspos; eksekusi kode tidak dapat mengakses data internal. Metode teknis Phase 04.

## 18. Error Handling and Edge Cases

Kondisi login salah, akses tidak sah, unggah gagal, timeout, error compiler, data kosong, rate limit, dan kegagalan sinkronisasi dirinci pada §19. Alur alternatif menggunakan fallback atau keadaan kosong; tidak mengarang hasil.

## 19. Acceptance Criteria

| AC ID | Requirement ID | Given | When | Then |
|---|---|---|---|---|
| AC-001 | FR-001 | Pengunjung tanpa akun | Buka Home dan navigasi desktop/mobile | Workspace menjadi default. Logo menuju Home, menu aktif benar, tujuh kelompok mengikuti SITEMAP, main dan footer dapat dijangkau serta theme control tersedia. |
| AC-002 | FR-002 | Referensi historis capability, bukan pengujian atomik | Lihat AC-091, AC-092, AC-093, AC-094, AC-095, AC-175 | Hasil dinilai pada skenario turunan. |
| AC-003 | FR-003 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada CMS dasar | Draf dapat disimpan dan konten berizin diterbitkan tanpa perubahan kode atau deployment ulang. |
| AC-004 | FR-004 | Admin telah menyimpan entri dan media berizin | Muat ulang konten | Isi dan referensi berkas tetap konsisten. |
| AC-005 | FR-005 | Data contoh yang sah tersedia untuk Keamanan dan privasi | Buka atau jalankan Keamanan dan privasi | Permintaan langsung ke konten privat atau draf ditolak; kredensial tidak terlihat pada keluaran publik. |
| AC-006 | FR-006 | Halaman pada layar sempit dan lebar | Navigasi dan jalankan fungsi utama | Kontrol dapat dijangkau tanpa kehilangan fungsi, sesuai viewport, reflow dan zoom dalam UI_UX. |
| AC-007 | FR-007 | Target rilis dan domain disetujui | Verifikasi deployment, DNS dan HTTPS | Akses melalui davidatha.my.id, DNS dan HTTPS terbukti pada target rilis; bila gagal rilis ditahan. |
| AC-008 | FR-008 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Home | Perubahan profil atau proyek unggulan tampil di Home dari sumber yang sama. |
| AC-009 | FR-009 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Now Page | Aktivitas terkini yang diterbitkan menampilkan periode dan pembaruan terakhir. |
| AC-010 | FR-010 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka About Me | Biografi dan foto yang diizinkan tampil tanpa informasi yang belum disediakan. |
| AC-011 | FR-011 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Social Links | Tautan yang diperbarui tampil konsisten di Social Links, Contact dan Footer. |
| AC-012 | FR-012 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Certificates | Sertifikat berizin menampilkan penerbit, tanggal dan bukti yang tersedia. |
| AC-013 | FR-013 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Curriculum Vitae | CV hanya memuat informasi yang disetujui; berkas dapat dibuka jika izin tersedia. |
| AC-014 | FR-014 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Contact | Metode kontak yang disetujui dapat digunakan tanpa membuka kontak privat. |
| AC-015 | FR-015 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Projects | Detail proyek menunjukkan kontribusi pribadi, bantuan AI, dokumentasi dan tautan yang tersedia. |
| AC-016 | FR-016 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka GitHub Activity | Repositori manual berlabel sumber tetap tersedia tanpa API; aktivitas sinkron tidak dipalsukan. |
| AC-017 | FR-017 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka College | Informasi universitas dan program studi tampil dari data pemilik yang diterbitkan. |
| AC-018 | FR-018 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Courses | Memilih semester menampilkan mata kuliah dan dokumen terkait tanpa duplikasi karya proyek. |
| AC-019 | FR-019 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Academic Transcript | Transkrip baru tidak dapat dibuka publik sampai pemilik secara eksplisit mengizinkan. |
| AC-020 | FR-020 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Campus Activities | Kegiatan kampus yang diterbitkan menampilkan deskripsi, tanggal dan media berizin. |
| AC-021 | FR-021 | Data contoh yang sah tersedia untuk GPA Calculator | Buka atau jalankan GPA Calculator | Input sintetis 8 SKS dengan 28 nilai mutu menghasilkan 3,50; input invalid dan nol SKS ditangani. |
| AC-022 | FR-022 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Personal Thoughts | Tulisan terbit dapat dibaca; draf tidak dapat ditemukan melalui URL langsung. |
| AC-023 | FR-023 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Learning Tracker | Topik pembelajaran menampilkan progres dan sumber yang dicatat pemilik. |
| AC-024 | FR-024 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Digital Library | Metadata koleksi tampil; berkas tanpa izin distribusi tidak dapat diunduh. |
| AC-025 | FR-025 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Media Collection | Daftar anime, manga dan film menampilkan status serta rating aktual; urutan favorit dapat diubah. |
| AC-026 | FR-026 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Personal Gallery | Album hanya menampilkan foto yang diizinkan dan tidak mengekspos foto privat. |
| AC-027 | FR-027 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Public Roadmap | Target pribadi menampilkan progres dan status, terpisah dari changelog website. |
| AC-028 | FR-028 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka About Website | Informasi website yang diterbitkan tampil tanpa mengarang riwayat. |
| AC-029 | FR-029 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Changelog | Versi dan catatan perubahan aktual dapat ditelusuri dari daftar changelog. |
| AC-030 | FR-030 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Benchmark | Hasil benchmark menunjukkan halaman, metode, waktu dan bukti; tanpa pengukuran tidak ada skor. |
| AC-031 | FR-031 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Technical Overview | Teknologi dan arsitektur yang benar-benar digunakan tampil dalam satu halaman. |
| AC-032 | FR-032 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Inspirations | Referensi inspirasi menampilkan atribusi dan tautan sumber yang sah. |
| AC-033 | FR-033 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Sitemap Graph | Graph sitemap hanya menunjukkan halaman yang boleh ditemukan publik. |
| AC-034 | FR-034 | Data aktual berstatus Published dan diizinkan | Pengunjung membuka Website Statistics | Statistik menampilkan periode dan hasil aktual tanpa mengungkap data privat. |
| AC-035 | FR-035 | Data contoh yang sah tersedia untuk Online Compiler | Buka atau jalankan Online Compiler | Program valid menghasilkan output; program gagal, timeout atau dihentikan memiliki status berbeda dan tidak mengakses rahasia. |
| AC-036 | FR-036 | Data contoh yang sah tersedia untuk Guestbook | Buka atau jalankan Guestbook | Kiriman baru tidak muncul sampai disetujui admin; kontak tidak ikut tampil. |
| AC-037 | FR-037 | Data contoh yang sah tersedia untuk Feedback | Buka atau jalankan Feedback | Feedback privat dapat ditinjau admin tanpa ditampilkan di halaman publik. |
| AC-038 | FR-038 | Data contoh yang sah tersedia untuk Interactive Knowledge Graph | Buka atau jalankan Interactive Knowledge Graph | Node dan hubungan yang diizinkan dapat dipilih; node privat tidak muncul. |
| AC-039 | FR-039 | Konten publik dan privat memiliki istilah yang sama | Tekan Ctrl + K dan cari istilah | Hanya hasil publik yang diizinkan beserta cuplikannya tampil. |
| AC-040 | FR-040 | FAQ Published + Public tersedia dengan urutan tersimpan | Buka Ask About Me | Daftar menampilkan pertanyaan sesuai urutan; tanpa FAQ yang memenuhi izin tampilkan empty state. |
| AC-041 | FR-041 | Data contoh yang sah tersedia untuk Spotify Integration | Buka atau jalankan Spotify Integration | Musik atau tautan favorit aktual tampil dari sumber berlabel; fallback manual tersedia. |
| AC-042 | FR-042 | Data contoh yang sah tersedia untuk GitHub Integration | Buka atau jalankan GitHub Integration | Sinkronisasi repositori tidak menduplikasi entri; kegagalan meninggalkan status aktual dan fallback manual. |
| AC-043 | FR-043 | Data contoh yang sah tersedia untuk Project Version History | Buka atau jalankan Project Version History | Versi proyek ditampilkan pada detail proyek terkait, bukan menu utama baru. |
| AC-044 | FR-044 | Data contoh yang sah tersedia untuk Bilingual Website | Buka atau jalankan Bilingual Website | Pengunjung dapat memilih bahasa yang tersedia; terjemahan yang hilang tidak dianggap tersedia. |
| AC-045 | FR-045 | Data contoh yang sah tersedia untuk RSS Feed | Buka atau jalankan RSS Feed | Feed memuat konten publik yang diizinkan dan mengecualikan konten yang ditarik. |
| AC-046 | FR-046 | Data contoh yang sah tersedia untuk MyAnimeList Integration | Buka atau jalankan MyAnimeList Integration | Anime/manga hasil sinkron dapat dikenali sumbernya dan dikelola manual saat gagal. |
| AC-047 | FR-047 | Data contoh yang sah tersedia untuk Letterboxd Integration | Buka atau jalankan Letterboxd Integration | Film hasil sinkron dapat dikenali sumbernya dan dikelola manual saat gagal. |
| AC-048 | FR-048 | Daftar berizin dengan filter, sorting dan pagination aktif | Pilih List, Grid, Table, Timeline atau Masonry yang tersedia | Representasi berubah dengan dataset, isi, jumlah, urutan, filter, halaman dan eligibility yang sama. Preferensi lokal Content View terpisah dan dapat direset. |
| AC-049 | FR-049 | Browser menyediakan atau tidak menyediakan preferensi OS | Buka situs, pilih Dark, lalu System | Tema diterapkan melalui token semantik; System mengikuti OS dan fallback Light jika sinyal tidak tersedia. Uji render awal tanpa flash dan tanpa hydration mismatch. |
| AC-050 | FR-050 | Data contoh yang sah tersedia untuk Website Preferences | Buka atau jalankan Website Preferences | Preferensi bertahan setelah reload browser yang sama dan dapat direset tanpa akun. |
| AC-051 | FR-051 | Daftar berisi beberapa kategori | Pilih kategori dan urutkan | Hanya item kategori terpilih tampil dengan urutan yang diminta. |
| AC-052 | FR-052 | Halaman publik terbuka | Tambah bookmark lalu reload | Bookmark tersedia pada browser yang sama. |
| AC-053 | FR-053 | Halaman publik terbuka | Bagikan halaman | Tautan tidak berisi token atau kredensial. |
| AC-054 | FR-054 | Dokumen publik berizin dan dokumen privat tersedia | Buka masing-masing URL dokumen | Dokumen publik terbaca; dokumen privat ditolak. |
| AC-055 | FR-055 | Tulisan publik terbuka | Aktifkan mode baca | Isi tulisan tetap sama; penyajian mode baca aktif. |
| AC-056 | FR-056 | Pengunjung membuka dua halaman publik | Buka recently viewed | Riwayat lokal mencatat halaman yang dilihat. |
| AC-057 | FR-057 | Pengunjung pernah membuka halaman publik | Putus koneksi dan buka kembali | Fallback tersedia tanpa konten privat atau sesi admin. |
| AC-058 | FR-058 | Fokus berada pada editor | Ketik pintasan yang konflik | Pengetikan tidak terambil alih oleh pintasan global. |
| AC-059 | FR-059 | Pemeriksaan layanan gagal atau belum tersedia | Buka status | Status gagal atau tidak diketahui ditampilkan, bukan sehat palsu. |
| AC-060 | FR-060 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Dashboard | Dashboard memperlihatkan ringkasan konten yang tersedia dan status pengelolaan kepada admin saja. |
| AC-061 | FR-061 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Profile Management | Admin dapat memperbarui foto, biografi, tautan sosial, sertifikat, CV dan kontak; hanya data berizin yang tampil. |
| AC-062 | FR-062 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Project Management | Admin menyimpan proyek beserta kontribusi, dokumen, media, tautan, status dan versi terkait. |
| AC-063 | FR-063 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Campus Management | Admin mengaitkan semester, mata kuliah, RPS, materi, tugas, transkrip dan aktivitas; transkrip default privat. |
| AC-064 | FR-064 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Personal Management | Admin dapat mengelola tulisan, pembelajaran dan galeri dengan status serta izin masing-masing. |
| AC-065 | FR-065 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Digital Library Management | Admin menyimpan metadata, sumber, kategori dan izin; distribusi berkas tanpa izin ditolak. |
| AC-066 | FR-066 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Roadmap Management | Admin memperbarui target, progres dan status pribadi tanpa mengubah roadmap pengembangan website. |
| AC-067 | FR-067 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Media Management | Admin menyunting rating, ulasan dan status media serta mengatur jumlah dan urutan koleksi favorit. |
| AC-068 | FR-068 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Guestbook & Feedback | Admin menyetujui atau menolak kiriman; feedback dan kontak tidak otomatis menjadi publik. |
| AC-069 | FR-069 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Website Management | Admin memperbarui informasi, changelog, benchmark, overview, inspirasi dan navigasi dari data aktual. |
| AC-070 | FR-070 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Compiler Management | Admin mengaktifkan hanya bahasa yang layak dan contoh kode yang tersedia; fitur dapat dinonaktifkan. |
| AC-071 | FR-071 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Analytics | Admin melihat agregat aktual dengan periode, tanpa membuka kontak atau data privat pada statistik publik. |
| AC-072 | FR-072 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Integrations | Admin melihat status dan waktu sinkronisasi; kredensial tidak tampil dalam log. |
| AC-073 | FR-073 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Settings & Security | Admin dapat mengubah kata sandi, mengelola sesi, konfigurasi dan melihat audit yang tidak memuat rahasia. |
| AC-074 | FR-074 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Backup & Restore | Admin dapat memeriksa hasil backup dan restore; kegagalan tidak dilaporkan sukses. |
| AC-075 | FR-075 | Admin menyunting teks dengan format | Simpan dan preview | Format tersimpan tanpa publikasi otomatis. |
| AC-076 | FR-076 | Admin memasukkan Markdown | Preview | Format Markdown terlihat tanpa mengeksekusi input berbahaya. |
| AC-077 | FR-077 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Draft & Publish | Draf belum lengkap dapat tersimpan; publikasi hanya berhasil setelah validasi izin dan atribut. |
| AC-078 | FR-078 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Preview | Preview hanya bisa diakses admin dan tidak mengubah status konten. |
| AC-079 | FR-079 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Scheduled Publish | Konten Scheduled tidak terbit sebelum jadwal; kegagalan validasi mencegah publikasi. |
| AC-080 | FR-080 | Draf diedit tanpa publish | Muat ulang setelah autosave berhasil | Perubahan sementara dapat dipulihkan dan status tetap Draft. |
| AC-081 | FR-081 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Revision History | Riwayat memperlihatkan versi terdahulu dan waktu perubahan. |
| AC-082 | FR-082 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Trash | Item Trash tidak tersedia publik; restore tidak otomatis membuka akses publik. |
| AC-083 | FR-083 | Administrator memiliki sesi sah dan data domain tersedia | Simpan perubahan pada Privacy Control | Mengubah visibility ke Private menutup akses langsung dan kanal penemuan yang dikelola website. |
| AC-084 | FR-084 | Admin mengisi SEO untuk draf privat | Periksa metadata publik | Metadata privat tidak tampil. |
| AC-085 | FR-085 | Admin memilih tiga proyek yang dapat dikelola | Arsipkan massal | Hasil masing-masing dilaporkan; aturan kegagalan parsial Pending Owner Decision. |
| AC-086 | FR-086 | Admin mengimpor data dengan entri invalid | Jalankan impor | Entri invalid tidak dinyatakan sukses; kebijakan parsial masih terbuka. |
| AC-087 | FR-087 | Konten Indonesia sudah ada | Simpan terjemahan Inggris | Terjemahan terkait sumber yang sama tanpa menimpa isi Indonesia. |
| AC-088 | FR-088 | Data contoh yang sah tersedia untuk Lighthouse Integration | Buka atau jalankan Lighthouse Integration | Hasil Lighthouse aktual dapat dimasukkan manual bersama tanggal dan bukti. |
| AC-089 | FR-089 | Historis | — | Not Applicable — superseded oleh DEC-029 |
| AC-090 | FR-090 | Password benar, faktor kedua belum valid | Coba CMS sebelum dan sesudah faktor valid atau jalankan pemulihan yang sah | CMS menolak sesi parsial. Faktor sah baru menerbitkan FullAdmin. Recovery code sekali pakai; pemulihan lokal mencabut sesi lama dan melakukan enrollment serta validasi TOTP ulang. |
| AC-091 | FR-091 | Password administrator valid dan faktor kedua sah | Login dan selesaikan challenge | Sesi FullAdmin dibuat hanya setelah faktor kedua sah |
| AC-092 | FR-092 | Kredensial salah | Login | Tidak ada sesi dan pesan gagal tidak mengungkap rahasia |
| AC-093 | FR-093 | Tidak ada FullAdmin, termasuk sesi parsial | Buka fungsi admin | Akses ditolak tanpa membocorkan data |
| AC-094 | FR-094 | Sesi telah habis | Akses admin | Akses ditolak dan autentikasi ulang diperlukan |
| AC-095 | FR-095 | Sesi aktif | Logout | Sesi tidak dapat digunakan kembali |
| AC-096 | FR-096 | Admin terautentikasi dan input valid | Simpan konten | Konten tersimpan tanpa perubahan kode atau deployment ulang |
| AC-097 | FR-097 | Admin mengisi konten | Simpan Draft | Konten tidak dapat diakses publik |
| AC-098 | FR-098 | Konten Draft | Admin meminta preview | Isi terlihat oleh admin tanpa mengubah status |
| AC-099 | FR-099 | Konten valid dan berizin | Admin memilih Publish | Status Published; akses sesuai visibility |
| AC-100 | FR-100 | Konten valid dan jadwal sah | Waktu jadwal tercapai | Publikasi sesuai visibility; sebelum jadwal tidak publik |
| AC-101 | FR-101 | Konten Published | Admin mengarsipkan | Status Archived dan tidak muncul di permukaan publik |
| AC-102 | FR-102 | Konten tersedia | Admin memindah ke Trash | Tidak tersedia publik |
| AC-103 | FR-103 | Konten di Trash, administrator berizin | Jalankan restore dan validasi relasi serta permission | Konten kembali Draft dengan visibility lama. Jika validasi gagal, tampilkan kegagalan dan jangan buka akses publik. Publikasi ulang memerlukan aksi dan validasi terpisah. |
| AC-104 | FR-104 | Konten Published Public | Admin menjadikan Private | Akses publik langsung dan seluruh kanal penemuan diblokir |
| AC-105 | FR-105 | Konten tersedia | Admin mengubah konten | Versi sebelum perubahan dan waktu perubahan dapat ditinjau |
| AC-106 | FR-106 | Berkas tidak valid atau penyimpanan gagal | Unggah | Tidak ada referensi media rusak; pesan gagal dan konten lama tetap |
| AC-107 | FR-107 | Semester dan mata kuliah valid | Admin menambah dokumen akademik | Dokumen dirujuk ke mata kuliah; filter semester sesuai; tidak ada duplikasi proyek |
| AC-108 | FR-108 | Bobot resmi telah diverifikasi | Masukkan nilai atau SKS tidak valid | Input ditolak dan hasil tidak menyesatkan |
| AC-109 | FR-109 | Tidak ada SKS yang dihitung | Hitung | Tidak membagi nol; tampilkan hasil belum tersedia |
| AC-110 | FR-110 | Aturan kampus telah disetujui | Simulasikan pengulangan | Hasil mengikuti aturan resmi tanpa menghitung ganda di luar kebijakan |
| AC-111 | FR-111 | Pengunjung mengisi simulasi | Simpan atau ekspor | Data lokal tidak mengubah transkrip pemilik |
| AC-112 | FR-112 | Bahasa didukung dan program valid | Run | Output program tampil sesuai input |
| AC-113 | FR-113 | Kode tidak valid secara sintaks | Run | Pesan error tampil tanpa mengungkap infrastruktur |
| AC-114 | FR-114 | Program gagal saat berjalan | Run | Kesalahan ditampilkan dan eksekusi berakhir aman |
| AC-115 | FR-115 | Program melampaui batas yang disetujui | Run | Eksekusi berhenti dan status timeout tampil |
| AC-116 | FR-116 | Program berjalan | Stop | Eksekusi dihentikan dan status tampil |
| AC-117 | FR-117 | Kode mencoba mengakses rahasia/sesi/data privat | Run | Akses ditolak; tidak ada kebocoran atau perubahan data internal |
| AC-118 | FR-118 | Koleksi memiliki item sah | Admin ubah jumlah atau urutan | Jumlah tidak dibatasi Top 3 dan urutan tersimpan |
| AC-119 | FR-119 | Kiriman baru valid | Pengunjung mengirim | Kiriman tidak publik sampai admin menyetujui |
| AC-120 | FR-120 | Kiriman menunggu moderasi | Admin menolak | Tidak muncul publik; kontak tetap privat |
| AC-121 | FR-121 | Pengunjung mengisi pesan dan kontak | Kirim | Admin dapat meninjau; kontak tidak tampil publik |
| AC-122 | FR-122 | Konten Private/Draft tersedia | Cari kata yang cocok | Konten tidak muncul pada hasil atau cuplikan |
| AC-123 | FR-123 | Pengunjung tanpa akun | Ubah preferensi | Preferensi tersedia setelah muat ulang pada browser yang sama |
| AC-124 | FR-124 | Preferensi lokal tersimpan | Reset | Nilai kembali default tanpa menghapus konten pemilik |
| AC-125 | FR-125 | Ada FAQ Draft, Private, Unlisted, Archived atau Trash | Buka daftar, cari kata kunci atau akses langsung | Tidak ada pertanyaan, jawaban atau cuplikan dari FAQ selain Published + Public. |
| AC-126 | FR-126 | Halaman tidak memiliki konten | Pengunjung membuka atau admin menyembunyikan | Empty state/Coming Soon atau menu tersembunyi; akses privat tetap ditolak |
| AC-127 | FR-127 | Lingkungan produksi baru | Inisialisasi | Tidak ada profil, proyek, ulasan atau kiriman dummy; konfigurasi operasional sah diperbolehkan |
| AC-128 | FR-128 | Belum ada pengukuran | Buka Benchmark | Tidak menampilkan skor fiktif |
| AC-129 | FR-129 | Tidak ada statistik terukur | Buka statistik | Tidak menampilkan angka palsu atau informasi privat |
| AC-130 | FR-130 | Admin sah dan cakupan disetujui | Backup | Cadangan sesuai cakupan dan hasil dicatat |
| AC-131 | FR-131 | Cadangan valid dan admin sah | Restore | Data sesuai cakupan dipulihkan; kegagalan tidak dinyatakan sukses |
| AC-132 | FR-132 | Fitur belum siap | Admin menonaktifkan | Fungsi utama tetap tersedia |
| AC-133 | FR-133 | Layanan aktif dan data sah | Sinkronisasi | Data aktual tercatat dengan sumber dan waktu; tidak duplikat |
| AC-134 | FR-134 | Layanan gagal atau timeout | Sinkronisasi | Status gagal dicatat; tidak mengarang data; fungsi utama tetap tersedia |
| AC-135 | FR-135 | Kredensial tidak berlaku | Panggil layanan | Gagal aman; admin diberi status tanpa membocorkan kredensial |
| AC-136 | FR-136 | Kuota terlampaui | Panggil layanan | Hentikan percobaan sesuai kebijakan TBD; tampilkan status aktual |
| AC-137 | FR-137 | Layanan tidak tersedia | Admin gunakan alternatif | Data manual berlabel sumber tanpa duplikasi |
| AC-138 | FR-138 | Layanan aktif dan data sah | Sinkronisasi | Data aktual tercatat dengan sumber dan waktu; tidak duplikat |
| AC-139 | FR-139 | Layanan gagal atau timeout | Sinkronisasi | Status gagal dicatat; tidak mengarang data; fungsi utama tetap tersedia |
| AC-140 | FR-140 | Kredensial tidak berlaku | Panggil layanan | Gagal aman; admin diberi status tanpa membocorkan kredensial |
| AC-141 | FR-141 | Kuota terlampaui | Panggil layanan | Hentikan percobaan sesuai kebijakan TBD; tampilkan status aktual |
| AC-142 | FR-142 | Layanan tidak tersedia | Admin gunakan alternatif | Data manual berlabel sumber tanpa duplikasi |
| AC-143 | FR-143 | Layanan aktif dan data sah | Sinkronisasi | Data aktual tercatat dengan sumber dan waktu; tidak duplikat |
| AC-144 | FR-144 | Layanan gagal atau timeout | Sinkronisasi | Status gagal dicatat; tidak mengarang data; fungsi utama tetap tersedia |
| AC-145 | FR-145 | Kredensial tidak berlaku | Panggil layanan | Gagal aman; admin diberi status tanpa membocorkan kredensial |
| AC-146 | FR-146 | Kuota terlampaui | Panggil layanan | Hentikan percobaan sesuai kebijakan TBD; tampilkan status aktual |
| AC-147 | FR-147 | Layanan tidak tersedia | Admin gunakan alternatif | Data manual berlabel sumber tanpa duplikasi |
| AC-148 | FR-148 | Layanan aktif dan data sah | Sinkronisasi | Data aktual tercatat dengan sumber dan waktu; tidak duplikat |
| AC-149 | FR-149 | Layanan gagal atau timeout | Sinkronisasi | Status gagal dicatat; tidak mengarang data; fungsi utama tetap tersedia |
| AC-150 | FR-150 | Kredensial tidak berlaku | Panggil layanan | Gagal aman; admin diberi status tanpa membocorkan kredensial |
| AC-151 | FR-151 | Kuota terlampaui | Panggil layanan | Hentikan percobaan sesuai kebijakan TBD; tampilkan status aktual |
| AC-152 | FR-152 | Layanan tidak tersedia | Admin gunakan alternatif | Data manual berlabel sumber tanpa duplikasi |
| AC-153 | FR-153 | Layanan aktif dan data sah | Sinkronisasi | Data aktual tercatat dengan sumber dan waktu; tidak duplikat |
| AC-154 | FR-154 | Layanan gagal atau timeout | Sinkronisasi | Status gagal dicatat; tidak mengarang data; fungsi utama tetap tersedia |
| AC-155 | FR-155 | Kredensial tidak berlaku | Panggil layanan | Gagal aman; admin diberi status tanpa membocorkan kredensial |
| AC-156 | FR-156 | Kuota terlampaui | Panggil layanan | Hentikan percobaan sesuai kebijakan TBD; tampilkan status aktual |
| AC-157 | FR-157 | Layanan tidak tersedia | Admin gunakan alternatif | Data manual berlabel sumber tanpa duplikasi |
| AC-158 | FR-158 | Historis | — | Not Applicable — superseded oleh DEC-029 |
| AC-159 | FR-159 | Historis | — | Not Applicable — superseded oleh DEC-029 |
| AC-160 | FR-160 | Historis | — | Not Applicable — superseded oleh DEC-029 |
| AC-161 | FR-161 | Historis | — | Not Applicable — superseded oleh DEC-029 |
| AC-162 | FR-162 | Fixture satu semester: SKS 3,3,2 dan bobot 4,3,3.5 | Hitung IPS | Total SKS 8, nilai mutu 28, IPS 3,50. |
| AC-163 | FR-163 | Dua semester: 8 SKS mutu 28 dan 4 SKS mutu 12 | Hitung IPK kumulatif | Total mutu 40 / 12 SKS; hasil sebelum pembulatan 3,333…; aturan pembulatan DEC-018. |
| AC-164 | FR-164 | Fixture IPS 8 SKS, mutu 28 | Ubah bobot mata kuliah 3 SKS dari 3 ke 4 | Mutu menjadi 31; rata-rata 3,875 sebelum pembulatan; data asal tetap. |
| AC-165 | FR-165 | Fixture 8 SKS mutu 28 dan rencana 4 SKS | Simulasikan target IPK 3,50 | Tambahan mutu yang diperlukan 14; rata-rata bobot 3,50 pada 4 SKS. |
| AC-166 | FR-166 | Konfigurasi bobot telah diverifikasi | Masukkan nilai yang ada dan yang tidak ada pada skala | Nilai sah dipetakan ke bobot; nilai tidak dikenal ditolak. |
| AC-167 | FR-167 | Hasil simulasi berisi SKS, bobot dan rata-rata | Ekspor hasil | Berkas hasil memuat data simulasi, bukan transkrip pemilik. |
| AC-168 | FR-168 | Editor kosong | Ketik kode contoh | Teks editor memuat perubahan persis sebelum Run. |
| AC-169 | FR-169 | Daftar bahasa didukung tersedia | Pilih bahasa yang tersedia | Bahasa aktif sesuai pilihan; bahasa tidak didukung tidak ditawarkan. |
| AC-170 | FR-170 | Program contoh menerima input | Masukkan input dan Run | Output sesuai input yang diberikan. |
| AC-171 | FR-171 | Editor berisi kode | Reset | Kode kembali ke keadaan awal yang ditetapkan; kebijakan konfirmasi Pending Review. |
| AC-172 | FR-172 | Editor berisi kode | Unduh | Berkas memuat kode saat ini. |
| AC-173 | FR-173 | Kode tersimpan lokal | Muat ulang browser yang sama | Kode dapat dipulihkan tanpa akun. |
| AC-174 | FR-174 | Contoh kode tersedia untuk bahasa aktif | Pilih contoh | Editor memuat contoh yang sesuai bahasa. |
| AC-175 | FR-175 | Admin bersesi sah dan kata sandi saat ini valid | Ubah kata sandi | Kata sandi baru dapat dipakai; kata sandi lama ditolak. |
| AC-176 | FR-176 | Berkas privat memiliki URL yang diketahui pengunjung | Buka URL tanpa sesi | Akses ditolak dan isi berkas tidak dikirim. |
| AC-177 | FR-177 | Draf memiliki slug yang diketahui | Buka URL langsung tanpa sesi | Isi dan metadata draf tidak dikirim. |
| AC-178 | FR-178 | Konten sebelumnya Published Public | Ubah ke Private atau tarik publikasi | Akses langsung dan berkas ditolak; Search, RSS, Sitemap, Graph, statistik dan Ask About Me tidak memberi isi atau cuplikan; cache yang dikelola tidak menawarkan salinan. Salinan eksternal tidak dijamin hilang. |
| AC-179 | FR-179 | Konten telah ditarik dari akses publik | Buka ulang melalui PWA setelah aplikasi menerima perubahan akses | Salinan dalam kendali website tidak lagi ditawarkan; salinan pihak ketiga/unduhan tidak dapat dijamin hilang. |
| AC-180 | FR-180 | Admin telah memasukkan kredensial layanan | Buka log dan keluaran publik | Kredensial tidak terlihat pada log atau halaman publik. |
| AC-181 | FR-181 | Pengunjung mengirim pesan kosong atau input yang tidak memenuhi aturan | Kirim | Kiriman invalid ditolak, tidak masuk daftar publik; batas rinci TBD. |
| AC-182 | FR-182 | Pengunjung mengisi simulasi tanpa akun | Simpan dan muat ulang browser yang sama | Input simulasi kembali tanpa mengubah transkrip pemilik. |
| AC-183 | FR-183 | Kiriman valid menunggu moderasi | Admin menyetujui | Pesan yang diizinkan tampil tanpa informasi kontak. |
| AC-184 | FR-184 | Kiriman pernah tampil publik | Admin menghapus | Kiriman tidak lagi disediakan oleh website. |
| AC-185 | FR-185 | Admin membuat catatan nilai untuk course dan semester | Simpan | Catatan terkait course dan semester; default Private. |
| AC-186 | FR-186 | Item memiliki berkas tanpa izin distribusi | Admin mencoba publikasi berkas | Berkas tidak dipublikasikan; metadata dan tautan sah dapat tersedia. |
| AC-187 | FR-187 | Koleksi memiliki empat entri | Admin mengubah peringkat | Empat entri dapat tersimpan; peringkat tidak duplikat. |
| AC-188 | FR-188 | Admin memiliki laporan aktual dari alat ukur | Simpan hasil dengan halaman dan tanggal | Skor sesuai bukti dan periode; tidak ada nilai rekaan. |
| AC-189 | FR-189 | Admin mengubah satu tautan sosial yang diizinkan | Simpan | Social Links, Contact dan Footer menggunakan tautan yang sama. |
| AC-190 | FR-190 | Admin memilih proyek yang ada | Tambah catatan versi | Versi terkait proyek tersebut; label versi tidak duplikat pada proyek yang sama. |
| AC-191 | FR-191 | FAQ Published + Public terdaftar | Buka pertanyaan | Jawaban tersimpan ditampilkan tanpa menghasilkan teks baru. |
| AC-192 | FR-192 | FAQ berizin memuat kata kunci pada pertanyaan | Masukkan kata kunci | Hanya pertanyaan berizin yang cocok ditampilkan; tanpa kecocokan tampilkan keadaan kosong. |
| AC-193 | FR-193 | Sesi sah; pertanyaan dan jawaban baru | Simpan FAQ | Entri baru tersimpan sebagai draf sesuai CMS; tidak tampil publik sebelum Published + Public. |
| AC-194 | FR-194 | Sesi sah dan FAQ tersedia | Simpan perubahan pertanyaan atau jawaban | Isi tersimpan diperbarui; pengunjung hanya menerima versi berizin sesuai aturan CMS. |
| AC-195 | FR-195 | Sesi sah dan FAQ tersedia | Hapus FAQ sesuai alur Trash CMS | FAQ tidak dapat dibaca atau dicari publik; aturan penghapusan permanen mengikuti CMS. |
| AC-196 | FR-196 | Sesi sah; dua FAQ tersedia | Ubah posisi dan simpan | Urutan baru tersimpan dan daftar publik mengikuti urutan tersebut untuk entri berizin. |
| AC-197 | FR-197 | Sesi sah; FAQ memiliki pertanyaan dan jawaban valid | Publikasikan, tarik publikasi atau ubah visibilitas | FAQ tersedia hanya jika Published + Public; input kosong ditolak saat publikasi dan FAQ yang ditarik tidak muncul. |
| AC-198 | FR-198 | Tidak ada sesi administrator sah | Coba membuat, mengubah, menghapus, mengurutkan atau menerbitkan FAQ | Aksi ditolak dan isi maupun urutan tidak berubah. |
| AC-199 | FR-199 | Pengunjung tanpa akun memilih tema | Muat ulang di browser yang sama | Pilihan valid bertahan dan diselesaikan sebelum paint sejauh tersedia tanpa mismatch hydration. Storage ditolak atau nilai rusak memakai fallback aman, dengan pilihan sementara di memori. |
| AC-200 | FR-200 | Tema eksplisit tersimpan | Reset tema | Hanya key tema dihapus. Tema mengikuti System dan tetap berfungsi jika storage tidak tersedia. |
| AC-201 | FR-201 | Shell publik tampil, motion diizinkan | Tunggu siklus, fokuskan logo atau hentikan animasi | Rotasi CSS 360° selama 1,5 detik ease-in-out mulai tiap 10 detik tanpa layout shift. Fokus, tab tidak aktif, reduced motion dan Stop bekerja. Pilihan stop disimpan lokal jika tersedia. Tautan menuju Home. Fallback statis menahan kelulusan AC jika rotasi wajib tidak tersedia. |
| AC-202 | FR-202 | Raster monogram lama tersedia | Review SVG dan favicon sebelum P0 | Tracing manual mempertahankan siluet, transparansi, varian terang/gelap dan keterbacaan kecil. Bukti hak penggunaan serta approval visual pemilik tersedia. |
| AC-203 | FR-203 | Route publik aktif dan preferensi Workspace | Pilih Editorial atau Explorer, reload, kemudian reset | URL, dataset dan hak tetap. Fokus/scroll dipertahankan sejauh memungkinkan. Input/editor tidak hilang. Route khusus memakai fallback. Preferensi lokal terpisah dapat direset ke Workspace. |
| AC-204 | FR-204 | FullAdmin membuka Settings → Appearance | Ubah preset font, skala atau palet, lalu simpan draf | Pratinjau Light/Dark langsung terisolasi, publik dan CMS memakai konfigurasi semula. Allowlist, lisensi, anggaran dan kontras diperiksa. Permintaan tanpa izin atau berisi URL font eksternal, CSS/JS atau nilai bebas ditolak. |
| AC-205 | FR-205 | FullAdmin meninjau konfigurasi tervalidasi | Apply, kemudian reset ke default | Perubahan aktif atomik dan cache konfigurasi publik diperbarui atau fallback aman. CMS tidak berubah. Kegagalan mempertahankan versi aktif yang terbukti valid. Reset memulihkan default; audit mencatat aksi tanpa rahasia. |
| AC-206 | FR-206 | FullAdmin membuka editor profil atau proyek | Pilih aset atau unggah melalui staging dan finalize | Hanya objek Verified berizin dapat ditautkan. Kegagalan tidak mengubah referensi lama. Orphan ditangani sesuai OD-04 dan distribusi tetap tunduk pada parent serta izin aset. Tidak ada menu utama baru. |

Kriteria NFR tercantum pada §14 sebagai verifikasi nonfungsional.

## 20. Release Priorities

P0 → P1 → P2. P2 bukan syarat peluncuran pertama; prioritas administrator/CMS disetujui melalui DEC-024–025; GitHub manual P0 dan API P1 bersyarat melalui DEC-026. Backup & Restore P0 hanya kemampuan dasar; kemampuan lanjutan bertahap, tanpa prioritas detail final. Prioritas lain yang belum disetujui tetap Pending Review. Lihat FEATURES.md.

FDA-01–13: P0 mencakup Workspace, tema dan simpan/reset tema, monogram SVG serta motion, asset picker CMS dan TOTP. Site Layout, Content View dan Appearance tetap P2. FR-123/124 tetap mengatur preferensi ekspansi melalui FEAT-050; FR-199/200 khusus tema P0.

## 21. Requirements Traceability Matrix

| Requirement ID | Feature ID | Decision ID | Prioritas | Aktor | Halaman/modul | Model | AC ID | Status | Route kandidat | Content kandidat | Cakupan semantik |
|---|---|---|---|---|---|---|---|---|---|---|---|
| FR-001 | FEAT-001 | DEC-010, DEC-012, DEC-014, DEC-030 | P0 | Pengunjung | Fondasi website dan navigasi | MOD-049 | AC-001 | Accepted | ROUTE-001, ROUTE-067, ROUTE-068, ROUTE-072, ROUTE-074, ROUTE-075 | CNT-049 | Partially Covered — review perilaku dan relasi |
| FR-002 | FEAT-002 | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 | P0 | Administrator | Autentikasi administrator | MOD-042, MOD-043 | AC-002 (historis); AC-091, AC-092, AC-093, AC-094, AC-095, AC-175 | Accepted | ROUTE-044 | CNT-042, CNT-043 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-003 | FEAT-003 | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 | P0 | Administrator | CMS dasar | MOD-045, MOD-046 | AC-003 | Accepted | TBD / tidak perlu route tersendiri | CNT-045, CNT-046 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-004 | FEAT-004 | DEC-010, DEC-012, DEC-014 | P0 | Sistem | Database dan penyimpanan media | MOD-044 | AC-004 | Accepted | TBD / tidak perlu route tersendiri | CNT-044 | Partially Covered — review perilaku dan relasi |
| FR-005 | FEAT-005 | DEC-010, DEC-012, DEC-014 | P0 | Sistem | Keamanan dan privasi | — | AC-005 | Accepted | ROUTE-064, ROUTE-065, ROUTE-066 | TBD / data lintas domain | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-006 | FEAT-006 | DEC-010, DEC-012, DEC-014 | P0 | Sistem | Responsive website | — | AC-006 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-007 | FEAT-007 | DEC-010, DEC-012, DEC-014, DEC-015, DEC-034 | P0 | Sistem | Deployment davidatha.my.id | — | AC-007 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-008 | FEAT-008 | DEC-003, DEC-010, DEC-012, DEC-014 | P0 | Pengunjung | Home | MOD-001 | AC-008 | Accepted | ROUTE-001 | CNT-001 | Partially Covered — review perilaku dan relasi |
| FR-009 | FEAT-009 | DEC-003, DEC-010, DEC-012, DEC-014 | P0 | Pengunjung | Now Page | MOD-002 | AC-009 | Accepted | ROUTE-002 | CNT-002 | Partially Covered — review perilaku dan relasi |
| FR-010 | FEAT-010 | DEC-003, DEC-010, DEC-012, DEC-014 | P0 | Pengunjung | About Me | MOD-003 | AC-010 | Accepted | ROUTE-003 | CNT-003 | Partially Covered — review perilaku dan relasi |
| FR-011 | FEAT-011 | DEC-003, DEC-010, DEC-012, DEC-014 | P0 | Pengunjung | Social Links | MOD-004 | AC-011 | Accepted | ROUTE-004 | CNT-004 | Partially Covered — review perilaku dan relasi |
| FR-012 | FEAT-012 | DEC-003, DEC-010, DEC-012, DEC-014 | P0 | Pengunjung | Certificates | MOD-005 | AC-012 | Accepted | ROUTE-005, ROUTE-031 | CNT-005 | Partially Covered — review perilaku dan relasi |
| FR-013 | FEAT-013 | DEC-003, DEC-010, DEC-012, DEC-014 | P0 | Pengunjung | Curriculum Vitae | MOD-006 | AC-013 | Accepted | ROUTE-006 | CNT-006 | Partially Covered — review perilaku dan relasi |
| FR-014 | FEAT-014 | DEC-003, DEC-010, DEC-012, DEC-014 | P0 | Pengunjung | Contact | MOD-007 | AC-014 | Accepted | ROUTE-007 | CNT-007 | Partially Covered — review perilaku dan relasi |
| FR-015 | FEAT-015 | DEC-003, DEC-010, DEC-012, DEC-014, DEC-027 | P0 | Pengunjung | Projects | MOD-008 | AC-015 | Accepted | ROUTE-008, ROUTE-032 | CNT-008 | Partially Covered — review perilaku dan relasi |
| FR-016 | FEAT-016 | DEC-003, DEC-010, DEC-012, DEC-014, DEC-026 | P0 | Pengunjung | GitHub Activity | MOD-010 | AC-016 | Accepted | ROUTE-009 | CNT-010 | Partially Covered — review perilaku dan relasi |
| FR-017 | FEAT-017 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | College | MOD-012 | AC-017 | Accepted | ROUTE-010 | CNT-012 | Partially Covered — review perilaku dan relasi |
| FR-018 | FEAT-018 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Courses | MOD-013, MOD-014, MOD-015, MOD-016, MOD-017 | AC-018 | Accepted | ROUTE-011, ROUTE-034, ROUTE-035 | CNT-013, CNT-014, CNT-015, CNT-016, CNT-017 | Partially Covered — review perilaku dan relasi |
| FR-019 | FEAT-019 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Academic Transcript | MOD-018 | AC-019 | Accepted | ROUTE-012 | CNT-018 | Partially Covered — review perilaku dan relasi |
| FR-020 | FEAT-020 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Campus Activities | MOD-019 | AC-020 | Accepted | ROUTE-013, ROUTE-036 | CNT-019 | Partially Covered — review perilaku dan relasi |
| FR-021 | FEAT-021 | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 | P1 | Pengunjung | GPA Calculator | MOD-020 | AC-021 | Accepted | ROUTE-014 | CNT-020, CNT-056 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-022 | FEAT-022 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Personal Thoughts | MOD-021 | AC-022 | Accepted | ROUTE-015, ROUTE-037 | CNT-021 | Partially Covered — review perilaku dan relasi |
| FR-023 | FEAT-023 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Learning Tracker | MOD-022 | AC-023 | Accepted | ROUTE-016, ROUTE-038 | CNT-022 | Partially Covered — review perilaku dan relasi |
| FR-024 | FEAT-024 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Digital Library | MOD-023 | AC-024 | Accepted | ROUTE-017, ROUTE-039 | CNT-023 | Partially Covered — review perilaku dan relasi |
| FR-025 | FEAT-025 | DEC-003, DEC-009, DEC-010, DEC-012, DEC-014, DEC-022 | P1 | Pengunjung | Media Collection | MOD-024, MOD-025, MOD-026 | AC-025 | Accepted | ROUTE-018, ROUTE-040 | CNT-024, CNT-025, CNT-026 | Partially Covered — review perilaku dan relasi |
| FR-026 | FEAT-026 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Personal Gallery | MOD-027, MOD-028 | AC-026 | Accepted | ROUTE-019, ROUTE-041 | CNT-027, CNT-028 | Partially Covered — review perilaku dan relasi |
| FR-027 | FEAT-027 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Public Roadmap | MOD-029 | AC-027 | Accepted | ROUTE-020, ROUTE-042 | CNT-029 | Partially Covered — review perilaku dan relasi |
| FR-028 | FEAT-028 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | About Website | MOD-030 | AC-028 | Accepted | ROUTE-021 | CNT-030 | Partially Covered — review perilaku dan relasi |
| FR-029 | FEAT-029 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Changelog | MOD-031, MOD-032 | AC-029 | Accepted | ROUTE-022, ROUTE-043 | CNT-031, CNT-032 | Partially Covered — review perilaku dan relasi |
| FR-030 | FEAT-030 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Benchmark | MOD-033 | AC-030 | Accepted | ROUTE-023 | CNT-033 | Partially Covered — review perilaku dan relasi |
| FR-031 | FEAT-031 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Technical Overview | MOD-011, MOD-034 | AC-031 | Accepted | ROUTE-024 | CNT-011, CNT-034 | Partially Covered — review perilaku dan relasi |
| FR-032 | FEAT-032 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Inspirations | MOD-035 | AC-032 | Accepted | ROUTE-025 | CNT-035 | Partially Covered — review perilaku dan relasi |
| FR-033 | FEAT-033 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Sitemap Graph | MOD-036 | AC-033 | Accepted | ROUTE-026 | CNT-036 | Partially Covered — review perilaku dan relasi |
| FR-034 | FEAT-034 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Website Statistics | MOD-037 | AC-034 | Accepted | ROUTE-027 | CNT-037 | Partially Covered — review perilaku dan relasi |
| FR-035 | FEAT-035 | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 | P2 | Pengunjung | Online Compiler | MOD-038, MOD-039 | AC-035 | Accepted | ROUTE-028 | CNT-038, CNT-039, CNT-057 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-036 | FEAT-036 | DEC-003, DEC-010, DEC-012, DEC-013, DEC-014 | P1 | Pengunjung | Guestbook | MOD-040 | AC-036 | Accepted | ROUTE-029 | CNT-040 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-037 | FEAT-037 | DEC-003, DEC-010, DEC-012, DEC-013, DEC-014 | P1 | Pengunjung | Feedback | MOD-041 | AC-037 | Accepted | ROUTE-030 | CNT-041 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-038 | FEAT-038 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | Interactive Knowledge Graph | — | AC-038 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-039 | FEAT-039 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | Global Search | — | AC-039 | Accepted | ROUTE-059 | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-040 | FEAT-040 | DEC-012, DEC-029 | P2 | Pengunjung | Ask About Me | MOD-056 | AC-040 | Accepted | ROUTE-073 | CNT-060 | Partially Covered — verifikasi skenario dan kebijakan CMS terkait sebelum finalisasi BL-08 |
| FR-041 | FEAT-041 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | Spotify Integration | — | AC-041 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-042 | FEAT-042 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020, DEC-026 | P1 | Pengunjung / Sistem | GitHub Integration | — | AC-042 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-043 | FEAT-043 | DEC-004, DEC-010, DEC-012, DEC-014 | Pending Review | Pengunjung / Sistem | Project Version History | MOD-009 | AC-043 | Accepted | ROUTE-033 | CNT-009 | Partially Covered — review perilaku dan relasi |
| FR-044 | FEAT-044 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | Bilingual Website | — | AC-044 | Accepted | ROUTE-071 | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-045 | FEAT-045 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | RSS Feed | — | AC-045 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-046 | FEAT-046 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | MyAnimeList Integration | — | AC-046 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-047 | FEAT-047 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | Letterboxd Integration | — | AC-047 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-048 | FEAT-048 | DEC-004, DEC-010, DEC-012, DEC-014, DEC-030 | P2 | Pengunjung / Sistem | Content View Switcher | — | AC-048 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-049 | FEAT-049 | DEC-004, DEC-010, DEC-012, DEC-014, DEC-030 | P0 | Pengunjung / Sistem | Theme Switcher | — | AC-049 | Accepted | ROUTE-072 | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-050 | FEAT-050 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | Website Preferences | — | AC-050 | Accepted | ROUTE-062 | CNT-058 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-051 | FEAT-051 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | Advanced Filter & Sorting | — | AC-051 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-052 | FEAT-052 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | Bookmark | — | AC-052 | Accepted | ROUTE-060 | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-053 | FEAT-053 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | Share Page | — | AC-053 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-054 | FEAT-054 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | Built-in Document Viewer | — | AC-054 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-055 | FEAT-055 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | Reading Mode | — | AC-055 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-056 | FEAT-056 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | Recently Viewed | — | AC-056 | Accepted | ROUTE-061 | CNT-059 | Partially Covered — review perilaku dan relasi |
| FR-057 | FEAT-057 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | Progressive Web App | — | AC-057 | Accepted | ROUTE-070 | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-058 | FEAT-058 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | Keyboard Shortcuts | — | AC-058 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-059 | FEAT-059 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | System Status | MOD-055 | AC-059 | Accepted | ROUTE-063, ROUTE-069 | CNT-055 | Partially Covered — review perilaku dan relasi |
| FR-060 | FEAT-060 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 | P0 | Administrator | Dashboard | MOD-048 | AC-060 | Accepted | ROUTE-045 | CNT-048 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-061 | FEAT-061 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 | P0 | Administrator | Profile Management | MOD-003, MOD-004, MOD-005, MOD-006, MOD-007 | AC-061 | Accepted | ROUTE-046 | CNT-003, CNT-004, CNT-005, CNT-006, CNT-007 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-062 | FEAT-062 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024, DEC-027 | P0 | Administrator | Project Management | MOD-008, MOD-009, MOD-010, MOD-011, MOD-044 | AC-062 | Accepted | ROUTE-047 | CNT-008, CNT-009, CNT-010, CNT-011, CNT-044 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-063 | FEAT-063 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 | P1 | Administrator | Campus Management | MOD-012, MOD-013, MOD-014, MOD-015, MOD-016, MOD-017, MOD-018, MOD-019, MOD-020 | AC-063 | Accepted | ROUTE-048 | CNT-012, CNT-013, CNT-014, CNT-015, CNT-016, CNT-017, CNT-018, CNT-019, CNT-020 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-064 | FEAT-064 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 | P1 | Administrator | Personal Management | MOD-021, MOD-022, MOD-027, MOD-028 | AC-064 | Accepted | ROUTE-049 | CNT-021, CNT-022, CNT-027, CNT-028 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-065 | FEAT-065 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 | P1 | Administrator | Digital Library Management | MOD-023, MOD-044, MOD-045, MOD-046 | AC-065 | Accepted | ROUTE-050 | CNT-023, CNT-044, CNT-045, CNT-046 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-066 | FEAT-066 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 | P1 | Administrator | Roadmap Management | MOD-029 | AC-066 | Accepted | ROUTE-051 | CNT-029 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-067 | FEAT-067 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 | P1 | Administrator | Media Management | MOD-024, MOD-025, MOD-026 | AC-067 | Accepted | ROUTE-052 | CNT-024, CNT-025, CNT-026 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-068 | FEAT-068 | DEC-007, DEC-010, DEC-012, DEC-013, DEC-014, DEC-024 | P1 | Administrator | Guestbook & Feedback | MOD-040, MOD-041 | AC-068 | Accepted | ROUTE-053 | CNT-040, CNT-041 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-069 | FEAT-069 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 | P1 | Administrator | Website Management | MOD-030, MOD-031, MOD-032, MOD-033, MOD-034, MOD-035, MOD-036, MOD-037, MOD-049 | AC-069 | Accepted | ROUTE-054 | CNT-030, CNT-031, CNT-032, CNT-033, CNT-034, CNT-035, CNT-036, CNT-037, CNT-049 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-070 | FEAT-070 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 | P2 | Administrator | Compiler Management | MOD-038, MOD-039 | AC-070 | Accepted | ROUTE-055 | CNT-038, CNT-039 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-071 | FEAT-071 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 | P2 | Administrator | Analytics | MOD-054 | AC-071 | Accepted | ROUTE-056 | CNT-054 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-072 | FEAT-072 | DEC-007, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020, DEC-024 | P1 | Administrator | Integrations | MOD-050, MOD-051 | AC-072 | Accepted | ROUTE-057 | CNT-050, CNT-051 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-073 | FEAT-073 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 | P0 | Administrator | Settings & Security | MOD-042, MOD-043, MOD-048, MOD-052 | AC-073 | Accepted | ROUTE-058 | CNT-042, CNT-043, CNT-048, CNT-052 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-074 | FEAT-074 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 | P0 | Administrator | Backup & Restore | MOD-053, MOD-044 | AC-074 | Accepted | ROUTE-076 | CNT-053, CNT-044 | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-075 | FEAT-075 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P0 | Administrator | Rich Text Editor | — | AC-075 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-076 | FEAT-076 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P1 | Administrator | Markdown Editor | — | AC-076 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-077 | FEAT-077 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025, DEC-027 | P0 | Administrator | Draft & Publish | — | AC-077 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-078 | FEAT-078 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P0 | Administrator | Preview | — | AC-078 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-079 | FEAT-079 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P2 | Administrator | Scheduled Publish | — | AC-079 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-080 | FEAT-080 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P1 | Administrator | Auto Save | — | AC-080 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-081 | FEAT-081 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P1 | Administrator | Revision History | MOD-047 | AC-081 | Accepted | TBD / tidak perlu route tersendiri | CNT-047 | Partially Covered — review perilaku dan relasi |
| FR-082 | FEAT-082 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P0 | Administrator | Trash | — | AC-082 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-083 | FEAT-083 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P0 | Administrator | Privacy Control | — | AC-083 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Not Applicable — capability; nilai cakupan melalui requirement turunan, bukan AC induk. |
| FR-084 | FEAT-084 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P1 | Administrator | SEO Management | — | AC-084 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-085 | FEAT-085 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P2 | Administrator | Bulk Actions | — | AC-085 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-086 | FEAT-086 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P1 | Administrator | Import & Export | — | AC-086 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-087 | FEAT-087 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P2 | Administrator | Bilingual Content | — | AC-087 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-088 | FEAT-088 | DEC-007, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | Pending Review | Administrator / Sistem | Lighthouse Integration | — | AC-088 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-089 | FEAT-089 | DEC-029 | — | — | AI Provider (historis) | — | AC-089 (historis) | Superseded | — | — | Not Applicable — FEAT-089 dikeluarkan |
| FR-090 | FEAT-090 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-021, DEC-034 | P0 | Administrator / Sistem | Autentikasi TOTP | — | AC-090 | Accepted | ROUTE-044 | CNT-042, CNT-043 | Partially Covered — verifikasi mekanisme SEC-02 dan OD-03 |
| FR-091 | FEAT-002 | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 | P0 | Administrator | Autentikasi administrator | MOD-042, MOD-043 | AC-091 | Accepted | ROUTE-044 | CNT-042, CNT-043 | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-092 | FEAT-002 | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 | P0 | Administrator | Autentikasi administrator | MOD-042, MOD-043 | AC-092 | Accepted | ROUTE-044 | CNT-042, CNT-043 | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-093 | FEAT-002 | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 | P0 | Administrator | Autentikasi administrator | MOD-042, MOD-043 | AC-093 | Accepted | ROUTE-044 | CNT-042, CNT-043 | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-094 | FEAT-002 | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 | P0 | Administrator | Autentikasi administrator | MOD-042, MOD-043 | AC-094 | Accepted | ROUTE-044 | CNT-042, CNT-043 | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-095 | FEAT-002 | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 | P0 | Administrator | Autentikasi administrator | MOD-042, MOD-043 | AC-095 | Accepted | ROUTE-044 | CNT-042, CNT-043 | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-096 | FEAT-003 | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 | P0 | Administrator | CMS dasar | MOD-045, MOD-046 | AC-096 | Accepted | TBD / tidak perlu route tersendiri | CNT-045, CNT-046 | Partially Covered — review perilaku dan relasi |
| FR-097 | FEAT-077 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025, DEC-027 | P0 | Administrator | Draft & Publish | — | AC-097 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-098 | FEAT-078 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P0 | Administrator | Preview | — | AC-098 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-099 | FEAT-077 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025, DEC-027 | P0 | Administrator | Draft & Publish | — | AC-099 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-100 | FEAT-079 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P2 | Administrator | Scheduled Publish | — | AC-100 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-101 | FEAT-077 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025, DEC-027 | P0 | Administrator | Draft & Publish | — | AC-101 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-102 | FEAT-082 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P0 | Administrator | Trash | — | AC-102 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-103 | FEAT-082 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025, DEC-034 | P0 | Administrator | Trash | — | AC-103 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-104 | FEAT-083 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P0 | Administrator | Privacy Control | — | AC-104 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-105 | FEAT-081 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-025 | P1 | Administrator | Revision History | MOD-047 | AC-105 | Accepted | TBD / tidak perlu route tersendiri | CNT-047 | Partially Covered — review perilaku dan relasi |
| FR-106 | FEAT-004 | DEC-010, DEC-012, DEC-014 | P0 | Sistem | Database dan penyimpanan media | MOD-044 | AC-106 | Accepted | TBD / tidak perlu route tersendiri | CNT-044 | Partially Covered — review perilaku dan relasi |
| FR-107 | FEAT-018 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Courses | MOD-013, MOD-014, MOD-015, MOD-016, MOD-017 | AC-107 | Accepted | ROUTE-011, ROUTE-034, ROUTE-035 | CNT-013, CNT-014, CNT-015, CNT-016, CNT-017 | Partially Covered — review perilaku dan relasi |
| FR-108 | FEAT-021 | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 | P1 | Pengunjung | GPA Calculator | MOD-020 | AC-108 | Accepted | ROUTE-014 | CNT-020, CNT-056 | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-109 | FEAT-021 | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 | P1 | Pengunjung | GPA Calculator | MOD-020 | AC-109 | Accepted | ROUTE-014 | CNT-020, CNT-056 | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-110 | FEAT-021 | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 | P1 | Pengunjung | GPA Calculator | MOD-020 | AC-110 | Accepted | ROUTE-014 | CNT-020, CNT-056 | Partially Covered — review perilaku dan relasi |
| FR-111 | FEAT-021 | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 | P1 | Pengunjung | GPA Calculator | MOD-020 | AC-111 | Accepted | ROUTE-014 | CNT-020, CNT-056 | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-112 | FEAT-035 | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 | P2 | Pengunjung | Online Compiler | MOD-038, MOD-039 | AC-112 | Accepted | ROUTE-028 | CNT-038, CNT-039, CNT-057 | Partially Covered — review perilaku dan relasi |
| FR-113 | FEAT-035 | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 | P2 | Pengunjung | Online Compiler | MOD-038, MOD-039 | AC-113 | Accepted | ROUTE-028 | CNT-038, CNT-039, CNT-057 | Partially Covered — review perilaku dan relasi |
| FR-114 | FEAT-035 | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 | P2 | Pengunjung | Online Compiler | MOD-038, MOD-039 | AC-114 | Accepted | ROUTE-028 | CNT-038, CNT-039, CNT-057 | Partially Covered — review perilaku dan relasi |
| FR-115 | FEAT-035 | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 | P2 | Pengunjung | Online Compiler | MOD-038, MOD-039 | AC-115 | Accepted | ROUTE-028 | CNT-038, CNT-039, CNT-057 | Partially Covered — review perilaku dan relasi |
| FR-116 | FEAT-035 | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 | P2 | Pengunjung | Online Compiler | MOD-038, MOD-039 | AC-116 | Accepted | ROUTE-028 | CNT-038, CNT-039, CNT-057 | Partially Covered — review perilaku dan relasi |
| FR-117 | FEAT-035 | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 | P2 | Pengunjung | Online Compiler | MOD-038, MOD-039 | AC-117 | Accepted | ROUTE-028 | CNT-038, CNT-039, CNT-057 | Partially Covered — review perilaku dan relasi |
| FR-118 | FEAT-025 | DEC-003, DEC-009, DEC-010, DEC-012, DEC-014, DEC-022 | P1 | Pengunjung | Media Collection | MOD-024, MOD-025, MOD-026 | AC-118 | Accepted | ROUTE-018, ROUTE-040 | CNT-024, CNT-025, CNT-026 | Partially Covered — review perilaku dan relasi |
| FR-119 | FEAT-036 | DEC-003, DEC-010, DEC-012, DEC-013, DEC-014 | P1 | Pengunjung | Guestbook | MOD-040 | AC-119 | Accepted | ROUTE-029 | CNT-040 | Partially Covered — review perilaku dan relasi |
| FR-120 | FEAT-036 | DEC-003, DEC-010, DEC-012, DEC-013, DEC-014 | P1 | Pengunjung | Guestbook | MOD-040 | AC-120 | Accepted | ROUTE-029 | CNT-040 | Partially Covered — review perilaku dan relasi |
| FR-121 | FEAT-037 | DEC-003, DEC-010, DEC-012, DEC-013, DEC-014 | P1 | Pengunjung | Feedback | MOD-041 | AC-121 | Accepted | ROUTE-030 | CNT-041 | Partially Covered — review perilaku dan relasi |
| FR-122 | FEAT-039 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | Global Search | — | AC-122 | Accepted | ROUTE-059 | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-123 | FEAT-050 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | Website Preferences | — | AC-123 | Accepted | ROUTE-062 | CNT-058 | Partially Covered — review perilaku dan relasi |
| FR-124 | FEAT-050 | DEC-004, DEC-010, DEC-012, DEC-014 | P2 | Pengunjung / Sistem | Website Preferences | — | AC-124 | Accepted | ROUTE-062 | CNT-058 | Partially Covered — review perilaku dan relasi |
| FR-125 | FEAT-040 | DEC-012, DEC-029 | P2 | Pengunjung / Sistem | Ask About Me | MOD-056 | AC-125 | Accepted | ROUTE-073 | CNT-060 | Partially Covered — verifikasi skenario dan kebijakan CMS terkait sebelum finalisasi BL-08 |
| FR-126 | FEAT-001 | DEC-010, DEC-012, DEC-014 | P0 | Pengunjung | Fondasi website dan navigasi | MOD-049 | AC-126 | Accepted | ROUTE-067, ROUTE-068, ROUTE-074, ROUTE-075 | CNT-049 | Partially Covered — review perilaku dan relasi |
| FR-127 | FEAT-003 | DEC-002, DEC-007, DEC-010, DEC-012, DEC-014 | P0 | Administrator | CMS dasar | MOD-045, MOD-046 | AC-127 | Accepted | TBD / tidak perlu route tersendiri | CNT-045, CNT-046 | Partially Covered — review perilaku dan relasi |
| FR-128 | FEAT-030 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Benchmark | MOD-033 | AC-128 | Accepted | ROUTE-023 | CNT-033 | Partially Covered — review perilaku dan relasi |
| FR-129 | FEAT-034 | DEC-003, DEC-010, DEC-012, DEC-014 | P1 | Pengunjung | Website Statistics | MOD-037 | AC-129 | Accepted | ROUTE-027 | CNT-037 | Partially Covered — review perilaku dan relasi |
| FR-130 | FEAT-074 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 | P0 | Administrator | Backup & Restore | MOD-053 | AC-130 | Accepted | TBD / tidak perlu route tersendiri | CNT-053 | Partially Covered — review perilaku dan relasi |
| FR-131 | FEAT-074 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 | P0 | Administrator | Backup & Restore | MOD-053 | AC-131 | Accepted | TBD / tidak perlu route tersendiri | CNT-053 | Partially Covered — review perilaku dan relasi |
| FR-132 | FEAT-073 | DEC-007, DEC-010, DEC-012, DEC-014, DEC-024 | P0 | Administrator | Settings & Security | MOD-048, MOD-052 | AC-132 | Accepted | ROUTE-058 | CNT-048, CNT-052 | Partially Covered — review perilaku dan relasi |
| FR-133 | FEAT-042 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020, DEC-026 | P1 | Pengunjung / Sistem | GitHub Integration | — | AC-133 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-134 | FEAT-042 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020, DEC-026 | P1 | Pengunjung / Sistem | GitHub Integration | — | AC-134 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-135 | FEAT-042 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020, DEC-026 | P1 | Pengunjung / Sistem | GitHub Integration | — | AC-135 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-136 | FEAT-042 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020, DEC-026 | P1 | Pengunjung / Sistem | GitHub Integration | — | AC-136 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-137 | FEAT-042 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020, DEC-026 | P1 | Pengunjung / Sistem | GitHub Integration | — | AC-137 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-138 | FEAT-046 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | MyAnimeList Integration | — | AC-138 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-139 | FEAT-046 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | MyAnimeList Integration | — | AC-139 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-140 | FEAT-046 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | MyAnimeList Integration | — | AC-140 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-141 | FEAT-046 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | MyAnimeList Integration | — | AC-141 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-142 | FEAT-046 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | MyAnimeList Integration | — | AC-142 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-143 | FEAT-047 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | Letterboxd Integration | — | AC-143 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-144 | FEAT-047 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | Letterboxd Integration | — | AC-144 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-145 | FEAT-047 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | Letterboxd Integration | — | AC-145 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-146 | FEAT-047 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | Letterboxd Integration | — | AC-146 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-147 | FEAT-047 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | Letterboxd Integration | — | AC-147 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-148 | FEAT-041 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | Spotify Integration | — | AC-148 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-149 | FEAT-041 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | Spotify Integration | — | AC-149 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-150 | FEAT-041 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | Spotify Integration | — | AC-150 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-151 | FEAT-041 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | Spotify Integration | — | AC-151 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-152 | FEAT-041 | DEC-004, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | P1 | Pengunjung / Sistem | Spotify Integration | — | AC-152 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-153 | FEAT-088 | DEC-007, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | Pending Review | Administrator / Sistem | Lighthouse Integration | — | AC-153 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-154 | FEAT-088 | DEC-007, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | Pending Review | Administrator / Sistem | Lighthouse Integration | — | AC-154 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-155 | FEAT-088 | DEC-007, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | Pending Review | Administrator / Sistem | Lighthouse Integration | — | AC-155 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-156 | FEAT-088 | DEC-007, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | Pending Review | Administrator / Sistem | Lighthouse Integration | — | AC-156 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-157 | FEAT-088 | DEC-007, DEC-008, DEC-010, DEC-012, DEC-014, DEC-020 | Pending Review | Administrator / Sistem | Lighthouse Integration | — | AC-157 | Accepted | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-158 | FEAT-089 | DEC-029 | — | — | Kegagalan sinkronisasi AI Provider (historis) | — | AC-158 (historis) | Superseded | — | — | Not Applicable — FEAT-089 dikeluarkan |
| FR-159 | FEAT-089 | DEC-029 | — | — | Kredensial kedaluwarsa AI Provider (historis) | — | AC-159 (historis) | Superseded | — | — | Not Applicable — FEAT-089 dikeluarkan |
| FR-160 | FEAT-089 | DEC-029 | — | — | Rate limit AI Provider (historis) | — | AC-160 (historis) | Superseded | — | — | Not Applicable — FEAT-089 dikeluarkan |
| FR-161 | FEAT-089 | DEC-029 | — | — | Fallback AI Provider (historis) | — | AC-161 (historis) | Superseded | — | — | Not Applicable — FEAT-089 dikeluarkan |
| FR-162 | FEAT-021 | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 | P1 | Pengunjung | GPA Calculator | MOD-020 | AC-162 | Accepted | ROUTE-014 | CNT-020, CNT-056 | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-163 | FEAT-021 | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 | P1 | Pengunjung | GPA Calculator | MOD-020 | AC-163 | Accepted | ROUTE-014 | CNT-020, CNT-056 | Partially Covered — review perilaku dan relasi |
| FR-164 | FEAT-021 | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 | P1 | Pengunjung | GPA Calculator | MOD-020 | AC-164 | Accepted | ROUTE-014 | CNT-020, CNT-056 | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-165 | FEAT-021 | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 | P1 | Pengunjung | GPA Calculator | MOD-020 | AC-165 | Accepted | ROUTE-014 | CNT-020, CNT-056 | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-166 | FEAT-021 | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 | P1 | Pengunjung | GPA Calculator | MOD-020 | AC-166 | Accepted | ROUTE-014 | CNT-020, CNT-056 | Partially Covered — review perilaku dan relasi |
| FR-167 | FEAT-021 | DEC-003, DEC-005, DEC-010, DEC-012, DEC-014, DEC-018 | P1 | Pengunjung | GPA Calculator | MOD-020 | AC-167 | Accepted | ROUTE-014 | CNT-020, CNT-056 | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-168 | FEAT-035 | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 | P2 | Pengunjung | Online Compiler | MOD-038, MOD-039 | AC-168 | Accepted | ROUTE-028 | CNT-038, CNT-039, CNT-057 | Partially Covered — review perilaku dan relasi |
| FR-169 | FEAT-035 | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 | P2 | Pengunjung | Online Compiler | MOD-038, MOD-039 | AC-169 | Accepted | ROUTE-028 | CNT-038, CNT-039, CNT-057 | Partially Covered — review perilaku dan relasi |
| FR-170 | FEAT-035 | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 | P2 | Pengunjung | Online Compiler | MOD-038, MOD-039 | AC-170 | Accepted | ROUTE-028 | CNT-038, CNT-039, CNT-057 | Partially Covered — review perilaku dan relasi |
| FR-171 | FEAT-035 | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 | P2 | Pengunjung | Online Compiler | MOD-038, MOD-039 | AC-171 | Accepted | ROUTE-028 | CNT-038, CNT-039, CNT-057 | Partially Covered — review perilaku dan relasi |
| FR-172 | FEAT-035 | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 | P2 | Pengunjung | Online Compiler | MOD-038, MOD-039 | AC-172 | Accepted | ROUTE-028 | CNT-038, CNT-039, CNT-057 | Partially Covered — review perilaku dan relasi |
| FR-173 | FEAT-035 | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 | P2 | Pengunjung | Online Compiler | MOD-038, MOD-039 | AC-173 | Accepted | ROUTE-028 | CNT-038, CNT-039, CNT-057 | Partially Covered — review perilaku dan relasi |
| FR-174 | FEAT-035 | DEC-003, DEC-006, DEC-010, DEC-012, DEC-014, DEC-019 | P2 | Pengunjung | Online Compiler | MOD-038, MOD-039 | AC-174 | Accepted | ROUTE-028 | CNT-038, CNT-039, CNT-057 | Partially Covered — review perilaku dan relasi |
| FR-175 | FEAT-002 | DEC-002, DEC-007 | P0 | Administrator | Autentikasi administrator | MOD-042, MOD-043 | AC-175 | Proposed Requirement Detail | ROUTE-044 | CNT-042, CNT-043 | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-176 | FEAT-005 | DEC-012 | P0 | Sistem | Keamanan dan privasi | TBD / lintas domain | AC-176 | Proposed Requirement Detail | ROUTE-064, ROUTE-065, ROUTE-066 | TBD / data lintas domain | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-177 | FEAT-005 | DEC-012 | P0 | Sistem | Keamanan dan privasi | TBD / lintas domain | AC-177 | Proposed Requirement Detail | ROUTE-064, ROUTE-065, ROUTE-066 | TBD / data lintas domain | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-178 | FEAT-083 | DEC-007, DEC-012, DEC-025 | P0 | Administrator | Privacy Control | TBD / lintas domain | AC-178 | Proposed Requirement Detail | TBD / tidak perlu route tersendiri | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-179 | FEAT-057 | DEC-012 | P2 | Pengunjung / Sistem | Progressive Web App | TBD / lintas domain | AC-179 | Proposed Requirement Detail | ROUTE-070 | TBD / data lintas domain | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-180 | FEAT-072 | DEC-007, DEC-012, DEC-024 | P1 | Administrator | Integrations | MOD-050, MOD-051 | AC-180 | Proposed Requirement Detail | ROUTE-057 | CNT-050, CNT-051 | Partially Covered — review perilaku dan relasi |
| FR-181 | FEAT-036 | DEC-013 | P1 | Pengunjung | Guestbook | MOD-040 | AC-181 | Proposed Requirement Detail | ROUTE-029 | CNT-040 | Partially Covered — review perilaku dan relasi |
| FR-182 | FEAT-021 | DEC-005, DEC-018 | P1 | Pengunjung | GPA Calculator | MOD-020 | AC-182 | Proposed Requirement Detail | ROUTE-014 | CNT-020, CNT-056 | Partially Covered — skenario spesifik tersedia; validasi keseluruhan aturan dan dependensi belum selesai. |
| FR-183 | FEAT-068 | DEC-007, DEC-012, DEC-024 | P1 | Administrator | Guestbook & Feedback | TBD / lintas domain | AC-183 | Proposed Requirement Detail | ROUTE-053 | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-184 | FEAT-068 | DEC-007, DEC-012, DEC-024 | P1 | Administrator | Guestbook & Feedback | TBD / lintas domain | AC-184 | Proposed Requirement Detail | ROUTE-053 | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-185 | FEAT-063 | DEC-007, DEC-012, DEC-024 | P1 | Administrator | Campus Management | TBD / lintas domain | AC-185 | Proposed Requirement Detail | ROUTE-048 | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-186 | FEAT-065 | DEC-007, DEC-012, DEC-024 | P1 | Administrator | Digital Library Management | TBD / lintas domain | AC-186 | Proposed Requirement Detail | ROUTE-050 | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-187 | FEAT-067 | DEC-007, DEC-012, DEC-024 | P1 | Administrator | Media Management | TBD / lintas domain | AC-187 | Proposed Requirement Detail | ROUTE-052 | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-188 | FEAT-069 | DEC-007, DEC-012, DEC-024 | P1 | Administrator | Website Management | TBD / lintas domain | AC-188 | Proposed Requirement Detail | ROUTE-054 | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-189 | FEAT-061 | DEC-007, DEC-012, DEC-024 | P0 | Administrator | Profile Management | TBD / lintas domain | AC-189 | Proposed Requirement Detail | ROUTE-046 | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-190 | FEAT-062 | DEC-007, DEC-012, DEC-024, DEC-027 | P0 | Administrator | Project Management | TBD / lintas domain | AC-190 | Proposed Requirement Detail | ROUTE-047 | TBD / data lintas domain | Partially Covered — review perilaku dan relasi |
| FR-191 | FEAT-040 | DEC-012, DEC-029 | P2 | Pengunjung | Ask About Me / CMS | MOD-056 | AC-191 | Accepted | ROUTE-073 | CNT-060 | Partially Covered — verifikasi perilaku dan kegagalan sebelum finalisasi BL-08 |
| FR-192 | FEAT-040 | DEC-012, DEC-029 | P2 | Pengunjung | Ask About Me / CMS | MOD-056 | AC-192 | Accepted | ROUTE-073 | CNT-060 | Partially Covered — verifikasi perilaku dan kegagalan sebelum finalisasi BL-08 |
| FR-193 | FEAT-040 | DEC-012, DEC-029 | P2 | Administrator | Ask About Me / CMS | MOD-056 | AC-193 | Accepted | Not Applicable — operasi CMS, route admin detail TBD | CNT-060 | Partially Covered — verifikasi perilaku dan kegagalan sebelum finalisasi BL-08 |
| FR-194 | FEAT-040 | DEC-012, DEC-029 | P2 | Administrator | Ask About Me / CMS | MOD-056 | AC-194 | Accepted | Not Applicable — operasi CMS, route admin detail TBD | CNT-060 | Partially Covered — verifikasi perilaku dan kegagalan sebelum finalisasi BL-08 |
| FR-195 | FEAT-040 | DEC-012, DEC-029 | P2 | Administrator | Ask About Me / CMS | MOD-056 | AC-195 | Accepted | Not Applicable — operasi CMS, route admin detail TBD | CNT-060 | Partially Covered — verifikasi perilaku dan kegagalan sebelum finalisasi BL-08 |
| FR-196 | FEAT-040 | DEC-012, DEC-029 | P2 | Administrator | Ask About Me / CMS | MOD-056 | AC-196 | Accepted | Not Applicable — operasi CMS, route admin detail TBD | CNT-060 | Partially Covered — verifikasi perilaku dan kegagalan sebelum finalisasi BL-08 |
| FR-197 | FEAT-040 | DEC-012, DEC-029 | P2 | Administrator | Ask About Me / CMS | MOD-056 | AC-197 | Accepted | Not Applicable — operasi CMS, route admin detail TBD | CNT-060 | Partially Covered — verifikasi perilaku dan kegagalan sebelum finalisasi BL-08 |
| FR-198 | FEAT-040 | DEC-012, DEC-029 | P2 | Sistem | Ask About Me / CMS | MOD-056 | AC-198 | Accepted | Not Applicable — operasi CMS, route admin detail TBD | CNT-060 | Partially Covered — verifikasi perilaku dan kegagalan sebelum finalisasi BL-08 |
| FR-199 | FEAT-049 | DEC-030 | P0 | Pengunjung / Sistem | Simpan preferensi tema | — | AC-199 | Accepted | ROUTE-072 | CNT-058 | Mapped — TASK-059; Not Run |
| FR-200 | FEAT-049 | DEC-030 | P0 | Pengunjung / Sistem | Reset preferensi tema | — | AC-200 | Accepted | ROUTE-072 | CNT-058 | Mapped — TASK-059; Not Run |
| FR-201 | FEAT-091 | DEC-031 | P0 | Pengunjung / Sistem | Rotasi logo dan kontrol motion | — | AC-201 | Accepted | ROUTE-001 | — | Mapped — TASK-061; Not Run |
| FR-202 | FEAT-091 | DEC-031 | P0 | Sistem | SVG monogram sebelum rilis | — | AC-202 | Accepted | ROUTE-001 | — | Mapped — TASK-060; Not Run |
| FR-203 | FEAT-092 | DEC-030 | P2 | Pengunjung / Sistem | Ganti shell dan reset Site Layout | — | AC-203 | Accepted | — | CNT-058 | Mapped — TASK-062; Not Run |
| FR-204 | FEAT-093 | DEC-032 | P2 | Administrator | Pratinjau preset dan simpan draf | MOD-048 | AC-204 | Accepted | ROUTE-058 | CNT-048 | Mapped — TASK-063; Not Run |
| FR-205 | FEAT-093 | DEC-032 | P2 | Administrator | Terapkan dan reset preset publik | MOD-048 | AC-205 | Accepted | ROUTE-058 | CNT-048 | Mapped — TASK-063; Not Run |
| FR-206 | FEAT-004 | DEC-031 | P0 | Administrator | Pilih aset melalui editor CMS | MOD-044 | AC-206 | Accepted | ROUTE-046, ROUTE-047 | TBD / data lintas domain | Mapped — TASK-020; Not Run |

## 22. Risks and Dependencies

Kelayakan API, biaya, domain, aturan IPK, compiler dan ketersediaan konten merupakan risiko utama; lihat ROADMAP.md dan DECISIONS.md.

## 23. Assumptions and Constraints

Lihat CON-01–08 dan ASM-01–05 pada CONTEXT.md. Stack tetap kandidat.

## 24. Requirements Conflicts

REC-01–03 direkonsiliasi pada DEC-034. Riwayat domain .me, label TOTP Pending Review dan ketidakjelasan AC-103 dipertahankan pada change register.

Status detail baru Proposed Requirement Detail; keputusan produk Accepted tetap berlaku. Prioritas admin mengikuti DEC-024/025. OD-05 menetapkan hasil Trash restore dan SEC-04 mengatur Unlisted. Kebijakan kegagalan parsial bulk/import dan batas teknis tetap terbuka. RTM kolom kandidat belum merupakan verifikasi semantik penuh; capability induk dan kebutuhan admin masih memerlukan audit atomik.

Pending Review: aturan IPK, routing bilingual, musik, rincian teknis MFA, prioritas lain, spam dan target NFR yang belum ditetapkan. Retensi OD-04 tetap berlaku. Beberapa requirement katalog merupakan ringkasan tingkat fitur dan belum atomik (terutama CMS, media, admin, utility dan integrasi); AC generik belum cukup untuk menyatakan kelengkapan semantik. Model/route perlu review hubungan rinci. Jangan menganggap mapping formal sebagai cakupan penuh.


### Backlog semantik baseline (DEC-028)

Semua item Open; prioritas adalah urutan penanganan gap, bukan fitur baru atau persetujuan detail. Kondisi penutupan berlaku sebelum rancangan teknis modul terkait difinalisasi. Tidak ada promosi coverage otomatis.

| Backlog | Prioritas | Modul / temuan | Referensi | Kondisi penutupan |
|---|---|---|---|---|
| BL-01 | P0 | Autentikasi, CMS, profil, proyek; A-15–17 | FR-002, FR-003, FR-061, FR-062; AC turunan | Verifikasi atomisitas dan GWT login/logout/sesi, publikasi, preview, trash, media, dan pengelolaan profil/proyek; petakan setiap capability ke perilaku turunan. |
| BL-02 | P0 | Privasi, keamanan dan backup dasar; A-19 | FR-178, FEAT-005, FEAT-074, FEAT-083 | Uji konseptual akses langsung, draf/privat, pencabutan distribusi, cache dalam kendali website, dan pemulihan data serta media; kebijakan restore dan Unlisted diputuskan pemilik sebelum finalisasi modul. |
| BL-03 | P0 | Model fondasi, profil, proyek, repositori; A-11–14 | MOD-003, MOD-008, MOD-010, MOD-042, MOD-043, MOD-044, MOD-053 | Validasi atribut wajib proporsional, relasi, izin distribusi, integritas dan aturan arsip; selesaikan gap model per modul tanpa menentukan skema fisik. |
| BL-04 | P0 dahulu; P1/P2 sesuai modul | RTM, keputusan, dependensi; A-03, A-05, A-20 | PRD §21, FEATURES §7, DECISIONS §2 | Verifikasi relevansi pemetaan per FR, AC, model, route dan keputusan; bedakan dependensi wajib/opsional dan capability; beri Fully Covered hanya jika bukti memenuhi kriteria. |
| BL-05 | P1 | Akademik, library, media, guestbook, website; A-09–14, A-17 | CNT-017, MOD-018, MOD-023, MOD-024, MOD-040, MOD-041 | Periksa sumber, kepemilikan, izin, moderasi, transkrip privat, validasi domain dan relasi; uji alur admin serta keadaan gagal. |
| BL-06 | P1 | GitHub API dan integrasi lainnya | FEAT-042, FEAT-072, MOD-050, MOD-051 | Verifikasi kelayakan API, fallback, deduplikasi dan perlindungan kredensial sebelum finalisasi; manual P0 tidak menunggu API. |
| BL-07 | P1 | GPA Calculator | FEAT-021, DEC-018 | Pertahankan fixture yang ada; verifikasi aturan akademik, pembulatan dan pengulangan sebelum finalisasi modul. |
| BL-08 | P2 | Compiler, Ask About Me, PWA, analytics, fitur lanjutan | FEAT-035, FEAT-040, FEAT-057, FEAT-071 | Lengkapi perilaku gagal, isolasi, data lokal, uji FAQ (pencarian, akses, pengurutan, publikasi, penarikan dan kegagalan CMS), serta keputusan teknis per modul. Tidak ada backlog AI Provider. |
| BL-09 | P0/P1/P2 sesuai dampak | Keputusan produk tersisa | DEC-017, DEC-021, DEC-022, DEC-023 | Verifikasi mekanisme 2FA, Unlisted dan restore sesuai kebijakan yang sudah ditetapkan. Putuskan kegagalan parsial Bulk Actions, musik, featured dan prioritas yang tersisa. |

## 25. Open Questions

OQ-01–11 pada CONTEXT.md; DEC-017–023 pada DECISIONS.md. Bahasa compiler kandidat HTML, CSS, JavaScript, Python, SQL; lanjutan C, C++, Java, PHP. Final Phase 04.

## 26. Change Management

Perubahan memerlukan persetujuan pemilik; catat DEC, perbarui katalog, route, model, requirement dan AC terkait; audit ulang. Phase 03 Completed with Conditions; Phase 04 In Progress — Planning (DEC-028).

