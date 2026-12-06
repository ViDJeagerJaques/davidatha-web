# ARCHITECTURE.md — Personal Digital Ecosystem

## Document Control

| Field | Value |
|---|---|
| Document Name | ARCHITECTURE.md |
| Version | v0.1.2 |
| Status | Draft — Pending Final Approval |
| Phase | Phase 04 |
| Owner | David Atha |
| Source | Phase03 Approved Baseline FAQ |
| Last Updated | 6 Desember 2026 |

## Purpose and scope

Satu aplikasi full-stack Next.js App Router dengan modular monolith, PostgreSQL Neon, R2 privat dan Better Auth. Tidak ada proses server persisten, registrasi publik, microservices atau backend Express. P0 harus berjalan tanpa API eksternal, compiler, FAQ maupun PWA. Konten dikelola CMS tanpa deploy ulang. DEC-024–029 tetap berlaku; domain lama dan status 2FA lama diselesaikan oleh TECH-13 dan SEC-02; kebijakan Unlisted oleh SEC-04. Baseline tidak diubah.

## Drivers and principles

| Driver | Keputusan | Pemeriksaan |
|---|---|---|
| Satu pengembang | Satu repositori dan deployment utama | Review dependensi modul |
| Privasi | Deny by default di server dan storage | Akses langsung draf/privat ditolak |
| Konten aktual | Draft, preview, publish dan trash | Edit proyek tanpa deploy |
| Biaya | Layanan gratis bersyarat; limit aplikasi | Periksa penggunaan provider |
| Resiliensi | Integrasi opsional, fallback manual | Simulasikan timeout provider |

## System context (ARC-D01)

```mermaid
flowchart LR
 V[Visitor] --> W[Next.js website]
 A[Administrator] --> W
 W --> N[(Neon PostgreSQL)]
 W --> R[(Private R2)]
 W -. optional .-> I[External providers]
 V --> L[Browser-local GPA and compiler]
```

## Application architecture (ARC-D02)

```mermaid
flowchart TD
 UI[Public and admin presentation] --> S[Server components / actions / handlers]
 S --> G[Authorization and input validation]
 G --> U[Domain application services]
 U --> P[Shared publication policy]
 U --> D[Repositories]
 D --> DB[(PostgreSQL)]
 U --> M[Media adapter]
 M --> R[(R2)]
 U --> E[Optional integration adapters]
```

Presentation tidak mengakses database langsung dari browser. Application service menjalankan transaksi, domain rules menentukan invariant; repository menggunakan query terparameterisasi. Adaptor provider tidak menjadi sumber kebenaran konten. Shared policy tidak mengimpor modul domain; domain menyediakan konfigurasi dan fungsi validasi ke CMS. Server action bukan batas keamanan tersendiri: cek sesi, TOTP dan izin pada setiap operasi.

## Domain module boundaries

| Modul | Tanggung jawab | Dependensi wajib |
|---|---|---|
| Core | Navigasi tujuh kelompok, Home, preferensi, public shell | Read services, shared policy |
| Profile | Profil, CV, sosial, kontak, sertifikat | CMS, media |
| Portfolio | Proyek, versi, repositori, teknologi | CMS, media |
| Campus | College, semester, course, arsip, transkrip | CMS, media |
| Personal | Tulisan, learning, library, media, galeri, roadmap | CMS, media |
| Website | Changelog, benchmark, informasi dan graph | CMS, read services |
| Community | Guestbook, feedback, moderasi | Security, CMS |
| Utilities | GPA lokal, FAQ, compiler lokal | FAQ read service; compiler origin terisolasi |
| CMS | Draft, preview, publish, trash, privacy, rich text | Shared policy, security, data access |
| Integrations | Sinkronisasi, fallback, log | Domain service yang relevan |
| Security & Operations | Auth, audit, backup, environment | Data access, storage |

## Module architecture (ARC-D03)

