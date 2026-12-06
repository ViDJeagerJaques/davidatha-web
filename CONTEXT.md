# CONTEXT.md — Personal Digital Ecosystem

## 1. Document Control

| Atribut | Keterangan |
|---|---|
| Dokumen | `CONTEXT.md` |
| Lokasi | Root repositori (`/CONTEXT.md`) |
| Versi | v0.1.4 |
| Tanggal revisi | 4 Desember 2026 |
| Sumber revisi | Master Prompt Phase 03, B–D |
| Tanggal pembuatan | 3 Desember 2026 |
| Status | Approved with Conditions |
| Persetujuan baseline | 4 Desember 2026 — DEC-024–028 (DEC-A–E); DEC-029 (Ask About Me); detail terbuka dan coverage belum terverifikasi tetap berlaku. |
| Fase | Phase 03 — Product Documentation |
| Pemilik dan pemberi persetujuan | Pemilik website |
| Referensi konseptual | https://faranaiki.id/ |

### Riwayat revisi

| Versi | Tanggal | Perubahan |
|---|---|---|
| v0.1.0 | 3 Desember 2026 | Penyusunan awal konteks, tujuan, batasan, prinsip, dan ruang lingkup produk. |
| v0.1.1 | 4 Desember 2026 | Remediasi F-01–F-08 berdasarkan baseline pemilik. |
| v0.1.2 | 4 Desember 2026 | Owner approval dan baseline freeze; sinkronisasi lifecycle, prioritas dan backlog DEC-024–028. |
| v0.1.3 | 4 Desember 2026 | DEC-029: FAQ interaktif menggantikan AI generatif; status baseline tetap. |

### Klasifikasi informasi

- **Disetujui:** keputusan produk yang dinyatakan dalam arahan pemilik dan menjadi dasar draf ini.
- **Rekomendasi:** usulan yang belum mengikat sampai disetujui pemilik.
- **Asumsi:** kondisi kerja sementara yang perlu divalidasi.
- **Terbuka:** keputusan yang belum ditetapkan.

Status keputusan produk tidak berarti dokumen ini telah disetujui secara keseluruhan.

v0.1.4 — 6 Desember 2026 — FDA-01–13 dan domain aktif, status Phase 06 dan batas implementasi.

## 2. Executive Summary

Personal Digital Ecosystem merupakan website pribadi dinamis yang menggabungkan identitas digital, portofolio karya, sumber daya akademik, arsip pribadi, koleksi media, informasi perkembangan website, dan alat digital publik. Website ini dikembangkan oleh seorang mahasiswa Sistem Informasi melalui pendekatan pengembangan berbantuan AI (*AI-assisted development* atau *vibe coding*).

Pengunjung dapat mengakses konten publik tanpa akun. Pemilik menjadi satu-satunya administrator dan mengelola konten pribadi melalui CMS tanpa perlu mengubah kode sumber. Website produksi dimulai tanpa konten pribadi buatan. Pengembangan dilakukan secara bertahap dengan mengutamakan autentisitas, keamanan, privasi, aksesibilitas, dan keberlanjutan biaya.

Dokumen ini menetapkan konteks produk, bukan spesifikasi implementasi. Pemilihan teknologi final dilakukan pada Phase 04.

## 3. Project Background

Website portofolio yang hanya berisi profil dan daftar proyek belum mencakup seluruh kebutuhan pengarsipan kegiatan, pembelajaran, koleksi pribadi, dan penyediaan alat digital. Proyek ini dirancang sebagai satu tempat untuk mengelola kebutuhan tersebut secara terstruktur dan berkembang bersama pemiliknya.

Website https://faranaiki.id/ digunakan sebagai referensi konseptual untuk arsitektur informasi, navigasi, dan kelengkapan fitur. Referensi tersebut tidak menjadi izin untuk menyalin identitas, kode, konten, atau desain visual. Dokumen ini tidak mengklaim telah mengaudit website referensi.

