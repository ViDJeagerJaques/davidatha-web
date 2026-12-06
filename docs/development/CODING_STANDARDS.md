# CODING_STANDARDS.md — Standar Implementasi

| Metadata | Nilai |
|---|---|
| Project | Personal Digital Ecosystem |
| Phase | 05 — Development Preparation |
| Batch | 01 — Development Foundation |
| Version | v0.1.2 |
| Status | Draft — Pending Development Review |
| Owner | Project Owner |
| References | [ARCHITECTURE](../architecture/ARCHITECTURE.md), [TECH_STACK](../architecture/TECH_STACK.md), [PRD](../product/PRD.md), [DATABASE](../architecture/DATABASE.md), [API](../architecture/API.md), [SECURITY](../security/SECURITY.md), [AUTHORIZATION](../security/AUTHORIZATION.md), [PRIVACY](../security/PRIVACY.md) |

## 1. Tujuan, prinsip dan kewenangan

Standar ini memandu pengembang tunggal dan AI coding agent dalam menghasilkan kode TypeScript yang jelas, aman, mudah diuji dan sesuai scope. Ketentuan berlaku ketika implementasi dimulai; bukan klaim bahwa kode telah tersedia. Utamakan solusi langsung, modul kecil dengan tanggung jawab jelas, reuse kebijakan bisnis, dan perubahan yang dapat direview. Jangan membuat abstraction layer hanya untuk kebutuhan hipotetis.

| Decision | Penerapan |
|---|---|
| DEV-01 | Dokumentasi Indonesia; code, identifier, dan nama kontrak Inggris |
| DEV-02/03 | GitHub Flow dalam satu repository, tanpa develop permanen |
| DEV-04 | Agent mandiri dalam task; perubahan besar memerlukan approval |
| DEV-05 | Conventional Commits dan perubahan atomik |
| DEV-06 | Lint, typecheck, test dan build sesuai perubahan |
| DEV-07 | Dependency baru memerlukan alasan, evaluasi dan approval |
| DEV-08 | Perbarui dokumentasi yang terpengaruh ketika implementasi berubah |

Jika requirement ambigu atau bertentangan, catat lokasi dan minta keputusan sebelum mengubah perilaku produk. OD-01–05 approved; konfigurasi implementasi masih Pending Verification. Jangan menambah requirement secara diam-diam.

## 2. Penamaan dan struktur

| Elemen | Konvensi usulan |
|---|---|
| Variable/function | camelCase; kata kerja untuk operasi (`publishContent`) |
| Type/interface/component | PascalCase (`PublicationStatus`, `ProjectCard`) |
| Constant | UPPER_SNAKE_CASE untuk konstanta konfigurasi tetap |
| Database table/column | snake_case, pertahankan identifier DATABASE dan DATA_DICTIONARY |
| File/folder | kebab-case untuk modul umum; konvensi framework seperti `page.tsx`, `layout.tsx` tetap |
| Test | nama perilaku dan kasus yang diuji; lokasi dan suffix konsisten setelah setup |

Hindari singkatan tidak jelas, nama generik `data2`, dan penggantian identifier baseline tanpa review. Struktur target (Proposed) di README: `src/app` untuk routing/composition; `src/modules` untuk domain; `src/components` untuk UI bersama; `src/lib` untuk kebijakan/infrastruktur bersama; `src/db` untuk schema dan koneksi; `tests` dan `drizzle` untuk pengujian dan migration. Lokasi final dikonfirmasi saat setup. Jangan mengubah SITEMAP untuk menyesuaikan nama folder internal.

## 3. Domain dan dependency boundaries

Modular monolith; route memanggil service domain, service menerapkan policy dan repository, repository mengakses data. UI tidak mengakses driver DB atau storage secret. Shared CMS melayani lifecycle, publication dan media policy; validator domain menentukan kelengkapan masing-masing subtype. Integrasi mengakses provider lewat adapter server-only dan gagal independen. Hindari circular import: domain berinteraksi lewat kontrak service yang sempit, bukan impor internal dua arah. Shared code hanya memuat fungsi/policy yang benar-benar dipakai beberapa modul. Jangan menambah microservice, event bus, queue atau cache eksternal tanpa kebutuhan dan approval.

## 4. TypeScript