```mermaid
flowchart TD
 Public[Public shell] --> Read[Domain read services]
 Admin[Admin UI] --> CMS[Shared CMS]
 CMS --> Domain[Domain write services]
 Read --> Policy[Shared authorization and publication policy]
 Domain --> Policy
 Policy --> Data[Repository and media adapters]
 Integrations[Optional integration jobs] --> Domain
```

Arah dependensi logis: presentation → services → rules/data. Integrasi memakai kontrak domain; domain tidak memanggil integrasi untuk menyelesaikan operasi utama. Home membaca profil, proyek dan aktivitas yang berizin tanpa menggandakan isi. Tidak ada menu utama baru. P0 meliputi fondasi, profil, proyek, GitHub manual, security, backup dasar dan CMS dasar; admin modul P1/P2 tidak diwajibkan untuk P0.

## Public website, rendering and cache

Server Components membaca DTO yang sudah difilter. Gunakan rendering dinamis/no-store untuk admin, preview, akses privat dan pemeriksaan izin media. Untuk publik awal P0 utamakan pembacaan otoritatif dan no-store pada data yang dapat dicabut, cache hanya aset statis non-sensitif. Revalidasi cache publik hanya setelah mekanisme invalidasi diuji. Search, RSS, sitemap, graph dan statistik memakai Published + Public; direct link Unlisted tidak masuk discovery; FAQ lebih ketat, Published + Public saja. Preview adalah tindakan admin, bukan state. Rich text disanitasi, tautan divalidasi, tidak ada konten produksi fiktif.

## CMS and media

Admin tunggal: provisioning terkontrol, password dan TOTP sebelum akses penuh. Draft boleh belum lengkap; publish memvalidasi atribut DEC-027 serta izin distribusi. Mutasi dan audit disimpan dalam satu transaksi jika relevan; optimistic concurrency menolak edit versi lama. Upload: server memeriksa sesi dan membuat izin PUT singkat untuk key acak, browser mengunggah ke R2, server memeriksa metadata dan isi sebelum finalisasi. Bucket tidak publik; akses melalui gateway yang memeriksa konten dan aset. URL eksternal referensi saja, bukan jaminan akses. Tidak menyalin rahasia ke log.

## Local utilities and integrations

GPA Calculator menggunakan weighted average, konfigurasi bobot, data browser lokal dan ekspor; tidak menyentuh transkrip. Compiler P2 berjalan di origin terpisah yang diusulkan, sandbox dan worker untuk penghentian, tanpa endpoint eksekusi backend. FAQ menggunakan pencarian kata kunci atas pertanyaan terkelola. GitHub manual P0, API P1; Spotify, MAL, Letterboxd dan Lighthouse bersyarat. Sinkronisasi memvalidasi payload, deduplikasi per provider/id, mempertahankan perubahan manual, retry terbatas dan log tanpa rahasia.

## Deployment topology (ARC-D04)

```mermaid
flowchart LR
 Git[GitHub] --> Preview[Vercel Preview]
 Git --> Prod[Vercel Production]
 DNS[Vercel DNS] --> Prod
 Preview --> TestDB[(Preview DB)]
 Preview --> TestR2[(Preview bucket)]
 Prod --> DB[(Production Neon)]
 Prod --> R2[(Production R2)]
 Local[Local development] --> DevDB[(Development DB)]
 Local --> DevR2[(Development storage)]
```

REV-05 — Development, Preview dan Production menggunakan database, storage, auth secret dan kredensial terpisah. Development dapat memakai PostgreSQL lokal; nonaktifkan Preview yang tidak dapat diisolasi. Tidak menggunakan resource produksi untuk pengujian atau mengaktifkan layanan berbayar.

REV-02 — Setiap content root yang memerlukan subtype memiliki tepat satu subtype sesuai kind pada akhir setiap transaksi, termasuk Draft. Pembuatan atomik; subtype salah, ganda atau gagal menyebabkan rollback. Validasi kelengkapan publikasi terpisah. Record operasional non-content tidak wajib subtype. Trigger/constraint final Pending Technical Verification.