Pendekatan berbantuan AI digunakan untuk membantu perencanaan, dokumentasi, pengembangan, dan pengujian. Pemilik tetap bertanggung jawab atas persetujuan keputusan, validitas konten, dan hasil pekerjaan AI.

## 4. Problem Statement

Masalah berikut merupakan dasar perancangan produk, bukan hasil survei atau temuan empiris yang telah diverifikasi.

1. Identitas digital, dokumentasi proyek, dan sumber daya akademik memerlukan tempat pengelolaan yang terpusat.
2. Pengelolaan konten yang bergantung pada perubahan kode sumber dapat menambah beban pemeliharaan.
3. Penggabungan berbagai jenis konten tanpa struktur navigasi yang jelas dapat menyulitkan pengunjung menemukan informasi.
4. Ketergantungan pada integrasi eksternal dapat menghambat pengelolaan konten ketika API atau layanan tidak tersedia.
5. Pengelolaan arsip pribadi dan akademik memerlukan pemisahan yang jelas antara informasi publik dan informasi yang tidak layak dipublikasikan.
6. Biaya infrastruktur berpotensi menjadi kendala keberlanjutan website pribadi.

## 5. Product Vision

Membangun website pribadi yang autentik, terorganisasi, bermanfaat bagi pengunjung, dan dapat dipelihara dalam jangka panjang sebagai pusat identitas digital, dokumentasi karya, pembelajaran, koleksi, serta alat digital publik.

Website tidak ditujukan semata-mata untuk melamar pekerjaan. Nilainya berasal dari konten nyata, keteraturan informasi, dan kegunaan fitur, bukan dari banyaknya halaman atau klaim kemampuan pemilik.

## 6. Project Objectives

| ID | Tujuan | Hasil yang diharapkan |
|---|---|---|
| OBJ-01 | Membangun identitas digital autentik | Informasi pribadi bersumber dari pemilik. |
| OBJ-02 | Mendokumentasikan proyek dan kontribusi nyata | Karya dan peran pemilik dijelaskan sesuai fakta. |
| OBJ-03 | Mengarsipkan pekerjaan akademik | Materi dan hasil pekerjaan terorganisasi berdasarkan mata kuliah. |
| OBJ-04 | Menyediakan koleksi pribadi | Digital Library dan Media Collection dapat dikelola secara terstruktur. |
| OBJ-05 | Menyediakan alat digital publik | GPA Calculator dan Online Compiler dapat digunakan sesuai cakupan yang disetujui. |
| OBJ-06 | Memudahkan pengelolaan konten | Administrator dapat mengelola konten pribadi melalui CMS. |
| OBJ-07 | Mendukung pengembangan jangka panjang | Dokumentasi dan perubahan produk dapat ditelusuri. |
| OBJ-08 | Mengendalikan biaya | Layanan gratis diprioritaskan selama memenuhi kebutuhan dan keamanan. |

## 7. Target Users

| Kelompok | Kebutuhan | Hak akses |
|---|---|---|
| Pemilik website | Mengelola, memperbarui, dan menentukan publikasi konten | Administrator tunggal |
| Pengunjung umum | Mengenal pemilik, melihat karya dan koleksi, serta menggunakan alat digital | Konten dan fitur publik tanpa akun |
| Mahasiswa atau pembelajar | Menemukan sumber daya perkuliahan dan menggunakan alat yang relevan | Konten dan fitur publik tanpa akun |
| Pembaca portofolio, termasuk calon rekan kerja | Memahami proyek dan kontribusi nyata pemilik | Konten publik tanpa akun |

Kelompok pengunjung di atas merupakan segmentasi berdasarkan tujuan produk, bukan persona hasil riset pengguna. Tidak ada peran pengguna terdaftar selain administrator.

## 8. Product Scope

### 8.1 Kelompok menu publik

