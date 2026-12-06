# Personal Digital Ecosystem

| Metadata | Nilai |
|---|---|
| Project | Personal Digital Ecosystem |
| Phase | 05 — Development Preparation |
| Batch | 01 — Development Foundation |
| Version | v0.1.10 |
| Status | Design Baseline Approved · Bootstrap dalam review |
| Owner | Project Owner |
| References | [CONTEXT.md](CONTEXT.md), [PRD](docs/product/PRD.md), [ROADMAP](docs/product/ROADMAP.md), [TECH_STACK](docs/architecture/TECH_STACK.md), [ARCHITECTURE](docs/architecture/ARCHITECTURE.md) |

## 1. Identitas dan visi

Personal Digital Ecosystem (`davidatha.my.id`) adalah website pribadi dinamis yang menyatukan identitas, dokumentasi karya, sumber daya akademik, arsip pribadi, koleksi media, informasi perkembangan website, dan utilitas digital publik. Proyek dikelola oleh satu mahasiswa Sistem Informasi melalui AI-assisted development. Pengunjung tidak membutuhkan akun; pemilik merupakan satu-satunya administrator. CMS memungkinkan pemilik mengelola konten tanpa perubahan kode untuk setiap publikasi. Konten produksi harus autentik; data sintetis hanya untuk pengujian.

Tujuannya adalah membangun website yang dapat dipelihara sendiri, menjaga privasi, dan mengendalikan biaya operasional. Target infrastruktur Rp0 di luar domain bergantung pada kuota dan persyaratan layanan, bukan jaminan bebas tagihan.

## 2. Scope dan rilis

Navigasi tetap Home, Profile, Portfolio, Campus, Personal, Website, Guestbook. Prioritas rinci mengikuti FEATURES, PRD, DECISIONS dan ROADMAP; kelompok berikut bukan perubahan prioritas individual.

| Tahap | Fokus |
|---|---|
| P0 | Fondasi autentikasi admin dengan TOTP, CMS dasar, profil, proyek, asset picker CMS, pengaturan, privasi, backup/restore dasar, Workspace, kontrol tema dengan simpan/reset, SVG monogram dan animasi terkontrol. Referensi GitHub manual. |
| P1 | Perluasan akademik dan personal, koleksi, roadmap, guestbook, integrasi sesuai persetujuan, GPA browser-local dan kemampuan CMS tambahan. |
| P2 | FAQ Ask About Me, compiler browser, Site Layout, Content View, Appearance Settings, kemampuan CMS dan analitik lanjutan. |

Tidak ada registrasi publik, multi-role admin, AI Assistant generatif, arbitrary code execution pada backend utama, microservices terpisah, atau kewajiban mengimplementasikan semua tabel pada P0. UI/UX final Phase 06 menggunakan Cobalt Editorial, Warm Ivory dan Midnight Cobalt.

## 3. Technical stack

| Lapisan | Baseline Phase 04 |
|---|---|
| Bahasa dan runtime | TypeScript, Node.js LTS yang kompatibel (versi Pending Verification) |
| Aplikasi | Next.js App Router, React |
| UI | Tailwind CSS, shadcn/ui |
| Data | PostgreSQL, Drizzle ORM dan Drizzle Kit |
| Autentikasi | Better Auth dengan TOTP P0; schema dan konfigurasi aktual Pending Verification |
| Infrastruktur | Vercel Hobby, Neon Free, Cloudflare R2 Standard privat |
| Workflow | pnpm, Git, GitHub, VS Code |
| Quality | ESLint, Vitest, Playwright, Lighthouse |
| Compiler | Browser-first; Pyodide dan SQL.js kandidat P2 |

Pilihan teknologi diterima bersyarat; tidak ada versi dependency yang ditetapkan pada batch ini. Zod, React Hook Form, Tiptap Core dan library pendukung lain tetap kandidat sesuai TECH_STACK. DEV-07 mewajibkan persetujuan sebelum penambahan dependency.

## 4. Ringkasan arsitektur

Modular monolith satu repository: Server Components membaca data melalui service/repository; Server Actions menangani mutasi; Route Handlers digunakan untuk kebutuhan protokol nyata (misalnya autentikasi dan akses media). Validasi dan otorisasi terjadi di server. PostgreSQL menyimpan metadata; R2 menyimpan objek privat. Integrasi tidak menghambat fungsi utama. GPA dan compiler berjalan lokal di browser, dengan runtime compiler terisolasi.

