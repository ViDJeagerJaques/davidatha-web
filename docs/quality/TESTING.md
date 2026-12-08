# Testing Strategy

| Metadata | Nilai |
|---|---|
| Project | Personal Digital Ecosystem |
| Phase | 05 — Development Preparation |
| Batch | 02 — Quality & Agent Governance |
| Version | v0.1.6 |
| Status | Draft — Pending Development Review |
| Owner | Project Owner |

## 1. Tujuan dan scope

Strategi pengujian untuk solo developer davidatha.my.id: membuktikan acceptance criteria, melindungi data, mendeteksi regresi, dan memberi bukti release yang dapat direproduksi. Ini adalah rancangan, bukan hasil pengujian. DEV-01–11 berlaku. Prioritas mengikuti PRD; P1/P2 tidak menjadi penghambat P0 kecuali perubahan menyentuh fondasi yang sama. Tidak ada target coverage global yang ditetapkan tanpa dasar risiko.

## 2. Referensi dan kebijakan

Sumber: [PRD](../product/PRD.md), [DECISIONS](../product/DECISIONS.md), [ROADMAP](../product/ROADMAP.md), [TECH_STACK](../architecture/TECH_STACK.md), [ARCHITECTURE](../architecture/ARCHITECTURE.md), [DATABASE](../architecture/DATABASE.md), [DATA_DICTIONARY](../architecture/DATA_DICTIONARY.md), [API](../architecture/API.md), [ALGORITHMS](../architecture/ALGORITHMS.md), [UML](../architecture/UML.md), [INTEGRATIONS](../architecture/INTEGRATIONS.md), [COMPILER](../architecture/COMPILER.md), [SECURITY](../security/SECURITY.md), [AUTHORIZATION](../security/AUTHORIZATION.md), [PRIVACY](../security/PRIVACY.md), [INFRASTRUCTURE](../architecture/INFRASTRUCTURE.md), [ENVIRONMENT](../development/ENVIRONMENT.md), [CODING_STANDARDS](../development/CODING_STANDARDS.md), [GIT_WORKFLOW](../development/GIT_WORKFLOW.md), [AGENTS](../../AGENTS.md). Gunakan versi baseline rekonsiliasi terbaru. Jika aturan bertentangan, hentikan bagian terdampak dan minta resolusi, bukan memilih diam-diam.

## 3. Risk-based testing dan pyramid

| Risiko | Fokus | Lapisan utama |
|---|---|---|
| Tinggi | MFA, akses privat, transaksi, upload final, restore, isolasi | Unit + integration nyata + E2E negatif |
| Sedang | CMS, relasi, provider fallback, GPA | Unit + integration; E2E alur inti |
| Rendah | Presentasi, copy, navigasi | Smoke dan pemeriksaan manual |

Banyak unit test cepat, integration terfokus pada boundary, sedikit E2E alur kritis. Tambahkan regresi untuk setiap bug material. Pilih berdasarkan perilaku, bukan jumlah test. Security gate tidak dapat digantikan oleh coverage.

## 4. Metode pengujian