Tujuh kelompok menu berikut berstatus disetujui. Website memiliki banyak halaman dengan menu utama dan submenu dropdown. Tabel ini menjelaskan tanggung jawab setiap kelompok, bukan inventaris rute atau rancangan antarmuka final.

| Menu | Cakupan |
|---|---|
| Home | Halaman utama dan pengantar menuju bagian website. |
| Profile | Identitas digital dan informasi pemilik yang disetujui untuk publikasi. |
| Portfolio | Dokumentasi proyek dan kontribusi yang benar-benar pernah dikerjakan. |
| Campus | Pusat informasi mata kuliah, materi, arsip akademik, dan GPA Calculator. |
| Personal | Digital Library, Media Collection, Public Roadmap, dan arsip pribadi yang layak dipublikasikan. |
| Website | Informasi website, Technical Overview, Website Changelog, dan Online Compiler. |
| Guestbook | Ruang buku tamu bagi pengunjung; moderasi sebelum publikasi wajib; Feedback terpisah dan dapat privat. |

### 8.2 Konsolidasi informasi

- Courses dan Academic Repository digabungkan menjadi satu pusat informasi mata kuliah. Nama tampilan: Courses.
- Anime, manga, dan film berada dalam Media Collection.
- Tech Stack dan Architecture berada dalam Technical Overview.
- GPA Calculator berada di Campus.
- Online Compiler berada di Website.
- Tidak ada menu Tools tersendiri.

Struktur 30 entri navigasi telah disetujui dalam Master Prompt B.4. Konvensi URL dan routing bilingual masih terbuka.

### 8.3 Dashboard administrator

Administrator tunggal mengelola seluruh konten pribadi melalui CMS, termasuk penambahan, pembaruan, dan pengaturan publikasi konten. Halaman tanpa konten dapat menampilkan *empty state*, Coming Soon, atau disembunyikan melalui administrator. Detail operasi, aturan akses, dan alur kerja CMS ditetapkan dalam dokumentasi produk berikutnya.

### 8.4 Integrasi dan pengembangan lanjutan

Integrasi eksternal dapat mendukung koleksi media, termasuk kandidat sumber MyAnimeList dan Letterboxd yang pernah dibahas. Ketersediaan akses, batas penggunaan, dan kelayakan integrasi belum dipastikan. Pengelolaan manual tetap tersedia sebagai alternatif. Preferensi pengunjung dapat disimpan secara lokal di browser tanpa mewajibkan akun.

Prioritas P0, P1 dan P2 tingkat produk telah disetujui sesuai B.10; prioritas khusus mengalahkan prioritas kelompok. P2 bukan syarat rilis pertama. Prioritas administrator dan CMS disetujui melalui DEC-024–025; GitHub manual P0 dan API P1 bersyarat melalui DEC-026. Detail lain tetap Pending Review. Fitur lanjutan tetap bagian arah pengembangan jangka panjang.

Fallback: GitHub → informasi proyek/repo manual; MyAnimeList → anime/manga manual; Letterboxd → film/ulasan manual; Spotify → musik/tautan favorit manual; Lighthouse → hasil benchmark aktual manual. Tidak boleh mengarang aktivitas atau statistik. Daftar fitur lanjutan mengikuti baseline; Ask About Me (FEAT-040, P2) adalah FAQ interaktif yang dikelola administrator, bukan layanan AI generatif. Hanya FAQ Published dan Public dapat dibaca atau dicari pengunjung. FEAT-089 AI Provider dikeluarkan dari cakupan (DEC-029); pendekatan AI-assisted development tetap berlaku.

## 9. Out of Scope

- Sistem akun pengunjung dan pengelolaan banyak administrator.
- Menu Tools yang berdiri sendiri.
- Konten pribadi, biografi, prestasi, atau proyek fiktif pada produksi.
- Penyalinan identitas, kode, konten, atau desain website referensi.
- Pengembalian fitur yang sebelumnya dikeluarkan dari ruang lingkup tanpa persetujuan baru.
- Penetapan ERD, desain UI/UX, kode aplikasi, versi dependency, atau spesifikasi implementasi pada dokumen ini.
- Pengembangan fitur tambahan yang belum disetujui pemilik.

