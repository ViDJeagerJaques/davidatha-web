# Spesifikasi UI/UX

| Metadata | Nilai |
|---|---|
| Project | Personal Digital Ecosystem |
| Domain | davidatha.my.id |
| Phase | 06 — UI/UX Design |
| Batch | 03 — Final Design Review & Baseline Reconciliation |
| Version | v0.2.0 |
| Status | Approved Design Baseline |
| Owner | Project Owner |
| Design Concept | Cobalt Editorial |
| Path | `docs/design/UI_UX.md` |

## 1. Dasar dan cakupan

Website pribadi dinamis untuk identitas, karya, akademik, koleksi, arsip dan utilitas. Pengunjung memakai fungsi publik tanpa akun. Satu administrator mengelola CMS. Konten produksi membutuhkan sumber autentik, hak distribusi dan keputusan publikasi. Pengembangan solo dengan bantuan AI mengikuti target operasional Rp0 di luar domain serta stack yang tercatat di baseline.

Acuan terdiri dari 28 dokumen Phase 01–05 dan [Design System](DESIGN_SYSTEM.md) yang direvisi dari v0.1.0. Rute dan navigasi mengikuti [SITEMAP](../content/SITEMAP.md). Isi dan relasi mengikuti [CONTENT](../content/CONTENT.md) dan [CONTENT_MODEL](../content/CONTENT_MODEL.md). Prioritas dan kontrak mengikuti [FEATURES](../product/FEATURES.md), [PRD](../product/PRD.md), [DECISIONS](../product/DECISIONS.md), [TASKS](../product/TASKS.md), [ARCHITECTURE](../architecture/ARCHITECTURE.md), [API](../architecture/API.md), [AUTHORIZATION](../security/AUTHORIZATION.md), [PRIVACY](../security/PRIVACY.md) dan [SECURITY](../security/SECURITY.md). Rencana pengujian mengikuti [TESTING](../quality/TESTING.md). Referensi seni dan monogram yang sudah ditinjau tercatat di Design System.

**Keputusan pemilik.** Midnight Cobalt menjadi arah Dark, Warm Ivory dipertahankan untuk Light, dan Instrument Serif, Geist Sans, Geist Mono menjadi trio default. Workspace menjadi arah default melalui delegasi pemilik kepada designer. Pemilik menyetujui token turunan Midnight Cobalt dan scope FDA-01–13. Ukuran teknis dan prototipe mengikuti verifikasi pada development.

## 2. Kerangka publik dan navigasi

Kerangka berurutan dalam DOM sebagai skip link, header identitas, navigasi utama yang diberi nama, main, lalu footer. Logo kiri atas menuju Home, dengan wadah tetap dan kontrol untuk menghentikan rotasi P0. Judul halaman H1 berada di main. Breadcrumb hadir jika kedalaman route membantu orientasi, dengan entri saat ini ditandai. Footer menyajikan Social Links dan kebijakan yang tersedia. Posisi kontrol utilitas konsisten dalam header atau bagian atas shell. Urutan prioritas kontrol adalah navigasi, tema P0, Site Layout saat P2, lalu Global Search saat ekspansi P2. Content View hadir dekat judul daftar dan filter, di dalam main.

| Kelompok SITEMAP | Tujuan navigasi |
|---|---|
| Home | Home dan Now |
| Profile | About Me, Social Links, Certificates, CV, Contact |
| Portfolio | Projects dan GitHub Activity |
| Campus | College, Courses, Academic Transcript jika layak, Campus Activities, GPA Calculator |
| Personal | Personal Thoughts, Learning Tracker, Digital Library, Media Collection, Personal Gallery, Public Roadmap |
| Website | About Website, Changelog, Benchmark, Technical Overview, Inspirations, Sitemap Graph, Website Statistics, Online Compiler |
| Guestbook | Guestbook dan Feedback |

Disclosure membuka submenu berlabel dan melaporkan status expanded. Di desktop Workspace submenu kelompok aktif terbuka. Tautan aktif memakai label, marker dan `aria-current="page"`. Grup, submenu dan urutannya mengikuti katalog. Hanya tujuan aktif dan layak yang menyediakan tautan. Konten kosong yang routenya aktif dapat menampilkan empty state. Transkrip privat dan materi yang tidak layak discovery tidak memberi petunjuk melalui menu, breadcrumb atau pencarian. FAQ tetap fitur global sesuai DEC-029. Pencarian global hanya memakai indeks yang lolos izin discovery.

| Site Layout | Kerangka | Adaptasi tipe halaman |
|---|---|---|
| Workspace | Sidebar persisten 256 px di desktop, header utilitas, main fleksibel, footer. Di tablet/mobile gunakan header dan disclosure. | Default rancangan untuk navigasi antarkelompok. Prosa maksimal 68ch, dokumen dan utilitas memakai area kerja lebih lebar. |
| Editorial | Header navigasi, main terpusat, jarak antarbagian lebih lega. | Profil, tulisan, dan dokumentasi memakai lebar baca serta judul editorial. Tabel dan kode dapat melebar di dalam konten. |
| Explorer | Header dan area overview modular. List, kartu dan ilustrasi dapat berbagi satu halaman. | Proyek, koleksi dan galeri menampilkan discovery lebih leluasa. Detail, form dan utilitas tetap memakai template masing-masing. |

Ketiga shell memakai komponen, route dan data yang sama. Pergantian shell mempertahankan URL, izin, status publikasi, dataset, urutan baca, konteks scroll dan fokus. Jika struktur utilitas atau dokumen perlu tetap, ubah hanya elemen luar yang aman atau sembunyikan pilihan untuk route tersebut. GPA tidak kehilangan input, Compiler tidak kehilangan buffer dan posisi editor, viewer tidak kembali ke halaman awal. Shell admin dan login tetap.

## 3. Homepage

Tujuan pengunjung adalah mengenali pemilik dan menemukan karya atau aktivitas yang relevan. Urutan komposisi kandidat adalah identitas dan H1 editorial → pengantar dari Profile → hero risograph bila aset tayang tersedia → Now → proyek pilihan → pintasan kelompok aktif yang relevan → footer. Tata letak Workspace desktop dapat menempatkan hero dan teks sebagai dua bidang. Pada mobile, pengantar mendahului artwork. Hero memakai crop yang menjaga subjek, dimensi eksplisit dan teks pada permukaan terpisah. Pada ketiadaan artwork gunakan ruang editorial dan hierarki tipografi.

Konten Home berasal dari Profile, Now dan Projects yang memenuhi syarat. H1 dan biografi final menunggu isi pemilik. Untuk review spesifikasi gunakan label seperti “[Judul editorial — placeholder desain]”. Jangan menampilkan pencapaian, hitungan, karya atau biografi rekaan. Jika proyek pilihan kosong, hilangkan blok proyek atau tampilkan keadaan kosong yang dapat dipahami tanpa tautan buntu. Aksi utama mengikuti ketersediaan Projects. Now menjadi aksi sekunder ketika konten aktif. Tidak diperlukan CTA penjualan, pencapaian dekoratif atau onboarding pengunjung.

## 4. Kontrak template bersama

Setiap baris inventaris §6 mewarisi **Page ID, Page Name, Route, Priority, Content Source dan References** dari SITEMAP/PRD serta **User Goal, Layout Type, Main Sections, Components, Primary Action, Secondary Action, States, Responsive Behavior, Accessibility dan Privacy** dari template di bawah. Task ID dan status rancangan tersedia pada inventaris. “—” berarti permukaan atau komponen tanpa route mandiri, atau kaitan yang belum tercatat. Halaman khusus menambahkan perilaku di §3, §7–§11.

Untuk semua template, loading memakai placeholder berdimensi stabil. Empty membedakan konten belum tersedia dan filter tak menghasilkan item. Error menawarkan kembali atau ulang sesuai risiko. Success dipakai ketika pengguna memang menyelesaikan aksi. Judul, landmark, keyboard, fokus, dan responsivitas berlaku lintas template. Data publik dan metadata disaring sebelum render. Published + Public layak discovery, Published + Unlisted dapat diakses langsung sesuai kebijakan dan di luar discovery, Private dan Draft tertutup. FAQ khusus hanya Published + Public. Konten test sintetis hanya dipakai pada lingkungan verifikasi.