| Jenis | Strategi dan bukti |
|---|---|
| Unit — Vitest | Arrange/act/assert; fungsi murni, validasi per domain, filter akses, algoritma, batas numerik dan input kosong. Uji output yang diharapkan secara independen. |
| Integration | Jalankan service/repository terhadap PostgreSQL disposable; uji constraint, transaksi, concurrent update, rollback dan side effect. Jangan mock boundary yang sedang dibuktikan. |
| API dan Server Actions | Uji kontrak OP aktual: input tidak valid, session parsial, izin, DTO allowlist, status/error, lockVersion, retry dan hasil commit yang ambigu. Jangan membuat REST tambahan demi test. |
| E2E — Playwright | Login/TOTP, protected CMS, publikasi proyek, akses pengunjung, logout; gunakan browser context terpisah. Uji reload, back, direct URL, session expired dan error UI. |
| Security/privacy | Negative test ID sumber di bagian 7; tidak ada bypass melalui direct action atau resource ID. Uji public route tetap public meski admin login. |
| CMS | Draft/Published/Scheduled/Archived/Trash dan Public/Unlisted/Private diuji terpisah; preview bukan status. Validasi publish berbeda dari struktur Draft. |
| Media | Staging grant, actual bytes, MIME/size, final key, hash, akses privat, concurrent finalize, orphan cleanup; verifikasi R2 aktual sebelum rilis. |
| External integration | Mock timeout, 429, 401, malformed data, partial sync; dedup stable identity, manual fallback, ownership OD-02. Uji provider nyata hanya saat disetujui dan kuota terverifikasi. |
| GPA | Unit fixtures sintetis ALG-001–005; IPS/IPK, target tidak mungkin, retake, SKS nol, nilai invalid, precision; local-only dan reset. Aturan kampus Pending Verification. |
| Compiler | P2 per bahasa: runtime terisolasi, CSP, message validation, stale run, stop/reset, output cap, timeout dan network denial. Tidak mengklaim hard memory cap. |
| Backup/recovery | Backup terenkripsi dan manifest; corrupt/missing object ditolak; restore terisolasi, distribution hold, rekonsiliasi privacy, fresh auth untuk CMS approval/promotion; sesi lama tidak dipulihkan. |
| Accessibility | Keyboard, focus, label, accessible name, error association, contrast, zoom dan screen-reader spot check; tooling tambahan memerlukan persetujuan. |
| Responsive/browser | Uji viewport mobile/desktop, overflow, keyboard/touch; Playwright Chromium/Firefox/WebKit sesuai kompatibilitas yang diverifikasi; perangkat nyata untuk fitur WASM bila tersedia. |
| Performance — Lighthouse | Rekam URL, commit, browser, device profile, throttling, tanggal, hasil mentah; bandingkan konfigurasi setara. Tidak mengarang skor atau menetapkan target baru. |
| Regression/smoke | Ulangi alur yang terdampak dan smoke public/admin setelah merge atau release yang disetujui. Cek akses privat dan error startup. |

## 5. Environment, fixtures dan mocking

Gunakan Development lokal/disposable dan Preview terisolasi jika layak. Database, bucket, auth secret dan kredensial tidak boleh menunjuk produksi. Prefix biasa bukan security boundary. Jika isolasi gagal, gunakan resource lokal atau nonaktifkan Preview. Tes destruktif hanya pada target disposable yang diperiksa. Data sintetis mencakup root/subtype, user uji, semua kombinasi status/visibility, relasi private, media valid/rusak, token dummy, dan snapshot uji. Tidak menggunakan transkrip, token, akun atau backup produksi. Seed deterministic; bersihkan fixture dalam teardown dengan pemeriksaan target. Gunakan clock terkontrol untuk expiry dan retry; mock provider dan jaringan; jangan mock authorization pada test yang membuktikan authorization. Test kontrak provider nyata dilakukan terpisah, tidak memakai API berbayar tanpa persetujuan.

## 6. Identifikasi dan traceability

ID asli ST, AZT, PVT dipertahankan; ID baru menggunakan QA-xxx. Setiap case memuat Task ID (setelah tersedia), FR/AC aktual dari PRD, decision/operation/algorithm jika relevan, priority, precondition, input sintetis, steps, expected result, actual result, environment, commit, evidence, status, dan defect ID. Jangan menebak FR/AC; jika sumber belum memadai catat mapping Pending Verification. Referensi asli di bawah dipertahankan termasuk yang perlu rekonsiliasi (misalnya ARCH-06); bukan klaim semantic coverage lengkap.

## 7. Register pengujian baseline (salinan ID dan skenario aktual)

### SECURITY