Fitur lanjutan yang telah disetujui tidak dianggap dibatalkan hanya karena ditunda dari rilis awal.

## 10. Development Principles

| Prinsip | Makna | Penerapan dalam proyek |
|---|---|---|
| Authentic Content | Konten mencerminkan fakta dan pengalaman nyata. | Pemilik memvalidasi profil, karya, kontribusi, dan koleksi sebelum dipublikasikan. AI tidak mengarang fakta pribadi. |
| Single Source of Truth | Informasi memiliki sumber utama yang jelas. | CMS menjadi sumber utama konten website; dokumentasi yang disetujui menjadi acuan keputusan produk. Konflik data dan dokumen harus diselesaikan, bukan diduplikasi. |
| Manual Fallback | Fungsi pengelolaan tetap tersedia tanpa ketergantungan mutlak pada layanan eksternal. | Koleksi yang gagal diintegrasikan tetap dapat dikelola secara manual; mekanisme sinkronisasi ditentukan kemudian. |
| Privacy by Default | Informasi tidak otomatis dianggap layak dipublikasikan. | Pemilik memeriksa data pribadi, materi akademik, dan informasi pihak ketiga sebelum publikasi. Pengunjung tidak diwajibkan membuat akun. |
| Zero-cost First | Layanan gratis diprioritaskan selama layak dan aman. | Target awal Rp0; kuota gratis, batas penggunaan, biaya domain, dan kebutuhan infrastruktur dinilai pada Phase 04. |
| Security by Design | Keamanan menjadi bagian perencanaan sejak awal. | Akses administrator, data nonpublik, input publik, dan risiko eksekusi kode Online Compiler diperhitungkan sebelum implementasi. |
| Maintainability | Website dapat dipahami, diperbarui, dan dipelihara. | Pemisahan tanggung jawab, pengelolaan konten melalui CMS, dan dokumentasi perubahan menjadi dasar pengembangan. |
| Progressive Development | Pengembangan berlangsung bertahap berdasarkan prioritas. | Cakupan awal ditetapkan terlebih dahulu; fitur lanjutan mengikuti kesiapan dan persetujuan pemilik. |
| Accessibility | Informasi dan fungsi dapat digunakan oleh beragam pengunjung. | Navigasi jelas, konten mudah dibaca, dan penggunaan dengan keyboard serta teknologi bantu dipertimbangkan pada desain dan pengujian. Target standar teknis ditentukan kemudian. |
| Documentation-driven Development | Implementasi mengikuti dokumentasi yang telah ditinjau. | AI dan pengembang menggunakan baseline dokumen; perubahan ruang lingkup dicatat dan disetujui sebelum diterapkan. |

## 11. Content Ownership and Authenticity

Pemilik website bertanggung jawab atas kebenaran informasi, keputusan publikasi, dan pembaruan konten. Dokumentasi karya harus membedakan kontribusi pribadi, kontribusi tim, dan bantuan AI sesuai kondisi sebenarnya. Materi dari pihak lain hanya dipublikasikan apabila hak penggunaan dan atribusinya memadai.

Database produksi dimulai tanpa konten pribadi buatan. Data dummy hanya diperbolehkan pada lingkungan development dan testing serta tidak boleh ikut dipublikasikan ke produksi. Ketentuan ini tidak melarang data teknis yang diperlukan untuk operasional aplikasi, selama data tersebut bukan representasi pribadi fiktif.