| Template | Tujuan, bagian utama dan komponen | Aksi utama / pendukung | State, responsif dan akses |
|---|---|---|---|
| Homepage | Mengenali ekosistem. Identitas, pengantar, hero opsional, Now, Projects dan shortcut aktif. | Jelajahi proyek / buka Now | Hero menjadi satu kolom. Slot artwork kosong merapat. Gunakan aset berizin. |
| Editorial page | Membaca pengantar atau catatan. H1, lead, metadata, prosa 68ch, rujukan. | Baca isi / ikuti rujukan | Teks membungkus. Anchor section hanya saat membantu. Isi bersyarat. |
| Profile page | Mengetahui identitas dan kanal yang disetujui. Foto opsional, biografi atau daftar tautan, bukti/berkas. | Lihat profil atau bukti / kontak atau tautan sosial | Satu kolom sempit. Berkas privat tidak menawarkan preview. |
| Collection listing | Menemukan entri lewat daftar/overview. Judul, filter yang aktif, entri dan pagination. | Buka entri / ubah filter atau halaman | Grid reflow. Empty filter menyediakan reset. Hanya dataset layak discovery. |
| Collection detail | Membaca satu entri. Breadcrumb, judul, metadata, preview atau rujukan jika tersedia. | Buka sumber berizin / kembali ke daftar | Media disesuaikan viewport. Aksi distribusi hanya bila izin cocok. |
| Project listing | Menelusuri karya. Intro singkat, daftar proyek aktual, metadata teknologi/peran yang tersedia. | Buka proyek / filter jika tersedia | Gunakan link jelas dan thumbnail opsional. Daftar tetap bermakna tanpa gambar. |
| Project detail | Memahami masalah, kontribusi, bantuan AI, hasil dan bukti karya. H1, media opsional, studi kasus di dalam detail bila ada, tautan repo/demo/dokumen yang berizin. | Baca proyek / buka bukti atau versi yang tersedia | Urutan baca tetap saat reflow. Versi terpisah mengikuti ROUTE-033 Pending Review. |
| Article listing | Menemukan tulisan atau catatan belajar. Ringkasan, tanggal dan daftar artikel. | Buka tulisan / lanjutkan halaman | Reflow ke daftar. Metadata atau gambar kosong dihilangkan. |
| Article detail | Membaca tulisan/aktivitas. Judul, metadata, isi, rujukan. | Baca / kembali ke daftar | 68ch dan heading semantik. Gambar beralt sesuai fungsi. |
| Academic resource listing | Menemukan mata kuliah dan bahan berdasarkan semester. Filter semester, daftar kelas dan petunjuk cakupan. | Pilih mata kuliah / ubah semester | Filter dapat dioperasikan keyboard. Hanya data dan referensi yang layak. |
| Course detail | Menemukan RPS, materi dan karya terkait. Metadata kelas, pengelompokan sumber, jenis akses. | Buka sumber yang tersedia / kembali ke semester | Daftar/tabel berlabel. Sumber aktual mengikuti OD-01. |
| Media collection | Menelusuri Anime/Manga/Film. Jenis, daftar atau poster, rating/status aktual, sumber, favorit jika aktif. | Buka detail / filter | Visual pendamping tetap memiliki label teks. Bedakan sumber manual dan sinkron. |
| Gallery | Menelusuri album dan foto. H1, album/grid, caption dan detail berizin. | Buka album / lihat media | Rasio/aspect disediakan. Urutan baca tetap pada Masonry. Gunakan alternatif List jika urutan bermasalah. |
| Timeline | Membaca perubahan atau target. Judul, entri bertanggal/berversi, status dan tautan detail. | Buka entri / telusuri periode | Daftar semantik dengan tanggal teks; urut berdasarkan data nyata. |
| Data table | Memindai angka atau catatan terstruktur. Caption, unit, periode, sumber, tabel dan catatan. | Baca/membandingkan / buka bukti | Scroll dua dimensi lokal jika perlu. Statistik agregat mengikuti policy. |
| Technical documentation | Memahami cara kerja website. Prosa, kode, tabel, grafik dengan alternatif teks. | Baca penjelasan / buka bukti atau rujukan | Prosa 68ch. Aset lebar scroll lokal dengan nama. Filter informasi internal. |
| Utility tool | Menyelesaikan tugas GPA/Compiler. Input, tindakan, hasil, status. | Hitung atau Run / reset, simpan atau ekspor sesuai baseline | Panel menumpuk; status diumumkan. Cakupan data dan runtime khusus §9. |
| Guestbook | Membaca entri yang telah lolos moderasi dan mengirim entri baru. | Kirim entri / baca entri yang disetujui | Ack menunggu moderasi, field invalid per label. Kontak tidak dipublikasikan. |
| Feedback form | Mengirim masukan privat. Tujuan, field minimum, pesan hasil. | Kirim / kembali | Empty, submitting, success generik dan error field. Tidak ada daftar pesan publik. |
| Search results | Menemukan konten terindeks. Field query, jumlah hasil yang dicocokkan, hasil, state kosong. | Buka hasil / perbaiki query | Keyboard-friendly dan ringkas di mobile. Filter sebelum snippet, jumlah dan pagination. |
| Document viewer | Membaca dokumen yang dapat didistribusikan. Metadata, toolbar, viewport, fallback akses. | Baca / buka berkas jika diizinkan | Toolbar terjangkau keyboard, overflow dalam viewer, fallback aksesibel. |
| Error page | Memahami status dan kembali ke alur aman. H1, ringkasan dan satu pilihan pemulihan. | Kembali atau coba lagi / Home | Teks singkat, fokus ke heading ketika berpindah. Pesan generik untuk permintaan terlindungi. |
| Global component | Fungsi kecil terintegrasi pada shell, misalnya breadcrumb, footer, FAQ dan sakelar. | Jalankan tindakan berlabel / tutup atau reset bila ada | Disclosure/radio sesuai semantik. Kelayakan konten tetap dievaluasi. |
| Login | Masuk sebagai administrator. Identitas, field, status dan challenge. | Lanjut verifikasi / coba ulang atau recovery yang aktif | Layar tunggal dan logo statis. Sesi parsial terbatas ke challenge. |
| Admin dashboard | Mengetahui pekerjaan nyata yang perlu diteruskan. Ringkasan status, daftar baru, aksi cepat dan backup bila datanya tersedia. | Lanjutkan draf / buat konten atau tinjau status | Kolom menumpuk dan tunduk pada akses admin. |
| Admin content workspace | Menemukan, membuat dan mengelola konten. Breadcrumb, filter, tabel, edit/preview dan aksi status. | Simpan draf atau kelola entri / preview | Form dan footer tindakan reflow, fokus terkelola. FullAdmin, data no-store sesuai baseline. |
| Admin operational workspace | Mengelola media, integrasi, keamanan atau backup. Daftar/status, detail, tindakan sah dan konfirmasi. | Tindakan berdasarkan izin / lihat riwayat atau hasil | Status operasi eksplisit, data rahasia dikecualikan, jawaban sukses hanya setelah konfirmasi. |

## 5. Content View dan kompatibilitas

Content View adalah cakupan FEAT-048/FR-048 P2. Perubahan representasi mempertahankan entri, isi utama, filter, sorting, pagination dan jumlah hasil. Timeline memetakan urutan hasil yang sama ke baris tanggal yang tersedia. Jika mode menuntut pengurutan baru atau metadata wajib kosong, sembunyikan mode untuk dataset itu. Table memerlukan kolom yang bermakna. Masonry hanya tersedia bila urutan visual, DOM, keyboard, dan fokus dapat tetap masuk akal. Kontrol tampil jika lebih dari satu mode cocok. Label kontrol “Tampilan daftar” membedakannya dari Site Layout. Preferensi kandidat berlaku per template dan tervalidasi. Fallback ke representasi bawaan jika kombinasi tidak cocok; pilihan sebelumnya dapat dipakai kembali di template yang mendukung.

| Page type | List | Grid | Table | Timeline | Masonry |
|---|---|---|---|---|---|
| Projects | Ya | Ya | — | Jika tanggal relevan | — |
| Certificates / koleksi dokumen | Ya | Jika thumbnail berizin | Jika kolom bermakna | Jika tanggal lengkap | — |
| Articles / Learning | Ya | Jika preview berguna | — | Jika urutan temporal cocok | — |
| Courses / sumber akademik | Ya | — | Jika kolom terstruktur | — | — |
| Media Collection | Ya | Ya | Jika metadata sejenis | Jika timestamp cocok | Jika poster dan urutan aksesibel |
| Gallery | Ya | Ya | — | — | Jika urutan aksesibel |
| Changelog / Public Roadmap | Ya | — | Jika kolom terstruktur | Ya | — |
| Search results | Bawaan | — | — | — | — |
| Detail / form / utilitas / admin | Template tetap | — | — | — | — |

Preferensi shell dan tampilan daftar P2 disimpan lokal dengan key terpisah serta reset sendiri. Jika storage tidak tersedia, gunakan memori halaman dan fallback setelah reload. Jangan memakai nilai preferensi sebagai parameter izin. Jika visitor memilih view lalu membuka shell lain, pertahankan view apabila template yang sama mendukungnya.

## 6. Inventaris route dan traceability

Prioritas dan path di sini mengikuti SITEMAP. Label Designed · Not Run berarti pola halaman terdokumentasi dan pengujian implementasi belum dijalankan. Permukaan sistem tanpa path memakai konteks yang dijelaskan pada kolom template/disposisi. Referensi FEAT, FR/AC, MOD/CNT ditarik dari PRD untuk route atau capability terkait. Referensi Task menunjukkan backlog yang memuat requirement terkait, bukan klaim bahwa task atau coveragenya telah selesai.