| ID | Scenario | Expected | Status |
|---|---|---|---|
| ST-01 | Login salah/berulang | Generic failure, throttled, no full session | Not Run |
| ST-02 | Valid password tanpa TOTP, akses OP-020/025 | Denied, no draft or mutation | Not Run |
| ST-03 | Recovery code dipakai ulang atau reset password saja | Denied, no MFA bypass | Not Run |
| ST-04 | Direct URL draft/private dan admin session penuh | Public deny; protected admin read allow | Not Run |
| ST-05 | Input search/filter tidak sah | Rejected atau diperlakukan literal, DB tidak berubah | Not Run |
| ST-06 | Konten dengan markup aktif | Tidak mengeksekusi script | Not Run |
| ST-07 | Cross-origin publish action | Ditolak tanpa perubahan | Not Run |
| ST-08 | Metadata fetch menuju alamat nonpublic/redirect | Ditolak | Not Run |
| ST-09 | Upload MIME palsu, oversize, finalize gagal | Tidak tersedia publik | Not Run |
| ST-10 | Private media dan grant kedaluwarsa | Akses baru ditolak, expiry sesuai kebijakan | Not Run |
| ST-11 | Inspect build/log/DTO | Tidak ada secret | Not Run |
| ST-12 | Dependency scan | Temuan kritis diselesaikan sebelum release | Not Run |
| ST-13 | Kiriman invalid atau spam | Tidak terpublikasi, throttling | Not Run |
| ST-14 | Public menjadi Private | Search/RSS/sitemap/graph/cache terkendali tidak menyajikan konten | Not Run |
| ST-15 | Runtime mencoba DOM/cookie/network utama | Ditolak, timeout/stop memulihkan UI bila browser responsif | Not Run |
| ST-16 | Root/subtype mismatch atau stale lockVersion | Rollback atau conflict | Pass untuk subset TASK-016 pada PostgreSQL disposable. |
| ST-17 | Preview memakai production credential | Startup/deployment ditolak | Not Run |
| ST-18 | Restore backup rusak atau privat | Rusak ditolak, privat tidak menjadi public | Not Run |
| ST-19 | Expired/revoked/logout session | Protected read/write ditolak | Not Run |
| ST-20 | FAQ Draft/Unlisted/Private melalui search dan detail | Tidak ada question/answer leak | Not Run |

### AUTHORIZATION

| ID | Scenario | Expected | References | Status |
|---|---|---|---|---|
| AZT-01 | Public registration through auth provider | No account created | SEC-01, FR-093 | Not Run |
| AZT-02 | Invalid password | Generic failure, no session | FR-092 / AC-092 | Not Run |
| AZT-03 | Correct password before TOTP accesses admin list | Deny, no draft DTO | FR-093 / AC-093, SEC-02 | Not Run |
| AZT-04 | Replay expired challenge or OTP | No new full session | SEC-02 | Not Run |
| AZT-05 | Valid full admin reads Draft through OP-021 | Allow protected read; public OP-002 denies | FR-097, FR-098, FR-177 | Not Run |
| AZT-06 | Expired/revoked cookie calls publish | No mutation | FR-094 / AC-094, FR-095 / AC-095 | Not Run |
| AZT-07 | Forged admin flag or kind mismatch | Deny / validation error | FR-093, FR-004 | Not Run |
| AZT-08 | Cross-origin mutation with cookie | Reject | SEC-03 | Not Run |
| AZT-09 | Private media ID or arbitrary object key | No content or grant | FR-176 / AC-176 | Not Run |
| AZT-10 | Published Unlisted FAQ accessed directly | Deny | FR-125 / AC-125 | Not Run |
| AZT-11 | Password reset without second factor | No full session | SEC-02, FR-175 | Not Run |
| AZT-12 | Recovery code replay | Deny | SEC-02 | Not Run |
| AZT-13 | Preview with production credentials | Reject deployment/startup | ARCH-06 | Not Run |
| AZT-14 | Anonymous approve restore or integration sync | Deny | FR-131, FR-180 | Not Run |
| AZT-15 | Restore private record | No public distribution | FR-131, FR-178 | Not Run |