Konten kosong ditangani dengan *empty state*, Coming Soon, atau penyembunyian halaman melalui administrator. Materi akademik, arsip pribadi, dan kiriman pengunjung tidak otomatis menjadi konten publik. Hak cipta, privasi, dan persetujuan pihak terkait perlu diperhatikan. Guestbook wajib dimoderasi sebelum publikasi; kontak pengunjung tidak publik. Pencegahan spam dan retensi masih terbuka. Academic Transcript privat secara default. Status publikasi (Draft, Scheduled, Published, Archived, Trash) terpisah dari visibilitas (Public, Unlisted, Private) dan status domain. Preview adalah tindakan. Unlisted bukan Private. Konten privat dan draf dilarang muncul di halaman publik, pencarian, RSS, sitemap, graph, Ask About Me dan statistik publik. Penyembunyian navigasi bukan otorisasi. Materi tanpa izin distribusi hanya berupa metadata dan tautan sah. Teknologi proyek tidak otomatis membuktikan kemampuan pemilik.

## 12. Constraints and Assumptions

### 12.1 Batasan yang disetujui

| ID | Batasan |
|---|---|
| CON-01 | Satu administrator; pengunjung tidak wajib memiliki akun. |
| CON-02 | Website dinamis, dengan banyak halaman dan navigasi dropdown. |
| CON-03 | Konten pribadi dikelola melalui CMS. |
| CON-04 | Produksi tidak memuat konten pribadi buatan. |
| CON-05 | Integrasi eksternal memiliki alternatif manual. |
| CON-06 | Target biaya awal Rp0 merupakan sasaran, bukan jaminan. |
| CON-07 | Domain aktif davidatha.my.id. Rencana .me melalui GitHub Student Developer Pack tercatat sebagai riwayat. DNS, HTTPS dan deployment belum diverifikasi. |
| CON-08 | Keputusan teknologi final dan metode implementasi menunggu Phase 04. |

### 12.2 Asumsi yang perlu divalidasi

| ID | Asumsi | Dampak apabila tidak terpenuhi |
|---|---|---|
| ASM-01 | Pemilik memiliki waktu dan hak untuk mengelola konten. | Jadwal pengisian dan publikasi perlu disesuaikan. |
| ASM-02 | Penggunaan awal berskala website pribadi. | Kapasitas dan biaya infrastruktur mungkin perlu dievaluasi ulang. |
| ASM-03 | Penawaran domain dan layanan gratis dapat memenuhi kebutuhan awal. | Alternatif atau biaya tambahan perlu disetujui. |
| ASM-04 | Online Compiler dapat disediakan dalam batas keamanan dan biaya yang layak. | Cakupan atau waktu rilis fitur perlu ditinjau, bukan dihapus secara sepihak. |
| ASM-05 | Sumber daya akademik yang dipublikasikan memiliki izin yang memadai. | Materi terkait harus dibatasi atau tidak dipublikasikan. |

Preferensi penyedia layanan, kuota, biaya perpanjangan domain, dan kapasitas aktual belum diverifikasi. Evaluasi dilakukan pada fase arsitektur teknis.

## 13. Candidate Technology Stack

Seluruh komponen berikut berstatus kandidat, bukan keputusan final. Tabel hanya menjelaskan fungsi potensial masing-masing komponen.

| Kandidat | Fungsi potensial |
|---|---|
| TypeScript | Bahasa pengembangan aplikasi |
| Next.js | Framework aplikasi web |
| React | Pustaka antarmuka pengguna |
| Tailwind CSS | Pengelolaan gaya antarmuka |
| PostgreSQL | Database relasional |
| Drizzle ORM | Akses dan pengelolaan data relasional |
| Better Auth | Autentikasi administrator |
| Markdown/MDX | Representasi konten terstruktur |
| Monaco Editor | Editor kode untuk Online Compiler; bukan mesin eksekusi kode |
| Vercel | Kandidat hosting aplikasi |
| Neon | Kandidat layanan database |
| Cloudflare R2 | Kandidat penyimpanan objek dan media |
| GitHub | Pengelolaan repositori dan riwayat perubahan |