| Page / Flow | Route ID dan path katalog | Sumber SITEMAP / MOD / CNT | FEAT / FR / AC | Component / Template | Task ID | Prioritas | Status |
|---|---|---|---|---|---|---|---|
| Home | ROUTE-001 · `/` | CMS / sistem / MOD-001 / CNT-001 | FEAT-008 / FR-008 / AC-008 | Homepage | TASK-024 | P0 | Designed · Not Run |
| Now Page | ROUTE-002 · `/now` | CMS / sistem / MOD-002 / CNT-002 | FEAT-009 / FR-009 / AC-009 | Editorial page | TASK-022 | P0 | Designed · Not Run |
| About Me | ROUTE-003 · `/profile/about` | CMS / sistem / MOD-003 / CNT-003 | FEAT-010 / FR-010 / AC-010 | Profile page | TASK-022 | P0 | Designed · Not Run |
| Social Links | ROUTE-004 · `/profile/social` | CMS / sistem / MOD-004 / CNT-004 | FEAT-011 / FR-011 / AC-011 | Profile page | TASK-022 | P0 | Designed · Not Run |
| Certificates | ROUTE-005 · `/profile/certificates` | CMS / sistem / MOD-005 / CNT-005 | FEAT-012 / FR-012 / AC-012 | Collection listing | TASK-022 | P0 | Designed · Not Run |
| Curriculum Vitae | ROUTE-006 · `/profile/cv` | CMS / sistem / MOD-006 / CNT-006 | FEAT-013 / FR-013 / AC-013 | Profile page | TASK-022 | P0 | Designed · Not Run |
| Contact | ROUTE-007 · `/profile/contact` | CMS / sistem / MOD-007 / CNT-007 | FEAT-014 / FR-014 / AC-014 | Profile page | TASK-022 | P0 | Designed · Not Run |
| Projects | ROUTE-008 · `/portfolio/projects` | CMS / sistem / MOD-008 / CNT-008 | FEAT-015 / FR-015 / AC-015 | Project listing | TASK-023 | P0 | Designed · Not Run |
| GitHub Activity | ROUTE-009 · `/portfolio/github` | CMS / sistem / MOD-010 / CNT-010 | FEAT-016 / FR-016 / AC-016 | Collection listing | TASK-023 | P0 | Designed · Not Run |
| College | ROUTE-010 · `/campus/college` | CMS / sistem / MOD-012 / CNT-012 | FEAT-017 / FR-017 / AC-017 | Profile page | TASK-031 | P1 | Designed · Not Run |
| Courses | ROUTE-011 · `/campus/courses` | CMS / sistem / MOD-013, MOD-014, MOD-015, MOD-016, MOD-017 / CNT-013, CNT-014, CNT-015, CNT-016, CNT-017 | FEAT-018 / FR-018 / AC-018 | Academic resource listing | TASK-031 | P1 | Designed · Not Run |
| Academic Transcript | ROUTE-012 · `/campus/transcript` | CMS / sistem / MOD-018 / CNT-018 | FEAT-019 / FR-019 / AC-019 | Data table · Private default | TASK-031 | P1 | Designed · Not Run |
| Campus Activities | ROUTE-013 · `/campus/activities` | CMS / sistem / MOD-019 / CNT-019 | FEAT-020 / FR-020 / AC-020 | Article listing | TASK-031 | P1 | Designed · Not Run |
| GPA Calculator | ROUTE-014 · `/campus/gpa-calculator` | Konfigurasi dan browser / MOD-020 / CNT-020, CNT-056 | FEAT-021 / FR-021 / AC-021 | Utility tool · GPA | TASK-033 | P1 | Designed · Not Run |
| Personal Thoughts | ROUTE-015 · `/personal/thoughts` | CMS / sistem / MOD-021 / CNT-021 | FEAT-022 / FR-022 / AC-022 | Article listing | TASK-034 | P1 | Designed · Not Run |
| Learning Tracker | ROUTE-016 · `/personal/learning` | CMS / sistem / MOD-022 / CNT-022 | FEAT-023 / FR-023 / AC-023 | Article listing | TASK-034 | P1 | Designed · Not Run |
| Digital Library | ROUTE-017 · `/personal/library` | CMS / sistem / MOD-023 / CNT-023 | FEAT-024 / FR-024 / AC-024 | Collection listing | TASK-035 | P1 | Designed · Not Run |
| Media Collection | ROUTE-018 · `/personal/media` | CMS / sistem / MOD-024, MOD-025, MOD-026 / CNT-024, CNT-025, CNT-026 | FEAT-025 / FR-025 / AC-025 | Media collection | TASK-036 | P1 | Designed · Not Run |
| Personal Gallery | ROUTE-019 · `/personal/gallery` | CMS / sistem / MOD-027, MOD-028 / CNT-027, CNT-028 | FEAT-026 / FR-026 / AC-026 | Gallery | TASK-036 | P1 | Designed · Not Run |
| Public Roadmap | ROUTE-020 · `/personal/roadmap` | CMS / sistem / MOD-029 / CNT-029 | FEAT-027 / FR-027 / AC-027 | Timeline · roadmap pribadi | TASK-034 | P1 | Designed · Not Run |
| About Website | ROUTE-021 · `/website/about` | CMS / sistem / MOD-030 / CNT-030 | FEAT-028 / FR-028 / AC-028 | Editorial page | TASK-038 | P1 | Designed · Not Run |
| Changelog | ROUTE-022 · `/website/changelog` | CMS / sistem / MOD-031, MOD-032 / CNT-031, CNT-032 | FEAT-029 / FR-029 / AC-029 | Timeline · versi website | TASK-038 | P1 | Designed · Not Run |
| Benchmark | ROUTE-023 · `/website/benchmark` | CMS / sistem / MOD-033 / CNT-033 | FEAT-030 / FR-030 / AC-030 | Data table | TASK-038 | P1 | Designed · Not Run |
| Technical Overview | ROUTE-024 · `/website/technical-overview` | CMS / sistem / MOD-011, MOD-034 / CNT-011, CNT-034 | FEAT-031 / FR-031 / AC-031 | Technical documentation | TASK-038 | P1 | Designed · Not Run |
| Inspirations | ROUTE-025 · `/website/inspirations` | CMS / sistem / MOD-035 / CNT-035 | FEAT-032 / FR-032 / AC-032 | Collection listing | TASK-038 | P1 | Designed · Not Run |
| Sitemap Graph | ROUTE-026 · `/website/sitemap` | CMS / sistem / MOD-036 / CNT-036 | FEAT-033 / FR-033 / AC-033 | Technical documentation · graph dengan daftar alternatif | TASK-038 | P1 | Designed · Not Run |
| Website Statistics | ROUTE-027 · `/website/statistics` | CMS / sistem / MOD-037 / CNT-037 | FEAT-034 / FR-034 / AC-034 | Data table | TASK-038 | P1 | Designed · Not Run |
| Online Compiler | ROUTE-028 · `/website/compiler` | Konfigurasi dan browser / MOD-038, MOD-039 / CNT-038, CNT-039, CNT-057 | FEAT-035 / FR-035 / AC-035 | Utility tool · Compiler | TASK-047 | P2 | Designed · Not Run |
| Guestbook | ROUTE-029 · `/guestbook` | CMS / sistem / MOD-040 / CNT-040 | FEAT-036 / FR-036 / AC-036 | Guestbook | TASK-037 | P1 | Designed · Not Run |
| Feedback | ROUTE-030 · `/guestbook/feedback` | CMS / sistem / MOD-041 / CNT-041 | FEAT-037 / FR-037 / AC-037 | Feedback form | TASK-037 | P1 | Designed · Not Run |
| Certificates — detail | ROUTE-031 · `/profile/certificates/[slug]` | CMS / MOD-005 / CNT-005 | FEAT-012 / FR-012 / AC-012 | Collection detail | TASK-022 | P0 | Designed · Not Run |
| Projects — detail | ROUTE-032 · `/portfolio/projects/[slug]` | CMS / MOD-008 / CNT-008 | FEAT-015 / FR-015 / AC-015 | Project detail · studi kasus bila ada | TASK-023 | P0 | Designed · Not Run |
| Projects — detail versi | ROUTE-033 · `/portfolio/projects/[slug]/versions` | CMS / MOD-009 / CNT-009 | FEAT-043 / FR-043 / AC-043 | Collection detail · versions; hanya jika prioritas disetujui | TASK-058 | Pending Review | Pending Review · desain bersyarat |
| Courses — detail | ROUTE-034 · `/campus/courses/[slug]` | CMS / MOD-013, MOD-014, MOD-015, MOD-016, MOD-017 / CNT-013, CNT-014, CNT-015, CNT-016, CNT-017 | FEAT-018 / FR-018 / AC-018 | Course detail | TASK-031 | P1 | Designed · Not Run |
| Courses — detail | ROUTE-035 · `/campus/courses/[slug]/works/[work-slug]` | CMS / MOD-013, MOD-014, MOD-015, MOD-016, MOD-017 / CNT-013, CNT-014, CNT-015, CNT-016, CNT-017 | FEAT-018 / FR-018 / AC-018 | Collection detail · karya akademik | TASK-031 | P1 | Designed · Not Run |
| Campus Activities — detail | ROUTE-036 · `/campus/activities/[slug]` | CMS / MOD-019 / CNT-019 | FEAT-020 / FR-020 / AC-020 | Article detail | TASK-031 | P1 | Designed · Not Run |
| Personal Thoughts — detail | ROUTE-037 · `/personal/thoughts/[slug]` | CMS / MOD-021 / CNT-021 | FEAT-022 / FR-022 / AC-022 | Article detail | TASK-034 | P1 | Designed · Not Run |
| Learning Tracker — detail | ROUTE-038 · `/personal/learning/[slug]` | CMS / MOD-022 / CNT-022 | FEAT-023 / FR-023 / AC-023 | Article detail | TASK-034 | P1 | Designed · Not Run |
| Digital Library — detail | ROUTE-039 · `/personal/library/[slug]` | CMS / MOD-023 / CNT-023 | FEAT-024 / FR-024 / AC-024 | Collection detail | TASK-035 | P1 | Designed · Not Run |
| Media Collection — detail | ROUTE-040 · `/personal/media/[type]/[slug]` | CMS / MOD-024, MOD-025, MOD-026 / CNT-024, CNT-025, CNT-026 | FEAT-025 / FR-025 / AC-025 | Collection detail · detail media | TASK-036 | P1 | Designed · Not Run |
| Personal Gallery — detail | ROUTE-041 · `/personal/gallery/[slug]` | CMS / MOD-027, MOD-028 / CNT-027, CNT-028 | FEAT-026 / FR-026 / AC-026 | Gallery · album | TASK-036 | P1 | Designed · Not Run |
| Public Roadmap — detail | ROUTE-042 · `/personal/roadmap/[slug]` | CMS / MOD-029 / CNT-029 | FEAT-027 / FR-027 / AC-027 | Collection detail · roadmap | TASK-034 | P1 | Designed · Not Run |
| Changelog — detail | ROUTE-043 · `/website/changelog/[version]` | CMS / MOD-031, MOD-032 / CNT-031, CNT-032 | FEAT-029 / FR-029 / AC-029 | Article detail | TASK-038 | P1 | Designed · Not Run |
| Autentikasi administrator | ROUTE-044 · `/admin/login` | CMS / sistem / MOD-042, MOD-043 / CNT-042, CNT-043 | FEAT-002 / FR-091 / AC-091 | Login | TASK-011 | P0 | Designed · Not Run |
| Dashboard | ROUTE-045 · `/admin` | CMS / sistem / MOD-048 / CNT-048 | FEAT-060 / FR-060 / AC-060 | Admin dashboard | TASK-025 | P0 | Designed · Not Run |
| Profile Management | ROUTE-046 · `/admin/profile` | CMS / sistem / MOD-003, MOD-004, MOD-005, MOD-006, MOD-007 / CNT-003, CNT-004, CNT-005, CNT-006, CNT-007 | FEAT-061 / FR-061 / AC-061 | Admin content workspace · profil | TASK-022 | P0 | Designed · Not Run |
| Project Management | ROUTE-047 · `/admin/projects` | CMS / sistem / MOD-008, MOD-009, MOD-010, MOD-011, MOD-044 / CNT-008, CNT-009, CNT-010, CNT-011, CNT-044 | FEAT-062 / FR-062 / AC-062 | Admin content workspace · proyek | TASK-023 | P0 | Designed · Not Run |
| Campus Management | ROUTE-048 · `/admin/campus` | CMS / sistem / MOD-012, MOD-013, MOD-014, MOD-015, MOD-016, MOD-017, MOD-018, MOD-019, MOD-020 / CNT-012, CNT-013, CNT-014, CNT-015, CNT-016, CNT-017, CNT-018, CNT-019, CNT-020 | FEAT-063 / FR-063 / AC-063 | Admin content workspace · akademik | TASK-031 | P1 | Designed · Not Run |
| Personal Management | ROUTE-049 · `/admin/personal` | CMS / sistem / MOD-021, MOD-022, MOD-027, MOD-028 / CNT-021, CNT-022, CNT-027, CNT-028 | FEAT-064 / FR-064 / AC-064 | Admin content workspace · personal | TASK-034 | P1 | Designed · Not Run |
| Digital Library Management | ROUTE-050 · `/admin/library` | CMS / sistem / MOD-023, MOD-044, MOD-045, MOD-046 / CNT-023, CNT-044, CNT-045, CNT-046 | FEAT-065 / FR-065 / AC-065 | Admin content workspace · library | TASK-035 | P1 | Designed · Not Run |
| Roadmap Management | ROUTE-051 · `/admin/roadmap` | CMS / sistem / MOD-029 / CNT-029 | FEAT-066 / FR-066 / AC-066 | Admin content workspace · roadmap | TASK-034 | P1 | Designed · Not Run |
| Media Management | ROUTE-052 · `/admin/media` | CMS / sistem / MOD-024, MOD-025, MOD-026 / CNT-024, CNT-025, CNT-026 | FEAT-067 / FR-067 / AC-067 | Admin content workspace · koleksi/favorit | TASK-036 | P1 | Designed · Not Run |
| Guestbook & Feedback | ROUTE-053 · `/admin/guestbook` | CMS / sistem / MOD-040, MOD-041 / CNT-040, CNT-041 | FEAT-068 / FR-068 / AC-068 | Admin content workspace · moderasi/feedback | TASK-037 | P1 | Designed · Not Run |
| Website Management | ROUTE-054 · `/admin/website` | CMS / sistem / MOD-030, MOD-031, MOD-032, MOD-033, MOD-034, MOD-035, MOD-036, MOD-037, MOD-049 / CNT-030, CNT-031, CNT-032, CNT-033, CNT-034, CNT-035, CNT-036, CNT-037, CNT-049 | FEAT-069 / FR-069 / AC-069 | Admin content workspace · dokumentasi website | TASK-038 | P1 | Designed · Not Run |
| Compiler Management | ROUTE-055 · `/admin/compiler` | CMS / sistem / MOD-038, MOD-039 / CNT-038, CNT-039 | FEAT-070 / FR-070 / AC-070 | Admin operational workspace · compiler | TASK-048 | P2 | Designed · Not Run |
| Analytics | ROUTE-056 · `/admin/analytics` | CMS / sistem / MOD-054 / CNT-054 | FEAT-071 / FR-071 / AC-071 | Admin operational workspace · analytics | TASK-055 | P2 | Designed · Not Run |
| Integrations | ROUTE-057 · `/admin/integrations` | CMS / sistem / MOD-050, MOD-051 / CNT-050, CNT-051 | FEAT-072 / FR-072 / AC-072 | Admin operational workspace · integrasi | TASK-041 | P1 | Designed · Not Run |
| Settings & Security | ROUTE-058 · `/admin/settings` | CMS / sistem / MOD-042, MOD-043, MOD-048, MOD-052 / CNT-042, CNT-043, CNT-048, CNT-052 | FEAT-073 / FR-073 / AC-073 | Admin operational workspace · keamanan | TASK-015 | P0 | Designed · Not Run |
| Search | ROUTE-059 · `/search` | Sistem / browser / CMS | FEAT-039 / FR-039 / AC-039 | Search results | TASK-050 | P2 | Designed · Not Run |
| Bookmarks | ROUTE-060 · `/bookmarks` | Sistem / browser / CMS | FEAT-052 / FR-052 / AC-052 | Collection listing · bookmark lokal | TASK-051 | P2 | Designed · Not Run |
| Recently Viewed | ROUTE-061 · `/recently-viewed` | Sistem / browser / CMS / CNT-059 | FEAT-056 / FR-056 / AC-056 | Collection listing · riwayat lokal | TASK-051 | P2 | Designed · Not Run |
| Preferences | ROUTE-062 · `/preferences` | Sistem / browser / CMS / CNT-058 | FEAT-050 / FR-050 / AC-050 | Global component · panel preferensi pada route katalog | TASK-051 | P2 | Designed · Not Run |
| System Status | ROUTE-063 · `/status` | Sistem / browser / CMS / MOD-055 / CNT-055 | FEAT-059 / FR-059 / AC-059 | Data table · status aktual | TASK-053 | P2 | Designed · Not Run |
| Privacy Policy | ROUTE-064 · `/privacy` | Sistem / browser / CMS | FEAT-005 / FR-005 / AC-005 | Editorial page · kebijakan | TASK-013 | P0 | Designed · Not Run |
| Terms of Use | ROUTE-065 · `/terms` | Sistem / browser / CMS | FEAT-005 / FR-005 / AC-005 | Editorial page · syarat | TASK-013 | P0 | Designed · Not Run |
| Error 403 | ROUTE-066 · — | Sistem / browser / CMS | FEAT-005 / FR-005 / AC-005 | Error page · akses | TASK-013 | P0 | Designed · Not Run |
| Error 404 | ROUTE-067 · — | Sistem / browser / CMS / MOD-049 / CNT-049 | FEAT-001 / FR-001 / AC-001 | Error page · Not Found | TASK-024 | P0 | Designed · Not Run |
| Error 500 | ROUTE-068 · — | Sistem / browser / CMS / MOD-049 / CNT-049 | FEAT-001 / FR-001 / AC-001 | Error page · gagal sistem | TASK-024 | P0 | Designed · Not Run |
| Maintenance | ROUTE-069 · — | Sistem / browser / CMS / MOD-055 / CNT-055 | FEAT-059 / FR-059 / AC-059 | Error page · maintenance | TASK-053 | P2 | Designed · Not Run |
| Offline fallback | ROUTE-070 · — | Sistem / browser / CMS | FEAT-057 / FR-057 / AC-057 | Error page · offline | TASK-053 | P2 | Designed · Not Run |
| Language Switcher | ROUTE-071 · — | Sistem / browser / CMS | FEAT-044 / FR-044 / AC-044 | Global component · locale Pending Review | TASK-052 | P2 | Designed · Not Run |
| Theme Switcher | ROUTE-072 · — | Sistem / browser / CNT-058 | FEAT-049 / FR-049/199/200 / AC-049/199/200 | Global component · tema | TASK-059 | P0 | Designed · Not Run |
| Ask About Me | ROUTE-073 · — | CMS / CNT-060 / MOD-056 / CNT-060 | FEAT-040 / FR-040 / AC-040 | Global component · FAQ / discovery P2 | TASK-049 | P2 | Designed · Not Run |
| Breadcrumb | ROUTE-074 · — | Sistem / browser / CMS / MOD-049 / CNT-049 | FEAT-001 / FR-001 / AC-001 | Global component · breadcrumb | TASK-024 | P0 | Designed · Not Run |
| Footer | ROUTE-075 · — | Sistem / browser / CMS / MOD-049 / CNT-049 | FEAT-001 / FR-001 / AC-001 | Global component · footer | TASK-024 | P0 | Designed · Not Run |
| Backup & Restore | ROUTE-076 · `/admin/backup` | CMS / sistem / MOD-053, MOD-044 / CNT-053, CNT-044 | FEAT-074 / FR-074 / AC-074 | Admin operational workspace · backup/restore | TASK-027 | P0 | Designed · Not Run |

