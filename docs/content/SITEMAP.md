# SITEMAP.md — Information Architecture

## 1. Document Control

| Atribut | Nilai |
|---|---|
| Lokasi | docs/content/SITEMAP.md |
| Versi | v0.1.5 |
| Tanggal | 4 Desember 2026 |
| Status | Approved with Conditions |
| Persetujuan baseline | 4 Desember 2026 — DEC-024–028 (DEC-A–E); DEC-029 (Ask About Me); detail terbuka dan coverage belum terverifikasi tetap berlaku. |
| Sumber | Master Prompt Phase 03; CONTEXT.md, docs/product/FEATURES.md, docs/product/DECISIONS.md, docs/product/ROADMAP.md |
| Pemilik persetujuan | Pemilik website |

### Riwayat revisi

 v0.1.0 — 4 Desember 2026 — Penyusunan awal.

 v0.1.1 — 4 Desember 2026 — Remediasi A-08; detail baru menunggu review pemilik.

 v0.1.2 — 4 Desember 2026 — Koreksi konflik material URL admin bergeser dan route Backup yang hilang. Detail usulan tetap Pending Owner Decision.

 v0.1.3 — 4 Desember 2026 — Owner approval dan baseline freeze DEC-024–028; sinkronisasi bagian terdampak, tanpa promosi coverage.

 v0.1.4 — 4 Desember 2026 — DEC-029: perubahan terarah Ask About Me; riwayat ID dipertahankan, tanpa promosi coverage.

v0.1.5 — 6 Desember 2026 — ROUTE-072 P0, containment Appearance/picker, dan akses Unlisted.

## 2. Route Catalog

Route publik memakai huruf kecil, bahasa Inggris dan kebab-case; route sistem baru merupakan rekomendasi konseptual. Routing bilingual Pending Review. Tanda — berarti tidak perlu halaman tersendiri.

