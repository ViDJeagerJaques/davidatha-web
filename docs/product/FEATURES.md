# FEATURES.md — Master Feature Catalog

## 1. Document Control

| Atribut | Nilai |
|---|---|
| Lokasi | docs/product/FEATURES.md |
| Versi | v0.1.5 |
| Tanggal | 4 Desember 2026 |
| Status | Approved with Conditions |
| Persetujuan baseline | 4 Desember 2026 — DEC-024–028 (DEC-A–E); DEC-029 (Ask About Me); detail terbuka dan coverage belum terverifikasi tetap berlaku. |
| Sumber | Master Prompt Phase 03; CONTEXT.md |
| Pemilik persetujuan | Pemilik website |

### Riwayat revisi

 v0.1.0 — 4 Desember 2026 — Penyusunan awal.

 v0.1.1 — 4 Desember 2026 — Remediasi A-01–A-03; detail baru menunggu review pemilik.

 v0.1.2 — 4 Desember 2026 — A-03: dependensi wajib dan sumber opsional. Detail usulan tetap Pending Owner Decision.

 v0.1.3 — 4 Desember 2026 — Owner approval dan baseline freeze DEC-024–028; sinkronisasi bagian terdampak, tanpa promosi coverage.

 v0.1.4 — 4 Desember 2026 — DEC-029: perubahan terarah Ask About Me; riwayat ID dipertahankan, tanpa promosi coverage.

v0.1.5 — 6 Desember 2026 — Scope P0/P2, FEAT-091–093, TOTP dan domain.

## 2. Public Feature Catalog