### Detail route pendukung

Studi kasus hidup di dalam Projects detail mengikuti FEAT-015. Informasi versi mengikuti kemampuan terkait dan ROUTE-033 tetap Pending Review. RPS, materi dan karya dicari melalui Courses dan detailnya. Konten akademik dapat dirujuk dari proyek tanpa duplikasi. CV, sertifikat, Digital Library, karya akademik dan album mengungkap aksi “Lihat” atau “Unduh” hanya bila jenis sumber dan hak distribusi mengizinkan. Built-in document viewer FEAT-054 tetap P2 tanpa path baru pada SITEMAP. Tanpa viewer aktif, gunakan aksi unduh atau buka sumber berizin jika tersedia. Ask About Me hadir sebagai FAQ global kondisional, dengan daftar/detil expandable dan pencarian FAQ sesuai DEC-029. Hasil pencarian hanya merujuk FAQ yang Published + Public. Tidak ada alamat baru untuk FAQ.

## 7. Kerangka admin dan pengelolaan konten

Shell admin memakai sidebar tetap di desktop, disclosure di mobile, judul dan breadcrumb, workspace utama, menu akun dengan Settings & Security serta Logout. Letakkan aksi halaman “Buat” atau “Simpan draf” dekat judul atau footer form yang dapat dijangkau. Gunakan Geist Sans dan token fungsional. Menu admin hanya menampilkan kemampuan yang aktif dan sah. Tampilan publik yang diatur pengunjung tidak memengaruhi CMS.