Phase 04 menilai kompatibilitas, keamanan, biaya aktual, kuota, portabilitas, pemeliharaan, dan kebutuhan fitur. Dokumen ini tidak menetapkan versi dependency, penyedia infrastruktur, arsitektur deployment, maupun mekanisme eksekusi kode.

## 14. Success Criteria

Kriteria berikut merupakan rekomendasi penerimaan tingkat produk yang perlu ditinjau pemilik. Target berlaku untuk rilis yang mencakup fitur terkait, bukan berarti semua fitur wajib dirilis sekaligus.

| ID | Kriteria | Bukti penerimaan yang diharapkan |
|---|---|---|
| SC-01 | Tujuh kelompok menu sesuai cakupan, tanpa menu Tools tersendiri. | Pemeriksaan navigasi terhadap baseline produk. |
| SC-02 | Semua konten pribadi yang dipublikasikan telah divalidasi pemilik. | Pemeriksaan konten; tidak ada konten pribadi dummy di produksi. |
| SC-03 | Konten pribadi yang termasuk cakupan rilis dapat dikelola tanpa perubahan kode sumber. | Demonstrasi pengelolaan melalui CMS. |
| SC-04 | Pengunjung dapat menggunakan fitur publik tanpa akun; fungsi admin tidak dapat diakses tanpa otorisasi. | Pengujian akses publik dan administrator. |
| SC-05 | Pusat informasi mata kuliah, Media Collection, dan Technical Overview mengikuti konsolidasi yang disetujui. | Pemeriksaan struktur konten dan navigasi. |
| SC-06 | Halaman kosong ditangani sesuai pilihan yang disediakan. | Pengujian empty state, Coming Soon, dan penyembunyian halaman. |
| SC-07 | Konten yang bergantung pada integrasi dapat dikelola manual ketika integrasi tidak tersedia. | Demonstrasi kondisi tanpa integrasi. |
| SC-08 | GPA Calculator dan Online Compiler memenuhi fungsi dan batas keamanan yang kelak disetujui. | Pengujian berdasarkan requirement masing-masing fitur. |
| SC-09 | Biaya layanan teridentifikasi dan setiap penyimpangan dari target Rp0 disetujui pemilik. | Evaluasi biaya dan catatan keputusan. |
| SC-10 | Perubahan ruang lingkup dapat ditelusuri dan tidak ada keputusan teknis yang ditetapkan tanpa persetujuan. | Pemeriksaan riwayat dokumentasi dan keputusan. |

Target numerik performa, aksesibilitas, kapasitas, dan keamanan terperinci belum ditetapkan pada tahap konteks ini.

## 15. Project Lifecycle

| Fase | Status | Fokus |
|---|---|---|
| Phase 01 — Product Discovery | Completed |  Mencakup konsep, tujuan, inventaris fitur, seleksi fitur, administrator, dan prioritas produk.  |
| Phase 02 — Information Architecture | Completed |  Mencakup: |
| Phase 03 — Product Documentation | Completed with Conditions |  Deliverable: |
| Phase 04 — Technical Architecture | In Progress — Planning |  Deliverable: |
| Phase 05 — Development Preparation | Not Started |  Deliverable: |
| Phase 06 — UI/UX Design | Completed — Design Baseline Approved | DESIGN_SYSTEM.md dan UI_UX.md v0.2.0. FDA-01–13 direkonsiliasi. |
| Phase 07 — Development | Not Started |  Implementasi berdasarkan prioritas dan dependensi P0, P1, dan P2. |
| Phase 08 — Quality Assurance | Not Started |  Deliverable: |
| Phase 09 — Deployment | Not Started |  Deliverable: |
| Phase 10 — Maintenance | Not Started |  Deliverable: |

Completed pada Phase 01–02 berarti perencanaan disetujui, bukan implementasi. Phase 03 disetujui bersyarat pada 4 Desember 2026 (DEC-028); backlog PRD §24 wajib ditutup sebelum rancangan teknis modul terkait difinalisasi.