| Route ID | Nama | URL | Induk | Tipe | Akses | Sumber | Feature ID | Prioritas |
|---|---|---|---|---|---|---|---|---|
| ROUTE-001 | Home | / | Home | Menu publik | Publik bersyarat | CMS / sistem | FEAT-008 | P0 |
| ROUTE-002 | Now Page | /now | Home | Menu publik | Publik bersyarat | CMS / sistem | FEAT-009 | P0 |
| ROUTE-003 | About Me | /profile/about | Profile | Menu publik | Publik bersyarat | CMS / sistem | FEAT-010 | P0 |
| ROUTE-004 | Social Links | /profile/social | Profile | Menu publik | Publik bersyarat | CMS / sistem | FEAT-011 | P0 |
| ROUTE-005 | Certificates | /profile/certificates | Profile | Menu publik | Publik bersyarat | CMS / sistem | FEAT-012 | P0 |
| ROUTE-006 | Curriculum Vitae | /profile/cv | Profile | Menu publik | Publik bersyarat | CMS / sistem | FEAT-013 | P0 |
| ROUTE-007 | Contact | /profile/contact | Profile | Menu publik | Publik bersyarat | CMS / sistem | FEAT-014 | P0 |
| ROUTE-008 | Projects | /portfolio/projects | Portfolio | Menu publik | Publik bersyarat | CMS / sistem | FEAT-015 | P0 |
| ROUTE-009 | GitHub Activity | /portfolio/github | Portfolio | Menu publik | Publik bersyarat | CMS / sistem | FEAT-016 | P0 |
| ROUTE-010 | College | /campus/college | Campus | Menu publik | Publik bersyarat | CMS / sistem | FEAT-017 | P1 |
| ROUTE-011 | Courses | /campus/courses | Campus | Menu publik | Publik bersyarat | CMS / sistem | FEAT-018 | P1 |
| ROUTE-012 | Academic Transcript | /campus/transcript | Campus | Menu publik | Private default | CMS / sistem | FEAT-019 | P1 |
| ROUTE-013 | Campus Activities | /campus/activities | Campus | Menu publik | Publik bersyarat | CMS / sistem | FEAT-020 | P1 |
| ROUTE-014 | GPA Calculator | /campus/gpa-calculator | Campus | Menu publik | Publik bersyarat | Konfigurasi dan browser | FEAT-021 | P1 |
| ROUTE-015 | Personal Thoughts | /personal/thoughts | Personal | Menu publik | Publik bersyarat | CMS / sistem | FEAT-022 | P1 |
| ROUTE-016 | Learning Tracker | /personal/learning | Personal | Menu publik | Publik bersyarat | CMS / sistem | FEAT-023 | P1 |
| ROUTE-017 | Digital Library | /personal/library | Personal | Menu publik | Publik bersyarat | CMS / sistem | FEAT-024 | P1 |
| ROUTE-018 | Media Collection | /personal/media | Personal | Menu publik | Publik bersyarat | CMS / sistem | FEAT-025 | P1 |
| ROUTE-019 | Personal Gallery | /personal/gallery | Personal | Menu publik | Publik bersyarat | CMS / sistem | FEAT-026 | P1 |
| ROUTE-020 | Public Roadmap | /personal/roadmap | Personal | Menu publik | Publik bersyarat | CMS / sistem | FEAT-027 | P1 |
| ROUTE-021 | About Website | /website/about | Website | Menu publik | Publik bersyarat | CMS / sistem | FEAT-028 | P1 |
| ROUTE-022 | Changelog | /website/changelog | Website | Menu publik | Publik bersyarat | CMS / sistem | FEAT-029 | P1 |
| ROUTE-023 | Benchmark | /website/benchmark | Website | Menu publik | Publik bersyarat | CMS / sistem | FEAT-030 | P1 |
| ROUTE-024 | Technical Overview | /website/technical-overview | Website | Menu publik | Publik bersyarat | CMS / sistem | FEAT-031 | P1 |
| ROUTE-025 | Inspirations | /website/inspirations | Website | Menu publik | Publik bersyarat | CMS / sistem | FEAT-032 | P1 |
| ROUTE-026 | Sitemap Graph | /website/sitemap | Website | Menu publik | Publik bersyarat | CMS / sistem | FEAT-033 | P1 |
| ROUTE-027 | Website Statistics | /website/statistics | Website | Menu publik | Publik bersyarat | CMS / sistem | FEAT-034 | P1 |
| ROUTE-028 | Online Compiler | /website/compiler | Website | Menu publik | Publik bersyarat | Konfigurasi dan browser | FEAT-035 | P2 |
| ROUTE-029 | Guestbook | /guestbook | Guestbook | Menu publik | Publik bersyarat | CMS / sistem | FEAT-036 | P1 |
| ROUTE-030 | Feedback | /guestbook/feedback | Guestbook | Menu publik | Publik bersyarat | CMS / sistem | FEAT-037 | P1 |
| ROUTE-031 | Certificates — detail | /profile/certificates/[slug] | Certificates | Detail | Publik bersyarat | CMS | FEAT-012 | P0 |
| ROUTE-032 | Projects — detail | /portfolio/projects/[slug] | Projects | Detail | Publik bersyarat | CMS | FEAT-015 | P0 |
| ROUTE-033 | Projects — detail versi | /portfolio/projects/[slug]/versions | Projects | Detail | Publik bersyarat | CMS | FEAT-043 | Pending Review |
| ROUTE-034 | Courses — detail | /campus/courses/[slug] | Courses | Detail | Publik bersyarat | CMS | FEAT-018 | P1 |
| ROUTE-035 | Courses — detail | /campus/courses/[slug]/works/[work-slug] | Courses | Detail | Publik bersyarat | CMS | FEAT-018 | P1 |
| ROUTE-036 | Campus Activities — detail | /campus/activities/[slug] | Campus Activities | Detail | Publik bersyarat | CMS | FEAT-020 | P1 |
| ROUTE-037 | Personal Thoughts — detail | /personal/thoughts/[slug] | Personal Thoughts | Detail | Publik bersyarat | CMS | FEAT-022 | P1 |
| ROUTE-038 | Learning Tracker — detail | /personal/learning/[slug] | Learning Tracker | Detail | Publik bersyarat | CMS | FEAT-023 | P1 |
| ROUTE-039 | Digital Library — detail | /personal/library/[slug] | Digital Library | Detail | Publik bersyarat | CMS | FEAT-024 | P1 |
| ROUTE-040 | Media Collection — detail | /personal/media/[type]/[slug] | Media Collection | Detail | Publik bersyarat | CMS | FEAT-025 | P1 |
| ROUTE-041 | Personal Gallery — detail | /personal/gallery/[slug] | Personal Gallery | Detail | Publik bersyarat | CMS | FEAT-026 | P1 |
| ROUTE-042 | Public Roadmap — detail | /personal/roadmap/[slug] | Public Roadmap | Detail | Publik bersyarat | CMS | FEAT-027 | P1 |
| ROUTE-043 | Changelog — detail | /website/changelog/[version] | Changelog | Detail | Publik bersyarat | CMS | FEAT-029 | P1 |
| ROUTE-044 | Autentikasi administrator | /admin/login | Admin | Admin | Login publik; fungsi admin terlindungi | CMS / sistem | FEAT-002 | P0 |
| ROUTE-045 | Dashboard | /admin | Admin | Admin | Administrator | CMS / sistem | FEAT-060 | P0 |
| ROUTE-046 | Profile Management | /admin/profile | Admin | Admin | Administrator | CMS / sistem | FEAT-061 | P0 |
| ROUTE-047 | Project Management | /admin/projects | Admin | Admin | Administrator | CMS / sistem | FEAT-062 | P0 |
| ROUTE-048 | Campus Management | /admin/campus | Admin | Admin | Administrator | CMS / sistem | FEAT-063 | P1 |
| ROUTE-049 | Personal Management | /admin/personal | Admin | Admin | Administrator | CMS / sistem | FEAT-064 | P1 |
| ROUTE-050 | Digital Library Management | /admin/library | Admin | Admin | Administrator | CMS / sistem | FEAT-065 | P1 |
| ROUTE-051 | Roadmap Management | /admin/roadmap | Admin | Admin | Administrator | CMS / sistem | FEAT-066 | P1 |
| ROUTE-052 | Media Management | /admin/media | Admin | Admin | Administrator | CMS / sistem | FEAT-067 | P1 |
| ROUTE-053 | Guestbook & Feedback | /admin/guestbook | Admin | Admin | Administrator | CMS / sistem | FEAT-068 | P1 |
| ROUTE-054 | Website Management | /admin/website | Admin | Admin | Administrator | CMS / sistem | FEAT-069 | P1 |
| ROUTE-055 | Compiler Management | /admin/compiler | Admin | Admin | Administrator | CMS / sistem | FEAT-070 | P2 |
| ROUTE-056 | Analytics | /admin/analytics | Admin | Admin | Administrator | CMS / sistem | FEAT-071 | P2 |
| ROUTE-057 | Integrations | /admin/integrations | Admin | Admin | Administrator | CMS / sistem | FEAT-072 | P1 |
| ROUTE-058 | Settings & Security | /admin/settings | Admin | Admin | Administrator | CMS / sistem | FEAT-073 | P0 |
| ROUTE-076 | Backup & Restore | /admin/backup | Admin | Admin | Administrator | CMS / sistem | FEAT-074 | P0 |
| ROUTE-059 | Search | /search | Global | Sistem/global | Publik bersyarat | Sistem / browser / CMS | FEAT-039 | P2 |
| ROUTE-060 | Bookmarks | /bookmarks | Global | Sistem/global | Publik bersyarat | Sistem / browser / CMS | FEAT-052 | P2 |
| ROUTE-061 | Recently Viewed | /recently-viewed | Global | Sistem/global | Publik bersyarat | Sistem / browser / CMS | FEAT-056 | P2 |
| ROUTE-062 | Preferences | /preferences | Global | Sistem/global | Publik bersyarat | Sistem / browser / CMS | FEAT-050 | P2 |
| ROUTE-063 | System Status | /status | Global | Sistem/global | Publik bersyarat | Sistem / browser / CMS | FEAT-059 | P2 |
| ROUTE-064 | Privacy Policy | /privacy | Global | Sistem/global | Publik bersyarat | Sistem / browser / CMS | FEAT-005 | P0 |
| ROUTE-065 | Terms of Use | /terms | Global | Sistem/global | Publik bersyarat | Sistem / browser / CMS | FEAT-005 | P0 |
| ROUTE-066 | Error 403 | — | Global | Sistem/global | Publik bersyarat | Sistem / browser / CMS | FEAT-005 | P0 |
| ROUTE-067 | Error 404 | — | Global | Sistem/global | Publik bersyarat | Sistem / browser / CMS | FEAT-001 | P0 |
| ROUTE-068 | Error 500 | — | Global | Sistem/global | Publik bersyarat | Sistem / browser / CMS | FEAT-001 | P0 |
| ROUTE-069 | Maintenance | — | Global | Sistem/global | Publik bersyarat | Sistem / browser / CMS | FEAT-059 | P2 |
| ROUTE-070 | Offline fallback | — | Global | Sistem/global | Publik bersyarat | Sistem / browser / CMS | FEAT-057 | P2 |
| ROUTE-071 | Language Switcher | — | Global | Sistem/global | Publik bersyarat | Sistem / browser / CMS | FEAT-044 | P2 |
| ROUTE-072 | Theme Switcher | — | Global | Sistem/global | Publik bersyarat | Sistem / browser | FEAT-049 | P0 |
| ROUTE-073 | Ask About Me | — | Global | Sistem/global | Published + Public; pengelolaan admin terautentikasi | CMS / CNT-060 | FEAT-040 | P2 |
| ROUTE-074 | Breadcrumb | — | Global | Sistem/global | Publik bersyarat | Sistem / browser / CMS | FEAT-001 | P0 |
| ROUTE-075 | Footer | — | Global | Sistem/global | Publik bersyarat | Sistem / browser / CMS | FEAT-001 | P0 |