| Tahap aktual | Ruang kerja |
|---|---|
| P0 | Dashboard, Profile Management, Project Management, Settings & Security, backup/restore dasar. Rich Text Editor, draf/publikasi, preview terlindungi, Trash, visibility. Upload aset inti pada alur profil dan proyek melalui kemampuan FEAT-004 P0. |
| P1 | Campus, Personal, Library, Roadmap, Media Management koleksi, Guestbook & Feedback, Website, Integrations. Editor Markdown, autosave, revision history, SEO dan import/export sesuai DEC-025. |
| P2 | Compiler Management, Analytics, penjadwalan, bulk actions, bilingual content dan pengelolaan FAQ sesuai fitur. Appearance Settings P2 di Settings & Security. |

**Dashboard.** Tempatkan tindakan yang sah di atas, kemudian daftar draf atau perubahan terakhir, status publikasi dan ringkasan backup yang tersedia. Media dan status integrasi hanya muncul jika sumber dan modul aktif. Empty state menjelaskan langkah membuat konten asli atau memeriksa backup. Angka berasal dari data admin yang terkonfirmasi. Analytics punya jalur P2 tersendiri.

**Daftar dan editor.** Tabel/list berisi judul, tipe, waktu pembaruan, publication status, visibility dan aksi. Gunakan filter atau sorting pada daftar yang mendukung dan tunjukkan filter aktif. Editor berisi metadata, area isi, aset berizin dan pengaturan publikasi. Form menyimpan draf yang belum lengkap sesuai kontrak. Pisahkan aksi Simpan draf, Preview dan Publikasikan. Bila perubahan belum tersimpan, tampilkan status serta opsi simpan atau batalkan ketika pengguna berpindah. Konflik versi menahan overwrite, mempertahankan input yang aman, lalu menyediakan buka versi terbaru dan review perubahan. Timeout mutasi memerlukan rekonsiliasi sebelum retry. Riwayat revisi dan autosave mengikuti P1. Status “Tersimpan” baru muncul setelah server mengonfirmasi. Bulk actions P2 menunggu kebijakan kegagalan parsial dan validasi tiap item.

| Dimensi | Perilaku UI |
|---|---|
| Publication status | Draft, Scheduled (P2), Published, Archived, Trash. Tampilkan chip teks dengan aksi yang diizinkan berdasarkan status, kemampuan aktif dan kontrak. |
| Visibility | Public, Unlisted, Private pada kontrol tersendiri. Beri penjelasan dampak perubahan terhadap URL langsung, discovery dan aset. Academic Transcript mulai Private. FAQ pengunjung hanya Published + Public. |
| Preview | Aksi terlindungi, berlabel “Pratinjau admin”, dengan akses FullAdmin dan tanpa perubahan status. |
| Publikasi dan penarikan | Validasi atribut, izin distribusi, relasi dan media Verified sebelum Publish. Gunakan Archive untuk alur penarikan yang memiliki kontrak (FR-101). Aksi “Unpublish” yang terpisah menunggu kontrak jika diperlukan. |
| Trash dan restore | Konfirmasi dampak sebelum Trash. Restore sesuai OD-05 kembali ke Draft dan mempertahankan visibility sebelumnya. Publikasi ulang hanya setelah validasi ulang. |
| Delete permanen | Hubungkan ke retensi dan proses operator yang sah. Jika kontrak tidak menyediakan tindakan, tampilkan status kelayakan atau panduan sesuai kebijakan. |

## 8. Autentikasi, aset dan pemulihan

### Login dan pengaturan keamanan

Login ROUTE-044 memakai identitas situs dan monogram statis. Input nama akun dan kata sandi memiliki label, dukungan paste/password manager, opsi lihat kata sandi dan pesan salah yang generik. Kata sandi valid membuka challenge TOTP. Challenge menyediakan satu field berlabel, tetap dapat ditempel dan digunakan keyboard. Indikator challenge expired mengarahkan ke langkah masuk ulang. Sesi parsial hanya boleh mengakses challenge atau logout sesuai baseline. Sesi FullAdmin terbit setelah faktor kedua valid. Recovery code adalah faktor satu kali dari challenge jika mekanisme provider telah diverifikasi. Jika seluruh faktor hilang, arahkan administrator ke prosedur pemulihan lokal yang disetujui OD-03 tanpa route publik tambahan.

Settings & Security menampilkan penggantian kata sandi, tindakan sesi dan keadaan keamanan yang memang didukung. Reauthentication disajikan sebagai langkah eksplisit sebelum operasi yang diwajibkan, termasuk approval/promotion restore melalui CMS. Saat sesi habis, hentikan operasi terlindungi, arahkan ke login dan bawa kembali konteks route sah setelah autentikasi baru. Pertahankan input hanya melalui mekanisme yang disetujui, dengan larangan menyimpan rahasia atau draf privat sembarangan. Logout melaporkan sukses setelah revocation server. Jika gagal, tampilkan status dan cara ulang yang sah. Login tidak menawarkan registrasi terbuka atau bypass MFA.