```mermaid
flowchart LR
 B[Browser] --> N[Next.js modular monolith]
 N --> S[Domain services]
 S --> P[(PostgreSQL)]
 S --> R[(Private R2)]
 S -. optional .-> I[Provider adapters]
 B -. validated messages .-> C[Isolated compiler runtime]
```

## 5. Struktur repository

**Aktual yang dapat diperiksa:** paket dokumentasi Phase 01–04 memuat CONTEXT.md dan 20 dokumen di docs/content, docs/product, docs/architecture, docs/security. Paket Phase 01–06 memuat 30 dokumen Markdown, termasuk Design System dan UI/UX final. Repository saat ini memiliki bootstrap aplikasi, migration foundation dan workflow CI; diagram struktur di bawah tetap target bertahap, bukan jaminan seluruh direktori telah tersedia.

**Target — Proposed** (nama folder detail mengikuti review saat setup, bukan perubahan route produk):

```text
/
  README.md
  CONTEXT.md
  AGENTS.md
  docs/
    product/             # termasuk TASKS.md
    content/
    architecture/
    security/
    development/
    quality/             # TESTING.md
  src/
    app/                 # App Router
    modules/             # domain services, repositories, validators
    components/          # shared UI
    lib/                 # shared infrastructure and policies
    db/                  # schema and connection
  drizzle/               # reviewed migration artifacts
  tests/                 # unit, integration, E2E
  public/                # static public assets only
```

## 6. Prasyarat dan instalasi

Aplikasi bootstrap masih dalam pengembangan dan belum menyediakan fitur produk, database, atau autentikasi. Repository: https://github.com/ViDJeagerJaques/davidatha-web.

Gunakan Node.js 24 LTS dan pnpm 11.25.0. Pastikan pnpm tersedia di terminal pengembang; fallback runtime agent bukan instalasi global. Setelah memperoleh repository, jalankan `pnpm install --frozen-lockfile`. Untuk menjalankan aplikasi, isi `APP_ENV=development` di `.env.local` berdasarkan `.env.example`. Database belum diperlukan untuk bootstrap; Preview dan Production tetap dinonaktifkan sampai isolasi diverifikasi. Jangan menggunakan data atau credential produksi.

## 7. Perintah pengembangan

| Perintah | Tujuan |
|---|---|
| `pnpm dev` | Menjalankan server development lokal |
| `pnpm lint` | Pemeriksaan lint |
| `pnpm typecheck` | Generasi tipe Next.js dan pemeriksaan TypeScript |
| `pnpm build` | Build lokal |
| `pnpm start` | Menjalankan hasil build lokal |
| `pnpm test` | Tes unit |
| `pnpm test:integration` | Tes PostgreSQL sintetis terisolasi |
| `pnpm test:e2e` | Smoke test Chromium lokal |
| `pnpm db:generate` | Menghasilkan migration untuk direview |
| `pnpm db:migrate test` | Menerapkan migration pada target test lokal terverifikasi |
| `pnpm db:migrate development` | Menerapkan migration pada target development lokal terverifikasi |

Testing foundation dan CI tersedia untuk review; periksa hasil GitHub Actions pada commit PR terbaru. Gunakan `.env.local` dan `.env.test.local` terpisah dengan `APP_ENV` yang cocok, `DATABASE_URL` owner khusus migration dan `DATABASE_RUNTIME_URL` role runtime terbatas; file tersebut diabaikan Git. Database test harus disposable, terisolasi dan hanya memakai data sintetis. Jangan memakai data atau credential produksi. Migration tidak berjalan otomatis saat startup; periksa target dan review SQL sebelum menjalankan. ESLint 9.39.5 ditandai tidak lagi didukung; evaluasi alternatif yang kompatibel dan disetujui pada TASK-009 sebelum release.

## 8. Testing dan quality gate