| Feature ID | Nama | Tujuan / deskripsi | Aktor | Prioritas | Dependensi | Persetujuan | Acceptance summary | Sumber |
|---|---|---|---|---|---|---|---|---|
| FEAT-001 | Fondasi website dan navigasi | Workspace default P0, navigasi tujuh kelompok, dropdown dan akses tanpa akun. | Pengunjung | P0 | — | Accepted | Tujuh kelompok dapat dibuka tanpa akun; submenu mengarah ke halaman yang aktif. | B.3–4, B.10 |
| FEAT-002 | Autentikasi administrator | Satu administrator; login, logout, sesi, perubahan kata sandi dan kontrol akses. | Administrator | P0 | — | Accepted | Login valid membuka admin; login salah, sesi habis dan logout tidak memberi akses admin. | B.7, D.8 |
| FEAT-003 | CMS dasar | Kelola konten dan media tanpa perubahan kode atau deployment ulang. | Administrator | P0 | FEAT-002, FEAT-004, FEAT-005 | Accepted | Draf dapat disimpan dan konten berizin diterbitkan tanpa perubahan kode atau deployment ulang. | B.3, B.7 |
| FEAT-004 | Database dan penyimpanan media | Simpan data/media aktual konsisten; asset picker Verified melalui editor CMS P0. | Sistem | P0 | FEAT-001 | Accepted | Konten tersimpan dapat dibaca kembali; kegagalan unggah tidak membuat referensi berkas rusak. | B.10 |
| FEAT-005 | Keamanan dan privasi | Terapkan akses privat, pemisahan status dan perlindungan kredensial. | Sistem | P0 | FEAT-001 | Accepted | Permintaan langsung ke konten privat atau draf ditolak; kredensial tidak terlihat pada keluaran publik. | B.10 |
| FEAT-006 | Responsive website | Konten dan fungsi dapat digunakan pada ukuran layar berbeda. | Sistem | P0 | FEAT-001 | Accepted | Navigasi dan fungsi utama tetap dapat digunakan pada layar sempit dan lebar tanpa kehilangan kontrol. | B.10 |
| FEAT-007 | Deployment davidatha.my.id | Siapkan domain aktif dan verifikasi DNS/HTTPS pada rilis. | Sistem | P0 | FEAT-001 | Accepted | Bukti DNS, HTTPS dan akses produksi pada target yang disetujui tersedia. | B.10 |
| FEAT-008 | Home | Menggunakan Profile, Projects dan Now Page tanpa duplikasi. | Pengunjung | P0 | FEAT-003 | Accepted | Perubahan profil atau proyek unggulan tampil di Home dari sumber yang sama. | B.4 |
| FEAT-009 | Now Page | Menampilkan aktivitas terkini yang disediakan pemilik. | Pengunjung | P0 | FEAT-003 | Accepted | Aktivitas terkini yang diterbitkan menampilkan periode dan pembaruan terakhir. | B.4 |
| FEAT-010 | About Me | Menampilkan identitas terverifikasi. | Pengunjung | P0 | FEAT-003 | Accepted | Biografi dan foto yang diizinkan tampil tanpa informasi yang belum disediakan. | B.4 |
| FEAT-011 | Social Links | Menampilkan tautan sosial sah yang digunakan kembali pada Contact dan Footer. | Pengunjung | P0 | FEAT-003 | Accepted | Tautan yang diperbarui tampil konsisten di Social Links, Contact dan Footer. | B.4 |
| FEAT-012 | Certificates | Menampilkan sertifikat nyata dan detail yang diizinkan. | Pengunjung | P0 | FEAT-003 | Accepted | Sertifikat berizin menampilkan penerbit, tanggal dan bukti yang tersedia. | B.4 |
| FEAT-013 | Curriculum Vitae | Menampilkan CV yang disetujui, tanpa klaim kemampuan palsu. | Pengunjung | P0 | FEAT-003 | Accepted | CV hanya memuat informasi yang disetujui; berkas dapat dibuka jika izin tersedia. | B.4 |
| FEAT-014 | Contact | Menampilkan metode kontak yang diizinkan. | Pengunjung | P0 | FEAT-003, FEAT-011 | Accepted | Metode kontak yang disetujui dapat digunakan tanpa membuka kontak privat. | B.4 |
| FEAT-015 | Projects | Menampilkan proyek, studi kasus, kontribusi, bantuan AI, media, teknologi dan versi aktual. | Pengunjung | P0 | FEAT-003 | Accepted | Detail proyek menunjukkan kontribusi pribadi, bantuan AI, dokumentasi dan tautan yang tersedia. | B.4 |
| FEAT-016 | GitHub Activity | Informasi proyek dan tautan repositori manual P0; aktivitas API hanya pada FEAT-042 (P1 jika layak). | Pengunjung | P0 | FEAT-003, FEAT-005 | Accepted | Repositori manual berlabel sumber tetap tersedia tanpa API; aktivitas sinkron tidak dipalsukan. | B.4; DEC-026 |
| FEAT-017 | College | Informasi universitas dan program studi yang diberikan pemilik. | Pengunjung | P1 | FEAT-003 | Accepted | Informasi universitas dan program studi tampil dari data pemilik yang diterbitkan. | B.4 |
| FEAT-018 | Courses | Semester → mata kuliah → RPS, materi, tugas, makalah, laporan, presentasi dan proyek; filter semester. | Pengunjung | P1 | FEAT-003 | Accepted | Memilih semester menampilkan mata kuliah dan dokumen terkait tanpa duplikasi karya proyek. | B.4 |
| FEAT-019 | Academic Transcript | Transkrip privat secara default; hanya publik dengan izin eksplisit. | Pengunjung | P1 | FEAT-003 | Accepted | Transkrip baru tidak dapat dibuka publik sampai pemilik secara eksplisit mengizinkan. | B.4 |
| FEAT-020 | Campus Activities | Arsip kegiatan kampus aktual. | Pengunjung | P1 | FEAT-003 | Accepted | Kegiatan kampus yang diterbitkan menampilkan deskripsi, tanggal dan media berizin. | B.4 |
| FEAT-021 | GPA Calculator | IPS, IPK kumulatif, simulasi nilai/target, pengulangan, bobot, penyimpanan lokal dan ekspor; aturan kampus diverifikasi. | Pengunjung | P1 | FEAT-001 | Accepted | Input sintetis 8 SKS dengan 28 nilai mutu menghasilkan 3,50; input invalid dan nol SKS ditangani. | B.4, B.6 |
| FEAT-022 | Personal Thoughts | Tulisan pribadi yang diizinkan. | Pengunjung | P1 | FEAT-003 | Accepted | Tulisan terbit dapat dibaca; draf tidak dapat ditemukan melalui URL langsung. | B.4 |
| FEAT-023 | Learning Tracker | Catatan pembelajaran aktual. | Pengunjung | P1 | FEAT-003 | Accepted | Topik pembelajaran menampilkan progres dan sumber yang dicatat pemilik. | B.4 |
| FEAT-024 | Digital Library | Buku, jurnal, artikel, dokumen dan arsip; izin distribusi wajib. | Pengunjung | P1 | FEAT-003 | Accepted | Metadata koleksi tampil; berkas tanpa izin distribusi tidak dapat diunduh. | B.4 |
| FEAT-025 | Media Collection | Anime, manga, film, rating, ulasan, status, daftar tonton/baca, genre dan favorit dinamis. | Pengunjung | P1 | FEAT-003 | Accepted | Daftar anime, manga dan film menampilkan status serta rating aktual; urutan favorit dapat diubah. | B.4 |
| FEAT-026 | Personal Gallery | Album dan foto dengan izin publikasi. | Pengunjung | P1 | FEAT-003 | Accepted | Album hanya menampilkan foto yang diizinkan dan tidak mengekspos foto privat. | B.4 |
| FEAT-027 | Public Roadmap | Target dan perkembangan pribadi, bukan roadmap website. | Pengunjung | P1 | FEAT-003 | Accepted | Target pribadi menampilkan progres dan status, terpisah dari changelog website. | B.4 |
| FEAT-028 | About Website | Informasi website aktual. | Pengunjung | P1 | FEAT-003 | Accepted | Informasi website yang diterbitkan tampil tanpa mengarang riwayat. | B.4 |
| FEAT-029 | Changelog | Riwayat perubahan website aktual. | Pengunjung | P1 | FEAT-003 | Accepted | Versi dan catatan perubahan aktual dapat ditelusuri dari daftar changelog. | B.4 |
| FEAT-030 | Benchmark | Hasil benchmark aktual, metode dan waktu pengukuran. | Pengunjung | P1 | FEAT-003 | Accepted | Hasil benchmark menunjukkan halaman, metode, waktu dan bukti; tanpa pengukuran tidak ada skor. | B.4 |
| FEAT-031 | Technical Overview | Gabungan teknologi dan arsitektur aktual. | Pengunjung | P1 | FEAT-003 | Accepted | Teknologi dan arsitektur yang benar-benar digunakan tampil dalam satu halaman. | B.4 |
| FEAT-032 | Inspirations | Referensi inspirasi dengan atribusi. | Pengunjung | P1 | FEAT-003 | Accepted | Referensi inspirasi menampilkan atribusi dan tautan sumber yang sah. | B.4 |
| FEAT-033 | Sitemap Graph | Peta halaman yang diizinkan. | Pengunjung | P1 | FEAT-003 | Accepted | Graph sitemap hanya menunjukkan halaman yang boleh ditemukan publik. | B.4 |
| FEAT-034 | Website Statistics | Statistik aktual tanpa membocorkan data privat. | Pengunjung | P1 | FEAT-003 | Accepted | Statistik menampilkan periode dan hasil aktual tanpa mengungkap data privat. | B.4 |
| FEAT-035 | Online Compiler | Editor, bahasa, input, run/stop, output/error, reset, unduh, simpan lokal dan contoh kode; eksekusi terisolasi. | Pengunjung | P2 | FEAT-001 | Accepted | Program valid menghasilkan output; program gagal, timeout atau dihentikan memiliki status berbeda dan tidak mengakses rahasia. | B.4, B.6 |
| FEAT-036 | Guestbook | Kiriman pengunjung dimoderasi sebelum publikasi. | Pengunjung | P1 | FEAT-003 | Accepted | Kiriman baru tidak muncul sampai disetujui admin; kontak tidak ikut tampil. | B.4 |
| FEAT-037 | Feedback | Umpan balik terpisah; dapat privat; kontak tidak publik. | Pengunjung | P1 | FEAT-003 | Accepted | Feedback privat dapat ditinjau admin tanpa ditampilkan di halaman publik. | B.4 |

