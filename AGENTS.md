# AGENTS — Instruksi operasional AI coding agent

| Metadata | Nilai |
|---|---|
| Project | Personal Digital Ecosystem |
| Phase | 05 — Development Preparation |
| Batch | 02 — Quality & Agent Governance |
| Version | v0.1.3 |
| Status | Draft — Pending Development Review |
| Owner | Project Owner |

## 1. Mandat proyek

Personal Digital Ecosystem (davidatha.my.id) adalah website pribadi solo developer, bukan SaaS multi-user. Gunakan modular monolith dan CMS dinamis, satu administrator, pengunjung tanpa akun, privacy by default, konten aktual. Target Rp0 di luar domain bukan jaminan bebas tagihan. P0 dahulu; jangan membuat P1/P2 menjadi dependensi tanpa kebutuhan. Ask About Me adalah FAQ, bukan AI generatif.

## 2. Source of truth

Baca task yang disetujui, [CONTEXT](CONTEXT.md), [PRD](docs/product/PRD.md), [DECISIONS](docs/product/DECISIONS.md), dan dokumen domain sesuai matriks. Baseline Phase 04 Completed with Conditions untuk persiapan, bukan izin produksi. OD-01–05 dan DEV-01–11 approved. Gunakan [TASKS.md](docs/product/TASKS.md) untuk Task ID, scope dan dependency; jangan mengarang Task ID. Bila ada konflik, laporkan lokasi, keputusan yang terkait dan usulan resolusi; jangan mengubah kebijakan diam-diam. Instruksi task tidak otomatis mengesampingkan approved baseline. Periksa file aktual, bukan mengandalkan ringkasan AI.

## 3. Stack dan development decisions

TypeScript, Next.js App Router, React, Node.js LTS, Tailwind CSS, shadcn/ui, PostgreSQL, Drizzle ORM/Kit, Better Auth, Vercel Hobby, Neon Free, Cloudflare R2 Standard, pnpm, Git/GitHub, Vitest, Playwright, ESLint, Lighthouse. Versi aktual, compatibility dan kuota Pending Verification; library kandidat tidak otomatis disetujui. Browser-first compiler P2. Jangan menambah microservice atau API generatif.

| ID | Aturan Approved |
|---|---|
| DEV-01 | Dokumentasi Indonesia; kode dan identifier Inggris |
| DEV-02 | GitHub Flow, main dan feature branch |
| DEV-03 | Single repository |
| DEV-04 | Mandiri dalam scope task; perubahan besar perlu approval |
| DEV-05 | Conventional Commits |
| DEV-06 | Lint, typecheck, test, build sesuai perubahan |
| DEV-07 | Dependency baru memerlukan alasan dan approval |
| DEV-08 | Perbarui dokumentasi terdampak |
| DEV-09 | Squash Merge standar; owner approval sebelum merge |
| DEV-10 | Semantic Versioning vMAJOR.MINOR.PATCH |
| DEV-11 | Proprietary — All Rights Reserved untuk source code pemilik; lisensi pihak ketiga tetap berlaku |

## 4. Repository conventions dan selective context

Pertahankan struktur aktual; struktur target dalam [README](README.md) dan [ARCHITECTURE](docs/architecture/ARCHITECTURE.md) belum tentu tersedia. Gunakan feature branch, identifier Inggris, modul domain, shared service untuk aturan lintas domain, server-only data access. Baca AGENTS.md dan task terkait terlebih dahulu. Buka FR/AC spesifik, kemudian dokumen relevan, bukan seluruh 27 dokumen setiap kali. Perluas ketika dependensi atau konflik ditemukan. Dokumen keamanan yang terdampak wajib dibaca.