DEV-06: lint, typecheck, test dan build sesuai perubahan. Unit untuk kebijakan akses dan algoritma; integration untuk database, transaksi dan media; E2E untuk alur login/TOTP, CMS dan akses publik. Lighthouse memakai hasil aktual, bukan skor fiktif. Pengujian keamanan, restore, compiler dan privacy merupakan release gates terkait. Jika script belum tersedia, catat Not Run beserta alasan; jangan menganggapnya lulus. Lihat [TESTING](docs/quality/TESTING.md) dan [AGENTS](AGENTS.md). Gate wajib Fail, Not Run atau Blocked berarti belum memenuhi Definition of Done; Not Applicable memerlukan alasan.

## 9. Git workflow dan kontribusi

Gunakan GitHub Flow (DEV-02) dengan `main` stabil dan feature branch per task dalam satu repository (DEV-03). Baca kontrak dan acceptance criteria sebelum coding. Buat commit atomik Conventional Commits (DEV-05), review diff dan PR sendiri, jalankan quality gate, lalu minta persetujuan pemilik sebelum merge. AI agent boleh bekerja mandiri dalam batas task, tidak memperluas scope atau mengubah arsitektur/data model/API tanpa persetujuan (DEV-04). Dependency baru memerlukan alasan dan persetujuan (DEV-07). Perbarui dokumentasi yang terdampak (DEV-08). Bahasa dokumentasi Indonesia, kode dan identifier Inggris (DEV-01). Squash Merge standar (DEV-09), Semantic Versioning vMAJOR.MINOR.PATCH (DEV-10), dan lisensi proprietary source code milik pemilik (DEV-11) telah disetujui. Lihat [GIT_WORKFLOW](docs/development/GIT_WORKFLOW.md) dan [CODING_STANDARDS](docs/development/CODING_STANDARDS.md).

## 10. Indeks dokumentasi

Tautan relatif berlaku setelah paket batch ditempatkan bersama baseline di root repository.

| Kelompok | Dokumen |
|---|---|
| Konteks | [CONTEXT](CONTEXT.md) |
| Produk | [FEATURES](docs/product/FEATURES.md), [DECISIONS](docs/product/DECISIONS.md), [ROADMAP](docs/product/ROADMAP.md), [PRD](docs/product/PRD.md), [TASKS](docs/product/TASKS.md) |
| Konten | [SITEMAP](docs/content/SITEMAP.md), [CONTENT](docs/content/CONTENT.md), [CONTENT_MODEL](docs/content/CONTENT_MODEL.md) |
| Arsitektur | [TECH_STACK](docs/architecture/TECH_STACK.md), [ARCHITECTURE](docs/architecture/ARCHITECTURE.md), [INFRASTRUCTURE](docs/architecture/INFRASTRUCTURE.md) |
| Data | [DATABASE](docs/architecture/DATABASE.md), [DATA_DICTIONARY](docs/architecture/DATA_DICTIONARY.md) |
| Perilaku | [UML](docs/architecture/UML.md), [ALGORITHMS](docs/architecture/ALGORITHMS.md) |
| Kontrak | [API](docs/architecture/API.md), [INTEGRATIONS](docs/architecture/INTEGRATIONS.md), [COMPILER](docs/architecture/COMPILER.md) |
| Keamanan | [SECURITY](docs/security/SECURITY.md), [AUTHORIZATION](docs/security/AUTHORIZATION.md), [PRIVACY](docs/security/PRIVACY.md) |
| Development | [ENVIRONMENT](docs/development/ENVIRONMENT.md), [CODING_STANDARDS](docs/development/CODING_STANDARDS.md), [GIT_WORKFLOW](docs/development/GIT_WORKFLOW.md) |
| Quality dan agent | [TESTING](docs/quality/TESTING.md), [AGENTS](AGENTS.md) |

## 11. Status, batasan dan keamanan

Phase 01–03 Approved with Conditions. Phase 04 Completed with Conditions untuk Development Preparation sesuai arahan pemilik; label historis paket rekonsiliasi tetap Draft — Pending Final Approval. Status ini bukan persetujuan production release, bukan bukti implementasi atau baseline freeze. Batch ini hanya dokumentasi. Domain tercatat sebagai milik proyek menurut baseline; mapping aplikasi dan HTTPS belum diverifikasi. Jangan mengaktifkan layanan berbayar tanpa persetujuan. Jangan mengirim credential, secret, backup privat, atau data produksi ke AI agent atau Git.