REV-18/19 — Upload grant hanya untuk staging key. Service menulis final key berbeda; cegah perubahan selama verifikasi/finalize, verifikasi bytes, ukuran, tipe dan hash final object sebelum commit metadata verified. Grant lama tidak dapat menimpa final object. Penggantian membuat objek final baru dan wajib diverifikasi. Commit gagal: objek yatim tidak dapat didistribusikan; cleanup mengikuti OD-04. Conditional write, copy, checksum dan enforcement kredensial R2 Pending Technical Verification.

OD-05 (Policy Approved): restore Trash menjadi Draft dengan visibility sebelumnya; validasi relasi, atribut wajib dan hak distribusi sebelum publikasi ulang manual. Disaster recovery pada environment terisolasi mempertahankan status dan visibility snapshot, menahan distribusi sampai rekonsiliasi privasi/penghapusan dan owner approval; konten meragukan tetap ditahan. Jangan pulihkan sesi lama otomatis. Distribution hold bukan enum Quarantine.

## Error handling, recovery and observability

Error validasi terstruktur, 401/403 untuk akses admin, 404 untuk objek publik tidak tersedia, konflik versi 409, 429 untuk rate limit. Jangan bocorkan stack trace. Gunakan request ID, domain, hasil dan durasi; audit tindakan admin tanpa payload rahasia. Gangguan database menyebabkan operasi gagal jelas, bukan data rekaan. Gangguan R2 tidak membatalkan metadata yang sudah sah; unggahan belum final tetap karantina. Backup lokal terenkripsi, manifest dan hash, restore di lingkungan terisolasi sebelum promosi. Kebijakan status publikasi setelah restore masih terbuka; default proposal karantina tanpa akses publik.

## Risks and limitations

| Risiko | Mitigasi | Gate |
|---|---|---|
| Sesi sebelum TOTP | Pisahkan challenge dan sesi penuh | Negative test P0 |
| Cache lama | No-store data revocable, uji invalidasi | P0 |
| Biaya R2 | Limit ukuran dan operasi, monitor biaya | P0 |
| Kegagalan provider | Fallback manual | P1 |
| Arbitrary code | Origin terpisah, sandbox, CSP dan stop | P2, blokir rilis jika gagal |
| Backlog semantik | Review per modul sebelum finalisasi | DEC-028 |

## Technical Decision Register

Seluruh keputusan di bawah Accepted with Conditions; status verifikasi implementasi Pending Verification. Tidak ada perubahan ID.