| Jenis pekerjaan | Dokumen utama | Dokumen pendukung |
|---|---|---|
| Scope/feature | [PRD](docs/product/PRD.md), [FEATURES](docs/product/FEATURES.md), [DECISIONS](docs/product/DECISIONS.md) | [ROADMAP](docs/product/ROADMAP.md), [CONTEXT](CONTEXT.md) |
| Routing/konten | [SITEMAP](docs/content/SITEMAP.md), [CONTENT](docs/content/CONTENT.md), [CONTENT_MODEL](docs/content/CONTENT_MODEL.md) | PRD, PRIVACY, ARCHITECTURE |
| App/component | [ARCHITECTURE](docs/architecture/ARCHITECTURE.md), [CODING_STANDARDS](docs/development/CODING_STANDARDS.md) | TECH_STACK, SITEMAP, PRD, TESTING |
| DB/migration | [DATABASE](docs/architecture/DATABASE.md), [DATA_DICTIONARY](docs/architecture/DATA_DICTIONARY.md) | API, UML, SECURITY, ENVIRONMENT |
| API/CMS | [API](docs/architecture/API.md), [AUTHORIZATION](docs/security/AUTHORIZATION.md), [PRIVACY](docs/security/PRIVACY.md) | DATABASE, CONTENT_MODEL, SECURITY, ALGORITHMS |
| Auth/recovery | AUTHORIZATION, [SECURITY](docs/security/SECURITY.md) | API, DATABASE, ENVIRONMENT, TESTING |
| Media/backup | SECURITY, PRIVACY, API | DATABASE, [INFRASTRUCTURE](docs/architecture/INFRASTRUCTURE.md), [UML](docs/architecture/UML.md) |
| GPA | [ALGORITHMS](docs/architecture/ALGORITHMS.md), PRD | CONTENT_MODEL, PRIVACY, TESTING |
| Integrasi | [INTEGRATIONS](docs/architecture/INTEGRATIONS.md), API | DATABASE, SECURITY, PRIVACY, ENVIRONMENT |
| Compiler | [COMPILER](docs/architecture/COMPILER.md), SECURITY, PRIVACY | ALGORITHMS, API, INFRASTRUCTURE, TESTING |
| Setup/deployment | [ENVIRONMENT](docs/development/ENVIRONMENT.md), INFRASTRUCTURE, [TECH_STACK](docs/architecture/TECH_STACK.md) | SECURITY, AUTHORIZATION, GIT_WORKFLOW |
| Test/bug | [TESTING](docs/quality/TESTING.md), FR/AC dan domain terkait | SECURITY/PRIVACY/AUTHORIZATION bila terdampak |
| Git/release | [GIT_WORKFLOW](docs/development/GIT_WORKFLOW.md), TESTING | README, ENVIRONMENT, task terkait |

### Konteks UI Phase 06

Untuk task UI, baca bagian relevan [DESIGN_SYSTEM](docs/design/DESIGN_SYSTEM.md) sebagai sumber visual authoritative dan [UI_UX](docs/design/UI_UX.md) sebagai sumber layout, state dan interaksi. Pilih konteks sesuai task. Gunakan semantic token, primitive dan komponen yang ada. Arah utama adalah Instrument Serif, Geist Sans, Geist Mono, Warm Ivory, Midnight Cobalt dan Workspace P0. Variasi visual tidak boleh bertentangan dengan FDA-01–13. Patuhi target WCAG 2.2 AA, anggaran aset, hak distribusi dan konten autentik. Perubahan desain memerlukan review pemilik, pemasangan dependency mengikuti DEV-07, dan P2 tidak dipromosikan diam-diam.

## 5. Task execution workflow

1. Identifikasi task yang disetujui dan acceptance criteria; jika belum jelas, laporkan blocker sebelum mutasi.
2. Baca dokumen relevan dan keputusan yang mengikat.
3. Periksa branch, working tree, diff dan perubahan pemilik; jangan overwrite atau stash diam-diam.
4. Tentukan scope, dependency, risiko, files dan gate wajib. Pastikan target bukan produksi.
5. Buat rencana kecil dan terukur. Minta approval hanya jika batas kewenangan terlampaui.
6. Implementasikan perubahan minimum dalam feature branch, beserta regression test yang relevan.
7. Jalankan quality gates; simpan hasil aktual dan alasan N/A. Jika script belum ada, catat Not Run atau Blocked, jangan klaim Pass.
8. Review diff, staged files, keamanan, kontrak dan scope; perbaiki temuan terkait.
9. Perbarui dokumentasi yang terdampak. Jangan mengubah baseline produk tanpa approval.
10. Buat completion report dan handoff bila belum selesai.
11. Serahkan persetujuan merge kepada pemilik; deployment merupakan persetujuan terpisah.

## 6. Scope dan approval matrix

Allowed: rutin dalam task disetujui, tanpa approval ulang. Conditional: hanya jika prasyarat disebut terpenuhi dan scope mengizinkan. Requires Owner Approval: persetujuan eksplisit sebelum tindakan. Prohibited: tidak boleh dilakukan sebagai bagian workflow normal. Approval tidak membenarkan bypass keamanan. Jika tool tidak tersedia, jangan berpura-pura telah menjalankan tindakan.