Gunakan strict typing (konfigurasi final Pending Verification), inferred type bila jelas, tipe eksplisit pada batas service, input/output dan DTO. Gunakan `unknown` untuk input tidak tepercaya dan parse sebelum akses. `any` hanya dengan alasan, scope terbatas dan review. Hindari assertion yang menyamarkan data invalid, non-null assertion tanpa invariant, serta union status yang menerima nilai bebas. Pertahankan enum dari baseline (`draft`, `scheduled`, `published`, `archived`, `trash`; `public`, `unlisted`, `private`). Bedakan field nullable untuk Draft dari field wajib saat publish. Jangan menggunakan type compile-time sebagai pengganti runtime validation.

Contoh ilustratif, bukan kode aplikasi:

```ts
type OperationResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; message: string };
```

Gunakan kontrak API aktual sebagai sumber response envelope; contoh hanya menunjukkan discriminated union, bukan perubahan schema.

## 5. React dan Next.js App Router

Server Components sebagai default untuk read/composition; gunakan Client Components hanya untuk state interaktif, event handler atau browser API. Jangan memasukkan data privat ke props atau hydration payload publik. Props kecil dan bertipe; state lokal jika cukup, hindari global store tanpa kebutuhan. Render deterministik, jangan menulis database atau menjalankan sync saat render. Gunakan effect untuk sinkronisasi dengan sistem eksternal, bukan menggandakan derived state.

Gunakan layout dan route sesuai SITEMAP, error/loading/empty state yang jelas, metadata berdasarkan public DTO. P0 revocable content dan admin menggunakan no-store sesuai ARCHITECTURE; aset statis dapat cache. Jangan menghasilkan static payload yang mengungkap Draft/Private. Perubahan visibility harus berlaku pada semua kanal; revalidation/caching lanjutan Pending Verification.

## 6. Server Actions, Route Handlers dan API

Server Actions untuk mutasi internal CMS; Route Handlers ketika protokol memerlukannya (auth, media, callback/scheduled trigger yang benar-benar aktif). Server Components membaca melalui service tanpa membuat REST loopback. Jangan menambah execution API untuk GPA/Compiler. Setiap handler harus memvalidasi session, authorization, input dan target object di server. Identitas user/role/status tidak dipercaya dari client. Action IDs dan error envelope mengikuti API.md; proposal nama internal tidak menjadi route publik baru.

- Gunakan schema input spesifik domain dan output DTO allowlist; REV-11/03 perlu diperinci sebelum implementasi modul.
- Batasi pagination, filter/sort allowlist dan ukuran payload. Validasi URL dan relasi; jangan mengambil URL arbitrer dari server tanpa SSRF review.
- Untuk protected operations, validasi FullAdmin dan permission target; public endpoint selalu menerapkan public policy meski browser memiliki sesi admin.
- State-changing operation harus menangani conflict, duplicate request dan timeout. `lock_version` bukan idempotency universal; gunakan strategi per operasi (REV-12).
- Gunakan error code stabil, pesan aman dan correlation ID bila tersedia. Jangan tampilkan stack trace, SQL, token, signed URL atau detail keberadaan private resource.

## 7. Validasi dan error handling

Validasi input server mencakup type, format, length/range sesuai domain, relasi, status, izin, dan batas operasi. Jangan menganggap validasi generik DATA_DICTIONARY sebagai final. Validasi client hanya membantu UX. Untuk rich text, sanitasi dengan allowlist sebelum distribusi; jangan memasukkan HTML tidak tepercaya langsung ke DOM. Escape output dan blokir skema URL berbahaya. Validator library tetap kandidat sampai DEV-07 dipenuhi.

| Kasus | Respons yang diharapkan |
|---|---|
| Invalid input | Validation error, field yang relevan tanpa echo secret |
| Tidak ada sesi penuh | Tolak protected operation; ikuti auth flow |
| Resource nonpublic | Tolak sesuai kontrak, jangan bocorkan keberadaannya |
| Version conflict | Beri conflict; muat ulang state, jangan blind retry |
| Provider unavailable | Fallback manual, catat error aman |
| Unknown commit outcome | Periksa hasil sebelumnya sebelum retry |
| Internal error | Pesan generik ke pengguna, log redacted |

HTTP status mengikuti Route Handler contract; Server Action menggunakan result sesuai API, bukan memaksakan REST response. Jangan menelan exception dan mengembalikan sukses palsu.

## 8. Database, transaksi dan migration