### Media

Pengelolaan aset memakai daftar/grid, detail, filter dan status sesuai kontrak FEAT-004 dan OP-050–054. Pemilih aset P0 hadir pada form profil/proyek. ROUTE-052 dan FEAT-067 P1 memetakan pengelolaan koleksi media seperti rating, ulasan, status dan favorit. CMS Asset Library/P0 picker diakses dari editor, tanpa menu utama baru. Personal Media Collection tetap domain yang berbeda pada P1/P2. Aksi pilih berkas menampilkan batas jenis dan ukuran. Progress dipisahkan menjadi menunggu unggah, mengunggah ke staging, selesai transfer, verifikasi final, Verified atau ditolak. Hanya Verified dapat dilampirkan sesuai OP-052 dan hak terkait. Jika transfer gagal atau grant kedaluwarsa, verifikasi status terbaru dahulu, lalu tawarkan restart dengan grant yang sah. Finalisasi yang ambigu dapat diperiksa atau diulang hanya sesuai kontrak. Jika mengganti berkas yang sedang dipakai, pertahankan referensi lama selama aset baru belum Verified dan penautan belum sukses. Tampilkan izin media dan relasi, tanpa mengekspos staging key atau grant. Untuk orphan cleanup, tampilkan usia, dependensi dan kelayakan sesuai OD-04. Dialog penghapusan menyebut objek dan dampak, lalu melakukan pemeriksaan izin serta relasi sebelum tindakan.

### Backup, restore dan disaster recovery

ROUTE-076 menampilkan ringkasan backup dasar, waktu, cakupan, status hasil, verifikasi, dan aksi yang diizinkan. Bedakan dibuat, terverifikasi, gagal dan status belum diketahui. Sesuai OD-04, tiga backup valid terenkripsi terakhir menjadi acuan retensi. Pada kegagalan tampilkan tahap, cara memeriksa ulang dan pilihan ulang yang sah. Bukti verifikasi menunjukkan manifest, integritas dan keadaan data secara aman.

Restore dimulai dari memilih cadangan terverifikasi dan menilai target terisolasi. Tampilkan status persiapan, verifikasi dan rekonsiliasi distribusi. Preview hasil pemulihan tetap di area terlindungi. Distribution hold dipertahankan hingga review izin, penghapusan dan konsistensi selesai. Restore tidak membawa kembali sesi lama. Approval dan promotion melalui CMS memerlukan fresh reauthentication sesuai REV-29. Operasi lokal mengikuti kredensial operator terpisah dan otorisasi pemilik. Desain tidak menyediakan tombol restore produksi langsung. Saat gagal, pertahankan hold, simpan bukti dan lanjutkan dari keadaan terverifikasi terakhir. RPO/RTO, mekanisme promosi dan implementasi autentikasi ulang mengikuti status verifikasi baseline.

## 9. Utilitas dan viewer

| Utilitas | Komposisi dan interaksi |
|---|---|
| GPA Calculator — P1 | Daftar semester → mata kuliah → SKS dan nilai → ringkasan IPS, IPK kumulatif dan simulasi target. Pisahkan mode menilai hasil yang sudah diinput dari simulasi. Pengulangan, bobot dan batas nilai mengikuti aturan kampus yang diverifikasi. Tangani nilai di luar rentang, SKS invalid atau nol, lalu fokus ke error yang relevan; hasil belum tersedia ketika tidak dapat dihitung. Simpan input lokal jika tersedia, tampilkan batas penyimpanan perangkat bersama, dan sediakan export/reset jika sesuai baseline. Tandai hasil sebagai simulasi nonresmi dengan unit dan periode jelas. Mobile memakai kelompok field per mata kuliah, ringkasan setelah input dan tabel hasil dengan scroll lokal bila perlu. |
| Online Compiler — P2 | Selector bahasa, editor, toolbar Run/Stop/Reset, stdin opsional dan panel keluaran. Sediakan state siap, berjalan, selesai, galat, timeout, dihentikan dan runtime tidak tersedia. Disable Run saat proses yang sama berjalan dan pertahankan akses Stop. Konfirmasi Reset jika ada perubahan. Input, pilihan, contoh, simpan/buka lokal dan unduh mengikuti daftar fitur baseline. Jelaskan penyimpanan browser; ketika storage gagal, editor tetap dapat dipakai dalam sesi. Desktop dapat membagi editor/output menjadi dua panel, mobile menata editor → stdin → output. Ada tombol Run/Stop terjangkau tanpa shortcut dan jalur keluar dari editor lewat keyboard yang terdokumentasi. Trusted editor mengendalikan interaksi di main origin. Runtime terisolasi hanya menerima masukan sementara sesuai arsitektur dan mengembalikan output/status. |
| Built-in Document Viewer — P2 | Header judul, tipe dan aksi yang diizinkan. Toolbar halaman/zoom dengan nama yang dapat dibaca. Pertahankan posisi saat shell berubah. Jika viewer gagal, tawarkan buka atau unduh sumber ketika izin mengizinkan, dengan pesan generik jika akses ditutup. Dekatkan aksi keyboard dan dukungan berkas alternatif ke informasi utama. |

## 10. Appearance Settings — P2

Lokasi konseptual **Admin → Settings → Appearance**, sebagai bagian dari Settings & Security yang ada. FEAT-093, FR-204/205 dan TASK-063 menetapkan scope. Gunakan MOD-048 dan konfigurasi existing bila cocok; rincian kontrak teknis diverifikasi pada Phase 07. Default adalah Instrument Serif untuk display/heading editorial, Geist Sans untuk UI/body, Geist Mono untuk kode, Warm Ivory untuk Light, dan Midnight Cobalt untuk Dark.

1. Admin memilih preset heading, body, skala font, dan palet dari katalog terkurasi. Sampel preview menampilkan judul, teks, tautan, field, status dan fokus dalam kedua tema.
2. Live preview menampilkan konfigurasi pada area uji yang terisolasi dari CMS, tanpa memengaruhi pengunjung. Admin dapat menyimpan draf konfigurasi lalu membandingkan hasil dengan konfigurasi aktif.
3. Terapkan perubahan hanya setelah validasi lisensi font, berkas/pemuatan, batas skala, pasangan warna, kompatibilitas template dan fokus. Input bebas seperti URL font eksternal, CSS atau JavaScript tidak termasuk katalog. Jika gagal, konfigurasi aktif tetap berjalan dan draf dapat diperbaiki.
4. Catat siapa, kapan, preset dan perubahan yang diterapkan tanpa menyimpan data rahasia pada catatan. Desain mempertimbangkan versioning konfigurasi, invalidasi cache publik secara konsisten, dan kembali ke default jika aplikasi perubahan gagal. Reset meminta konfirmasi dan menyediakan preview terlebih dahulu.

Urutan resolusi: default Design System → konfigurasi Appearance publik aktif yang tervalidasi → pilihan tema lokal Light/Dark/System menentukan palet yang efektif. Nilai tidak sah/fetch gagal memakai konfigurasi terakhir yang valid atau default secara utuh. Penerapan Appearance hanya pada UI publik. CMS tetap menggunakan aturan keterbacaan operasional yang ditinjau. Risiko utama adalah font gagal dimuat, cache menyajikan tema lama, preset mengurangi kontras dan preview tampil berbeda dari publik. Validasi preset pada kedua tema dan konfigurasi fallback merupakan syarat acceptance.

## 11. Alur pengguna

