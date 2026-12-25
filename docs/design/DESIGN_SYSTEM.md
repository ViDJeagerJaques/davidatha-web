# Design System

| Metadata | Nilai |
|---|---|
| Project | Personal Digital Ecosystem |
| Domain proyek | davidatha.my.id |
| Phase | 06 — UI/UX Design |
| Batch | 03 — Final Design Review & Baseline Reconciliation |
| Version | v0.2.3 |
| Status | Approved Design Baseline |
| Owner | Project Owner |
| Design Concept | Cobalt Editorial |
| Path | `docs/design/DESIGN_SYSTEM.md` |

## 1. Tujuan dan hubungan dengan baseline

Personal Digital Ecosystem menggabungkan identitas pemilik, dokumentasi proyek, sumber daya akademik, arsip dan koleksi pribadi, perkembangan website, utilitas publik, serta CMS untuk satu administrator. Sistem desain menyediakan fondasi bersama untuk pengembangan solo dengan bantuan AI. Struktur halaman dan detail alur interaksi ditetapkan sebagai spesifikasi desain di [UI_UX](UI_UX.md).

Acuan pekerjaan adalah 28 dokumen dalam paket **Personal-Digital-Ecosystem-Phase01-05-Baseline.zip**. Prioritas dan kontrak produk mengacu pada [CONTEXT](../../CONTEXT.md), [README](../../README.md), [FEATURES](../product/FEATURES.md), [PRD](../product/PRD.md), [DECISIONS](../product/DECISIONS.md), [SITEMAP](../content/SITEMAP.md), [CONTENT](../content/CONTENT.md), dan [CONTENT_MODEL](../content/CONTENT_MODEL.md). Fondasi teknis mengikuti [ARCHITECTURE](../architecture/ARCHITECTURE.md) dan [TECH_STACK](../architecture/TECH_STACK.md), termasuk Next.js App Router, Tailwind CSS dan shadcn/ui. Rincian kompatibilitas dan dependency mengikuti status pada baseline. [AGENTS](../../AGENTS.md), [CODING_STANDARDS](../development/CODING_STANDARDS.md), [TASKS](../product/TASKS.md), [TESTING](../quality/TESTING.md), [PRIVACY](../security/PRIVACY.md) dan [AUTHORIZATION](../security/AUTHORIZATION.md) mengatur pelaksanaan, verifikasi dan distribusi konten.

| Baseline | Implikasi desain |
|---|---|
| FEAT-001/006/008 dan TASK-024, P0 | Shell responsif dan tujuh kelompok navigasi mengikuti SITEMAP. Home memakai konten Profile, Projects dan Now dari sumber yang sama. Tautan aktif hanya menuju halaman yang tersedia. |
| FEAT-049, FR-049/199/200, TASK-059 | Tema Light/Dark/System, kontrol, simpan dan reset P0. FEAT-048, FEAT-050 dan FEAT-092 tetap P2 untuk preferensi ekspansi. |
| FEAT-039 dan TASK-050, P2 | Command palette hanya dipertimbangkan sebagai antarmuka Global Search atas konten yang boleh ditemukan publik. |
| FEAT-021 P1, FEAT-035/054 P2 | GPA Calculator, Online Compiler dan document viewer mempunyai susunan kerja tersendiri pada tahap masing-masing. |
| DEC-024/025 dan OD-03/04/05 | CMS mendahulukan pengelolaan konten inti. Desain aksi mengikuti izin, alur pemulihan, dan kebutuhan autentikasi ulang pada baseline. |
| DEC-001/014/026/029 | Konten produksi berasal dari karya dan data nyata yang disetujui. Sumber GitHub manual tersedia pada prioritas awal. Ask About Me mengikuti FAQ tanpa AI generatif. |

## 2. Arah visual dan identitas

**Cobalt Editorial** adalah nama konsep internal. Kepribadiannya tenang, personal, kontemplatif dan rapi. Kesannya berasal dari tipografi editorial, bidang warna yang terbatas, jarak antarkelompok konten yang lega, dan satu titik perhatian visual. Sidebar dan metadata arsip membantu orientasi ketika tempat ini dipakai untuk mencari proyek, membaca dokumen, atau menelusuri koleksi.

Hierarki visual publik dimulai dari judul halaman dan konteks singkat, dilanjutkan isi utama dan tindakan yang relevan, kemudian metadata pendukung. Gunakan serif pada judul editorial terpilih, sans pada kontrol, dan mono pada kode atau angka yang perlu sejajar. Pakai garis pemisah tipis dan perbedaan permukaan seperlunya. Hindari gradient dekoratif dominan, kaca buram, aksen neon, deretan kartu tanpa fungsi, serta angka atau karya rekaan. CMS memakai label eksplisit, urutan baca yang rapat, dan fokus pada penyelesaian tugas.

### Pembacaan referensi visual

| Berkas referensi | Yang tampak | Implikasi desain |
|---|---|---|
| `image(20261206-043531).webp` | Langit cobalt yang luas, figur kecil dan guratan tinta menuju horizon | Sisakan ruang kosong dominan di sekitar satu titik perhatian. Pertahankan skala figur sebagai unsur ilustrasi. |
| `image(20261206-043534).webp` | Lampu tunggal, bulan sabit, serat dan sapuan tinta terang yang melengkung | Letakkan tekstur pada bidang ilustrasi. Jaga permukaan baca tetap rata. |
| `image(20261206-043553).webp` | Cincin tinta, bulan kecil, bidang krem dan biru yang jelas | Pertahankan palet yang sempit dan kontras massa visual. Gunakan bentuk baru ketika aset produksi dibuat. |
| `image(20261206-043605).webp` | Sudut pandang arsitektural, ruang cobalt di tengah dan siluet kecil | Gunakan bidang kosong untuk mengarahkan perhatian dan beri jarak antara ilustrasi dan kontrol. |
| `image(20261206-044525).webp` | Logo cobalt berkas raster RGB 150 × 150 px dengan bidang abu-abu terang yang menyatu pada gambar | Pertahankan proporsi dan bidang bawaannya. Uji ukuran kecil pada kedua tema. |

Cobalt kandidat sejalan dengan keluarga biru jenuh pada logo dan artwork. Warm ivory mendekati kesan kertas krem pada artwork, sementara latar logo terlihat lebih abu-abu. Ink black berfungsi sebagai padanan tinta gelap untuk teks. Ini penilaian visual kualitatif. HEX berasal dari brief dan rancangan token, tanpa sampling warna aset.

Dari Faran Aiki, ambil gagasan memilih cara menampilkan situs dengan preferensi yang terlihat jelas. Workspace, Editorial dan Explorer dirancang untuk kebutuhan proyek ini. Katalog DesignMD memberi pembanding untuk ritme spasi dan reflow melalui Notion serta pemisahan peran sans dan mono melalui Vercel. Nilai token proyek ditentukan dari brief, baseline dan pasangan warna yang dihitung di bawah.

## 3. Design decision register