Gunakan Drizzle dengan query terparameterisasi; pilih kolom yang diperlukan, batasi hasil dan hindari N+1. Jangan membangun SQL dari string input. Gunakan constraint DB yang sesuai, indeks berdasarkan query nyata, dan service validation sebagai lapisan tambahan. Physical Better Auth schema bergantung pada adapter/plugin yang diverifikasi; jangan mendesain tabel internal secara spekulatif. Jangan membuat seluruh 57 tabel di P0; siapkan migration per domain dan dependency (REV-07).

Root/subtype invariant REV-02: setiap root yang membutuhkan subtype memiliki tepat satu subtype sesuai `kind` pada akhir transaksi, termasuk Draft. Buat keduanya atomik; gagal subtype berarti rollback. Operational record tidak dipaksa ke content root. Kelengkapan publish terpisah. Gunakan optimistic lock untuk edit bersamaan; mekanisme DB final Pending Verification. Untuk update multi-record yang sah, commit domain changes dan audit metadata secara konsisten; kegagalan tidak boleh menghasilkan keadaan parsial yang terlihat. Database dan R2 bukan satu transaksi atomik; gunakan staging/final dan kompensasi terkontrol.

Migration: generate pada task terpisah, review SQL dan dampak, test target disposable, siapkan backup/recovery, gunakan direct credential operator; jangan auto-migrate saat startup atau mengeksekusi destructive migration tanpa persetujuan. Aplikasi versi lama dan schema baru harus kompatibel selama rollout yang direncanakan. Jangan edit migration yang telah diterapkan tanpa prosedur yang disetujui.

## 9. Authentication dan authorization

Better Auth baseline; actual schema, TOTP plugin, session expiry, revocation, cookie dan rate limiter Pending Verification. Hanya satu admin, tanpa public signup. FullAdmin memerlukan verifikasi faktor kedua; partial challenge tidak berhak mengakses CMS, media private, preview, backup atau integrasi. Authorization server-side pada setiap operasi, termasuk direct action/handler invocation. UI hiding bukan kontrol keamanan. Gunakan cookie HttpOnly, Secure pada HTTPS, scope host-only dan CSRF/origin policy yang diuji. OD-03: recovery code single-use, controlled local recovery terakhir, revoke sesi lama, enroll authenticator baru dan validasi faktor kedua; tidak ada bypass publik. Fresh reauthentication wajib untuk approval/promotion restore melalui CMS (REV-29). Distributed rate limiting untuk operasi sensitif; mekanisme dan batas angka Pending Verification.

## 10. CMS, publication dan privacy

Pisahkan cabang admin dan public seperti ALG-010 hasil rekonsiliasi. Admin FullAdmin dapat membaca Draft/Private melalui protected operation sesuai izin dan kondisi domain, bukan melalui public route. Public access hanya Published; Public masuk discovery, Unlisted hanya direct link yang diizinkan, Private ditolak. FAQ hanya Published+Public bahkan melalui tautan langsung. Parent policy dan media permission berlaku. Preview merupakan tindakan admin, bukan enum. Academic Transcript private default. Search, graph, stats, RSS, sitemap, metadata, cache dan media delivery menggunakan policy yang sama; public DTO tidak memuat contact/private fields. No-store pada data admin/revocable; jangan cache melalui service worker. Unlisted bukan confidentiality guarantee.

Project publication minimum title, summary, contribution sesuai DEC-027; atribut lainnya mengikuti domain. OD-01: academic resource menggunakan file atau external link sebagai sumber aktif, bukan keduanya; request berisi dua sumber ditolak. Draft dapat belum lengkap sesuai domain; sebelum publish tepat satu sumber sah. Penggantian jenis sumber dilakukan melalui update tervalidasi dengan hak distribusi dan provenance. Jangan fetch arbitrary external URL sebagai syarat link manual.

OD-05: Trash restore menjadi Draft dengan visibility sebelumnya, validasi relasi dan publikasi ulang manual. Disaster recovery di environment terisolasi, metadata snapshot dipertahankan namun distribusi ditahan sampai rekonsiliasi dan approval, konten meragukan tetap ditahan; jangan menghidupkan sesi lama. Distribution hold bukan status Quarantine baru.

## 11. File upload dan object storage