| Alur & prioritas baseline | Normal | Alternatif | Gagal / pemulihan |
|---|---|---|---|
| Home → Projects, P0 | Pengunjung membaca pengantar, memilih proyek dan membuka detail. | Temukan lewat Portfolio; GitHub manual tetap tersedia bila relevan. | Empty untuk portofolio tanpa entri; detail yang tidak layak memberi error generik. |
| Akademik, P1 | Buka Courses → semester → mata kuliah → materi/karya. | Buka referensi proyek akademik yang sudah layak akses. | Sumber tak tersedia diberi status; tidak ada URL privat atau data transcript. |
| Media/dokumen, P1 sesuai fitur, viewer P2 | Dari listing buka item dan aksi baca yang diizinkan. | Tampilkan metadata atau buka sumber berizin bila viewer tidak tersedia. | Akses ditutup dengan respons generik; jika provider gagal, tawarkan ulang jika aman. |
| GPA, P1 | Isi beberapa semester, nilai/SKS → hitung IPS/IPK dan simulasi. | Ubah aturan yang telah diverifikasi, ekspor atau reset sesuai fitur. | Sorot input; SKS total nol memberi hasil belum tersedia. Storage gagal tetap mengizinkan sesi sementara. |
| Compiler, P2 | Pilih bahasa → editor/stdin → Run → output. | Stop, reset, atau kerja dengan sumber lokal. | Bedakan galat program, timeout, unavailable dan stopped. Pertahankan editor, tawarkan Run ulang saat runtime siap. |
| Theme, P0 | Pilih Light, Dark atau System → tampilan efektif dan preferensi tercatat. | System mengikuti OS, reset kembali sesuai preferensi default. | Enum invalid memakai fallback; storage/CSP gagal tetap menghasilkan tampilan yang terbaca. |
| Site Layout, P2 | Pilih Workspace, Editorial, Explorer → shell berubah. | Pada utilitas, hanya chrome yang aman berganti atau opsi disembunyikan. | Fallback ke shell sah dan pertahankan input, fokus serta URL. |
| Content View, P2 | Pilih mode yang kompatibel → entri sama dengan susunan baru. | Gunakan default pada template yang hanya mendukung satu mode. | Opsi tak cocok kembali ke representasi yang sah dan mempertahankan filter/pagination. |
| Guestbook, P1 | Isi field yang diizinkan → kirim → ack menunggu moderasi. | Baca entri lolos moderasi tanpa mengisi form. | Validasi/rate limit diberi pesan. Respons hilang ditangani sesuai kontrak; tidak memberi kesan sudah tayang. |
| Feedback, P1 | Isi masukan dan opsi kontak yang disetujui → ack generik. | Kirim tanpa kontak bila field opsional. | Tampilkan error field/network; pertahankan input aman dan cegah pengiriman ganda sejauh kontrak mendukung. |
| Login dan TOTP, P0 | Kata sandi valid → challenge → faktor valid → CMS. | Recovery code yang sah jika tersedia di challenge. | Challenge invalid/expired memberi jalur ulang. Kehilangan seluruh faktor melalui operator lokal. |
| Buat Draft, P0 | Pilih tipe aktif → isi → simpan draf → konfirmasi server. | Simpan meski atribut publish belum lengkap. | Pertahankan input aman; periksa hasil sebelum retry, tampilkan konflik bila ada. |
| Unggah media, P0 dasar | Pilih file → staging → verifikasi final → lampirkan. | Gunakan ulang aset Verified yang memenuhi izin. | Tampilkan tahap gagal, periksa status dan pertahankan referensi lama. |
| Preview, P0 | Dari editor buka pratinjau terlindungi dengan label admin. | Kembali ke editor dari pratinjau. | Sesi kedaluwarsa menutup akses. Preview gagal tanpa memengaruhi status konten. |
| Publish, P0 | Periksa atribut/hak → konfirmasi → server commit → status Published. | Kembali ke draf atau tinjau Preview. | Validasi gagal menjaga draf; respons ambigu direkonsiliasi sebelum tindakan ulang. |
| Visibility, P0 | Pilih nilai → tinjau dampak → server mengonfirmasi perubahan. | Pertahankan nilai lama jika pemilik membatalkan. | Konflik/izin gagal menahan perubahan. Penarikan dicek pada akses langsung dan kanal discovery. |
| Trash, P0 | Pilih entri → konfirmasi → status Trash. | Archive jika tujuan hanya menarik dan kontrak mendukung. | Konflik atau gagal tampilkan status terbaru sebelum retry. |
| Restore dari Trash, P0 | Pilih entri sah → konfirmasi → Draft dengan visibility lama. | Review draf dan persyaratan publikasi baru. | Konflik atau dependensi gagal menahan perubahan dan menjelaskan langkah yang aman. |
| Backup, P0 dasar | Mulai operasi sah → status proses → hasil dan verifikasi. | Tinjau cadangan valid terakhir. | Status gagal, tahap dan cara pemeriksaan jelas. Jangan klaim sukses saat verifikasi gagal. |
| Disaster recovery, P0 dasar | Tentukan cadangan terverifikasi → target terisolasi → pulihkan dan rekonsiliasi → fresh reauth untuk approval/promotion CMS. | Operator lokal bekerja melalui prosedur dan kredensial terpisah. | Distribution hold tetap aktif dan bukti dikumpulkan sebelum tindakan berikutnya. |
| Appearance, P2 | Pilih preset → preview dua tema → simpan draf → validasi dan apply. | Reset ke default melalui konfirmasi dan preview. | Gagal validasi/publikasi mempertahankan konfigurasi aktif dan draf untuk koreksi. |

### Traceability alur lintas route

| Page/Flow | Route ID | FEAT/FR/AC | Component/Template | Task ID | Priority | Status |
|---|---|---|---|---|---|---|
| Login, TOTP, expiry dan logout | ROUTE-044 | FEAT-002/090 / FR-090–095 / AC-090–095 | Login & challenge | TASK-011, TASK-012 | P0 | Designed · Not Run · SEC-02, mekanisme pending verification |
| Draf/preview/publish/archive | ROUTE-046, ROUTE-047 | FEAT-077/078 / FR-097–099, FR-101 / AC-097–099, AC-101 | Content workspace | TASK-017, TASK-021 | P0 | Designed · Not Run |
| Trash/restore/visibility | ROUTE-046, ROUTE-047 | FEAT-082/083 / FR-102–104 / AC-102–104 | Confirmation dan visibility | TASK-017 | P0 | Designed · Not Run · OD-05 |
| Media dasar dan pengelolaan koleksi | ROUTE-046, ROUTE-047, ROUTE-052 | FEAT-004/067 / FR-106/206, FR-067 / AC-106/206, AC-067 | Picker dan media workspace | TASK-020, TASK-036 | P0 dasar / P1 koleksi | Designed · Not Run |
| Backup/disaster recovery | ROUTE-076 | FEAT-074 / FR-130/131 / AC-130/131 | Status, verifikasi dan approval | TASK-026, TASK-027 | P0 dasar | Designed · Not Run · OD-04/05, REV-29 |
| GPA | ROUTE-014 | FEAT-021 / FR-108/109 / AC-108/109 | Utility tool | TASK-032, TASK-033 | P1 | Designed · Not Run |
| Compiler | ROUTE-028 | FEAT-035 / FR-112–117 / AC-112–117 | Utility tool | TASK-047, TASK-048 | P2 | Designed · Not Run |
| Guestbook dan Feedback | ROUTE-029, ROUTE-030 | FEAT-036/037 / FR-119/121 / AC-119/121 | Guestbook & Feedback | TASK-037 | P1 | Designed · Not Run |
| Content View | — | FEAT-048 / FR-048 / AC-048 | Kontrol tampilan daftar | TASK-051 | P2 | Designed · Not Run · cakupan baseline |
| Theme dan reset preferensi | ROUTE-072 | FEAT-049 / FR-049/199/200 / AC-049/199/200 | Theme Switcher dan reset lokal | TASK-059 | P0 | Approved · Not Run |
| Document viewer | — | FEAT-054 / FR-054 / AC-054 | Viewer berizin | TASK-052 | P2 | Designed · Not Run · tanpa path katalog |
| Site Layout Switcher | — | FEAT-092 / FR-203 / AC-203 | Pemilih shell bersama | TASK-062 | P2 | Approved · Not Run |
| Animasi logo dan SVG | ROUTE-001 sebagai link | FEAT-091 / FR-201/202 / AC-201/202 | Logo di shell publik | TASK-060, TASK-061 | P0 | Approved · Not Run |
| Appearance Settings | ROUTE-058 | FEAT-093 / FR-204/205 / AC-204/205 | Preview preset di Settings | TASK-063 | P2 | Approved · Not Run |

## 12. Responsif dan interaksi

| Viewport kandidat | Kerangka dan utilitas header | Adaptasi isi |
|---|---|---|
| Mobile < 40rem | 4 kolom bantu, gutter 16 px, logo kiri dan tombol menu. Utilitas yang aktif dapat masuk disclosure dengan label jelas. | Satu kolom, ukur font pada batas bawah, hero crop responsif. Form menumpuk, tombol utama terbaca dan target sentuh ≥ 44 px. Tabel/editor/viewer memakai overflow lokal bila perlu. |
| Tablet 40–<64rem | 8 kolom bantu, gutter 24 px, sidebar Workspace terlipat. | Explorer dua kolom jika lebar tiap entri mencukupi. Form dan editor memakai satu kolom atau dua panel fleksibel sesuai ruang. |
| Desktop 64–<80rem | 12 kolom bantu, gutter 32 px. Sidebar Workspace persisten. | Prosa 68ch, grid 2–3 kolom sesuai kontainer, CMS dapat memakai sidebar metadata. |
| Wide desktop ≥80rem | Workspace tetap terstruktur, shell maksimal 96rem, konten maksimal 75rem. | Hindari menjauhkan judul dan aksi. Panel compiler berjajar bila ruang cukup. |