Akses admin harus FullAdmin setelah 2FA; public route tetap menggunakan public policy. Status dan visibility terpisah; FAQ hanya Published + Public. Media final harus terverifikasi, private bucket, dan setiap akses dinilai ulang. OD-01–05 berlaku sesuai rekonsiliasi. Lisensi source code milik pemilik proyek: **Proprietary — All Rights Reserved (DEV-11, Approved)**. Tidak memberikan izin penggunaan, modifikasi atau distribusi di luar izin pemilik. Lisensi pihak ketiga tetap berlaku; periksa atribusi dan hak distribusi konten. Tidak membuat LICENSE pada batch ini.

## 12. Carry-forward backlog

Backlog [TASKS](docs/product/TASKS.md) membawa REV-03/04/07/09/11/12/13/14/16/17/22/24/27/28: validator domain, schema Better Auth, mapping tabel per prioritas, kuota, kontrak API, idempotency, identitas eksternal, token, isolasi dan resource compiler, sesi, limiter, media tests dan message protocol. REV-26 perlu pemeriksaan bukti, belum memiliki disposition final. Wording recovery API, retensi INTEGRATIONS dan recovery codes AUTHORIZATION telah direkonsiliasi pada Batch 03. RPO/RTO, jadwal backup, release gates privasi dan keamanan tetap terbuka sampai diverifikasi.

## 13. Baseline desain dan handoff

**Phase 06 Completed — Design Baseline Approved.** [Design System](docs/design/DESIGN_SYSTEM.md) dan [UI/UX](docs/design/UI_UX.md) v0.2.0 merujuk FDA-01–13 dalam [DECISIONS](docs/product/DECISIONS.md). Phase 07 belum dimulai. Urutan dan readiness memakai [TASKS](docs/product/TASKS.md), dimulai dari verifikasi TASK-001 ketika akses, scope dan bukti lingkungan tersedia. Gate rilis menunggu SVG asli terlacak/terverifikasi, bukti QA, privacy, recovery, retensi, performa, domain dan HTTPS.

### Ringkasan verifikasi baseline

- **Final desain:** 13 FDA disetujui. Dua dokumen desain v0.2.0. Paket dokumentasi memisahkan desain disetujui dari pengujian teknis dan kelulusan rilis.
- **Pemeriksaan mekanis:** namespace utama unik, 206 relasi FR/AC punya pasangan dan RTM, semua FR memiliki mapping atau disposition task, katalog 76 route cocok dengan UI_UX, link relatif/anchor Markdown diperiksa, dan dependency 63 task tidak memiliki cycle atau ketergantungan P0 pada P1/P2. Pemeriksaan berbasis dokumen dan identifier, kelengkapan semantik detail baseline lama tetap mengikuti BL/REV.
- **Warna:** 39 pasangan warna solid dihitung kembali pada masing-masing tema dengan sRGB. Nilai minimum untuk kelompok ambang teks 4,5:1 adalah 5,79:1, dan untuk kelompok ambang nonteks 3:1 adalah 3,81:1. Disabled dilaporkan sebagai informatif. Nilai anggaran Batch 02 dipertahankan. Browser, Lighthouse, Playwright, WCAG aktual dan ukuran aset final masih Not Run.
- **Impact review teknis:** TECH_STACK, INFRASTRUCTURE, DATABASE, DATA_DICTIONARY, UML, ALGORITHMS, COMPILER dan SECURITY ditinjau untuk scope desain. Kebijakan/stack existing memadai untuk baseline dokumentasi. Kandidat reuse `website_settings` ditetapkan secara logis melalui MOD-048. Skema fisik, cache, CSP/hydration dan Better Auth tetap harus diverifikasi. Tidak ada perubahan runtime compiler, infrastructure atau stack.
- **Phase 07:** READY hanya TASK-002 untuk review dokumentasi. TASK-001 adalah verifikasi teknis pertama setelah akses repo, scope dan toolchain tersedia. Baca TASKS, AGENTS, ENVIRONMENT, TECH_STACK dan GIT_WORKFLOW. Setelah itu, jalankan urutan TASKS. TASK-003 perlu mencari bukti REV-26 atau mencatat ketidaktersediaannya dan melakukan triase BL. Task Conditional tetap menunggu DoR; P1/P2 dan Pending Review ditahan sesuai readiness. Tidak ada task tercatat Blocked.
- **Gate P0:** bukti verifikasi toolchain, akses/sekuriti, schema/provider, SVG yang ditinjau pemilik, motion yang dapat dihentikan, accessibility dan asset budget, backup/restore dan dry-run retensi, DNS/HTTPS, serta owner release approval. Fallback statis menjaga aksesibilitas tetapi tidak meluluskan AC-201. Pendekatan ini menjaga release gate terpisah dari persetujuan desain.