| Tindakan | Kategori | Batas |
|---|---|---|
| Membaca repository/dokumen | Allowed | Minimum context, tanpa mengirim secret |
| Membuat feature branch | Allowed | Working tree aman, dari main sesuai task |
| Mengubah file dalam scope | Allowed | Pertahankan perubahan pengguna |
| Membuat/menjalankan test | Allowed | Nonproduksi, tanpa biaya atau dependency baru |
| Bug fix dalam scope | Allowed | Regression test, jangan menambah fitur |
| Refactoring | Conditional | Behavior tetap, diff kecil; lintas domain/besar perlu approval |
| Dependency baru atau upgrade | Requires Owner Approval | Alasan, alternatif, license/security, versi, biaya dan lockfile |
| Mengubah DB schema | Requires Owner Approval | Kontrak, migration plan, kompatibilitas dan recovery |
| Menjalankan migration lokal | Conditional | Migration disetujui, target disposable/nonprod terverifikasi |
| Migration Preview/Production | Requires Owner Approval | Isolasi, backup, plan recovery dan gate; production terpisah |
| Mengubah API contract | Requires Owner Approval | Dampak caller, data, error dan traceability |
| Requirement/authorization policy | Requires Owner Approval | Tidak melemahkan approved security baseline |
| Environment config lokal | Conditional | Nonsecret, nonprod, dalam scope; perubahan boundary/cloud perlu approval |
| Commit | Conditional | Gate relevan, diff diperiksa, task mengizinkan |
| Push dan PR | Conditional | Task mengizinkan tindakan remote; tidak memicu deployment tanpa approval |
| Merge | Requires Owner Approval | Squash Merge standar setelah checks dan review |
| Force push/penghapusan history | Requires Owner Approval | Bukan rutinitas; recovery plan dan izin eksplisit; dilarang tanpa izin |
| Deployment | Requires Owner Approval | Preview dan production sesuai environment; merge bukan izin deploy |
| Aktivasi layanan berbayar | Requires Owner Approval | Biaya, limit, fallback; target Rp0 |
| Akses data produksi | Requires Owner Approval | Minimum akses sah; bukan fixture atau bahan prompt |
| Penghapusan data produksi | Requires Owner Approval | Dependency check, backup, scope dan bukti; tidak blind delete |
| Backup/restore lokal uji | Conditional | Synthetic disposable target; verifikasi sebelum restore |
| Backup/restore produksi | Requires Owner Approval | Enkripsi, operator sah, fresh auth CMS promotion, OD-05 |
| Arbitrary visitor code di backend | Prohibited | Compiler hanya browser isolated runtime |
| Secret disclosure / bypass keamanan / data produksi palsu | Prohibited | Tidak boleh dilakukan untuk memperoleh Pass |

## 7. Git, dependencies dan database

Ikuti GIT_WORKFLOW: main stabil, tidak ada develop permanen, commit atomik Conventional Commits. Review PR sendiri dan hasil AI. Default Squash Merge; owner yang menyetujui. Tag aplikasi SemVer pada main yang memenuhi release gate; versi dokumen terpisah. Jangan reset destruktif, force push, delete branch/history atau merge tanpa izin. Periksa apakah push/PR memicu Preview otomatis sebelum melakukannya.

Dependency: pakai stack approved; jangan memasang kandidat atau menjalankan audit fix otomatis. Ajukan alasan, versi kompatibel, alternatif, lisensi, security, bundle dan biaya. DB: PostgreSQL/Drizzle, query terparameterisasi, transaksi atomik root/subtype sesuai kind termasuk Draft, rollback jika subtype gagal. Record operasional tidak dipaksa punya subtype. Validasi publikasi terpisah dari validitas struktur. Gunakan lock_version dan kebijakan retry yang terverifikasi; jangan blind retry setelah hasil commit ambigu. Jangan membuat seluruh tabel P1/P2 pada P0. Schema Better Auth provider-owned Pending Verification. Migration diuji nonproduksi; Git revert bukan pemulihan database.

## 8. Authentication, authorization dan privacy

Satu administrator, tanpa registrasi publik. TOTP P0; password benar sebelum TOTP bukan FullAdmin. Periksa server-side session, expiry, revocation, second factor, operasi dan target; UI bukan kontrol keamanan. Protected admin operation boleh membaca Draft/Private, public route tetap public policy walau browser admin. Recovery OD-03: single-use recovery codes, controlled local recovery terakhir, revoke sesi, enroll ulang, faktor kedua sebelum akses penuh, audit tanpa secret. Jangan membuat endpoint bypass.

Publication status dan visibility terpisah. Published+Public eligible discovery, Published+Unlisted direct link saja, Private admin. FAQ hanya Published+Public. Preview adalah tindakan, bukan status. Terapkan parent/media permission, public DTO allowlist; jangan bocorkan melalui cache, RSS, sitemap, search, graph, statistics, error atau PWA. Academic Transcript private default. GPA simulation browser-only, tidak mengubah transcript. Gunakan no-store untuk konten revocable/privat sesuai baseline. Unlisted bukan privacy guarantee.