Referensi silang: 

## 3. Advanced Feature Catalog

| Feature ID | Nama | Tujuan / deskripsi | Aktor | Prioritas | Dependensi | Persetujuan | Acceptance summary | Sumber |
|---|---|---|---|---|---|---|---|---|
| FEAT-038 | Interactive Knowledge Graph | Graph interaktif atas konten publik yang diizinkan. | Pengunjung / Sistem | P2 | FEAT-003, FEAT-005 | Accepted | Node dan hubungan yang diizinkan dapat dipilih; node privat tidak muncul. | B.5, B.10 |
| FEAT-039 | Global Search | Cari konten publik yang diizinkan melalui Ctrl + K. | Pengunjung / Sistem | P2 | FEAT-003, FEAT-005 | Accepted | Ctrl + K membuka pencarian; hasil dan cuplikan tidak memuat draf atau privat. | B.5, B.10 |
| FEAT-040 | Ask About Me | FAQ interaktif: pengunjung melihat, membuka dan mencari pertanyaan; admin membuat, mengedit, menghapus, mengurutkan dan mengatur publikasi. | Pengunjung / Administrator | P2 | FEAT-003, FEAT-005 | Accepted | Hanya FAQ Published dan Public tampil atau ditemukan; pencarian tanpa hasil menampilkan keadaan kosong; admin mengelola isi dan urutan tanpa AI generatif. | DEC-029 |
| FEAT-041 | Spotify Integration | Tampilkan musik/tautan favorit aktual; fallback manual. | Pengunjung / Sistem | P1 | FEAT-001 | Accepted | Musik atau tautan favorit aktual tampil dari sumber berlabel; fallback manual tersedia. | B.5, B.10 |
| FEAT-042 | GitHub Integration | Sinkronkan aktivitas/repositori aktual; fallback manual. Sinkronisasi API bersyarat kelayakan; kegagalan tidak mengganggu portofolio. | Pengunjung / Sistem | P1 | FEAT-016, FEAT-005 | Accepted | Sinkronisasi repositori tidak menduplikasi entri; kegagalan meninggalkan status aktual dan fallback manual. | B.5, B.10; DEC-026 |
| FEAT-043 | Project Version History | Tampilkan versi proyek sebagai bagian detail proyek. | Pengunjung / Sistem | Pending Review | FEAT-015, FEAT-003, FEAT-005 | Accepted | Versi proyek ditampilkan pada detail proyek terkait, bukan menu utama baru. | B.5, B.10 |
| FEAT-044 | Bilingual Website | Tampilkan konten Indonesia dan Inggris; routing TBD. | Pengunjung / Sistem | P2 | FEAT-001 | Accepted | Pengunjung dapat memilih bahasa yang tersedia; terjemahan yang hilang tidak dianggap tersedia. | B.5, B.10 |
| FEAT-045 | RSS Feed | Sediakan feed konten publik yang diizinkan. | Pengunjung / Sistem | P2 | FEAT-003, FEAT-005 | Accepted | Feed memuat konten publik yang diizinkan dan mengecualikan konten yang ditarik. | B.5, B.10 |
| FEAT-046 | MyAnimeList Integration | Sinkronkan anime/manga aktual atau kelola manual. | Pengunjung / Sistem | P1 | FEAT-025, FEAT-005 | Accepted | Anime/manga hasil sinkron dapat dikenali sumbernya dan dikelola manual saat gagal. | B.5, B.10 |
| FEAT-047 | Letterboxd Integration | Sinkronkan film/ulasan aktual atau kelola manual. | Pengunjung / Sistem | P1 | FEAT-025, FEAT-005 | Accepted | Film hasil sinkron dapat dikenali sumbernya dan dikelola manual saat gagal. | B.5, B.10 |
| FEAT-048 | Content View Switcher | Ubah representasi daftar pada template kompatibel. Kandidat List, Grid, Table, Timeline, Masonry. | Pengunjung / Sistem | P2 | FEAT-001 | Accepted | Dataset, jumlah, filter, sorting, pagination, dan akses tetap. | B.5, B.10 |
| FEAT-049 | Theme Switcher | Pilih Light, Dark atau System, simpan dan reset preferensi tema. | Pengunjung / Sistem | P0 | FEAT-001 | Accepted | Tema berlaku tanpa flash yang teramati pada skenario uji; simpan, reset dan fallback aman. | B.5, B.10 |
| FEAT-050 | Website Preferences | Simpan/reset preferensi ekspansi P2 seperti Site Layout dan Content View. Tema P0 pada FEAT-049; motion P0 pada FEAT-091. | Pengunjung / Sistem | P2 | FEAT-001 | Accepted | Preferensi bertahan setelah reload browser yang sama dan dapat direset tanpa akun. | B.5, B.10 |
| FEAT-051 | Advanced Filter & Sorting | Filter dan urutkan konten yang diizinkan. | Pengunjung / Sistem | P2 | FEAT-001 | Accepted | Filter membatasi hasil sesuai kriteria; pengurutan mengubah urutan tanpa menambah item privat. | B.5, B.10 |
| FEAT-052 | Bookmark | Simpan penanda lokal tanpa akun. | Pengunjung / Sistem | P2 | FEAT-001 | Accepted | Penanda lokal dapat ditambah dan dihapus; akses privat tetap ditolak. | B.5, B.10 |
| FEAT-053 | Share Page | Bagikan tautan konten yang diizinkan. | Pengunjung / Sistem | P2 | FEAT-001 | Accepted | Tautan halaman yang diizinkan dapat disalin tanpa token sesi administrator. | B.5, B.10 |
| FEAT-054 | Built-in Document Viewer | Baca dokumen yang boleh diakses. | Pengunjung / Sistem | P2 | FEAT-004, FEAT-005 | Accepted | Dokumen berizin dapat dibaca; URL berkas privat ditolak. | B.5, B.10 |
| FEAT-055 | Reading Mode | Tampilkan konten dalam mode baca. | Pengunjung / Sistem | P2 | FEAT-001 | Accepted | Mode baca mengubah penyajian teks tanpa mengubah isi sumber. | B.5, B.10 |
| FEAT-056 | Recently Viewed | Catat riwayat dilihat secara lokal. | Pengunjung / Sistem | P2 | FEAT-001 | Accepted | Halaman yang baru dilihat muncul pada riwayat lokal tanpa akun. | B.5, B.10 |
| FEAT-057 | Progressive Web App | Dukung PWA dan offline fallback tanpa menyimpan konten privat. | Pengunjung / Sistem | P2 | FEAT-005 | Accepted | Saat offline tersedia fallback yang tidak membuka konten privat atau data sesi. | B.5, B.10 |
| FEAT-058 | Keyboard Shortcuts | Gunakan pintasan keyboard yang tidak mengganggu aksesibilitas. | Pengunjung / Sistem | P2 | FEAT-001 | Accepted | Pintasan tidak mengambil alih pengetikan di editor dan fungsi tetap dapat diakses keyboard. | B.5, B.10 |
| FEAT-059 | System Status | Tampilkan status layanan aktual. | Pengunjung / Sistem | P2 | FEAT-001 | Accepted | Status layanan berasal dari pemeriksaan aktual; status tak diketahui tidak disebut sehat. | B.5, B.10 |