Workspace adalah shell awal P0 untuk tujuh kelompok; tema dan reset berada pada ROUTE-072 tanpa link ke halaman Preferences P2 sebagai dependensi. FEAT-092 P2 memakai route yang sama dengan shell lain. FEAT-093 P2 menggunakan ROUTE-058 sebagai bagian Settings → Appearance. Asset picker P0 tersedia sebagai kontrol editor pada ROUTE-046/047. Anggota katalog dan URL tetap.

## 3. Hubungan antarkonten

- Home mengambil informasi dari Profile, Projects, dan Now Page.
- Courses menjadi pusat seluruh pekerjaan akademik.
- Proyek akademik dapat dirujuk oleh Portfolio tanpa menduplikasi data.
- Social Links dapat digunakan kembali pada Contact dan Footer.
- Search, RSS, Knowledge Graph hanya menggunakan konten yang diizinkan. Ask About Me hanya membaca FAQ Published + Public; tetap fitur global tanpa menu utama baru (DEC-029).

- Now Page merujuk Learning Tracker, Library, aktivitas media dan Public Roadmap bila relevan dan diizinkan.
- Media Collection menggunakan sumber manual atau integrasi berlabel; Changelog merujuk versi website.
- Semester mengelompokkan RPS, materi dan karya melalui Course.