### PRIVACY

| ID | Scenario | Expected | References | Status |
|---|---|---|---|---|
| PVT-01 | Direct Draft slug without session | No content or metadata | FR-177 / AC-177 | Not Run |
| PVT-02 | FullAdmin protected preview of Draft | Allowed, no status mutation or public cache | FR-098 / AC-098 | Not Run |
| PVT-03 | Published Unlisted in search and RSS | Excluded; permitted direct detail only | SEC-04, FR-178 | Not Run |
| PVT-04 | FAQ Published Unlisted or Private | No public list/search/open | FR-125, FR-191, FR-192 | Not Run |
| PVT-05 | Public parent with private media | No public file/grant | FR-176, FR-186 | Not Run |
| PVT-06 | Public to Private transition | Controlled API/cache/search/RSS/sitemap/graph/stat entries withdrawn | FR-178 / AC-178 | Not Run |
| PVT-07 | Offline PWA then reconnect after revoke | Controlled cached copy not offered once update received | FR-179 / AC-179 | Not Run |
| PVT-08 | Approved guestbook has private contact | Public DTO excludes contact | FR-183 / AC-183 | Not Run |
| PVT-09 | Delete approved guestbook | No longer delivered publicly | FR-184 / AC-184 | Not Run |
| PVT-10 | GPA simulation and reload/reset | Local only; transcript unchanged | FR-182 / AC-182 | Not Run |
| PVT-11 | New transcript linked to public course | Private default and no graph/search leak | FR-185 / AC-185 | Not Run |
| PVT-12 | Resource lacks distribution permission | File withheld; eligible metadata/link separate | FR-186 / AC-186 | Not Run |
| PVT-13 | Integration credentials in logs/public output | No credential leak | FR-180 / AC-180 | Not Run |
| PVT-14 | Restore private records and old derived cache | No accidental public access | FR-131, FR-178 | Not Run |
| PVT-15 | Preview with production DB/storage credentials | Reject configuration | ARCH-06 | Not Run |
| PVT-16 | Compiler source and stdin inspection | No backend transfer or telemetry | CMP-03, FR-035 | Not Run |
| PVT-17 | Root/subtype mismatch and private relation edge | No disclosure; integrity failure handled | FR-004, FR-178 | Not Run |
| PVT-18 | Expired or revoked media grant | No new grant; expiry limitations documented | FR-176, SEC-05 | Not Run |

## 8. Tambahan critical test cases (Planned)