Referensi silang: Guestbook (FEAT-036), Changelog (FEAT-029), Benchmark (FEAT-030)

## 4. Administrator Feature Catalog

| Feature ID | Nama | Tujuan / deskripsi | Aktor | Prioritas | Dependensi | Persetujuan | Acceptance summary | Sumber |
|---|---|---|---|---|---|---|---|---|
| FEAT-060 | Dashboard | Dashboard memperlihatkan ringkasan konten yang tersedia dan status pengelolaan kepada admin saja. | Administrator | P0 | FEAT-002, FEAT-003 | Accepted | Dashboard memperlihatkan ringkasan konten yang tersedia dan status pengelolaan kepada admin saja. | B.7; DEC-024 |
| FEAT-061 | Profile Management | Admin dapat memperbarui foto, biografi, tautan sosial, sertifikat, CV dan kontak; hanya data berizin yang tampil. | Administrator | P0 | FEAT-002, FEAT-003 | Accepted | Admin dapat memperbarui foto, biografi, tautan sosial, sertifikat, CV dan kontak; hanya data berizin yang tampil. | B.7; DEC-024 |
| FEAT-062 | Project Management | Admin menyimpan proyek beserta kontribusi, dokumen, media, tautan, status dan versi terkait. | Administrator | P0 | FEAT-002, FEAT-003 | Accepted | Admin menyimpan proyek beserta kontribusi, dokumen, media, tautan, status dan versi terkait. | B.7; DEC-024 |
| FEAT-063 | Campus Management | Admin mengaitkan semester, mata kuliah, RPS, materi, tugas, transkrip dan aktivitas; transkrip default privat. | Administrator | P1 | FEAT-002, FEAT-003 | Accepted | Admin mengaitkan semester, mata kuliah, RPS, materi, tugas, transkrip dan aktivitas; transkrip default privat. | B.7; DEC-024 |
| FEAT-064 | Personal Management | Admin dapat mengelola tulisan, pembelajaran dan galeri dengan status serta izin masing-masing. | Administrator | P1 | FEAT-002, FEAT-003 | Accepted | Admin dapat mengelola tulisan, pembelajaran dan galeri dengan status serta izin masing-masing. | B.7; DEC-024 |
| FEAT-065 | Digital Library Management | Admin menyimpan metadata, sumber, kategori dan izin; distribusi berkas tanpa izin ditolak. | Administrator | P1 | FEAT-002, FEAT-003 | Accepted | Admin menyimpan metadata, sumber, kategori dan izin; distribusi berkas tanpa izin ditolak. | B.7; DEC-024 |
| FEAT-066 | Roadmap Management | Admin memperbarui target, progres dan status pribadi tanpa mengubah roadmap pengembangan website. | Administrator | P1 | FEAT-002, FEAT-003 | Accepted | Admin memperbarui target, progres dan status pribadi tanpa mengubah roadmap pengembangan website. | B.7; DEC-024 |
| FEAT-067 | Media Management | Admin menyunting rating, ulasan dan status media serta mengatur jumlah dan urutan koleksi favorit. | Administrator | P1 | FEAT-002, FEAT-003 | Accepted | Admin menyunting rating, ulasan dan status media serta mengatur jumlah dan urutan koleksi favorit. | B.7; DEC-024 |
| FEAT-068 | Guestbook & Feedback | Admin menyetujui atau menolak kiriman; feedback dan kontak tidak otomatis menjadi publik. | Administrator | P1 | FEAT-002, FEAT-003 | Accepted | Admin menyetujui atau menolak kiriman; feedback dan kontak tidak otomatis menjadi publik. | B.7; DEC-024 |
| FEAT-069 | Website Management | Admin memperbarui informasi, changelog, benchmark, overview, inspirasi dan navigasi dari data aktual. | Administrator | P1 | FEAT-002, FEAT-003 | Accepted | Admin memperbarui informasi, changelog, benchmark, overview, inspirasi dan navigasi dari data aktual. | B.7; DEC-024 |
| FEAT-070 | Compiler Management | Admin mengaktifkan hanya bahasa yang layak dan contoh kode yang tersedia; fitur dapat dinonaktifkan. | Administrator | P2 | FEAT-002, FEAT-003 | Accepted | Admin mengaktifkan hanya bahasa yang layak dan contoh kode yang tersedia; fitur dapat dinonaktifkan. | B.7; DEC-024 |
| FEAT-071 | Analytics | Admin melihat agregat aktual dengan periode, tanpa membuka kontak atau data privat pada statistik publik. | Administrator | P2 | FEAT-002, FEAT-003 | Accepted | Admin melihat agregat aktual dengan periode, tanpa membuka kontak atau data privat pada statistik publik. | B.7; DEC-024 |
| FEAT-072 | Integrations | Admin melihat status dan waktu sinkronisasi; kredensial tidak tampil dalam log. | Administrator | P1 | FEAT-002, FEAT-003 | Accepted | Admin melihat status dan waktu sinkronisasi; kredensial tidak tampil dalam log. | B.7; DEC-024 |
| FEAT-073 | Settings & Security | Admin dapat mengubah kata sandi, mengelola sesi, konfigurasi dan melihat audit yang tidak memuat rahasia. | Administrator | P0 | FEAT-002, FEAT-003 | Accepted | Admin dapat mengubah kata sandi, mengelola sesi, konfigurasi dan melihat audit yang tidak memuat rahasia. | B.7; DEC-024 |
| FEAT-074 | Backup & Restore | Admin dapat memeriksa hasil backup dan restore; kegagalan tidak dilaporkan sukses. P0 hanya kemampuan dasar; lanjutan bertahap, prioritas detail TBD. | Administrator | P0 | FEAT-002, FEAT-003, FEAT-004, FEAT-005 | Accepted | Admin dapat memeriksa hasil backup dan restore; kegagalan tidak dilaporkan sukses. | B.7; DEC-024 |
| FEAT-075 | Rich Text Editor | Sunting konten kaya tanpa kode. | Administrator | P0 | FEAT-003 | Accepted | Format teks yang disunting tersimpan dan dapat dipratinjau tanpa mengubah status publikasi. | B.7; DEC-025 |
| FEAT-076 | Markdown Editor | Sunting konten Markdown. | Administrator | P1 | FEAT-003 | Accepted | Markdown yang disunting dapat dipratinjau; konten tidak dieksekusi sebagai kode berbahaya. | B.7; DEC-025 |
| FEAT-077 | Draft & Publish | Simpan draf dan publikasikan setelah validasi. | Administrator | P0 | FEAT-003, FEAT-005 | Accepted | Draf belum lengkap dapat tersimpan; publikasi hanya berhasil setelah validasi izin dan atribut. | B.7; DEC-025 |
| FEAT-078 | Preview | Pratinjau tanpa mengubah status publikasi. | Administrator | P0 | FEAT-002, FEAT-003 | Accepted | Preview hanya bisa diakses admin dan tidak mengubah status konten. | B.7; DEC-025 |
| FEAT-079 | Scheduled Publish | Jadwalkan publikasi dan jalankan saat waktunya. | Administrator | P2 | FEAT-077 | Accepted | Konten Scheduled tidak terbit sebelum jadwal; kegagalan validasi mencegah publikasi. | B.7; DEC-025 |
| FEAT-080 | Auto Save | Simpan perubahan sementara tanpa publikasi otomatis. | Administrator | P1 | FEAT-003 | Accepted | Perubahan sementara dapat dipulihkan tanpa memublikasikan draf otomatis. | B.7; DEC-025 |
| FEAT-081 | Revision History | Catat dan lihat riwayat perubahan konten. | Administrator | P1 | FEAT-003 | Accepted | Riwayat memperlihatkan versi terdahulu dan waktu perubahan. | B.7; DEC-025 |
| FEAT-082 | Trash | Pindahkan konten ke Trash dan pulihkan sesuai izin. | Administrator | P0 | FEAT-077 | Accepted | Item Trash tidak tersedia publik; restore tidak otomatis membuka akses publik. | B.7; DEC-025 |
| FEAT-083 | Privacy Control | Atur Public, Unlisted, Private terpisah dari status publikasi. | Administrator | P0 | FEAT-003, FEAT-005 | Accepted | Mengubah visibility ke Private menutup akses langsung dan kanal penemuan yang dikelola website. | B.7; DEC-025 |
| FEAT-084 | SEO Management | Kelola metadata SEO tanpa membocorkan konten privat. | Administrator | P1 | FEAT-083 | Accepted | Metadata SEO hanya terbit untuk konten yang diizinkan untuk penemuan publik. | B.7; DEC-025 |
| FEAT-085 | Bulk Actions | Terapkan tindakan massal hanya pada item yang diizinkan. | Administrator | P2 | FEAT-003 | Accepted | Tindakan massal melaporkan hasil tiap item; kebijakan kegagalan parsial menunggu keputusan. | B.7; DEC-025 |
| FEAT-086 | Import & Export | Impor dan ekspor konten dengan validasi dan izin. | Administrator | P1 | FEAT-003 | Accepted | Impor invalid tidak dianggap berhasil; ekspor hanya berisi data dalam cakupan akses. | B.7; DEC-025 |
| FEAT-087 | Bilingual Content | Kelola terjemahan Indonesia dan Inggris tanpa mencampur isi. | Administrator | P2 | FEAT-003, FEAT-044 | Accepted | Admin dapat mengaitkan terjemahan dengan konten asal tanpa menimpa bahasa lain. | B.7; DEC-025 |
| FEAT-090 | Autentikasi dua faktor | TOTP P0 wajib untuk FullAdmin sesuai SEC-02 dan OD-03. | Administrator / Sistem | P0 | FEAT-002 | Accepted | Sesi parsial tidak membuka CMS. Recovery satu kali atau prosedur lokal terkendali. | B.7–8 |