R2 private bucket; hanya grant terbatas ke staging key setelah FullAdmin, validation dan quota check. Final key berbeda, ditulis service dengan mekanisme yang mencegah mutasi selama verifikasi. Periksa final bytes/type/size/hash sebelum metadata Verified; grant lama tidak dapat overwrite final. Ganti media melalui objek baru yang diverifikasi. DB commit gagal tidak boleh membuat orphan dapat diakses. Jangan menyediakan public bucket URL atau signed URL permanen. Recheck akses saat delivery; signed GET residual lifetime perlu dipertimbangkan. Uji MIME palsu, oversized upload, stale grant, concurrent finalize, perubahan staging, failed DB commit, replacement (REV-27). Semua Not Run. OD-04 mengatur cleanup manual dan dependency checks.

## 12. Integrasi eksternal

GitHub manual P0/API P1 conditional; Spotify/MAL sesuai kelayakan aktual, Letterboxd manual/import sah, Lighthouse hasil benchmark nyata. Server-side provider adapters dan scope minimum; token tidak masuk client/log. Retry terbatas hanya pada kasus yang aman, patuhi rate limit, timeout, idempotent upsert dan fallback manual. OD-02: stable external identity, tidak merge berdasarkan judul, provider hanya mengubah field miliknya, konflik ambigu direview admin. Jangan mengubah status/visibility atau menghapus data manual saat provider gagal. Refresh rotation dan constraint eksternal belum diverifikasi (REV-13/14); REV-26 perlu bukti. Jangan mengaktifkan AI provider atau API berbayar tanpa approval.

## 13. Online Compiler dan GPA

GPA browser-local, tanpa persistence produksi; gunakan formula dan fixture ALGORITHMS, jangan mengarang aturan kampus. Compiler P2: trusted editor pada main origin, source/preferences lokal, isolated runtime menerima source/stdin sementara dan mengembalikan output melalui channel tervalidasi. Web Worker saja bukan security boundary. Runtime tidak boleh membaca main DOM/storage/session, database atau credential; enforce sandbox, origin, CSP/network dan validated handshake/source/nonce/runId. Reject stale messages. SQL.js menggunakan DB latihan; Pyodide/SQL.js tetap kandidat. Resource policy, timeout dan termination diuji per bahasa; tidak menjanjikan hard memory limit. Jangan eksekusi arbitrary visitor code pada backend utama. Render output sebagai data tidak tepercaya, bukan HTML aktif pada main origin. Gagal gate berarti bahasa terkait tidak dirilis.

## 14. Logging dan audit

Gunakan event terstruktur: waktu, operasi, actor reference yang sah, target reference, outcome, error code dan correlation ID bila relevan. Redact secret, recovery code, token, cookie, signed URL, visitor contact, private content dan raw provider payload. Audit mutasi sensitif; jangan log data penuh jika cukup metadata. OD-04 operational logs 30 hari, security audit 90 hari, cleanup manual P0; retention enforcement diuji. Jangan menyatakan incident monitoring aktif sebelum konfigurasi nyata.

## 15. UI component, styling dan accessibility

Tailwind CSS dan shadcn/ui mengikuti [Design System](../design/DESIGN_SYSTEM.md) dan [UI/UX](../design/UI_UX.md) Phase 06. Gunakan semantic token dan primitive bersama, hindari hardcoded visual yang bertentangan. Komponen kecil, semantic HTML, reusable hanya ketika ada kebutuhan, label form, keyboard navigation, focus terlihat, error field terkait, status loading/empty/error/success yang jelas. Jangan mengandalkan warna saja untuk status. Uji kontras, zoom, mobile layout, keyboard dan screen reader yang relevan. Hindari raw HTML tidak tersanitasi, klik pada elemen noninteraktif tanpa semantics, dan modal tanpa focus management. Jangan menambah icon/chart/editor library sebelum approval; kandidat mengikuti TECH_STACK.

## 16. Performance

Ukur sebelum optimasi. Gunakan pagination, selective query, server rendering sesuai policy, lazy load compiler/editor berat, optimasi image dengan izin distribusi. Hindari loading provider setiap render jika data tersimpan yang sah cukup. Jangan mempercepat halaman dengan melemahkan authorization/cache privacy. Benchmark Lighthouse pada kondisi terdokumentasi dan simpan hasil aktual; jangan membuat skor. Batas bundle, latency, payload dan quota ditentukan dari pengukuran, bukan asumsi.

## 17. Testing dan quality gate