### Metrik inventaris

| Metrik | Jumlah / status |
|---|---|
| Markdown | 30, terdiri dari 21 berubah dan 9 dipertahankan |
| Feature | 93 total: 90 aktif dengan prioritas rilis, 2 Pending Review (FEAT-043/088), 1 superseded historis (FEAT-089) |
| FR | 206 total: 185 Accepted, 16 Proposed Requirement Detail, 5 Superseded |
| AC | 206 total termasuk AC induk/historis, tertaut ke FR masing-masing |
| NFR | 16 |
| Keputusan | 34 DEC, 14 DS, 13 FDA |
| Information architecture | 76 ROUTE, 56 MOD, 60 CNT |
| Task | 63: P0 33, P1 16, P2 13, Pending Review 1 |
| Readiness | READY 1, CONDITIONAL 32, DEFERRED 30, BLOCKED 0 |
| QA | 31 ID QA pada TESTING; tidak ada hasil implementasi pada batch ini |

### Inventaris versi

| Dokumen | Sebelumnya | Final | Perubahan | Status |
|---|---|---|---|---|
| [AGENTS.md](AGENTS.md) | v0.1.1 | v0.1.2 | Changed | Rekonsiliasi dokumentasi |
| [CONTEXT.md](CONTEXT.md) | v0.1.3 | v0.1.4 | Changed | Rekonsiliasi dokumentasi |
| [README.md](README.md) | v0.1.2 | v0.1.3 | Changed | Rekonsiliasi dokumentasi |
| [docs/architecture/ALGORITHMS.md](docs/architecture/ALGORITHMS.md) | v0.1.1 | v0.1.1 | Unchanged | Status sumber dipertahankan |
| [docs/architecture/API.md](docs/architecture/API.md) | v0.1.1 | v0.1.2 | Changed | Rekonsiliasi dokumentasi |
| [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md) | v0.1.1 | v0.1.2 | Changed | Rekonsiliasi dokumentasi |
| [docs/architecture/COMPILER.md](docs/architecture/COMPILER.md) | v0.1.1 | v0.1.1 | Unchanged | Status sumber dipertahankan |
| [docs/architecture/DATABASE.md](docs/architecture/DATABASE.md) | v0.1.1 | v0.1.1 | Unchanged | Status sumber dipertahankan |
| [docs/architecture/DATA_DICTIONARY.md](docs/architecture/DATA_DICTIONARY.md) | v0.1.1 | v0.1.1 | Unchanged | Status sumber dipertahankan |
| [docs/architecture/INFRASTRUCTURE.md](docs/architecture/INFRASTRUCTURE.md) | v0.1.1 | v0.1.1 | Unchanged | Status sumber dipertahankan |
| [docs/architecture/INTEGRATIONS.md](docs/architecture/INTEGRATIONS.md) | v0.1.1 | v0.1.2 | Changed | Rekonsiliasi dokumentasi |
| [docs/architecture/TECH_STACK.md](docs/architecture/TECH_STACK.md) | v0.1.0 | v0.1.0 | Unchanged | Status sumber dipertahankan |
| [docs/architecture/UML.md](docs/architecture/UML.md) | v0.1.1 | v0.1.1 | Unchanged | Status sumber dipertahankan |
| [docs/content/CONTENT.md](docs/content/CONTENT.md) | v0.1.4 | v0.1.5 | Changed | Rekonsiliasi dokumentasi |
| [docs/content/CONTENT_MODEL.md](docs/content/CONTENT_MODEL.md) | v0.2.3 | v0.2.4 | Changed | Rekonsiliasi dokumentasi |
| [docs/content/SITEMAP.md](docs/content/SITEMAP.md) | v0.1.4 | v0.1.5 | Changed | Rekonsiliasi dokumentasi |
| [docs/design/DESIGN_SYSTEM.md](docs/design/DESIGN_SYSTEM.md) | v0.1.1 | v0.2.0 | Changed | Design Baseline Approved |
| [docs/design/UI_UX.md](docs/design/UI_UX.md) | v0.1.0 | v0.2.0 | Changed | Design Baseline Approved |
| [docs/development/CODING_STANDARDS.md](docs/development/CODING_STANDARDS.md) | v0.1.1 | v0.1.2 | Changed | Rekonsiliasi dokumentasi |
| [docs/development/ENVIRONMENT.md](docs/development/ENVIRONMENT.md) | v0.1.1 | v0.1.1 | Unchanged | Status sumber dipertahankan |
| [docs/development/GIT_WORKFLOW.md](docs/development/GIT_WORKFLOW.md) | v0.1.2 | v0.1.3 | Changed | Rekonsiliasi dokumentasi |
| [docs/product/DECISIONS.md](docs/product/DECISIONS.md) | v0.1.3 | v0.1.4 | Changed | Rekonsiliasi dokumentasi |
| [docs/product/FEATURES.md](docs/product/FEATURES.md) | v0.1.4 | v0.1.5 | Changed | Rekonsiliasi dokumentasi |
| [docs/product/PRD.md](docs/product/PRD.md) | v0.2.3 | v0.2.4 | Changed | Rekonsiliasi dokumentasi |
| [docs/product/ROADMAP.md](docs/product/ROADMAP.md) | v0.1.3 | v0.1.4 | Changed | Rekonsiliasi dokumentasi |
| [docs/product/TASKS.md](docs/product/TASKS.md) | v0.1.0 | v0.1.1 | Changed | Rekonsiliasi dokumentasi |
| [docs/quality/TESTING.md](docs/quality/TESTING.md) | v0.1.0 | v0.1.1 | Changed | Rekonsiliasi dokumentasi |
| [docs/security/AUTHORIZATION.md](docs/security/AUTHORIZATION.md) | v0.1.1 | v0.1.2 | Changed | Rekonsiliasi dokumentasi |
| [docs/security/PRIVACY.md](docs/security/PRIVACY.md) | v0.1.1 | v0.1.2 | Changed | Rekonsiliasi dokumentasi |
| [docs/security/SECURITY.md](docs/security/SECURITY.md) | v0.1.1 | v0.1.1 | Unchanged | Status sumber dipertahankan |