Referensi silang: 

### Kapabilitas desain Batch 03

| Feature ID | Fitur | Cakupan | Aktor | Prioritas | Dependensi | Status | Acceptance | Sumber |
|---|---|---|---|---|---|---|---|---|
| FEAT-091 | Logo dan motion publik | Monogram SVG dan rotasi yang dapat dihentikan. | Pengunjung / Sistem | P0 | FEAT-001 | Accepted | AC-201; AC-202 | DEC-031 |
| FEAT-092 | Site Layout Switcher | Ubah struktur shell publik melalui Workspace, Editorial dan Explorer. | Pengunjung / Sistem | P2 | FEAT-001, FEAT-050 | Accepted | AC-203 | DEC-030 |
| FEAT-093 | Admin Appearance Settings | Kelola preset publik terkurasi di Settings. | Administrator | P2 | FEAT-002, FEAT-073, FEAT-049 | Accepted | AC-204; AC-205 | DEC-032 |

## 5. Integration Catalog

| Feature ID | Nama | Tujuan / deskripsi | Aktor | Prioritas | Dependensi | Persetujuan | Acceptance summary | Sumber |
|---|---|---|---|---|---|---|---|---|
| FEAT-088 | Lighthouse Integration | Masukkan hasil ukur aktual manual bila integrasi gagal. | Administrator / Sistem | Pending Review | FEAT-030 | Accepted | Hasil Lighthouse aktual dapat dimasukkan manual bersama tanggal dan bukti. | B.7–8 |
| FEAT-089 | AI Provider (historis) | Cakupan lama: penyedia chatbot; digantikan FAQ tanpa AI. | — | — | — | Superseded | Not Applicable — tidak diimplementasikan. | DEC-029 |