## 16. Documentation Governance

CONTEXT.md merupakan acuan konteks dan batas produk. Dokumen turunan menjabarkan kebutuhan, fitur, dan keputusan dengan tingkat detail yang sesuai. Apabila terdapat konflik antardokumen, pemilik menentukan keputusan yang berlaku; konflik tidak diselesaikan dengan mengubah cakupan secara diam-diam.

Rekomendasi tata kelola dokumentasi:

1. Setiap dokumen memiliki versi, tanggal, status, dan riwayat perubahan.
2. Keputusan yang disetujui, rekomendasi, asumsi, dan pertanyaan terbuka dibedakan secara eksplisit.
3. Perubahan ruang lingkup atau prinsip memerlukan persetujuan pemilik dan peninjauan dampak pada dokumen terkait.
4. AI tidak boleh mengubah keputusan yang telah disetujui tanpa dasar atau membuat fakta pribadi yang tidak diberikan pemilik.
5. Dokumen yang masih berstatus draf tidak dianggap sebagai otorisasi implementasi final.
6. Informasi rahasia, kredensial, dan data pribadi yang tidak perlu tidak dicantumkan dalam repositori.
7. Penamaan dokumen turunan, aturan kenaikan versi, dan mekanisme persetujuan rinci mengikuti kebijakan dokumentasi yang kelak disetujui.

## 17. Open Questions

| ID | Pertanyaan terbuka | Fase dan status |
|---|---|---|
| OQ-01 | Apakah penempatan seluruh submenu dan nama tampilan sesuai baseline Phase 02? | Phase 03; Resolved — struktur disetujui; URL bilingual DEC-017 |
| OQ-02 | Apa cakupan rilis awal dan urutan fitur lanjutan yang sudah disetujui? | Phase 03; Partially Resolved — prioritas produk, administrator dan CMS disetujui (DEC-024–025); detail rilis lain terbuka |
| OQ-03 | Apa aturan publikasi, penyembunyian halaman, dan moderasi Guestbook? | Phase 03; Partially Resolved — moderasi dan visibilitas disetujui; spam/retensi terbuka |
| OQ-04 | Bagaimana aturan perhitungan IPK, skala nilai, dan pembulatan yang akan didukung? | Phase 03; Open |
| OQ-05 | Bahasa pemrograman apa yang akan didukung Online Compiler dan apa batas penggunaannya? | Phase 03–04; Open |
| OQ-06 | Integrasi eksternal mana yang layak dan bagaimana pengelolaan manualnya? | Phase 03–04; Partially Resolved — fallback disetujui; kelayakan API terbuka |
| OQ-07 | Rencana domain .me melalui program mahasiswa | Historis; digantikan oleh davidatha.my.id (DEC-034). DNS/HTTPS/deployment masih Pending Verification. |
| OQ-08 | Teknologi dan penyedia layanan mana yang memenuhi kebutuhan, keamanan, serta target biaya? | Phase 04; Open |
| OQ-09 | Bagaimana target aksesibilitas, performa, kapasitas, dan pemulihan data ditetapkan? | Phase 03–04; Open |
| OQ-10 | Bagaimana batas data pribadi, hak publikasi materi akademik, dan kebijakan penyimpanan kiriman pengunjung ditentukan? | Phase 03; Partially Resolved — prinsip privasi/hak cipta disetujui; retensi terbuka |
| OQ-11 | Apa nomenklatur, artefak, dan kriteria penyelesaian setiap fase dalam lifecycle resmi proyek? | Phase 03; Resolved — sepuluh fase dan artefak ditetapkan; kriteria operasional di ROADMAP |

Seluruh pertanyaan terbuka harus diselesaikan pada fase yang relevan sebelum keputusan terkait dijadikan dasar implementasi. Persetujuan CONTEXT.md tidak berarti seluruh pertanyaan terbuka telah dijawab.