## 14. Riwayat revisi

| Versi | Tanggal | Perubahan |
|---|---|---|
| v0.1.0 | 6 Desember 2026 | Development Foundation berdasarkan DEV-01–08 dan baseline rekonsiliasi; tidak ada implementasi. |
| v0.1.1 | 6 Desember 2026 | DEV-REV-03/06; status Phase 04, DEV-09–11, link Batch 02 dan quality gate. |

| v0.1.2 | 6 Desember 2026 | B02-01: konsolidasi 28 dokumen, indeks TASKS, status artefak vs repository aktual. |
| v0.1.3 | 6 Desember 2026 | Inventaris 30 dokumen, scope desain final dan handoff development. |

| v0.1.4 | 6 Desember 2026 | TASK-004: dokumentasikan bootstrap lokal, prasyarat dan script aktual. |
| v0.1.5 | 6 Desember 2026 | TASK-004: generasi route types sebelum typecheck dan perlindungan file lokal. |
| v0.1.6 | 6 Desember 2026 | Batch 03: konfigurasi lokal awal dan pembatasan environment; verifikasi masih berlangsung. |
| v0.1.7 | 6 Desember 2026 | Batch 03: perintah environment, migration dan pengujian lokal; CI menunggu verifikasi remote. |
| v0.1.8 | 6 Desember 2026 | Remediasi Batch 03: preflight startup, server-only dan CI PostgreSQL berpassword. |
| v0.1.9 | 6 Desember 2026 | Selaraskan status repository dan bukti CI dengan implementasi yang tersedia. |
| v0.1.10 | 6 Desember 2026 | Pisahkan credential runtime terbatas dari owner migration. |