Referensi silang: GitHub Integration (FEAT-042), MyAnimeList Integration (FEAT-046), Letterboxd Integration (FEAT-047), Spotify Integration (FEAT-041)

## 6. Priority Matrix

| Prioritas | Feature ID |
|---|---|
| P0 | FEAT-001, FEAT-002, FEAT-003, FEAT-004, FEAT-005, FEAT-006, FEAT-007, FEAT-008, FEAT-009, FEAT-010, FEAT-011, FEAT-012, FEAT-013, FEAT-014, FEAT-015, FEAT-016, FEAT-060, FEAT-061, FEAT-062, FEAT-073, FEAT-074, FEAT-075, FEAT-077, FEAT-078, FEAT-082, FEAT-083, FEAT-049, FEAT-090, FEAT-091 |
| P1 | FEAT-017, FEAT-018, FEAT-019, FEAT-020, FEAT-021, FEAT-022, FEAT-023, FEAT-024, FEAT-025, FEAT-026, FEAT-027, FEAT-028, FEAT-029, FEAT-030, FEAT-031, FEAT-032, FEAT-033, FEAT-034, FEAT-036, FEAT-037, FEAT-041, FEAT-042, FEAT-046, FEAT-047, FEAT-063, FEAT-064, FEAT-065, FEAT-066, FEAT-067, FEAT-068, FEAT-069, FEAT-072, FEAT-076, FEAT-080, FEAT-081, FEAT-084, FEAT-086 |
| P2 | FEAT-035, FEAT-038, FEAT-039, FEAT-040, FEAT-044, FEAT-045, FEAT-048, FEAT-050, FEAT-051, FEAT-052, FEAT-053, FEAT-054, FEAT-055, FEAT-056, FEAT-057, FEAT-058, FEAT-059, FEAT-070, FEAT-071, FEAT-079, FEAT-085, FEAT-087, FEAT-092, FEAT-093 |
| Pending Review | FEAT-043, FEAT-088 |

Inventaris: 90 ID tercatat, 89 aktif, 1 historis (FEAT-089). Distribusi aktif: P0 26; P1 37; P2 23; Pending Review 3. FEAT-040 tetap P2 dan mempertahankan ID; cakupan sebelumnya AI — Ask About Me digantikan FAQ interaktif (DEC-029).

## 7. Feature Dependency Matrix