| ID | Prioritas | Skenario | Expected | Ref | Status |
|---|---|---|---|---|---|
| QA-001 | P0 | Root tanpa subtype / subtype salah / dua subtype | Commit ditolak termasuk Draft; rollback seluruh transaksi | REV-02, ST-16 | Pass untuk subset TASK-016 pada PostgreSQL disposable. |
| QA-002 | P0 | Create draft commit sukses tetapi response hilang, retry | Tidak ada duplikasi atau blind retry; hasil dapat diperiksa | REV-12, OP-022 | Pass untuk subset Project teks pada PostgreSQL disposable. |
| QA-003 | P0 | Update dengan lockVersion lama | Conflict, data baru tetap utuh | OP-023, ST-16 | Not Run |
| QA-004 | P0 | Upload grant lama setelah finalize | Final bytes tidak berubah | REV-27 | Not Run |
| QA-005 | P0 | Staging berubah setelah inspection | Hanya final bytes terverifikasi boleh disajikan | REV-27 | Not Run |
| QA-006 | P0 | Concurrent finalize | Satu commit sah; tidak ada unverified delivery | REV-27 | Not Run |
| QA-007 | P0 | DB commit gagal setelah final object dibuat | Orphan tidak dapat diakses publik | REV-27 | Not Run |
| QA-008 | P0 | Media published diganti | Objek baru diverifikasi sebelum distribusi | REV-27 | Not Run |
| QA-009 | P0 | Controlled local recovery | Tidak ada admin kedua; revoke sesi, enroll ulang, MFA sebelum FullAdmin | OD-03 | Not Run |
| QA-010 | P0 | Trash restore | Draft, visibility tetap, tidak auto publish | OD-05 | Pass untuk Project teks pada PostgreSQL disposable. |
| QA-011 | P0 | Backup lebih lama dari perubahan Public ke Private | Distribution hold sampai rekonsiliasi/approval; tidak ada sesi lama | OD-05, REV-29 | Not Run |
| QA-012 | P0 | Dua instance rate limiter | Counter konsisten dan sensitive action gagal aman | REV-24 | Not Run |
| QA-013 | P1 | Academic resource file dan URL bersamaan | Validation error; tidak memilih otomatis | OD-01 | Not Run |
| QA-014 | P1 | Repo rename dan provider gagal | Stable identity, manual data tidak tertimpa, visibility tetap | OD-02, REV-13 | Not Run |
| QA-015 | P1 | IPS 28/8; target IPK (3.6*12-28)/4 | 3.5 dan 3.8; data lokal saja | ALG-001/003, FR-162/165/182 | Not Run |
| QA-016 | P2 | Runtime lama mengirim hasil setelah reset | Pesan ditolak; channel/source/origin/runId sah saja | REV-28 | Not Run |
| QA-017 | P2 | Runtime mencoba akses storage utama atau backend | Tidak memperoleh data atau sesi; tidak ada arbitrary backend execution | SEC-07, CMP-03 | Not Run |
| QA-018 | P0 | Preview credential dapat membaca/menulis dev/prod storage | Ditolak; isolasi harus terbukti | REV-05, ST-17 | Not Run |
| QA-019 | P2 | FAQ Published Unlisted dan Public | Unlisted ditolak di semua kanal; Public eligible | DEC-029, FR-125/191/192 | Not Run |

### Phase 06 — kasus tambahan