DEV-06: lint, typecheck, test, build sesuai perubahan. Rencana Vitest unit/integration, Playwright E2E, Lighthouse pengukuran. Test mencakup normal, alternative, negative dan failure path. Utamakan kebijakan akses FullAdmin/partial, public route meski admin login, root/subtype rollback, publication rules, GPA fixture, media integrity dan restore privacy. Test data sintetis deterministic, environment terisolasi. Jangan mock seluruh boundary lalu mengklaim integrasi aktual lulus. Simpan command, exit code, scope, commit dan evidence. Jika gate belum tersedia atau tidak dijalankan, catat Not Run dan blocker; tidak boleh melabeli Pass. Ikuti [TESTING](../quality/TESTING.md) dan [AGENTS](../../AGENTS.md). Pemeriksaan wajib Fail, Not Run atau Blocked memblokir DoD. Not Applicable hanya jika tidak relevan dengan alasan.

## 18. Dependency, review dan dokumentasi

DEV-07: catat kebutuhan fitur, alternatif native/existing, kompatibilitas, license, bundle, maintenance, vulnerability dan biaya; dapatkan approval sebelum instalasi/upgrade. Pin toolchain setelah verifikasi, commit lockfile dan review diff. Jangan menambah library P2 untuk P0. DEV-08: update dokumen sumber yang terpengaruh bersama perubahan yang disetujui; jaga identifier dan revision history. Dokumentasi menggunakan bahasa Indonesia; comment menjelaskan alasan/invariant, bukan mengulang kode.

AI-generated code: baca diff lengkap; periksa API yang mungkin diinventasi, dependency palsu, silent failure, broad exception, secret exposure, akses client-only, perubahan schema/route tak diminta, test lemah dan fixture produksi. Jangan menerima claim agent tanpa evidence. Agent tidak boleh merge, deploy, menghapus riwayat atau mengaktifkan paid service tanpa persetujuan pemilik. PR self-review mengikuti GIT_WORKFLOW.

## 19. Anti-patterns dan checklist

| Hindari | Ganti dengan |
|---|---|
| Microservices/abstraksi spekulatif | Modular monolith dan service sederhana |
| `any`, unchecked casts | Validasi runtime dan tipe jelas |
| Client-only auth | Server authorization setiap operasi |
| SQL concatenation | Parameterized query |
| Filter publik pada protected admin | Cabang policy terpisah |
| Verified staging yang bisa ditimpa | Immutable verified final object |
| Retry mutasi tanpa cek | Idempotency/hasil sebelumnya |
| Public bucket/cache privat | Private delivery/no-store |
| Data produksi pada test | Synthetic fixtures terisolasi |
| Semua tabel P0 | Migration sesuai fitur |
| Worker sebagai satu-satunya sandbox | Isolated origin dan kontrol teruji |
| Test pass tanpa output | Evidence atau Not Run |

- [ ] Scope/Task ID dan acceptance criteria jelas.
- [ ] Penamaan dan dependency domain konsisten; tidak ada API/route/feature baru tanpa approval.
- [ ] Input/output, authorization, transaction dan error path diperiksa.
- [ ] Tidak ada secret/data privat di diff, log, cache atau client payload.
- [ ] Dependency/migration changes disetujui bila ada.
- [ ] Accessibility/performance relevan diperiksa.
- [ ] Quality gate dan negative tests terkait punya evidence.
- [ ] Dokumentasi dan revision history sesuai perubahan; reviewer owner menyetujui.

## 20. Carry-forward dan revision history

REV-03/04/07/09/11/12/13/14/16/17/22/24/27/28 diteruskan ke Batch 02/03; REV-26 belum terkonfirmasi. Koreksi status OD-03/04 telah dilakukan pada Phase 06 Batch 03; Riwayat Phase 05 mempertahankan 21 dokumen saat itu; paket Phase 06 memakai inventaris pada README. Semua pengujian di dokumen ini Planned/Not Run. Versi dependency, detail folder, validator, test naming dan implementasi actual Pending Verification; desain visual final ditetapkan pada Phase 06.

| Versi | Tanggal | Perubahan |
|---|---|---|
| v0.1.0 | 6 Desember 2026 | Standar implementasi, quality gate, AI-assisted review dan security boundaries berdasarkan DEV-01–08. |
| v0.1.1 | 6 Desember 2026 | Penyelarasan referensi Batch 02 dan aturan DoD DEV-REV-02. |
| v0.1.2 | 6 Desember 2026 | Acuan desain final dan wording REC-04. |