Persetujuan pemilik dicatat pada [register FDA](../product/DECISIONS.md#register-persetujuan-phase-06). Status keputusan berbeda dari hasil pengujian. Ukuran dan varian komponen di luar persetujuan eksplisit merupakan parameter desain yang harus dibuktikan pada prototipe.

| ID | Keputusan kandidat | Dasar | Status |
|---|---|---|---|
| DS-01 | Cobalt Editorial sebagai konsep internal | Nama konsep dalam brief pemilik | Arahan pemilik tercatat |
| DS-02 | Surreal Minimalist Risograph sebagai arahan seni | Brief dan empat artwork pemilik | Arahan pemilik tercatat |
| DS-03 | Warm Ivory dan Midnight Cobalt | FDA-09, DEC-033 | Disetujui |
| DS-04 | Raster sebagai sumber tracing SVG P0 | FDA-05, DEC-031 | Disetujui |
| DS-05 | Rotasi logo P0 dengan kontrol aman | FDA-04, DEC-031 | Disetujui |
| DS-06 | Typography-first dengan Instrument Serif, Geist Sans dan Geist Mono | Trio font disetujui pemilik. Skala dan bobot masih kandidat. | Arah disetujui |
| DS-07 | Workspace default P0 | FDA-01, DEC-030 | Disetujui |
| DS-08 | Site Layout P2 dan Content View P2 terpisah | FDA-06/07, DEC-030 | Disetujui |
| DS-09 | Preferensi tema dan motion P0, layout/view P2 | FDA-03/04/06/07, DEC-030/031 | Disetujui |
| DS-10 | Warm Ivory, Midnight Cobalt, System dan kontrol P0 | FDA-02/09, DEC-030/033 | Disetujui |
| DS-11 | CSS motion tanpa dependency tambahan | FDA-04, DEC-031 | Disetujui |
| DS-12 | Artwork selektif dan anggaran aset awal | FDA-13, DEC-033 | Disetujui |
| DS-13 | WCAG 2.2 AA dan desain responsif | FDA-11, DEC-033 | Disetujui |
| DS-14 | Publik editorial dan admin berorientasi tugas | FDA-08/10, DEC-031/032 | Disetujui |

## 4. Logo dan motion merek

| Aspek | Aturan kandidat |
|---|---|
| Penempatan | Pojok kiri atas sidebar Workspace atau header shell lain. Pada mobile tetap di header. Tautan menuju `/`, bernama aksesibel “Beranda”. Jika nama tautan sudah diberikan oleh teks, gambar memakai alt kosong agar nama tidak dibaca dua kali. |
| Ukuran | Raster 24 × 24 CSS px di mobile dan 28 × 28 di desktop. Tautan memakai target minimal 44 × 44 CSS px. Tetapkan dimensi intrinsik 150 × 150 dan wadah stabil sejak render awal. |
| Clear space | Sisakan sekurangnya 8 px antara sisi kotak raster dan teks/mark lain. Beri ruang putar sebesar diagonal kotak raster, sekitar 40 px untuk logo 28 px. Sisakan ruang terpisah untuk focus ring. |
| Light dan Dark | Pakai raster asli pada keduanya. Perlakukan bidang abu-abu bawaannya sebagai pelat kecil yang disengaja. Evaluasi tepi pelat, fokus tautan dan keterbacaan tanda di kedua tema. |
| Monochrome | Kandidat masa depan setelah tracing manual. Susun varian tinta gelap untuk bidang terang dan ivory untuk bidang gelap setelah siluet disetujui. |
| Favicon | Uji turunan gambar asli pada 16, 32 dan 48 px. Evaluasi siluet dan bidang abu-abu pada tab terang dan gelap. Jika detail runtuh pada 16 px, bawa kandidat tracing berizin ke review aset berikutnya. |
| Tracing manual | Kunci raster sumber, jiplak kontur dengan latar transparan, bandingkan overlay terhadap siluet asli, uji varian terang dan gelap serta ruang negatif pada 16/24/28/32 px. Tracing manual dan approval visual atas aset SVG aktual merupakan syarat rilis P0 sesuai FDA-05. Aset saat ini berupa raster. |
| Penggunaan keliru | Hindari peregangan, crop bentuk, upscale untuk cetak, filter recolor raster, efek kilau, penempatan di atas tekstur padat dan penggantian identitas tanpa persetujuan. |

Rotasi P0 memakai CSS transform 0°–360° dari titik tengah selama **1,5 detik**, easing **ease-in-out**, dengan awal putaran pertama pada detik 10 dan antarawal setiap **10 detik**. Satu siklus CSS sepanjang 10 detik memuat 15% fase putar dan 85% fase diam. Animasi hanya mengenai lapisan visual di dalam tautan. Wadah, target klik dan outline fokus tetap stabil.

Sediakan kontrol bernama “Animasi logo” dengan pilihan Aktif/Nonaktif yang dapat dijangkau keyboard di sekitar header atau akses pengaturan yang terlihat. Penonaktifan mengembalikan logo ke orientasi netral, berlaku langsung dan disimpan lokal ketika penyimpanan tersedia. Storage yang diblokir memakai memori selama sesi halaman. `prefers-reduced-motion: reduce` selalu menampilkan logo statis. Jeda ketika tab tersembunyi atau logo keluar viewport bila dukungan ringan tersedia. Saat kembali terlihat, mulai dari posisi diam dan jangan kejar siklus tertinggal. Jeda putaran saat tautan logo mendapat fokus dan lanjutkan dari posisi diam setelah fokus berpindah. Pada login admin dan formulir yang memerlukan konsentrasi, tampilkan logo statis. Jika kontrol berhenti atau dukungan aksesibilitas belum tersedia, gunakan logo statis sebagai fallback. AC-201 tetap belum lulus sampai perilaku wajib dibuktikan. Tidak diperlukan dependency animasi.

## 5. Warna, permukaan dan tema

Palet merek berisi Cobalt Blue `#0033D9`, Warm Ivory `#E8DCC0`, dan Ink Black `#171717`. Light memakai ivory sebagai bidang utama dengan permukaan baca yang lebih terang. Dark memakai arah **Midnight Cobalt** yang dipilih pemilik, dengan canvas navy, bidang bertingkat kebiruan, teks ivory, dan cobalt terang untuk aksi utama. Cobalt pekat tetap dapat tampil dalam artwork dan identitas. Aksen pendamping berupa kertas hangat dan warna status fungsional. Token semantik pada §11 menentukan peran setiap warna.

Permukaan bertingkat dari canvas → surface → raised. Sidebar dan baris tabel memakai garis 1 px, jarak, atau perbedaan bidang. Divider dekoratif memakai `border-subtle`. Batas yang diperlukan untuk mengenali kontrol memakai `border-control`. Focus ring 2 px dengan offset 2 px memakai `focus` dan ruang pemisah berwarna permukaan. Selected memakai `selected-bg` dan `selected-fg` disertai penanda seperti ikon centang, garis indikator atau teks aktif. Dialog memakai scrim berwarna sesuai tema serta elevasi overlay. Teks dialog selalu di atas permukaan raised solid. Gunakan radius 0–8 px untuk struktur dan komponen umum. Radius penuh untuk chip ringkas atau bentuk yang secara alami bulat.

### Kontras pasangan warna

Rasio di bawah dihitung dari luminans relatif sRGB WCAG menggunakan `(Lterang + 0,05) / (Lgelap + 0,05)`. Setiap sel menyatakan rasio pasangan kandidat. Pengukuran memakai warna solid. Alpha, gambar, outline yang terpotong, forced colors, dan perilaku browser perlu diuji pada prototipe. Ambang diputuskan dari nilai sebelum pembulatan.

| Pasangan semantik | Warm Ivory | Midnight Cobalt | Ambang |
|---|---:|---:|---:|
| Teks utama pada canvas | 13.17:1 | 13.89:1 | 4.5:1 |
| Teks utama pada surface | 15.78:1 | 12.02:1 | 4.5:1 |
| Teks utama pada raised | 17.36:1 | 10.30:1 | 4.5:1 |
| Teks utama pada hover | 14.20:1 | 8.85:1 | 4.5:1 |
| Teks bantu pada canvas | 5.79:1 | 9.08:1 | 4.5:1 |
| Teks bantu pada surface | 6.93:1 | 7.85:1 | 4.5:1 |
| Teks bantu pada raised | 7.63:1 | 6.73:1 | 4.5:1 |
| Teks bantu pada hover | 6.24:1 | 5.79:1 | 4.5:1 |
| Link pada canvas | 6.23:1 | 10.10:1 | 4.5:1 |
| Link pada surface | 7.47:1 | 8.74:1 | 4.5:1 |
| Link pada raised | 8.21:1 | 7.49:1 | 4.5:1 |
| Link pada hover | 6.72:1 | 6.44:1 | 4.5:1 |
| Label tombol saat default | 8.21:1 | 6.55:1 | 4.5:1 |
| Label tombol saat hover | 10.87:1 | 8.45:1 | 4.5:1 |
| Label tombol saat pressed | 13.52:1 | 6.20:1 | 4.5:1 |
| Batas kontrol pada canvas | 3.84:1 | 5.98:1 | 3.0:1 |
| Batas kontrol pada surface | 4.60:1 | 5.17:1 | 3.0:1 |
| Batas kontrol pada raised | 5.06:1 | 4.44:1 | 3.0:1 |
| Batas kontrol pada hover | 4.14:1 | 3.81:1 | 3.0:1 |
| Focus ring pada canvas | 6.23:1 | 11.47:1 | 3.0:1 |
| Focus ring pada surface | 7.47:1 | 9.93:1 | 3.0:1 |
| Focus ring pada raised | 8.21:1 | 8.51:1 | 3.0:1 |
| Focus ring pada hover | 6.72:1 | 7.31:1 | 3.0:1 |
| Focus ring pada selected-bg | 6.87:1 | 6.42:1 | 3.0:1 |
| Label terpilih | 9.09:1 | 8.24:1 | 4.5:1 |
| Label disabled (sasaran internal) | 3.70:1 | 4.86:1 | Informatif |
| Success | 8.06:1 | 9.48:1 | 4.5:1 |
| Warning | 7.63:1 | 9.24:1 | 4.5:1 |
| Error | 7.18:1 | 8.46:1 | 4.5:1 |
| Info | 8.75:1 | 8.35:1 | 4.5:1 |
| Indikator aksi primer pada canvas | 6.23:1 | 6.55:1 | 3.0:1 |
| Indikator aksi primer pada surface | 7.47:1 | 5.66:1 | 3.0:1 |
| Indikator aksi primer pada raised | 8.21:1 | 4.86:1 | 3.0:1 |
| Indikator aksi primer pada canvas saat hover | 8.25:1 | 8.45:1 | 3.0:1 |
| Indikator aksi primer pada surface saat hover | 9.88:1 | 7.31:1 | 3.0:1 |
| Indikator aksi primer pada raised saat hover | 10.87:1 | 6.26:1 | 3.0:1 |
| Indikator aksi primer pada canvas saat pressed | 10.26:1 | 6.20:1 | 3.0:1 |
| Indikator aksi primer pada surface saat pressed | 12.29:1 | 5.37:1 | 3.0:1 |
| Indikator aksi primer pada raised saat pressed | 13.52:1 | 4.60:1 | 3.0:1 |

Gunakan label dan ikon untuk pemberitahuan. Divider dekoratif, disabled, scrim dan bayangan mendukung hierarki visual; untuk teks yang perlu dibaca pada dialog gunakan permukaan raised.

### Resolusi tema

| Pilihan | Resolusi dan persistensi |
|---|---|
| Light | Pakai semantik Light dan laporkan pilihan aktif pada Theme Switcher. |
| Dark | Pakai Midnight Cobalt dengan logo pada pelat yang tetap terbaca. |
| System | Ikuti `prefers-color-scheme` dan respons terhadap perubahan sistem saat opsi ini aktif. Jika browser tidak memberi preferensi, gunakan Light. |

Pada P0, System adalah kandidat resolusi awal dan fallback reset; tanpa sinyal OS gunakan Warm Ivory Light. Simpan pilihan eksplisit lokal FR-199. Reset FR-200 menghapus hanya preferensi tema dan kembali ke System. Sakelar tema berupa grup pilihan bernama “Tema” dengan tiga label. Bedakan opsi System yang dipilih dari tema yang efektif melalui label, misalnya “Sistem · gelap”. Untuk tampilan awal App Router, prioritaskan CSS media query untuk System. Untuk pilihan tersimpan, evaluasi pembacaan singkat sebelum paint pada root, selaras dengan CSP dan hydration. Atur `color-scheme` agar kontrol native sejalan, tunda transisi hingga inisialisasi selesai, dan jika pembacaan dini gagal gunakan System tanpa membuat render atau input terhenti. Jangan mengandalkan cookie atau sesi untuk desain preferensi ini. Uji jalur CSP dan hydration sebelum menetapkan mekanisme. Gunakan artwork dengan pelat/ruang netral agar kedua tema mempertahankan warna aslinya.

## 6. Tipografi

| Font default yang disetujui | Peran | Fallback |
|---|---|---|
| Instrument Serif | Display dan H1 publik editorial, regular 400. Italic hanya bila file italic benar-benar disertakan untuk kebutuhan editorial. | Georgia, Times New Roman, serif |
| Geist Sans | Body, navigasi, form, heading fungsional, tabel dan CMS. | system-ui, Segoe UI, sans-serif |
| Geist Mono | Kode, identifier, waktu, versi dan angka yang perlu disejajarkan. | ui-monospace, SFMono-Regular, Consolas, monospace |

Ketiga font default dirujuk ke distribusi berlisensi SIL Open Font License 1.1. Saat aset final dipilih, simpan notice lisensi, periksa syarat rilis yang dipakai dan ketentuan jika melakukan subsetting/modifikasi. Self-host WOFF2 melalui jalur pemuatan font yang sesuai dengan Next.js App Router setelah kompatibilitas diverifikasi. Gunakan variable Sans pada bobot yang dipakai, muat Serif pada rute editorial, dan muat Mono saat diperlukan. Utamakan preload font kritis saja, siapkan fallback dengan metrik yang sepadan, lalu ukur pergeseran teks dan waktu render pada koneksi lambat. Uji aksen nama, bahasa Indonesia/Inggris, simbol pemrograman, tanda baca, rupiah dan angka. Gunakan `tabular-nums` bila tersedia untuk kolom angka. Ukuran tabel tipografi pada §11 adalah ekuivalen px pada root 16 px. Gunakan rem dan line-height relatif saat implementasi untuk mengikuti pengaturan pengguna. Ukuran dasar dan hierarki konsisten lintas tema.

## 7. Layout, grid dan responsivitas

### Mode dan prioritas

**Site Layout** mengatur shell Workspace, Editorial, atau Explorer. **Content View** mengatur representasi dataset yang sama melalui List, Grid, Table, Timeline, atau Masonry pada template yang mendukung. Kompatibilitas dan perilaku per halaman ada di [UI_UX](UI_UX.md). FEAT-048/FR-048/AC-048 tetap P2 Deferred untuk Content View. Site Layout Switcher adalah FEAT-092/FR-203 P2 yang disetujui. Workspace menjadi shell default P0.

| Mode | Struktur kandidat | Penggunaan |
|---|---|---|
| Workspace | Sidebar persisten 256 px pada desktop. Area utama rata kiri dengan gutter konten dan pembatas lebar baca untuk prosa. | Shell default P0 untuk navigasi antarmodul dan dokumentasi proyek. Pergantian ke shell lain tetap P2. |
| Editorial | Header navigasi, konten terpusat, prosa maksimal 68ch. Media yang memerlukan lebar tambahan memakai area penuh yang terbatas. | Artikel, dokumentasi dan halaman identitas. Beri lebih banyak ruang antarbagian. |
| Explorer | Header dan grid modular dengan daftar sebagai varian. Pada desktop gunakan 2–3 kolom konten yang muat berdasarkan lebar minimum, bukan jumlah tetap. | Proyek, koleksi, galeri dan overview. Judul serta metadata harus tetap dapat dipindai meski kartu bercampur dengan daftar. |

Site Layout Switcher (P2) memakai segmented control kompak berisi ikon dan nama aksesibel untuk Workspace, Editorial dan Explorer. Usulkan radio group native dengan pilihan awal Workspace, Tab untuk masuk/keluar, panah untuk berpindah, dan state terpilih melalui ikon/check atau garis dan nama. Label terlihat pada ruang yang cukup. Pada kontrol ikon saja, sediakan tooltip dan nama tetap. Target tiap segmen 44 × 44 px. Tempatkan kontrol pada titik yang konsisten di shell publik; pertahankan fokus pada pilihan serta konteks baca setelah pergantian. Jaga urutan DOM dan urutan entri. Ubah susunan tanpa reload penuh, ganti URL, data, filter hasil, jumlah entri, cakupan izin atau kebijakan publikasi.

Utamakan `localStorage` per origin dengan key kandidat `pde.preferences.siteLayout.v1`, key Content View per template `pde.preferences.contentView.v1`, `pde.preferences.theme.v1` dan `pde.preferences.logoMotion.v1`. Validasi nilai terhadap enum rancangan, abaikan nilai asing dan gunakan default. Saat storage diblokir, pilihan bekerja dalam memori untuk sesi halaman. Reset hanya menghapus key preferensi yang ditangani, terpisah dari GPA dan editor Compiler. Pilihan berlaku pada browser yang sama tanpa akun. Simpan hanya preferensi tampilan tanpa token sesi, data privat atau identitas. Kontrol tema dan motion tersedia pada P0 tanpa bergantung pada route Preferences P2. Reset tema hanya menghapus key tema. Site Layout dan Content View memakai key serta reset terpisah pada P2.

| Tipe halaman | Fallback kandidat |
|---|---|
| Online Compiler, FEAT-035 P2 | Pertahankan toolbar, editor, input dan output pada shell utilitas. Desktop dapat membagi panel jika ruang cukup. Mobile menumpuk area sesuai urutan tugas. Preferensi boleh mengubah chrome luar jika tidak mengganggu editor. Jangan remount editor saat layout berganti. |
| GPA Calculator, FEAT-021 P1 | Form, semester dan hasil dalam urutan yang sama. Pada layar sempit gunakan tumpukan dan scroll lokal bila tabel memerlukan dua dimensi. Perubahan shell mempertahankan input dan hasil. |
| Document viewer, FEAT-054 P2 | Viewer memakai lebar kerja sendiri dan toolbar yang dapat dipakai keyboard. Pertahankan posisi dokumen, sediakan akses berkas bila izin mengizinkan, dan terapkan gate akses dokumen yang sama. |
| Halaman teknis dengan tabel, kode atau grafik | Pakai prosa 68ch dan blok lebar dengan overflow lokal. Sediakan representasi teks/data untuk visual yang menyampaikan informasi. |
| Admin, login, dan protected preview | Admin dan login memakai shell tetap. Preview mengikuti representasi publik terpilih untuk peninjauan di area terlindungi dan tetap berlabel Preview. |

Jika sebuah route tidak memberi perbedaan yang bermakna, pertahankan template khusus route dan sembunyikan pilihan yang tidak berlaku dengan urutan fokus yang wajar. Preferensi yang sudah disimpan dipakai kembali saat pengunjung membuka halaman yang mendukungnya. Perubahan visual pada route khusus perlu dijelaskan lewat label ketika kontrol tetap terlihat.

### Responsivitas dan ruang

| Rentang kandidat | Perilaku | Alasan ukuran |
|---|---|---|
| < 40rem | 4 kolom bantu, 1 kolom isi, gutter 16 px. Header ringkas dengan disclosure menu. Gunakan ukuran heading minimum. | Target sentuh dan area baca masih muat pada 320 CSS px. |
| 40rem–< 64rem | 8 kolom bantu, gutter 24 px. Navigasi tetap dapat dibuka lewat disclosure. Explorer dapat memakai dua kolom jika lebar minimum tiap entri terpenuhi. | Menghindari sidebar yang mengambil ruang baca tablet. |
| 64rem–< 80rem | 12 kolom bantu, gutter 32 px. Workspace menampilkan sidebar persisten. Area konten yang sempit boleh mempertahankan satu kolom. | Tersedia ruang untuk sidebar, gutter dan konten utama. |
| ≥ 80rem | Shell dan konten dibatasi token lebar. Gunakan tiga kolom Explorer ketika isi muat. | Membatasi panjang baris dan mempertahankan jarak antarentri di layar lebar. |

Unit 4 px mengikuti ritme label, ikon dan jarak kontrol serta mudah dipetakan ke skala Tailwind. Gutter bertambah 16 → 24 → 32 px ketika ruang bertambah. Section memakai 32–64 px untuk menunjukkan perubahan konteks. Grid gap 16–24 px mendukung daftar padat dan koleksi visual. Lebar kolom kartu minimum 240 px mengakomodasi judul, metadata dan media. Sidebar 256 px memberi ruang bagi label menu, ikon dan target interaksi tanpa pemotongan rutin. Header 56–64 px menyisakan ruang untuk kontrol 44 px dan padding vertikal.

Gunakan urutan baca konten yang sama saat grid direflow. Media memakai batas lebar kontainer, dimensi intrinsik atau rasio aspek, dan sumber responsif. Bungkus URL/judul panjang. Tetapkan `min-width: 0` pada area grid/flex yang perlu mengecil. Scroll horizontal hanya pada komponen dua dimensi yang membutuhkannya seperti editor, tabel lebar, viewer atau grafik. Beri nama area scroll dan petunjuk bila tidak tampak. Mobile menu menyediakan indikator buka/tutup, Escape dan pengembalian fokus ketika ditutup lewat keyboard. Header dan sidebar sticky wajib menghindari penutupan elemen yang sedang fokus.

## 8. Komponen dan ikon

Gunakan HTML semantik dan primitive yang sudah sesuai baseline. Ukuran default kontrol interaktif 44 px, dengan densitas 36 px untuk desktop admin yang telah ditinjau target serta jaraknya. Elemen aktif mempunyai hover, focus-visible, active/pressed atau selected sesuai semantik, disabled saat berlaku, dan busy saat proses berlangsung. Sediakan teks alasan apabila penonaktifan perlu dipahami. Tombol yang memicu proses memberi feedback dan mencegah komit ganda. Jangan memblokir navigasi untuk elemen yang sedang memuat jika aksi tetap aman.

### Navigasi

| Komponen | Tampilan, varian, state dan aturan |
|---|---|
| Sidebar, Header, Mobile navigation | Sidebar 256 px, header 56/64 px. Desktop persistent atau header dengan menu. Mobile disclosure dengan status expanded, tombol bernama, navigasi keyboard serta fokus kembali saat ditutup. Satu landmark navigasi utama yang bisa diakses pada tiap viewport. |
| Navigation group, Navigation item | Grup mengikuti SITEMAP. Baris 44 px, ikon 18–20 px, judul teks dan indikator aktif. Pakai `aria-current="page"` pada tautan saat ini. |
| Breadcrumb, Tabs | Breadcrumb memakai daftar tautan berlabel dengan posisi saat ini jelas. Tabs untuk panel dalam konteks yang sama dengan semantik tab dan navigasi panah. Pada mobile panjang label boleh membungkus atau area tab dapat scroll tanpa memotong fokus. |
| Site Layout, Content View, Theme Switcher | Grup pilihan 44 px per segmen di konteks masing-masing. Site Layout dan Content View adalah P2. Theme Switcher masuk P0. |
| Command palette, Pagination | Command palette P2 memakai dialog pencarian, fokus awal ke field, hasil kosong/galat, Escape dan fokus kembali. Ctrl+K hanya pada ruang lingkup yang diizinkan dan menjaga editor. Pagination memakai tautan/tombol 44 px dan memberi label halaman aktif serta arah perpindahan. |

### Tindakan

| Komponen | Tampilan, varian, state dan aturan |
|---|---|
| Primary, Secondary, Ghost, Destructive button | Primary isi cobalt sesuai tema, Secondary batas kontrol, Ghost permukaan polos, Destructive memakai warna peran error dan label tindakan spesifik. Padding horizontal 12–16 px, tinggi 44 px. Tampilkan busy, disabled, hover, focus dan pressed sesuai fungsi. |
| Icon button, Link | Area 44 px dengan ikon 20 px dan accessible name. Tautan memakai elemen anchor, garis bawah untuk link inline, dan state fokus yang terlihat. |
| Dropdown menu | Latar raised, item 44 px default, posisi menyesuaikan viewport. Akses keyboard, Escape dan fokus kembali. Gunakan menu untuk tindakan, select untuk memilih nilai form. |

### Penyajian data

| Komponen | Tampilan, varian, state dan aturan |
|---|---|
| Content card, Project card, Media card, Article preview | Bidang rata dengan batas tipis atau pemisah baris, padding 16–24 px. Varian teks dan thumbnail berizin. Kartu mengikuti judul, ringkasan dan metadata. Link utama mempunyai fokus nyata; sediakan aksi lain secara terpisah tanpa menyarangkan elemen interaktif. |
| Badge, Tag, Metadata block | Label ringkas 12–13 px, padding 4/8 px. Gunakan badge untuk keadaan dan tag untuk taksonomi. Jika tag memfilter, gunakan tombol dengan selected state. Metadata berupa pasangan label/nilai, mono hanya bila membantu. |
| Data table, List, Timeline, Statistics | Tabel memakai caption/header, sort state dengan `aria-sort` jika sortable, baris 44 px nominal dan scroll lokal. Daftar/timeline mengikuti urutan semantik. Statistik tampil dari periode, unit dan bukti aktual sesuai eligibility. Tampilkan keadaan tanpa data dengan teks yang jelas. |
| Code block, Document preview | Mono 13–14 px dengan bidang rata, scroll lokal atau toggle wrap jika dibutuhkan. Berikan nama area scroll dan status salin yang dapat diumumkan jika ada tombol salin. Untuk dokumen, tampilkan judul, jenis dan aksi sesuai izin serta fallback ketika preview gagal. Built-in viewer tetap P2. |

### Input

| Komponen | Tampilan, varian, state dan aturan |
|---|---|
| Text input, Textarea, Select | Permukaan rata, batas kontrol, label terbaca, 44 px untuk tinggi awal dan 16 px untuk isi field. Textarea berkembang atau memiliki resize yang terkontrol. State kosong, terisi, fokus, invalid, read-only dan disabled jelas. |
| Checkbox, Radio, Switch | Visual target 18–20 px di dalam bidang 44 px termasuk label. Tampilkan centang, dot atau posisi, dan nama aksesibel. Gunakan checkbox/radio untuk pemilihan dan switch untuk toggle yang berlaku langsung. |
| Search, Filter, Date picker | Label eksplisit, empty results, reset, dan status filter aktif berbasis teks. Date input dapat diketik dengan format yang dijelaskan dan picker dapat dioperasikan keyboard. Use case penjadwalan mengikuti FEAT-079 P2. |
| File upload, Rich text editor | Tombol pilih file dan progres per berkas. Drag-and-drop dapat didampingi tombol standar. Cantumkan format, batas dan kegagalan yang dapat diperbaiki. Editor P0 memakai toolbar bernama, shortcut yang tidak menimpa mengetik, fokus jelas, dan keterbacaan isi. |

### Feedback

| Komponen | Tampilan, varian, state dan aturan |
|---|---|
| Alert, Toast, Success state, Error state | Permukaan status lembut dan label dengan klarifikasi aksi/hasil. Alert inline untuk masalah persisten, toast singkat untuk feedback nonkritis. Umumkan status secara proporsional dan berikan opsi ulang jika tersedia. |
| Dialog, Confirmation dialog | Bidang raised, scrim, batas ukuran sekitar 32rem dengan margin 16 px minimum. Fokus awal sesuai konteks, fokus tetap dalam modal, Escape bila aman, dan kembali ke pemicu. Konfirmasi menyebut objek dan dampak. |
| Tooltip, Popover | Tooltip hanya informasi pendek, muncul saat hover atau fokus, dapat ditutup dengan Escape. Popover interaktif mempunyai trigger bernama, fokus terkelola dan lebar mengikuti isi. |
| Loading indicator, Skeleton, Empty state | Kunci dimensi skeleton agar stabil. Teks/indikator mengumumkan state busy satu kali sesuai kebutuhan. Empty state membedakan belum ada konten dan hasil filter kosong. Reduced motion memakai placeholder statis. |

### CMS

| Komponen | Tampilan, varian, state dan aturan |
|---|---|
| Admin navigation, Content editor | Shell sans, tabel dan form rata. Label grup sesuai izin dan modul. Editor P0 memisahkan Simpan draf, Preview dan Publikasikan. State dirty, menyimpan, tersimpan atau gagal tampil dekat aksi. |
| Publication status, Visibility selector | Label status Draft, Scheduled, Published, Archived atau Trash mengikuti fitur yang aktif. Visibility Public, Unlisted atau Private memakai kontrol sendiri dengan penjelasan efek. Preview ditampilkan sebagai aksi terlindungi. |
| Media picker, Form validation | Pemilih media menggunakan dialog/grid atau daftar, seleksi dengan indikator plus label, dan alternatif list untuk layar sempit. Tampilkan field error dekat input serta ringkasan bila banyak kesalahan. Pertahankan input ketika validasi gagal jika aman. |
| Revision information, Bulk action toolbar, Save indicator | Riwayat revisi P1. Bulk action P2 dengan jumlah terpilih, akses keyboard dan hasil per item sesuai kebijakan yang disetujui. Indikator simpan mencerminkan konfirmasi penyimpanan server; autosave tetap P1. |

**Iconography.** Lucide adalah kandidat kondisional menurut TECH_STACK dan DEV-07. Pakai satu keluarga dengan stroke visual sekitar 1,75–2 px pada ukuran 20 px. Skala 16 px untuk metadata, 20 px untuk kontrol, dan 24 px untuk penanda utama. Sejajarkan ke tengah target dan baseline optik dengan teks. Navigasi aktif memakai marker dan label. Ikon status berdampingan dengan teks. Ikon dekoratif disembunyikan dari pembaca layar; kontrol icon-only bernama dan punya target klik yang cukup. Evaluasi lisensi rilis, import selektif, kompatibilitas, ukuran bundle dan kebutuhan dependency saat review.

**Batas produk.** Variasi komponen mengikuti fitur aktif pada tahap masing-masing. Untuk P0 CMS, fokus pada Rich Text Editor, draf/publikasi, preview, Trash dan visibility. Contoh UI tidak mengizinkan discovery terhadap artefak privat. Published + Public layak discovery sesuai izin; Published + Unlisted hanya lewat tautan langsung yang diizinkan; Private hanya untuk admin yang berwenang. FAQ lebih ketat, pengunjung hanya mengakses Published + Public. Transkrip default Private. Media mengikuti izin distribusi dan konteks parent. Restore dari Trash kembali menjadi Draft sambil mempertahankan visibility terdahulu sesuai OD-05. Keputusan akses divalidasi server.

## 9. Motion dan artwork

| Interaksi | Standar kandidat | Reduced motion |
|---|---|---|
| Logo | 1,5 detik setiap 10 detik, transform, ease-in-out, aturan §4. | Statis. |
| Page transition | Default langsung. Fade 120 ms hanya jika fokus halaman baru langsung tersedia dan konten stabil. | Langsung. |
| Layout switching | Susunan berubah langsung. Fade opsional 160 ms pada area dekoratif tanpa scroll paksa. | Langsung. |
| Sidebar expand/collapse | 160 ms ease-out untuk disclosure. Overlay mobile dapat memakai transform kecil. Fokus tetap dapat dipakai saat membuka. | Langsung. |
| Dialog dan dropdown | 160 ms dan 120 ms ease-out untuk opacity/transform ringan. Kelola fokus saat status berubah. | Tampilkan/tutup langsung. |
| Hover dan fokus | Warna hover 120 ms. Focus ring muncul tanpa jeda. | Warna langsung, fokus langsung. |
| Loading state | Placeholder stabil. Untuk aktivitas yang perlu indikator visual, usulkan siklus 800 ms dengan label progres. | Placeholder statis, label progres tetap. |
| Theme switching | Terapkan token bersama secara langsung agar kontrol dan teks berubah serempak. | Langsung. |

Gunakan CSS transitions dan animations bila mencukupi. Utamakan opacity dan transform. Hindari parallax, scroll hijacking, entrance beruntun, perubahan layout saat fokus aktif, serta motion yang menunda tindakan. Loading berkepanjangan perlu status yang dapat dibaca dan aksi lanjutan hanya jika tersedia.

Artwork risograph dapat mengisi hero Home, intro halaman, divider tertentu, empty state terpilih, konten editorial, identitas About Website, Open Graph, atau satu bidang dekoratif terbatas. Pertahankan kesan analog screen print dan distressed risograph melalui serat kertas, butir pigmen, lapisan tinta yang tidak rata, siluet kecil, elemen langit dan ruang kosong yang luas. Batasi palet dan jaga agar komposisi produksi mempunyai struktur sendiri. Sisakan bidang rata pada body text, input, navigasi, tabel, code editor, indikator fokus dan kontrol admin. Gunakan empty state polos jika artwork menyulitkan pembacaan langkah berikutnya.

Simpan master bila berizin. Buat varian ukuran terukur dengan format modern seperti WebP atau AVIF setelah meninjau efek kompresi pada grain. Tetapkan dimensi, gunakan `srcset`/`sizes` atau mekanisme media baseline, lazy-load artwork di bawah fold dan prioritas tinggi hanya untuk aset utama yang memang tampil awal. Siapkan crop mobile yang mempertahankan subjek dan keterbacaan. Gunakan alt deskriptif untuk karya yang bermakna dan alt kosong atau latar CSS untuk dekorasi. Informasi penting pada Open Graph juga tersedia sebagai judul/deskripsi teks. Catat pemilik, sumber, hak modifikasi dan distribusi, atribusi, serta izin untuk penggunaan produksi dan Open Graph. Artwork yang disuplai berfungsi sebagai referensi desain sampai hak dan aset produksi dikonfirmasi.

### Anggaran aset yang disetujui — FDA-13

Ukuran adalah payload transfer terkompresi per varian yang diunduh. Angka merupakan target desain untuk diuji pada preview dengan cache dingin, viewport mobile dan desktop, serta DPR representatif. Koordinasikan anggaran dengan data/skrip rute. Semua hasil ukur aplikasi dan ukuran aset web final berstatus **Not Run / belum tersedia**. Berkas referensi asli dan raster 150 × 150 px adalah input desain.

| Aset / cakupan | Target awal disetujui | Asumsi pengiriman |
|---|---:|---|
| Logo SVG | ≤ 8 KiB per varian | Tracing manual belum dibuat. Minimalkan path tanpa merusak siluet. |
| Favicon | ≤ 6 KiB total awal | Sediakan varian kecil seperlunya. |
| Hero Home | ≤ 150 KiB mobile / ≤ 220 KiB desktop | Satu ukuran sesuai viewport/DPR. |
| Artwork sekunder | ≤ 110 KiB per gambar | Lazy load di bawah fold. |
| Thumbnail proyek | ≤ 55 KiB per item | Sumber responsif, dimensi eksplisit. |
| Thumbnail media | ≤ 45 KiB per item | Muat sesuai viewport. |
| Font WOFF2 | ≤ 45 KiB per file dan ≤ 120 KiB untuk font awal | Muat Serif sesuai route dan Mono jika dibutuhkan. |
| Total awal gambar | ≤ 260 KiB mobile / ≤ 350 KiB desktop | Termasuk logo, favicon, hero dan thumbnail yang benar-benar diminta sebelum interaksi. |
| Total aset halaman awal | ≤ 550 KiB mobile / ≤ 650 KiB desktop | Seluruh transfer awal first navigation, termasuk HTML/RSC, CSS, JS, font dan gambar. Runtime tambahan utilitas dimuat sesuai kebutuhan dan dicatat terpisah. |

Bandingkan WebP dan AVIF pada ukuran tampil nyata. Tentukan crop mobile sebelum menaikkan kualitas kompresi. Review apakah grain masih terlihat pada DPR sasaran, lalu utamakan penundaan aset sekunder bila total melampaui anggaran. Ukur transfer pada DevTools/Playwright atau Lighthouse dan laporkan ukuran aktual terpisah dari target. Periksa LCP, CLS, perilaku cache dan keterbacaan font pengganti. Hasil Lighthouse belum tersedia.

## 10. Target aksesibilitas

**WCAG 2.2 Level AA** adalah target produk NFR-003 yang disetujui melalui FDA-11. Ukuran sentuh 44 × 44 CSS px merupakan standar internal, sedangkan penilaian AA mengikuti kriteria WCAG yang berlaku. Perhitungan token membuktikan rasio pasangan solid tertentu. Pengujian antarmuka mengikuti baseline TESTING dengan status awal Not Run.

| Area | Kriteria review |
|---|---|
| Kontras teks | ≥ 4,5:1 untuk teks umum dan ≥ 3:1 untuk teks besar sesuai definisi WCAG. Periksa tema, varian hover/selected, error, link dan teks pada artwork jika ada. |
| Kontras nonteks | ≥ 3:1 untuk bagian visual yang diperlukan guna mengenali kontrol, state atau grafik informatif terhadap warna yang berdekatan. Periksa batas input dan focus ring nyata. |
| Keyboard dan fokus | Skip link, urutan Tab logis, Enter/Space sesuai kontrol, Escape untuk overlay, tanpa keyboard trap. Tampilkan fokus dengan jelas dan jaga elemen yang fokus tetap terlihat di sekitar sticky bar atau overlay. |
| Label dan pembaca layar | Landmark dan heading berurutan, nama kontrol cocok dengan label visual, state diprogram secara semantik, aria-live secukupnya, alt sesuai tujuan. |
| Target interaksi | Target desain 44 × 44 CSS px untuk penggunaan sentuh umum. Uji kriteria AA 2.5.8 sebesar 24 × 24 CSS px atau pengecualian yang berlaku, termasuk jarak. |
| Reduced motion | Uji dengan pengaturan sistem aktif, kontrol berhenti untuk logo periodik dan keadaan statis saat kontrol belum tersedia. |
| Form | Label persisten, instruksi dekat field, error terkait field dan diringkas bila perlu. Pastikan status simpan dan validasi dapat diumumkan. |
| Zoom dan resize | Uji teks pada 200% serta reflow di 320 CSS px dan 400% pada lebar awal 1280 px. Uji pengaturan text spacing dan area yang memang memerlukan dua dimensi. |
| Konsistensi | Status, selected dan error dapat dipahami tanpa bergantung pada hue. Uji forced colors, keyboard, kombinasi pembaca layar/browser yang relevan dan navigasi sentuh. |

## 11. Design token registry

**Primitive** memuat nilai dasar. **Semantic** mengikat peran dan tema. **Component** merujuk token peran atau ukuran umum. Nilai warna dan turunan Midnight Cobalt di §11 dipertahankan dari v0.1.1 dan disetujui FDA-09. Status kandidat pada ukuran teknis lainnya tidak mengubah target FDA.

### Primitive warna dan semantik

| Token | Candidate Value | Purpose | Theme | Status |
|---|---|---|---|---|
| `primitive.cobalt` | `#0033D9` | Warna merek | Semua | Kandidat |
| `primitive.ivory` | `#E8DCC0` | Warna kertas | Semua | Kandidat |
| `primitive.ink` | `#171717` | Tinta netral | Semua | Kandidat |

| Token | Candidate Value | Purpose | Theme | Status |
|---|---|---|---|---|
| `semantic.color.canvas` | Light `#E8DCC0` · Dark `#080F29` | Bidang halaman | Light / Dark | Disetujui FDA-09 |
| `semantic.color.surface` | Light `#F7F0DF` · Dark `#111E40` | Area baca, form dan tabel | Light / Dark | Disetujui FDA-09 |
| `semantic.color.raised` | Light `#FFFBF2` · Dark `#192A53` | Dialog dan panel mengambang | Light / Dark | Disetujui FDA-09 |
| `semantic.color.hover-bg` | Light `#EFE4CB` · Dark `#22355F` | Hover item dengan teks utama | Light / Dark | Disetujui FDA-09 |
| `semantic.color.text` | Light `#171717` · Dark `#E8DCC0` | Teks utama | Light / Dark | Disetujui FDA-09 |
| `semantic.color.text-muted` | Light `#575144` · Dark `#A7B4D0` | Teks bantu, caption dan metadata | Light / Dark | Disetujui FDA-09 |
| `semantic.color.border-subtle` | Light `#C6B99D` · Dark `#374973` | Divider dekoratif | Light / Dark | Disetujui FDA-09 |
| `semantic.color.border-control` | Light `#776B54` · Dark `#7C91BD` | Batas kontrol yang diperlukan | Light / Dark | Disetujui FDA-09 |
| `semantic.color.link` | Light `#0033D9` · Dark `#A8BBFF` | Tautan bergaris bawah | Light / Dark | Disetujui FDA-09 |
| `semantic.color.action-primary-bg` | Light `#0033D9` · Dark `#7292FF` | Latar tombol utama | Light / Dark | Disetujui FDA-09 |
| `semantic.color.action-primary-hover` | Light `#0027AA` · Dark `#90AAFF` | Hover tombol utama | Light / Dark | Disetujui FDA-09 |
| `semantic.color.action-primary-pressed` | Light `#001D83` · Dark `#6E8EF8` | Pressed tombol utama | Light / Dark | Disetujui FDA-09 |
| `semantic.color.on-primary` | Light `#FFFBF2` · Dark `#080F29` | Label tombol utama | Light / Dark | Disetujui FDA-09 |
| `semantic.color.focus` | Light `#0033D9` · Dark `#B8C8FF` | Focus ring dengan offset | Light / Dark | Disetujui FDA-09 |
| `semantic.color.selected-bg` | Light `#DFE7FF` · Dark `#293C72` | Permukaan terpilih | Light / Dark | Disetujui FDA-09 |
| `semantic.color.selected-fg` | Light `#0027AA` · Dark `#D8E3FF` | Label dan indikator terpilih | Light / Dark | Disetujui FDA-09 |
| `semantic.color.disabled-bg` | Light `#E3D8BF` · Dark `#192442` | Bidang kontrol disabled | Light / Dark | Disetujui FDA-09 |
| `semantic.color.disabled-fg` | Light `#776B54` · Dark `#8491B1` | Teks kontrol disabled | Light / Dark | Disetujui FDA-09 |
| `semantic.color.success-bg` | Light `#E2EDDF` · Dark `#153630` | Permukaan sukses | Light / Dark | Disetujui FDA-09 |
| `semantic.color.success-fg` | Light `#244C35` · Dark `#B2E7CC` | Teks dan ikon sukses | Light / Dark | Disetujui FDA-09 |
| `semantic.color.warning-bg` | Light `#F6E7C5` · Dark `#3F3028` | Permukaan peringatan | Light / Dark | Disetujui FDA-09 |
| `semantic.color.warning-fg` | Light `#61400D` · Dark `#FCD894` | Teks dan ikon peringatan | Light / Dark | Disetujui FDA-09 |
| `semantic.color.error-bg` | Light `#F8E3DF` · Dark `#41253D` | Permukaan galat dan aksi destruktif sekunder | Light / Dark | Disetujui FDA-09 |
| `semantic.color.error-fg` | Light `#852B29` · Dark `#FFBBC5` | Teks dan ikon galat | Light / Dark | Disetujui FDA-09 |
| `semantic.color.info-bg` | Light `#E3EAFF` · Dark `#233764` | Permukaan informasi | Light / Dark | Disetujui FDA-09 |
| `semantic.color.info-fg` | Light `#17388F` · Dark `#CCDAFF` | Teks dan ikon informasi | Light / Dark | Disetujui FDA-09 |
| `semantic.color.dialog-scrim` | Light `#171717` · Dark `#020615` | Dasar scrim dialog, gunakan alpha semantik | Light / Dark | Disetujui FDA-09 |

### Tipografi

Ukuran ditulis sebagai ukuran / line-height / bobot / tracking. H1 menggunakan Sans untuk konteks fungsional. Ketika ukuran H1 Serif dan Display bertemu dalam satu halaman, jadikan Display perlakuan visual untuk heading utama yang sama.

| Token | Candidate Value | Purpose | Theme | Status |
|---|---|---|---|---|
| `primitive.font.serif` | Instrument Serif + fallback §6 | Editorial | Semua | Arah disetujui |
| `primitive.font.sans` | Geist Sans + fallback §6 | Antarmuka | Semua | Arah disetujui |
| `primitive.font.mono` | Geist Mono + fallback §6 | Code dan metadata | Semua | Arah disetujui |
| `semantic.type.display` | Serif · 48–80 / 1,00 / 400 / −0,025em | Hero, fluid antara batas | Semua | Kandidat |
| `semantic.type.h1` | Serif publik 40–64 / 1,05 / 400 / −0,02em. Sans fungsional 30–40 / 1,2 / 650 / −0,02em | Judul halaman, fluid | Semua | Kandidat |
| `semantic.type.h2` | Sans · 28–36 / 1,2 / 650 / −0,02em | Bagian utama, fluid | Semua | Kandidat |
| `semantic.type.h3` | Sans · 22–28 / 1,25 / 600 / −0,015em | Subbagian, fluid | Semua | Kandidat |
| `semantic.type.h4` | Sans · 20 / 1,35 / 600 / −0,01em | Judul kelompok | Semua | Kandidat |
| `semantic.type.h5` | Sans · 18 / 1,4 / 600 / 0 | Subkelompok | Semua | Kandidat |
| `semantic.type.h6` | Sans · 16 / 1,45 / 650 / 0 | Judul minor | Semua | Kandidat |
| `semantic.type.body` | Sans · 16 / 1,6 / 400 / 0 | Prosa dan isi form | Semua | Kandidat |
| `semantic.type.small` | Sans · 14 / 1,5 / 400 / 0 | Teks bantu | Semua | Kandidat |
| `semantic.type.caption` | Sans · 12 / 1,5 / 400 / 0,01em | Caption media | Semua | Kandidat |
| `semantic.type.label` | Sans · 14 / 1,4 / 550 / 0 | Label kontrol | Semua | Kandidat |
| `semantic.type.button` | Sans · 14 / 1,4 / 600 / 0 | Aksi | Semua | Kandidat |
| `semantic.type.metadata` | Mono · 13 / 1,5 / 400 / 0 | Versi, waktu, identifier | Semua | Kandidat |
| `semantic.type.code` | Mono · 13–14 / 1,55 / 400 / 0 | Kode, 13 pada layar kecil | Semua | Kandidat |
| `semantic.type.table` | Sans · 14 / 1,5 / 400 / 0 | Data tabular, header 600 | Semua | Kandidat |

### Ruang, bentuk, ukuran dan perilaku

| Token | Candidate Value | Purpose | Theme | Status |
|---|---|---|---|---|
| `primitive.space.{0,1,2,3,4,5,6,8,10,12,16,20}` | 0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80 px | Ritme pada unit 4 px | Semua | Kandidat |
| `primitive.radius.{none,sm,md,lg,full}` | 0, 4, 6, 8 px, 9999 px | Struktur, kontrol, overlay, chip | Semua | Kandidat |
| `primitive.border.{thin,strong}` | 1, 2 px | Divider, batas dan penekanan | Semua | Kandidat |
| `primitive.opacity.solid` | 1 | Permukaan solid | Semua | Kandidat |
| `semantic.opacity.dialog-scrim` | 0.48 / 0.64 | Alpha overlay Light / Dark | Light / Dark | Disetujui FDA-09 |
| `primitive.z.{base,sticky,popover,scrim,dialog,toast}` | 0, 10, 20, 30, 40, 50 | Tingkatan layer dalam root shell | Semua | Kandidat |
| `semantic.shadow.none` | none | Struktur datar default | Semua | Disetujui FDA-09 |
| `semantic.shadow.raised` | 0 1px 3px rgb(23 23 23 / 0.12) | Elevasi ringan | Light | Disetujui FDA-09 |
| `semantic.shadow.raised` | 0 1px 3px rgb(2 6 21 / 0.48) | Elevasi ringan dengan batas permukaan | Dark | Disetujui FDA-09 |
| `semantic.shadow.overlay` | 0 8px 24px rgb(23 23 23 / 0.18) | Dialog/popover | Light | Disetujui FDA-09 |
| `semantic.shadow.overlay` | 0 8px 24px rgb(2 6 21 / 0.68) | Dialog/popover dengan batas permukaan | Dark | Disetujui FDA-09 |
| `semantic.layout.breakpoint.{tablet,desktop,wide}` | 40rem, 64rem, 80rem | Perubahan grid dan navigasi | Semua | Kandidat |
| `semantic.layout.grid.columns` | 4 / 8 / 12 | Kolom bantu mobile/tablet/desktop | Semua | Kandidat |
| `semantic.layout.gutter` | 16 / 24 / 32 px | Sisi mobile/tablet/desktop | Semua | Kandidat |
| `semantic.layout.grid-gap` | 16–24 px | Jarak entri | Semua | Kandidat |
| `semantic.layout.section-gap` | 32–64 px | Jarak antarbab | Semua | Kandidat |
| `semantic.layout.shell-max` | 96rem | Batas shell keseluruhan | Semua | Kandidat |
| `semantic.layout.content-max` | 75rem | Batas area multi-kolom | Semua | Kandidat |
| `semantic.layout.reading-max` | 68ch | Lebar baca prosa | Semua | Kandidat |
| `semantic.layout.explorer-item-min` | 15rem | Lebar satu entri, dibatasi lebar kontainer pada mobile | Semua | Kandidat |
| `semantic.size.control.{compact,default}` | 36 / 44 px | Kontrol desktop padat dan ukuran umum | Semua | Kandidat |
| `semantic.size.target.touch` | 44 × 44 px | Standar sentuh internal FDA-11 | Semua | Disetujui |
| `semantic.size.icon.{sm,md,lg}` | 16, 20, 24 px | Ikon pendukung, kontrol, utama | Semua | Kandidat |
| `semantic.motion.duration.{instant,fast,normal,loading,logo,cycle}` | 0, 120, 160, 800, 1500, 10000 ms | Timing §4 dan §9 | Semua | Kandidat |
| `semantic.motion.easing.{standard,enter}` | ease-in-out, ease-out | Putaran, kemunculan ringan | Semua | Kandidat |
| `component.shell.sidebar-width` | 16rem | Sidebar desktop | Semua | Kandidat |
| `component.shell.header-height` | 3,5 / 4rem | Header mobile/desktop | Semua | Kandidat |
| `component.focus.ring` | 2 px dengan offset 2 px dan semantic.color.focus | Fokus interaktif | Semua | Kandidat |
| `component.logo.size` | 24 / 28 px | Raster mobile/desktop | Semua | Kandidat |
| `component.button.primary` | semantic.color.action-primary-bg/on-primary, semantic.size.control.default, primitive.radius.md | Tombol utama | Semua | Kandidat |
| `component.input.border` | semantic.color.border-control, primitive.border.thin | Batas input | Semua | Kandidat |
| `component.nav.selected` | semantic.color.selected-bg/selected-fg dan marker | State navigasi/segmen | Semua | Kandidat |

**Pemetaan konseptual CSS dan Tailwind.** `primitive.cobalt` dapat dipetakan ke CSS custom property `--brand-cobalt`, lalu `semantic.color.action-primary-bg` ke `--color-action-primary` untuk menerima nilai tiap tema. Tema Dark memakai nilai semantik alternatif, sementara warna merek tetap. Pada Tailwind, utilitas berbasis tema seperti `bg-action-primary` dan `text-on-primary` dapat mengacu ke properti semantik itu. Skala `primitive.space.4` memetakan ke 1rem atau utilitas setara `gap-4` jika skala baseline terverifikasi. `semantic.layout.reading-max` dapat diikat ke custom property untuk utilitas max-width yang dipakai komponen prosa. Tinjau sintaks final pada versi Tailwind dan shadcn/ui yang dipilih sesuai TECH_STACK.

## 12. Tata kelola, bukti dan keputusan terbuka

1. Catat usulan pada DS-ID beserta alasan, sumber, komponen yang terdampak dan kaitan FR/AC/FEAT bila relevan. Minta review pemilik untuk kandidat baru dan setiap perubahan visual yang berpengaruh pada scope rilis.
2. Cari primitive komponen yang sudah digunakan sebelum menambah varian. Gunakan token semantik pada komponen, batasi nilai lokal pada kebutuhan yang nyata, dan ubah registry bersama implementasi terkait setelah disetujui.
3. Ikuti DEV-04 untuk batas kerja agent, DEV-07 untuk dependency dan DEV-08 untuk sinkronisasi dokumen. Gunakan feature branch dan review pemilik sebelum merge sesuai [GIT_WORKFLOW](../development/GIT_WORKFLOW.md) v0.1.3. Perubahan scope atau kontrak dibahas pada dokumen pihak produk terkait. Kesiapan task mengikuti DoR/DoD di TASKS dan exit criteria PH-06 pada ROADMAP.
4. Gunakan TESTING untuk uji browser berisolasi dengan fixture sintetis. Ketika implementasi tersedia, usulkan screenshot Playwright deterministik untuk shell publik, form admin, tabel data, dialog dan keadaan gagal/kosong pada ukuran yang disepakati serta tema yang masuk scope. Kunci data, font, viewport dan motion. Review perbedaan visual sebelum memperbarui acuan. Simpan commit, lingkungan, kasus uji dan hasil. Review keyboard, pembaca layar, fokus, reflow dan kontras secara terpisah dari screenshot.
5. Catat asal, pemilik, distribusi, atribusi, modifikasi, serta persetujuan aset. Gunakan fixture visual yang berizin tanpa memasukkan data produksi atau gambar privat ke bukti pengujian.

### Pemeriksaan yang tersisa untuk development dan rilis

- Verifikasi SVG aktual, varian tema, favicon dan lisensi aset sebelum rilis P0. Raster 150 × 150 px tetap sumber identitas. Hak artwork produksi diperiksa sebelum distribusi.
- Uji implementasi tema, motion, kontrol, CSP/hydration, font, viewport dan pembaca layar. Pemeriksaan kontras token tercatat di §5. Pengujian antarmuka dan performa masih Not Run.
- Appearance P2 (FEAT-093) menyediakan preset publik terkurasi serta preview Light/Dark yang terisolasi. Gunakan default desain sebagai fallback, overlay konfigurasi publik aktif tervalidasi, lalu pilih mode efektif menurut preferensi lokal pengunjung. Pengaturan publik tidak mengganti desain CMS.
- REC-01–05 dan seluruh FDA tercatat pada [DECISIONS](../product/DECISIONS.md). Status desain tidak mengubah gate implementasi atau release.

### Referensi eksternal

- [Faran Aiki — Situs Web](https://faranaiki.id/id/website)
- [DesignMD — Notion](https://designmd.me/discover/notion)
- [DesignMD — Vercel](https://designmd.me/discover/vercel)
- [W3C — WCAG 2.2](https://www.w3.org/TR/WCAG22/) dan [Understanding Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow)
- [Instrument Serif — Google Fonts OFL](https://github.com/google/fonts/blob/main/ofl/instrumentserif/OFL.txt)
- [Geist — Vercel](https://github.com/vercel/geist-font)

### Panduan Background, Hero, dan Interaksi Halaman Publik (Batch 10)

- **Cakupan halaman publik:** Seluruh halaman publik (`/`, `/now`, `/profile`, `/contact`, `/portfolio/projects`, `/portfolio/projects/[slug]`, `/portfolio/github`, serta sandbox `/prototype`) mengikuti dokumen desain ini melalui `PrototypeShell` / `PublicPageShell`. Navbar atas tujuh grup (`Home`, `Profile`, `Portfolio`, `Campus`, `Personal`, `Website`, `Guestbook`) dan pencarian `Ctrl+K` menggantikan sidebar lama `WorkspaceShell` pada halaman publik.
- **Background bersama semua halaman publik:** Diamond grid 45 derajat (step 56px desktop, 44px mobile, garis 1px, intersection nodes radius 1.15px) dan ambient dust particles (75 desktop, 60 mobile) memakai komponen bersama `HalftoneCanvas` (varian `"ambient"` pada subhalaman, dan varian `"hero"` pada `/` serta `/prototype`).
- **Lapisan khusus hero homepage:** Radial glow, 3D diagonal halftone wave, dan halftone portrait (`Bust`, `DA`, `Emblem` atau foto pemilik saat tersedia) hanya dirender di hero homepage (`/`, dan sandbox `/prototype`), tidak dipasang di halaman publik lainnya.
- **Palet dan tipografi:** Tetap memakai token `--pde-*` pada `src/app/theme.css` untuk light dan dark mode. Font tetap `Bricolage Grotesque` (display), `Plus Jakarta Sans` (body dan UI), dan `IBM Plex Mono` (label kecil).
- **Struktur Home & subhalaman:** Home memakai hero `Ctrl+K` diikuti section bernomor `01 Latest Activity`, `02 About Me`, `03 Proyek Pilihan`, dan `04 Contact` dalam kartu frosted glass. Subhalaman publik memakai header bernomor, kartu frosted glass, dan keadaan kosong jujur saat data CMS belum tersedia.
- **Gerakan, kontrol publik, dan pointer:** Scroll reveal memakai GSAP ScrollTrigger (`opacity: 0 -> 1`, `translateY: 48 -> 0`, `scale: 0.98 -> 1`, durasi `0.9s`, stagger `0.08s`), nonaktif saat `prefers-reduced-motion`. Navbar menyediakan tombol jeda/lanjutkan animasi publik (`Jeda animasi latar` / `Lanjutkan animasi latar`) untuk menghentikan loop canvas dan siklus kata hero tanpa membangun ulang state canvas, serta palet perintah `Ctrl+K` menyediakan pemilihan dan reset tema (`Ikuti tema sistem`). Cursor jejak titik halftone hanya aktif pada perangkat pointer halus tanpa cincin atau label teks.
- **Studio Controls:** Tersembunyi dari pengunjung umum; hanya dapat dibuka di pengembangan lokal melalui parameter `?studio=1`.

### Revision history

| Versi | Tanggal | Status | Perubahan |
|---|---|---|---|
| v0.1.0 | 6 Desember 2026 | Draft — Pending Design Review | Draft Phase 06 Batch 01, DS-01–DS-14, token dua tema, aturan komponen dan daftar keputusan review. |
| v0.1.1 | 6 Desember 2026 | Draft — Pending Design Review | DS-REV-01–06 dan rujukan spesifikasi UI/UX Batch 02. |
| v0.2.0 | 6 Desember 2026 | Approved Design Baseline | FDA-01–13, token tetap, kontras dihitung ulang, serta scope P0/P2 dan gate rilis diselaraskan. |
| v0.2.1 | 24 Desember 2026 | Applied on Home & Public Shell | Menambahkan panduan background diamond grid & dust bersama semua page, hero-only glow/wave/portrait, scroll reveal, cursor jejak titik, struktur Home `01`–`04`, dan Studio Controls tersembunyi. |
| v0.2.2 | 24 Desember 2026 | Applied to All Public Pages | Menyelaraskan seluruh halaman publik (`/now`, `/profile`, `/contact`, `/portfolio/projects`, `/portfolio/projects/[slug]`, `/portfolio/github`) ke design system ini; navbar atas tujuh grup + `Ctrl+K` menggantikan sidebar lama `WorkspaceShell` di halaman publik. |
| v0.2.3 | 25 Desember 2026 | Review Fixes Applied | Menambahkan tombol jeda animasi publik pada navbar, opsi reset/tema sistem pada `Ctrl+K`, serta penegakan gerbang publikasi CMS dan keadaan kosong jujur pada `/` dan `/contact`. |