| Test ID | Prioritas | Skenario | Hasil yang diharapkan | Referensi | Status |
|---|---|---|---|---|---|
| QA-020 | P0 | Workspace desktop/mobile dan keyboard | URL dan tujuh menu tetap; main/footer/fokus dapat dijangkau | FR-001/006; TASK-024 | Not Run |
| QA-021 | P0 | Light/Dark/System dan perubahan OS | Tema dan token tepat; tanpa sinyal OS gunakan Light | AC-049; TASK-059 | Pass pada Chromium |
| QA-022 | P0 | First paint, CSP dan hydration cold/warm | Preferensi valid dipakai sebelum paint jika tersedia; tidak ada flash teramati atau hydration mismatch pada skenario rilis | AC-049/199; TASK-059 | Pass pada uji startup terisolasi dan hydration lokal. Verifikasi rilis masih terbuka. |
| QA-023 | P0 | Reload, reset, storage disabled dan enum invalid | Tema tetap setelah reload normal. Reset hanya key tema. Fallback/temporary state aman | AC-199/200; TASK-059 | Pass pada Chromium |
| QA-024 | P0 | Timer logo, stop, reload, reduced motion, fokus dan tab hidden | Awal putaran berjarak 10 detik, durasi 1,5 detik, stabil. Semua interupsi bekerja; fallback tidak dianggap Pass untuk fitur motion | AC-201; TASK-061 | Not Run |
| QA-025 | P0 | SVG asli hasil tracing dan favicon | Siluet, kontras penerapan, ukuran kecil, hak dan approval diperiksa | AC-202; TASK-060 | Pass. [Bukti Batch 05](../design/DESIGN_FOUNDATION_IMPLEMENTATION.md#task-060--aset-dan-persetujuan) |
| QA-026 | P0 | Picker invalid, penautan dan kegagalan penggantian | Unverified/private tanpa izin ditolak, staging tidak dipublikasi, referensi sah lama aman | AC-206; TASK-020/021 | Not Run |
| QA-027 | P2 | Ganti dan reset tiga shell dari halaman biasa dan utilitas | URL/context/fokus tetap sejauh mungkin; input, editor, akses tidak berubah | AC-203; TASK-062 | Not Run |
| QA-028 | P2 | Content View dengan filter, sort, halaman, reset | Dataset dan eligibility identik, hanya mode kompatibel yang muncul | AC-048; TASK-051 | Not Run |
| QA-029 | P2 | Preset invalid, preview, unauthorized, draft/apply/reset dan cache | Validasi server, preview private/no-store, live config atomik/audit, reset aman dan CMS tetap | AC-204/205; TASK-063 | Not Run |
| QA-030 | P0 | WCAG AA manual+otomatis, regresi visual dan budget cold-cache | Keyboard, screen reader, autentikasi, reflow dan forced colors diuji; screenshot terkontrol dan payload KiB aktual dicatat terhadap target | NFR-003/004/005; TASK-028 | Not Run |
| QA-031 | P0 | TOTP, sesi parsial, replay recovery code dan Trash restore | Akses partial ditolak; kode sekali pakai; Draft dengan visibility lama; gagal validasi tidak dipublikasikan | AC-090/103; TASK-012/017 | Not Run |

Gate TASK-028: lampirkan trace/screenshot Playwright dengan data sintetis serta review manual keyboard, pembaca layar, contrast, viewport, target size, focus not obscured dan autentikasi. Bukti payload menyatakan viewport, DPR, cache dingin, format/kompresi, responsive source, font dan total transfer awal dalam KiB. Bandingkan terhadap nilai di Design System. Otomasi tidak menggantikan review manual. Laporkan planned test sebagai Not Run, test terlaksana dengan Pass/Fail, hambatan sebagai Blocked dan pengecualian relevan sebagai Not Applicable dengan alasan. Lighthouse, browser dan audit aksesibilitas belum dijalankan.

## 9. Execution status dan bug reporting

| Status | Arti |
|---|---|
| Pass | Pemeriksaan benar-benar dijalankan dan berhasil |
| Fail | Dijalankan dan gagal |
| Not Run | Belum dijalankan |
| Not Applicable | Tidak relevan, alasan eksplisit |
| Blocked | Pemeriksaan wajib tidak dapat diselesaikan |

Bug severity: Critical (akses privat, bypass MFA, data loss), High (alur utama gagal atau integritas rusak), Medium (fungsi terbatas, workaround), Low (minor). Priority P0/P1/P2 bug ditentukan berdasarkan urgensi dan scope release, bukan otomatis sama dengan feature priority. Laporan: ID, case/FR, environment, commit, reproduksi, expected/actual, evidence disanitasi, severity/priority, dampak, workaround, status, regression case. Critical/High yang memengaruhi release gate tidak boleh diabaikan.

## 10. Quality gate matrix (DEV-06)

| Perubahan | Lint | Typecheck | Test | Build | Tambahan |
|---|---|---|---|---|---|
| Dokumentasi saja | N/A jika tanpa kode | N/A | N/A | N/A | Review diff, referensi dan konsistensi |
| Logic/komponen TS | Wajib | Wajib | Unit/regression relevan | Wajib jika memengaruhi bundle/runtime | Review accessibility jika UI |
| DB/API/CMS | Wajib | Wajib | Unit + integration + E2E terkait | Wajib | Constraint, transaction, negative auth |
| Auth/media/privacy | Wajib | Wajib | Unit + integration + negative E2E | Wajib | Gate keamanan relevan |
| Dependency/config | Wajib jika kode terdampak | Wajib jika TS terdampak | Regression relevan | Wajib jika runtime/build terdampak | Persetujuan, security, quota, isolation |
| Compiler P2 | Wajib | Wajib | Unit + browser isolation + E2E | Wajib | Per-language release gate |

Tentukan gate dalam task sebelum coding. N/A memerlukan alasan; pemeriksaan wajib Fail, Not Run atau Blocked berarti task tidak memenuhi DoD. Tidak boleh mengganti status wajib menjadi N/A untuk menghindari kegagalan. Script aktual Pending Verification; jangan mengarang output.

## 11. Release gates

P0: FullAdmin/TOTP/recovery/revocation, CMS profil/proyek, root/subtype, transaction/idempotency yang relevan, media verified, privacy, environment isolation, backup/restore drill, critical smoke, QA-020–026 dan QA-030/031, serta bukti dry-run TASK-057 sebelum TASK-029. P1: gate P0 yang terdampak ditambah academic source, GPA, guestbook/feedback, media collection dan integrasi sesuai scope aktual. P2: FAQ policy, compiler per runtime, PWA cache/revocation, analytics privacy, Site Layout, Content View dan Appearance sesuai fitur yang dirilis. ST-15/PVT-16 dan QA-016/017 tidak menjadi gate P0 jika compiler belum tersedia. Seluruh ID baseline tetap dipertahankan; pemetaan prioritas mengikuti requirement/fitur aktual, bukan semua ID dijalankan pada setiap task. Production approval terpisah dari merge.

## 12. Definition of Ready dan Definition of Done

DoR: task disetujui, FR/AC relevan jelas, scope dan dependencies diketahui, environment aman, risiko dan gate ditetapkan, keputusan owner tersedia jika perlu. DoD: AC terpenuhi, diff direview, semua gate wajib Pass dengan bukti (N/A hanya dengan alasan sah), dokumentasi diperbarui, tidak ada blocker material dalam scope, dependency/contract changes disetujui, completion report siap. Owner approval diperlukan sebelum merge; task yang menunggu approval dilaporkan Ready for Review, bukan merged/released. Jika gate gagal atau belum dijalankan, laporkan Partial/Blocked dan tindakan berikutnya.

## 13. Evidence dan CI strategy

Simpan command aktual, timestamp, commit SHA, environment, exit code, test ID, hasil mentah dan ringkasan; screenshot/trace hanya jika benar-benar dihasilkan dan disanitasi. Jangan menyertakan cookie, secret, data privat atau signed URL. Workflow foundation pada PR menjalankan frozen lockfile, lint, typecheck, unit, migration dan integration pada PostgreSQL disposable, E2E, build, peer check dan audit; permissions minimal tanpa secret produksi. Periksa run aktual untuk commit yang direview. Branch protection, required checks, artifact retention dan quota tetap Pending Verification.

## 14. Review test hasil AI

Review assertion terhadap acceptance criteria, pastikan test dapat gagal ketika perilaku salah, hindari assertion tautologis, snapshot tanpa makna, mock berlebihan, skip test tanpa alasan, dan retry yang menyembunyikan flakiness. Uji batas dan kegagalan; jangan melemahkan kontrol untuk Pass. Catat keterbatasan dan hasil aktual.

## 15. Carry-forward dan limitations

REV-03 domain validation; REV-04 Better Auth schema; REV-07 staged table mapping; REV-09 provider budget; REV-11 API contracts; REV-12 idempotency; REV-13 external identity; REV-14 credential lifecycle; REV-16 compiler CSP; REV-17 resource limits; REV-22 session lifecycle; REV-24 rate limiter; REV-26 belum terkonfirmasi; REV-27 media gate; REV-28 compiler message protocol. Koreksi redaksional recovery API, retention INTEGRATIONS, recovery codes AUTHORIZATION tetap backlog; OD-03/04 telah disetujui. RPO/RTO/jadwal backup, kompatibilitas toolchain, quota dan mekanisme aktual Pending Verification. Tidak ada test, migration, deployment, coverage atau benchmark yang dijalankan.

## Implementasi pengujian Batch 03 — untuk review

Gunakan pnpm test untuk unit, pnpm test:integration pada database test terisolasi dengan fixture sintetis, dan pnpm test:e2e untuk Chromium lokal. Workflow foundation memakai PostgreSQL disposable dengan autentikasi password dan credential sintetis job, contents: read, tanpa secret atau deployment production. Simulasi kegagalan lokal bukan bukti hasil GitHub Actions aktual. ESLint 9 tidak lagi didukung; penyelesaian kompatibel memerlukan review dan approval sebelum release.

## Evaluasi ESLint Batch 03

ESLint 9.39.5 telah EOL. Kandidat ESLint 10.16.0 tidak memenuhi peer eslint-plugin-import 2.32.0, eslint-plugin-jsx-a11y 6.10.2 dan eslint-plugin-react 7.37.5 yang terpakai konfigurasi Next saat diperiksa. Alternatif untuk evaluasi adalah konfigurasi flat dengan @next/eslint-plugin-next 16.5.0 dan plugin lain yang menyatakan dukungan ESLint 10, misalnya eslint-plugin-react-hooks 7.1.1, typescript-eslint 8.74.0, eslint-plugin-import-x 4.19.0 dan eslint-plugin-react-a11y 3.2.1. Kesesuaian versi dan lisensi langsung tercatat dari metadata registry; kesetaraan aturan, resolver, perilaku aksesibilitas dan regresi belum dibuktikan. Migrasi dapat menghilangkan aturan config Next dan karena itu tidak boleh diterapkan tanpa analisis parity, test dan approval dependency DEV-07. Audit saat ini bukan pengganti dukungan upstream. Keputusan release pemilik tetap diperlukan.

Disposition untuk review pemilik: pertahankan ESLint 9.39.5 sementara pada lint development dan CI foundation. Mitigasi: pertahankan lockfile dan lint, jalankan CI PR dengan permission minimum tanpa secret produksi, dan tinjau advisory yang berlaku melalui gate audit. Sebelum release P0, selesaikan migrasi lint yang didukung dengan peer kompatibel dan bukti parity aturan, atau catat pengecualian terbatas yang disetujui pemilik dengan penanggung jawab, tanggal kedaluwarsa, dan kondisi penghentian jika muncul advisory yang memengaruhi pipeline. Audit hijau tetap wajib sesuai gate yang berlaku.

## 16. Revision history

| Version | Tanggal | Perubahan |
|---|---|---|
| v0.1.0 | 6 Desember 2026 | Strategi quality, register test baseline, gate dan DoD sesuai DEV-01–11 dan DEV-REV-02. |
| v0.1.1 | 6 Desember 2026 | QA-020–031 dan gate aksesibilitas, UI, performa dan retensi. |
| v0.1.2 | 6 Desember 2026 | Batch 03: commands unit/integration/E2E dan batas bukti CI. |
| v0.1.3 | 6 Desember 2026 | Remediasi Batch 03: autentikasi password CI dan negative build server-only. |
| v0.1.4 | 6 Desember 2026 | Selaraskan status workflow CI dengan implementasi; required checks tetap menunggu verifikasi. |
| v0.1.5 | 6 Desember 2026 | Catat alternatif ESLint 10 dan batas parity yang masih harus diuji. |
| v0.1.6 | 6 Desember 2026 | Catat mitigasi ESLint EOL dan keputusan yang diperlukan sebelum release. |
| v0.1.7 | 8 Desember 2026 | Catat bukti Batch 05 untuk QA-021–023 dan QA-025. |
| v0.1.8 | 8 Desember 2026 | Catat bukti PostgreSQL disposable TASK-016 untuk ST-16 dan QA-001. |
| v0.1.9 | 8 Desember 2026 | Catat bukti QA-010 pada PostgreSQL disposable untuk subset Project teks TASK-017. |
| v0.1.10 | 8 Desember 2026 | Catat bukti QA-002 untuk mutasi CMS dan kontrak rekonsiliasi eksternal TASK-018. |