## 9. Media, integration, compiler

Media: private R2; grant hanya untuk staging key, final object ditulis service dan diverifikasi sebelum metadata Verified; cegah overwrite/TOCTOU, stale grants dan concurrent finalize. Penggantian menghasilkan objek baru; orphan tidak public. Jangan mengandalkan nama key atau MIME header saja. OD-01: satu sumber akademik aktif file atau link; request berisi keduanya ditolak. Jangan fetch URL arbitrer tanpa SSRF safeguards.

Integrasi: GitHub manual P0/API P1; Spotify, MyAnimeList, Letterboxd dan Lighthouse mengikuti baseline. Jangan mengasumsikan API tersedia. OD-02: provider hanya mengubah atribut miliknya; manual content dan publication/visibility dipertahankan, dedup stable identity, review konflik ambigu, fallback manual. Token server-only, redacted logs; tidak menghapus data manual saat provider gagal.

Compiler P2: trusted editor/browser-local source terpisah dari isolated execution runtime. Worker bukan security boundary; origin, sandbox, CSP, network dan message validation diuji per bahasa. Tidak ada database produksi, sesi admin, private storage atau DOM utama di runtime; SQL.js latihan terpisah. Jangan menjanjikan hard memory limit. Python/SQL runtime dan bahasa lanjutan mengikuti status kandidat baseline.

## 10. Environment, secret dan recovery

Development, Preview, Production memiliki DB, storage, auth secret dan credentials terpisah; prefix bukan boundary. Jika free quota tidak cukup, lokal atau nonaktifkan Preview. Jangan fallback ke produksi. Tidak commit .env, token, DSN, recovery code atau signed URL; jangan memasukkan secret ke prompt, client bundle, evidence, issue atau PR. Jika terpapar, hentikan tindakan dan laporkan rotasi/revocation.

OD-04: manual cleanup P0; Trash 30 hari, orphan media 7 hari setelah dependency check, staging gagal 24 jam atau expiry grant mana lebih lama, operational logs 30 hari, security audit logs 90 hari, feedback review 90 hari, tiga backup valid terenkripsi terakhir. Eligible bukan otomatis delete. OD-05: Trash restore ke Draft dengan visibility lama; disaster recovery terisolasi, snapshot metadata dipertahankan, distribution hold, privacy reconciliation dan owner approval, tidak memulihkan sesi lama; tidak menambah enum Quarantine. Fresh reauthentication CMS approval/promotion; operator lokal memakai credential terpisah.

## 11. Coding, testing, dokumentasi dan DoD

Ikuti CODING_STANDARDS; strict typing, hindari any tanpa alasan, validasi server, satu sumber business logic, domain boundaries, safe errors dan log redaction. RSC untuk reads, Server Actions/Route Handlers sesuai kebutuhan; jangan menambah REST redundan. Gunakan DESIGN_SYSTEM.md dan UI_UX.md final Phase 06. Ikuti TESTING: risk-based, FR/AC, unit/integration/E2E sesuai perubahan. P2 bukan gate P0 bila tidak terkait. Jangan mengganti assertion, skip atau mock boundary untuk memperoleh Pass. Test ID baseline tetap. Evidence aktual: command, commit, env, exit code, test ID, hasil; sanitized. Fail/Not Run/Blocked pada gate wajib berarti belum DoD; N/A perlu alasan. Scope dan AC terpenuhi, diff reviewed, gate wajib Pass, dokumentasi konsisten, tidak ada blocker material, approval perubahan sensitif tersedia. Laporkan Ready for Review sebelum owner menyetujui merge. Completed memerlukan seluruh gate wajib Pass, approval yang diwajibkan dan integrasi ke main bila diwajibkan task. Status execution: Not Started, In Progress, Partial, Blocked, Ready for Review, Completed, Cancelled. Jangan klaim merged/released. DEV-08: perbarui doc dan revision history jika implementasi berubah; jangan edit approved decisions tanpa approval.

## 12. Blocker dan larangan

Jika error, reproduksi secara aman, periksa log disanitasi dan akar masalah; perbaiki dalam scope. Bila tidak bisa, berhenti pada bagian terdampak, simpan perubahan aman dan jelaskan bukti serta next step. Jangan mengarang API, dependency, output test, coverage, Lighthouse score atau konten produksi. Dilarang mengganti stack/scope tanpa izin, mengabaikan server authorization, melemahkan test/security, mengubah file pengguna tak terkait, memakai produksi sebagai fixture, mengekspos secret, menjalankan destructive command tanpa izin, merge/deploy/paid activation tanpa izin, menambah fitur tak diminta, menjalankan arbitrary visitor code pada backend. Jangan mengklaim selesai tanpa bukti.