| Feature ID | Prasyarat |
|---|---|
| FEAT-001 | Tidak ada prasyarat fitur |
| FEAT-002 | Tidak ada prasyarat fitur |
| FEAT-003 | FEAT-002, FEAT-004, FEAT-005 |
| FEAT-004 | FEAT-001 |
| FEAT-005 | FEAT-001 |
| FEAT-006 | FEAT-001 |
| FEAT-007 | FEAT-001 |
| FEAT-008 | FEAT-003 |
| FEAT-009 | FEAT-003 |
| FEAT-010 | FEAT-003 |
| FEAT-011 | FEAT-003 |
| FEAT-012 | FEAT-003 |
| FEAT-013 | FEAT-003 |
| FEAT-014 | FEAT-003, FEAT-011 |
| FEAT-015 | FEAT-003 |
| FEAT-016 | FEAT-003, FEAT-005 |
| FEAT-017 | FEAT-003 |
| FEAT-018 | FEAT-003 |
| FEAT-019 | FEAT-003 |
| FEAT-020 | FEAT-003 |
| FEAT-021 | FEAT-001 |
| FEAT-022 | FEAT-003 |
| FEAT-023 | FEAT-003 |
| FEAT-024 | FEAT-003 |
| FEAT-025 | FEAT-003 |
| FEAT-026 | FEAT-003 |
| FEAT-027 | FEAT-003 |
| FEAT-028 | FEAT-003 |
| FEAT-029 | FEAT-003 |
| FEAT-030 | FEAT-003 |
| FEAT-031 | FEAT-003 |
| FEAT-032 | FEAT-003 |
| FEAT-033 | FEAT-003 |
| FEAT-034 | FEAT-003 |
| FEAT-035 | FEAT-001 |
| FEAT-036 | FEAT-003 |
| FEAT-037 | FEAT-003 |
| FEAT-038 | FEAT-003, FEAT-005 |
| FEAT-039 | FEAT-003, FEAT-005 |
| FEAT-040 | FEAT-003, FEAT-005 |
| FEAT-041 | FEAT-001 |
| FEAT-042 | FEAT-016, FEAT-005 |
| FEAT-043 | FEAT-015, FEAT-003, FEAT-005 |
| FEAT-044 | FEAT-001 |
| FEAT-045 | FEAT-003, FEAT-005 |
| FEAT-046 | FEAT-025, FEAT-005 |
| FEAT-047 | FEAT-025, FEAT-005 |
| FEAT-048 | FEAT-001 |
| FEAT-049 | FEAT-001 |
| FEAT-050 | FEAT-001 |
| FEAT-051 | FEAT-001 |
| FEAT-052 | FEAT-001 |
| FEAT-053 | FEAT-001 |
| FEAT-054 | FEAT-004, FEAT-005 |
| FEAT-055 | FEAT-001 |
| FEAT-056 | FEAT-001 |
| FEAT-057 | FEAT-005 |
| FEAT-058 | FEAT-001 |
| FEAT-059 | FEAT-001 |
| FEAT-060 | FEAT-002, FEAT-003 |
| FEAT-061 | FEAT-002, FEAT-003 |
| FEAT-062 | FEAT-002, FEAT-003 |
| FEAT-063 | FEAT-002, FEAT-003 |
| FEAT-064 | FEAT-002, FEAT-003 |
| FEAT-065 | FEAT-002, FEAT-003 |
| FEAT-066 | FEAT-002, FEAT-003 |
| FEAT-067 | FEAT-002, FEAT-003 |
| FEAT-068 | FEAT-002, FEAT-003 |
| FEAT-069 | FEAT-002, FEAT-003 |
| FEAT-070 | FEAT-002, FEAT-003 |
| FEAT-071 | FEAT-002, FEAT-003 |
| FEAT-072 | FEAT-002, FEAT-003 |
| FEAT-073 | FEAT-002, FEAT-003 |
| FEAT-074 | FEAT-002, FEAT-003, FEAT-004, FEAT-005 |
| FEAT-075 | FEAT-003 |
| FEAT-076 | FEAT-003 |
| FEAT-077 | FEAT-003, FEAT-005 |
| FEAT-078 | FEAT-002, FEAT-003 |
| FEAT-079 | FEAT-077 |
| FEAT-080 | FEAT-003 |
| FEAT-081 | FEAT-003 |
| FEAT-082 | FEAT-077 |
| FEAT-083 | FEAT-003, FEAT-005 |
| FEAT-084 | FEAT-083 |
| FEAT-085 | FEAT-003 |
| FEAT-086 | FEAT-003 |
| FEAT-087 | FEAT-003, FEAT-044 |
| FEAT-088 | FEAT-030 |
| FEAT-089 | — (historis; DEC-029) |
| FEAT-090 | FEAT-002 |
| FEAT-091 | FEAT-001 |
| FEAT-092 | FEAT-001, FEAT-050 |
| FEAT-093 | FEAT-002, FEAT-073, FEAT-049 |

### Dependensi data, akses dan layanan

- FEAT-008: Profile, Projects dan Now Page adalah sumber opsional; tanpa entri berizin, Home tetap tersedia dengan empty state.
- FEAT-003: autentikasi, penyimpanan data/media dan kontrol akses wajib; editor lanjutan bukan syarat CMS dasar.
- FEAT-038: hubungan antarkonten yang dapat dipublikasikan; node tanpa izin tidak boleh diindeks.
- FEAT-039: sumber konten terkelola dan pemeriksaan visibilitas wajib, bukan integrasi mesin pencari tertentu.
- FEAT-040: CMS dan kontrol akses wajib; sumber hanya FAQ Item Published + Public. Tidak ada dependensi layanan eksternal.
- FEAT-043: versi merujuk proyek yang ada; proyek tanpa versi tetap dapat diterbitkan.
- FEAT-046, FEAT-047: koleksi media adalah sumber domain wajib; integrasi hanya alternatif pengisian, bukan syarat koleksi manual.
- FEAT-054: aset media dan izin dokumen wajib, termasuk akses langsung.
- FEAT-074: cakupan cadangan meliputi data serta media yang dikelola; uji pemulihan keduanya.
- FEAT-016 dan FEAT-042: pemisahan manual P0 dan API P1 telah disetujui (DEC-026); kelayakan API tetap terbuka.

## 8. Excluded Features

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

## 9. Open Questions

Prioritas detail di luar DEC-024–025, 2FA, API, musik dan target kualitas: lihat DECISIONS.md DEC-017–023.

### Prioritas administrator/CMS disetujui dan rekomendasi yang tersisa (A-02–A-03)