## 4. Aturan akses

Hanya konten Published dan diizinkan dapat diakses publik. Public dapat diindeks; Published + Unlisted hanya tersedia melalui URL langsung yang diizinkan sesuai SEC-04 dan tidak masuk penemuan berkendali. Private dan Draft tidak dapat diakses publik termasuk lewat URL langsung. Navigasi tersembunyi bukan otorisasi.

Halaman kosong memakai empty state, Coming Soon atau disembunyikan menurut pengaturan. Fitur belum aktif tidak menawarkan tindakan yang gagal diam-diam. URL langsung tunduk pada izin yang sama dengan daftar. Rekomendasi: slug lama dialihkan hanya jika tujuan masih boleh diakses; URL kanonis merujuk alamat aktif, bukan draf atau privat. Rute tidak ditemukan memberi 404 tanpa membocorkan informasi. Published + Unlisted hanya melalui tautan langsung yang diizinkan dan tidak masuk kanal penemuan berkendali. Routing bilingual tetap terbuka.

Prioritas route admin mengikuti DEC-024; ROUTE-076 P0 hanya backup/restore dasar. GitHub Activity manual P0; sinkronisasi API P1 bersyarat (DEC-026).

## 5. Open Questions

Routing bilingual dan URL sistem konseptual perlu review.