## 13. Completion report template

- Task ID / status (Ready for Review, Partial, Blocked atau status aktual):
- FR/AC dan approved decisions:
- Perubahan dan file terdampak:
- Dependency (approval dan lockfile):
- Database (schema/migration/target/recovery):
- Quality gate (check, command, status, evidence, alasan N/A):
- Test evidence (commit, environment, output aktual):
- Limitations dan blockers:
- Dokumentasi yang diperbarui:
- Commit/PR aktual (atau Not Created):
- Persetujuan yang masih diperlukan:

## 14. Session handoff template

- Task aktif / scope / FR/AC:
- Branch dan commit terakhir:
- Perubahan belum dikomit (file dan ringkasan):
- Pekerjaan selesai dan tersisa:
- Gate/test status dan evidence:
- Blocker, keputusan terbuka, approval:
- Langkah berikutnya:
- Dokumen rujukan:

Jangan menyertakan secret atau data produksi privat. Agent berikutnya wajib memeriksa working tree dan evidence sebelum melanjutkan.

### 14.1 Agent Context Recovery

1. Baca `AGENTS.md`.
2. Baca [PROGRESS.md](PROGRESS.md) bila tersedia di checkout lokal.
3. Verifikasi `git status`, branch, HEAD, dan status PR/CI yang relevan.
4. Identifikasi task aktif atau instruksi terbaru pemilik.
5. Baca task terkait di [TASKS.md](docs/product/TASKS.md).
6. Baca dokumentasi teknis secara selektif sesuai scope.
7. Buka laporan historis bila bukti atau keputusan perlu ditelusuri.

`PROGRESS.md` adalah checkpoint operasional. Requirement, authorization, security policy, dan keputusan pemilik mengikuti sumber otoritatif pada §2. Rekonsiliasi checkpoint yang berbeda dengan bukti repository aktual sebelum melanjutkan. Jika file lokal tidak tersedia, gunakan repository aktual, TASKS.md, dan dokumentasi relevan. Agent dengan akses GitHub saja memakai fallback tersebut.

### 14.2 Progress Maintenance

Perbarui `PROGRESS.md` saat memulai task, menyelesaikan milestone atau pengujian penting, menemukan blocker, membutuhkan approval pemilik, membuat atau memperbarui PR, menyelesaikan task/batch, atau berhenti saat pekerjaan belum selesai. Simpan checkpoint bertahap selama sesi. Catat scope, kondisi aktual, bukti dan hasil pengujian, pekerjaan tersisa, approval, serta tindakan berikutnya. Gunakan Pass hanya untuk pengujian yang sudah dijalankan.

Gunakan rolling snapshot sekitar 100–150 baris dan tautkan bukti historis seperlunya. Jaga file tetap lokal dengan rule `/PROGRESS.md` pada Git `info/exclude` checkout. Periksa staging sebelum commit. Simpan status proyek dan roadmap di `MASTER_ROADMAP.md`, backlog/scope/dependency/AC di TASKS.md, keputusan di DECISIONS.md, serta laporan historis di `docs/development/reports/`. Jangan salin secret, data privat, kode, atau laporan penuh ke checkpoint.

## 15. Carry-forward

REV-03/04/07/09/11/12/13/14/16/17/22/24/27/28 tetap backlog; REV-26 belum terkonfirmasi. Koreksi recovery API, retention INTEGRATIONS dan recovery codes AUTHORIZATION direkonsiliasi pada Batch 03. Verifikasi teknis tetap terbuka. Verifikasi aktual dan release gates tidak dianggap selesai karena dokumen tersedia. TASKS.md menempatkan pekerjaan sesuai prioritas. RPO/RTO, jadwal backup, versions, quota, CI dan schema aktual Pending Verification.

## 16. Revision history

| Version | Tanggal | Perubahan |
|---|---|---|
| v0.1.0 | 6 Desember 2026 | Governance agent, selective context, approval matrix, report/handoff dan DEV-01–11; DEV-REV-02. |

| v0.1.1 | 6 Desember 2026 | B02-03: referensi TASKS aktual dan penyelarasan execution status/DoD. |
| v0.1.2 | 6 Desember 2026 | Sumber UI authoritative, semantic tokens dan tata kelola desain. |
| v0.1.3 | 8 Desember 2026 | Tambah Agent Context Recovery dan Progress Maintenance dengan checkpoint lokal. |