| Feature | Prioritas | Alasan dan batas | Status |
|---|---|---|---|
| FEAT-043 | TBD | Ruang lingkup dan risiko belum disepakati; FEAT-015 | Pending Owner Review |
| FEAT-060 | P0 | Mendukung fondasi akses/CMS; FEAT-002, FEAT-003; DEC-024 | Accepted — prioritas saja |
| FEAT-061 | P0 | Mendukung fondasi akses/CMS; FEAT-002, FEAT-003; DEC-024 | Accepted — prioritas saja |
| FEAT-062 | P0 | Mendukung fondasi akses/CMS; FEAT-002, FEAT-003; DEC-024 | Accepted — prioritas saja |
| FEAT-063 | P1 | Mengikuti rilis domain; subkemampuan dapat berbeda; FEAT-002, FEAT-003; DEC-024 | Accepted — prioritas saja |
| FEAT-064 | P1 | Mengikuti rilis domain; subkemampuan dapat berbeda; FEAT-002, FEAT-003; DEC-024 | Accepted — prioritas saja |
| FEAT-065 | P1 | Mengikuti rilis domain; subkemampuan dapat berbeda; FEAT-002, FEAT-003; DEC-024 | Accepted — prioritas saja |
| FEAT-066 | P1 | Mengikuti rilis domain; subkemampuan dapat berbeda; FEAT-002, FEAT-003; DEC-024 | Accepted — prioritas saja |
| FEAT-067 | P1 | Mengikuti rilis domain; subkemampuan dapat berbeda; FEAT-002, FEAT-003; DEC-024 | Accepted — prioritas saja |
| FEAT-068 | P1 | Mengikuti rilis domain; subkemampuan dapat berbeda; FEAT-002, FEAT-003; DEC-024 | Accepted — prioritas saja |
| FEAT-069 | P1 | Mengikuti rilis domain; subkemampuan dapat berbeda; FEAT-002, FEAT-003; DEC-024 | Accepted — prioritas saja |
| FEAT-070 | P2 | Mengikuti rilis domain; subkemampuan dapat berbeda; FEAT-002, FEAT-003; DEC-024 | Accepted — prioritas saja |
| FEAT-071 | P2 | Ruang lingkup dan risiko belum disepakati; FEAT-002, FEAT-003; DEC-024 | Accepted — prioritas saja |
| FEAT-072 | P1 | Mengikuti rilis domain; subkemampuan dapat berbeda; FEAT-002, FEAT-003; DEC-024 | Accepted — prioritas saja |
| FEAT-073 | P0 | Mendukung fondasi akses/CMS; FEAT-002, FEAT-003; DEC-024 | Accepted — prioritas saja |
| FEAT-074 | P0 | Ruang lingkup dan risiko belum disepakati; FEAT-002, FEAT-003, FEAT-004; DEC-024; dasar saja, lanjutan TBD | Accepted — prioritas saja |
| FEAT-075 | P0 | Mendukung fondasi akses/CMS; FEAT-003; DEC-025 | Accepted — prioritas saja |
| FEAT-076 | P1 | Ruang lingkup dan risiko belum disepakati; FEAT-003; DEC-025 | Accepted — prioritas saja |
| FEAT-077 | P0 | Mendukung fondasi akses/CMS; FEAT-003, FEAT-005; DEC-025 | Accepted — prioritas saja |
| FEAT-078 | P0 | Mendukung fondasi akses/CMS; FEAT-002, FEAT-003; DEC-025 | Accepted — prioritas saja |
| FEAT-079 | P2 | Ruang lingkup dan risiko belum disepakati; FEAT-077; DEC-025 | Accepted — prioritas saja |
| FEAT-080 | P1 | Ruang lingkup dan risiko belum disepakati; FEAT-003; DEC-025 | Accepted — prioritas saja |
| FEAT-081 | P1 | Ruang lingkup dan risiko belum disepakati; FEAT-003; DEC-025 | Accepted — prioritas saja |
| FEAT-082 | P0 | Ruang lingkup dan risiko belum disepakati; FEAT-077; DEC-025 | Accepted — prioritas saja |
| FEAT-083 | P0 | Mendukung fondasi akses/CMS; FEAT-003, FEAT-005; DEC-025 | Accepted — prioritas saja |
| FEAT-084 | P1 | Ruang lingkup dan risiko belum disepakati; FEAT-083; DEC-025 | Accepted — prioritas saja |
| FEAT-085 | P2 | Ruang lingkup dan risiko belum disepakati; FEAT-003; DEC-025 | Accepted — prioritas saja |
| FEAT-086 | P1 | Ruang lingkup dan risiko belum disepakati; FEAT-003; DEC-025 | Accepted — prioritas saja |
| FEAT-087 | P2 | Mengikuti rilis domain; subkemampuan dapat berbeda; FEAT-003, FEAT-044; DEC-025 | Accepted — prioritas saja |
| FEAT-088 | P1 | Mengikuti rilis domain; subkemampuan dapat berbeda; FEAT-030 | Pending Owner Review |
| FEAT-089 | — | Tidak masuk cakupan aktif; DEC-029 | Superseded |
| FEAT-090 | P0 | Kebijakan SEC-02 dan OD-03; verifikasi mekanisme Better Auth masih terbuka | Accepted |

Dependensi akses: FEAT-002 untuk semua operasi admin, FEAT-005 untuk distribusi konten. Dependensi data: FEAT-004 untuk media dan CMS; FEAT-015 untuk versi; FEAT-025 untuk koleksi sinkron. Layanan eksternal opsional terhadap halaman inti; FEAT-040 menggunakan FAQ terkelola, tanpa provider eksternal (DEC-029). Rilis: tampilan repositori manual FEAT-016 P0 dan sinkronisasi FEAT-042 P1 telah disetujui melalui DEC-026.