| ID | Keputusan | Status |
|---|---|---|
| TECH-01 | TypeScript sebagai bahasa utama | Accepted with Conditions |
| TECH-02 | Next.js App Router dan React | Accepted with Conditions |
| TECH-03 | Tailwind CSS dan shadcn/ui | Accepted with Conditions |
| TECH-04 | PostgreSQL | Accepted with Conditions |
| TECH-05 | Drizzle ORM dan Drizzle Kit | Accepted with Conditions |
| TECH-06 | Better Auth | Accepted with Conditions |
| TECH-07 | Vercel Hobby | Accepted with Conditions |
| TECH-08 | Neon Free | Accepted with Conditions |
| TECH-09 | Cloudflare R2 Standard | Accepted with Conditions |
| TECH-10 | Online Compiler berbasis browser terlebih dahulu | Accepted with Conditions |
| TECH-11 | VS Code, Git, GitHub dan pnpm | Accepted with Conditions |
| TECH-12 | Vitest, Playwright, ESLint dan Lighthouse | Accepted with Conditions |
| TECH-13 | Domain davidatha.my.id melalui Exabytes dan Vercel DNS | Accepted with Conditions |
| TECH-14 | Zero-cost infrastructure dalam kuota gratis, dengan domain sebagai biaya yang telah disetujui | Accepted with Conditions |
| ARCH-01 | Modular Monolith dalam satu aplikasi full-stack Next.js | Accepted with Conditions |
| ARCH-02 | Pengelompokan modul berdasarkan domain produk | Accepted with Conditions |
| ARCH-03 | Shared CMS dan aturan pengelolaan konten bersama | Accepted with Conditions |
| ARCH-04 | Pemisahan database, object storage dan tautan eksternal | Accepted with Conditions |
| ARCH-05 | Otorisasi dan validasi pada server | Accepted with Conditions |
| ARCH-06 | Isolasi Development, Preview dan Production | Accepted with Conditions |
| ARCH-07 | Integrasi eksternal independen dari fitur utama | Accepted with Conditions |
| ARCH-08 | Implementasi bertahap P0, P1 dan P2 | Accepted with Conditions |
| DB-01 | PostgreSQL sebagai database utama | Accepted with Conditions |
| DB-02 | Satu database dengan pengelompokan berdasarkan domain | Accepted with Conditions |
| DB-03 | Normalisasi, relasi dan constraint sesuai kebutuhan | Accepted with Conditions |
| DB-04 | Berkas di R2, metadata dan tautan di PostgreSQL | Accepted with Conditions |
| DB-05 | Aturan publikasi, visibilitas dan Trash yang konsisten | Accepted with Conditions |
| DB-06 | Data lokal pengunjung disimpan di browser | Accepted with Conditions |
| DB-07 | Migrasi database melalui Drizzle | Accepted with Conditions |
| DB-08 | ERD per domain dan Data Dictionary lengkap | Accepted with Conditions |
| MODEL-01 | UML dibuat berdasarkan kebutuhan dan nilai teknis | Accepted with Conditions |
| MODEL-02 | Flowchart memprioritaskan proses kritis | Accepted with Conditions |
| MODEL-03 | Algoritma sederhana, deterministik jika sesuai, dan dapat diuji | Accepted with Conditions |
| MODEL-04 | Mermaid sebagai format utama, Draw.io sebagai pendukung | Accepted with Conditions |
| MODEL-05 | Konsistensi diagram dengan PRD, database dan arsitektur | Accepted with Conditions |
| API-01 | Next.js Server Actions dan Route Handlers sesuai kebutuhan | Accepted with Conditions |
| API-02 | Validasi input dan otorisasi pada server | Accepted with Conditions |
| INT-01 | Sinkronisasi API melalui backend | Accepted with Conditions |
| INT-02 | Fallback manual melalui CMS | Accepted with Conditions |
| INT-03 | Tidak menggunakan API berbayar tanpa persetujuan pemilik | Accepted with Conditions |
| CMP-01 | Browser-based execution terlebih dahulu | Accepted with Conditions |
| CMP-02 | HTML, CSS, JavaScript, Python dan SQL sebagai kandidat awal | Accepted with Conditions |
| CMP-03 | Isolasi runtime dari website dan sesi administrator | Accepted with Conditions |
| SEC-01 | Administrator tunggal dan pengunjung tanpa akun | Accepted with Conditions |
| SEC-02 | 2FA berbasis authenticator sebagai P0 | Accepted with Conditions |
| SEC-03 | Server-side authorization pada seluruh operasi terlindungi | Accepted with Conditions |
| SEC-04 | Privacy by default dan kebijakan Unlisted | Accepted with Conditions |
| SEC-05 | Secure object storage dan pengendalian akses berkas | Accepted with Conditions |
| SEC-06 | Backup dan Restore dasar sejak P0 | Accepted with Conditions |
| SEC-07 | Isolasi runtime compiler | Accepted with Conditions |
| SEC-08 | Security testing sebagai syarat deployment produksi | Accepted with Conditions |

## Requirement traceability