Media picker memakai grid yang beralih ke daftar berlabel. Dialog maksimal sekitar 32rem untuk aksi umum, dengan area scroll internal bila perlu dan aksi tetap dapat dicapai. CMS editor memakai toolbar yang bisa membungkus atau dikelompokkan dengan disclosure. Dialog penempatan media yang lebih besar mengikuti kemampuan viewport, dengan fokus dan pembatalan yang terlihat. Form GPA menumpuk per semester/mapel. Compiler menyimpan buffer ketika panel berpindah. Document viewer mendahulukan toolbar di luar bidang baca. Tabel kompleks dapat scroll horizontal lokal dengan nama dan petunjuk. Semua tahap tetap bisa diselesaikan di viewport sempit.

| Interaksi | Perilaku |
|---|---|
| Logo | P0. Rotasi 360° setiap 10 detik, durasi kandidat 1,5 detik ease-in-out, CSS transform dalam wadah tetap, berhenti lewat kontrol berlabel dan reduced motion. Posisi asli saat statis. Link tetap menuju Home dan tidak memulai putaran ketika fokus. |
| Navigasi dan pergantian halaman | Hover, fokus dan aktif dibedakan melalui garis/marker serta label. Perpindahan langsung sebagai default. Fokus menuju konten baru jika konteks berubah. |
| Site Layout, Content View dan Theme | Perubahan tidak memicu reload penuh atau perubahan URL. Jaga posisi fokus dan konteks. Theme diinisialisasi sebelum paint bila memungkinkan sesuai CSP, dengan Light/System fallback sebagaimana Design System. Uji reset, reload, nilai pilihan invalid dan storage yang diblokir. |
| Sidebar dan dropdown | Disclosure membuka/menutup dengan tombol dan `aria-expanded`. Escape menutup, fokus kembali sesuai konteks. Menu aksi memakai navigasi keyboard; field memilih nilai memakai select/radio. |
| Dialog dan konfirmasi | Deskripsi menyebut objek dan dampak. Trap fokus hanya saat modal. Fokus awal ditentukan oleh keamanan aksi; return focus setelah tutup. Konfirmasi aksi berakibat besar memberi opsi batal dan status hasil. |
| Kirim form, autosave, loading dan progres | Validasi inline plus ringkasan bila perlu. Jaga input aman, cegah commit ganda, tampilkan status server. Autosave hanya P1. Progres terukur memberi nilai; proses yang tak bisa diukur memberi status yang dapat dipahami. |
| Toast dan shortcut | Toast untuk feedback ringkas, alert inline untuk error yang perlu tindakan. Global Search/command palette P2 melalui tombol dan shortcut bila relevan. Hindari konflik saat mengetik atau memakai editor. |

## 13. Registry state

| State | Pemakaian dan kelanjutan |
|---|---|
| Default | Label tindakan dan status normal terlihat, dengan petunjuk bila memang diperlukan. |
| Hover | Warna/underline memberi tanggapan visual, fungsi dapat diketahui tanpa hover. |
| Focus | Ring dan offset terlihat, target tidak tertutup header atau overlay. |
| Active | Aksi sedang ditekan atau route saat ini. Route memakai marker dan aria-current. |
| Selected | Nilai saat ini ditandai ikon/label dan state semantik. |
| Disabled | Tampilkan alasan yang perlu dipahami atau opsi lain yang sah. |
| Loading | Placeholder stabil dan status busy; proses dapat dihentikan jika kontrak mendukung. |
| Empty | Bedakan belum ada data dan filter tidak cocok. Sediakan reset atau tautan relevan. |
| Error | Pesan dekat sumber, input yang aman dipertahankan, aksi perbaikan jelas. |
| Success | Tampilkan hasil yang telah dikonfirmasi. Pisahkan “terkirim”, “terverifikasi” dan “diterbitkan”. |
| Unauthorized | Gunakan respons generik tanpa nama, thumbnail, metadata atau sinyal keberadaan objek privat. |
| Not Found | Tampilkan halaman ringkas dengan tautan kembali atau Home. |
| Session expired | Tindakan terlindungi berhenti, arahkan masuk ulang dengan konteks aman. |
| Network failure | Sajikan status jaringan dan cara periksa/ulang berdasarkan idempotency; data lama hanya jika masih boleh disajikan. |
| Provider unavailable | Labeli provider dan waktu data jika sah. Gunakan fallback manual atau empty state ketika perlu. |
| Storage unavailable | Beri tahu pilihan/input hanya berlaku di sesi bila relevan; fungsi utama terus berjalan. |
| Unsaved changes | Labeli perubahan lokal dan tawarkan simpan, batal pindah atau buang sesuai konteks. |
| Conflict | Tahan overwrite dan tawarkan review ulang terhadap data terbaru. |
| Partial failure | Rinci hasil per bagian yang diizinkan, pertahankan hasil sukses dan tawarkan jalur aman untuk kegagalan. Bulk actions masih P2 dan menunggu kebijakan. |

## 14. Aksesibilitas dan rencana validasi

Target yang disetujui WCAG 2.2 AA mengikuti Design System dan NFR-003. Skip link mendahului navigasi. Pakai landmark, H1 jelas, heading bertingkat dan label yang konsisten. Fokus terlihat dengan keyboard dan kembali setelah dialog. Uji kontras, touch target 44 × 44 CSS px sebagai sasaran desain, serta minimum AA yang berlaku. Uji text resize 200%, reflow di 320 CSS px, zoom 400%, pengaturan text spacing, reduced motion dan forced colors. Pembaca layar harus memperoleh nama, peran, status, pesan kesalahan dan progres yang tepat. Status memakai teks/ikon. Grafik, sitemap graph dan chart mempunyai ringkasan teks serta tabel/daftar data yang ekuivalen. FAQ dapat dipakai tanpa shortcut dan editor menyediakan jalur keluar dari fokus internal.

| Area review | Skenario dan bukti yang diharapkan | Status |
|---|---|---|
| Konsistensi, hierarchy dan dua tema | Home, Projects, prosa, formulir, admin, tabel, dialog dan feedback diuji untuk token dan urutan baca. Bandingkan Light dan Midnight Cobalt. | Not Run |
| Tipografi | Render font dan fallback, nama beraksen, rupiah, code, glyph teknis dan angka tabel pada koneksi lambat. Ukur layout shift. | Not Run |
| Responsif dan keyboard | Mobile sampai wide, zoom dan orientasi, menu/utility stack, Tab/Shift+Tab, panah, Escape, skip link, dialog dan editor. | Not Run |
| Kontras | Verifikasi warna ter-render di semua state, artwork, scrim/fokus, cue nonwarna dan forced colors. Perhitungan token tercatat terpisah pada Design System. | Not Run |
| Logo motion | Interval, reduced motion, stop, keyboard, tampilan dua tema dan layout stabil. | Not Run |
| Layout, Content View dan tema | URL/dataset/fokus/scroll tetap, filter dan pagination tetap, storage blocked/reset dan OS theme change, tanpa theme flash. Sesuaikan scope tahap. | Not Run |
| Form dan admin usability | Draf, media Verified, preview, publish, tarik, ubah izin, Trash/restore, logout, sesi expired, backup dan error yang menjelaskan tindakan berikutnya. | Not Run |
| Privacy-sensitive UI | Percobaan akses URL dan pencarian atas Draft/Private/Unlisted, FAQ, protected preview, transkrip, thumbnail, stat agregat, response error. Pisahkan konteks Playwright publik/admin dan gunakan fixture sintetis. | Not Run |
| Regresi visual | Screenshot Playwright dengan commit, viewport, fixture, font dan motion stabil. Review diff serta bukti state kosong/gagal. | Not Run |
| Performa | Cache dingin pada mobile/desktop, ukur transfer, font, LCP, CLS, hero crop dan lazy load, lalu cocokkan anggaran Design System. | Not Run |

Ikuti rencana TESTING untuk smoke, E2E, browser yang kompatibel, aksesibilitas manual dan bukti hasil. Simpan ukuran aktual, timestamp, commit, lingkungan, data uji dan keterbatasan. Hasil screenshot atau Lighthouse hanya dicatat setelah benar-benar dijalankan.

## 15. Scope yang disetujui dan kondisi implementasi

FDAs tercatat di [DECISIONS](../product/DECISIONS.md#register-persetujuan-phase-06). Workspace, tema dengan reset dan persistensi, logo/motion serta asset picker P0 sudah disetujui. Site Layout, Content View dan Appearance disetujui untuk P2. REC-01/02/03 memakai davidatha.my.id, TOTP P0 dan restore Trash sebagai Draft dengan visibility lama. Uji teknis, hak artwork dan review visual SVG aktual tetap diperlukan.

## 16. Revision history

| Versi | Tanggal | Status | Perubahan |
|---|---|---|---|
| v0.1.0 | 6 Desember 2026 | Draft — Pending Design Review | Spesifikasi Batch 02, inventaris route, template, alur, state, traceability dan usulan produk. |
| v0.2.0 | 6 Desember 2026 | Approved Design Baseline | FDA-01–13, scope P0/P2, traceability dan kondisi implementasi diselaraskan. |