| Feature/FR | Keputusan | Desain | Verifikasi |
|---|---|---|---|
| FEAT-002 / FR-091, FR-092, FR-175 | SEC-02, SEC-03 | Full session setelah TOTP | Login salah, sesi expired |
| FEAT-003 / FR-003 | ARCH-03 | CMS service | Publish tanpa deploy |
| FEAT-015 / FR-015 | DEC-027 | Project minimum | Draf parsial, publish valid |
| FEAT-016 / FR-016 | DEC-026 | Manual repository | API offline |
| FEAT-019 / FR-019 | SEC-04 | Private transcript | Direct URL ditolak |
| FEAT-040 / FR-040, FR-125, FR-191–198 | DEC-029 | FAQ CMS/read | Pencarian tidak bocor |
| FEAT-074 / FR-074 | SEC-06 | Backup manifest | Restore uji |
| FEAT-035 / FR-035 | CMP-03 | Runtime lokal terisolasi | Uji akses origin |

BL-01–04 Partially Resolved pada desain awal saja; gap acceptance criteria, model dan RTM belum ditutup. BL-05–09 Open; lanjut sesuai modul. Pemetaan ini selektif, bukan audit seluruh FR.


## Open Decisions

OD-03/04/05 Policy Approved; technical mechanisms remain Pending Technical Verification. Final library versions, routing bilingual, runtime compiler, prioritas Project Version History/Lighthouse, penempatan FAQ, urutan FAQ, default Featured dan kebijakan bulk masih terbuka. 2FA P0 dan Unlisted sudah diputuskan.

## References

- Phase03 Approved Baseline FAQ: CONTEXT.md, FEATURES.md, DECISIONS.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md.
- Master Prompt Phase 04 dan TECH_STACK.md v0.1.0.
- Keputusan teknis bersyarat; versi dan kompatibilitas runtime belum diuji.

Reconciliation reference: approved OD-01–05 and targeted remediation prompt, 6 Desember 2026. Version references to v0.1.0 above identify original design sources; use reconciled package for current policy. Documentation Fixed / Policy Approved do not mean implemented or tested.

## Rekonsiliasi antarmuka FDA-01–13

Gunakan satu route tree App Router, shared components dan sumber data yang sama. Workspace membungkus konten P0; P2 chrome Site Layout mengganti shell dengan state halaman yang tetap hidup. Content View P2 memproyeksikan daftar yang lolos policy sebelum render. Sidebar admin terpisah dari shell publik.

Token semantik melekat pada root publik. Pilihan tema lokal divalidasi terhadap Light/Dark/System dan diterapkan sebelum paint jika mekanisme kompatibel dengan CSP/hydration. Gunakan media query dan CSS default ketika storage gagal, serta memori halaman untuk pilihan sementara. Reset dibatasi key tema. Logo motion memiliki key terpisah, dan preferensi Site Layout/Content View menunggu P2. Preferensi browser tidak masuk session, DTO admin atau authorization.

Appearance P2 berada pada domain pengaturan. Simpan draf dan aktif secara logis terpisah melalui konfigurasi existing bila memadai. Validasi server FullAdmin dan allowlist preset sebelum commit atomik. Cache publik hanya memuat proyeksi aktif yang aman; invalidasi setelah commit, dengan versi render yang konsisten dan fallback default/versi aktif tervalidasi. Preview memakai konteks admin terisolasi dari cache publik dan CMS. Pakai font self-host berdasarkan lisensi dan anggaran. Periksa solusi CSP, paint, cache dan kompatibilitas pada TASK-059/063. Tidak ada perubahan stack, origin runtime Compiler atau tambahan service.

## Revision History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 5 Desember 2026 | Proposal teknis awal untuk review |
| v0.1.1 | 6 Desember 2026 | REV-02/05/18/19, OD-03/04/05; targeted reconciliation, no runtime tests. |
| v0.1.2 | 6 Desember 2026 | Shared shell dan konfigurasi tampilan pada stack existing. |
