# Security Architecture

## 1. Document Control

| Field | Value |
|---|---|
| Document Name | SECURITY.md |
| Version | v0.1.1 |
| Status | Draft — Pending Final Approval |
| Phase | Phase 04 |
| Owner | David Atha |
| Source Baseline | Phase03 Approved Baseline FAQ |
| Last Updated | 6 Desember 2026 |

## 2. Purpose and scope

Rancangan perlindungan davidatha.my.id sebagai modular monolith Next.js dengan PostgreSQL/Neon dan private object storage R2. Melindungi kerahasiaan, integritas, ketersediaan, dan akuntabilitas dengan kontrol proporsional bagi satu administrator. Semua kontrol berstatus Planned, semua pengujian Not Run; tidak ada klaim keamanan terverifikasi. P0 mencakup autentikasi, CMS dasar, akses konten/media, isolasi lingkungan dan backup dasar; fitur P1/P2 harus melewati gate masing-masing, bukan dependensi wajib P0.

## 3. Security decision register

| ID | Kebijakan bersyarat | Bukti sebelum release |
|---|---|---|
| SEC-01 | Administrator tunggal, pengunjung tanpa akun | Sign-up publik tidak tersedia termasuk endpoint provider |
| SEC-02 | TOTP authenticator wajib P0 | Uji challenge parsial, enrollment dan recovery |
| SEC-03 | Otorisasi server setiap operasi terlindungi | Negative test semua entry point |
| SEC-04 | Privacy by default; Unlisted bukan privat | Matriks akses dan pencabutan distribusi |
| SEC-05 | Private storage dan otorisasi media | Uji direct URL, upload finalize dan expiry |
| SEC-06 | Backup dan restore dasar P0 | Restore drill terisolasi |
| SEC-07 | Runtime compiler terisolasi | Uji origin, network, stop dan pesan lintas origin |
| SEC-08 | Security testing sebelum produksi | Bukti test dan persetujuan pemilik |

## 4. Assets and trust boundaries

```mermaid
flowchart LR
  V[Visitor browser] --> P[Public read / submit]
  A[Admin browser] --> H[Better Auth / TOTP]
  H --> G[Full admin guard]
  G --> S[Protected services]
  P --> F[Public distribution policy]
  F --> D[(PostgreSQL)]
  S --> D
  S --> R[(Private R2)]
  F --> M[Media authorization]
  M --> R
  S --> E[External provider adapters]
  V --> C[Isolated compiler origin]
  D --> B[Controlled backup export]
  R --> B
```

Trust boundary berada pada browser/server, auth challenge/full session, server/database, server/storage, provider eksternal, origin compiler, dan backup/operator. Aset kritis: password hash, TOTP secret, recovery codes, session token, database credentials, R2 keys, integration tokens, transkrip, draft, private media, data pengirim, source code dan backup. Browser, input CMS, metadata upload, pesan lintas origin dan respons provider dianggap tidak tepercaya. Tidak ada akses DB atau credential dari compiler. Dev/Preview/Production memiliki credential, database, storage dan auth secret terpisah; data sintetis di nonproduction.

## 5. Threat and control register

Penilaian likelihood (L) dan impact (I) menggunakan Low/Medium/High secara kualitatif; rating dan residual adalah estimasi desain, bukan pengukuran. Residual diasumsikan setelah mitigasi terbukti efektif.

| Risk ID | Asset / scenario | L | I | Rating | Control / mitigation | Verification | Residual | Requirement |
|---|---|---|---|---|---|---|---|---|
| RSK-01 | Akun: credential stuffing | H | H | H | CTL-01 password provider, TOTP, throttling terdistribusi | ST-01 | M | FR-091, FR-092 |
| RSK-02 | Sesi challenge dipakai sebagai admin | M | H | H | CTL-02 guard full session, deny by default | ST-02 | L | FR-093, FR-094; SEC-02 |
| RSK-03 | Recovery menjadi bypass faktor kedua | M | H | H | CTL-03 recovery single-use, re-enrollment terkendali, revoke session | ST-03 | M | FR-093, FR-175 |
| RSK-04 | IDOR pada draft/private/media | H | H | H | CTL-04 evaluasi akses server, DTO allowlist, protected read terpisah | ST-04 | L | FR-176, FR-177 |
| RSK-05 | SQL injection melalui search/filter | M | H | H | CTL-05 parameterized query dan allowlist sort/kind | ST-05 | L | FR-039, FR-122 |
| RSK-06 | Stored XSS dari rich text, FAQ, guestbook | H | H | H | CTL-06 sanitasi HTML, contextual escaping, CSP | ST-06 | M | FR-096, FR-181, FR-194 |
| RSK-07 | CSRF mutasi admin | M | H | H | CTL-07 origin check, CSRF framework, cookie flags | ST-07 | L | FR-093, FR-099 |
| RSK-08 | SSRF dari URL eksternal | M | H | H | CTL-08 tidak fetch URL arbitrer; allowlist dan egress checks bila diperlukan | ST-08 | M | FR-054, FR-180 |
| RSK-09 | File berbahaya atau upload melebihi kuota | H | H | H | CTL-09 staging, type/size/signature checks, private R2, quota guard | ST-09 | M | FR-004, FR-106 |
| RSK-10 | Signed URL bocor atau masih hidup setelah revoke | M | H | H | CTL-10 grants pendek, no-store, proxy untuk privat, rotate key bila perlu | ST-10 | M | FR-176, FR-178, FR-186 |
| RSK-11 | Secrets bocor lewat Git/client/log | M | H | H | CTL-11 server-only secrets, redaction, rotation | ST-11 | M | FR-180 |
| RSK-12 | Dependency rentan atau supply chain | M | H | H | CTL-12 lockfile, review, advisory scan | ST-12 | M | SEC-08 |
| RSK-13 | Spam dan resource exhaustion | H | M | H | CTL-13 bounded input, rate limit, moderation, quota | ST-13 | M | FR-119, FR-120, FR-181 |
| RSK-14 | Cache/search/RSS/graph bocorkan konten | H | H | H | CTL-14 filter distribusi dan invalidation; no-store protected | ST-14 | M | FR-178, FR-179 |
| RSK-15 | Compiler escape atau exfiltration | M | H | H | CTL-15 isolated origin, sandbox, deny network, strict message schema | ST-15 | M | FR-035, FR-112–FR-117 |
| RSK-16 | Orphan root/subtype atau lost update | M | H | H | CTL-16 transactional root/subtype write, lock_version, FK | ST-16 | L | FR-004, FR-096 |
| RSK-17 | Preview menyentuh produksi | M | H | H | CTL-17 environment isolation dan startup checks | ST-17 | L | ARCH-06 |
| RSK-18 | Backup bocor, rusak, restore memublikasikan privat | M | H | H | CTL-18 encrypted export, manifest, isolated restore, fail closed | ST-18 | M | FR-130, FR-131 |
| RSK-19 | Logout/revocation tidak efektif | M | H | H | CTL-19 server-side revocation, no stale session cache | ST-19 | L | FR-094, FR-095 |
| RSK-20 | FAQ nonpublic bocor melalui search/direct access | M | H | H | CTL-20 published AND public pada semua jalur pengunjung | ST-20 | L | FR-125, FR-191, FR-192, FR-198 |

## 6. Control design

### Authentication and authorization
Better Auth mengelola password hashing dan sesi; schema fisik, plugin TOTP, challenge, cookie dan revocation Pending Verification. Sesi parsial hanya untuk menyelesaikan challenge atau membatalkan login. Guard server memeriksa identitas administrator tunggal, expiry, revocation dan MFA completion sebelum membaca/mutasi data. Public read tetap menggunakan policy publik walau browser memiliki sesi admin. Protected admin read dapat membaca Draft/Private tanpa filter Published. Lihat AUTHORIZATION.md dan API.md OP-010–015, OP-020–030.

### Input, database and content integrity
Validasi runtime server berdasarkan schema operation dan business rules per domain; batas numerik belum disetujui. DATA_DICTIONARY.md adalah proposal, bukan validator final. Parameterize query; tidak concatenation SQL. Sort, field dan kind memakai allowlist. `content_items` dan subtype yang sesuai kind ditulis atomik, bersama relasi yang terdampak; rollback bila subtype gagal. `lock_version` mencegah lost update; constraint lintas tabel perlu bukti. Sanitasi rich text sesuai context, escape text guestbook, larang executable HTML/URL, hindari raw HTML tidak tersanitasi.

### CSRF and SSRF
Mutasi memakai POST dan origin validation/CSRF framework; SameSite bukan kontrol tunggal. CORS bukan autentikasi. External link disimpan sebagai referensi HTTP(S), tidak otomatis di-fetch. Bila metadata fetch diperlukan, batasi provider/host, tolak private/link-local/loopback dan metadata cloud, cek DNS dan setiap redirect, batasi response/time, cegah DNS rebinding melalui egress policy; jangan meneruskan cookie/credential ke host arbitrer. Kelayakan egress serverless Pending Verification; disable fitur fetch bila tidak aman.

### Media security
R2 private bucket; server mengotorisasi upload dengan key acak dan grant scope sempit. Direct upload masuk staging; finalize memverifikasi keberadaan, ukuran, format aktual, checksum jika tersedia, dan izin distribusi. Jangan percaya MIME deklaratif; file aktif berisiko dilayani sebagai attachment atau ditolak sesuai allowlist. File belum verified tidak dapat ditampilkan. Link eksternal tetap alternatif upload. Jangan menganggap parent public otomatis membolehkan media privat. Public media lookup memeriksa parent, konteks, permission dan verified state. Untuk privat, rekomendasi proxy terotorisasi dengan no-store; signed URL adalah bearer grant yang mungkin tetap berlaku sampai expiry, tidak menjamin revoke instan. TTL, batas ukuran, scanning capability dan biaya Pending Verification. Gagal finalize tidak membuat metadata publik; cleanup staging terkontrol.

### Secrets, dependencies and operations
Secrets hanya environment server atau penyimpanan credential yang dilindungi; tidak `NEXT_PUBLIC_*`, log, DTO atau backup plaintext. Separate per environment, least privilege, rotasi bila insiden. Lockfile pnpm, versi stabil kompatibel, scan advisory dan review dependency; P2 runtime lazy-loaded saat fitur aktif. Rate limit login, challenge, upload, search, guestbook dan sync memakai state lintas instance; jika limiter sensitif gagal, fail closed. Nilai batas TBD. Guestbook/feedback validasi input, moderation default nonpublic, no contact in public DTO. Jangan memasang layanan berbayar tanpa persetujuan.

### Compiler and browser security
Ikuti COMPILER.md: origin terisolasi tanpa cookie admin, sandboxed iframe dan worker sebagai pelengkap, allowlist pesan dengan source/origin/run ID, CSP dan pembatasan network. Worker saja bukan boundary. Tidak ada backend arbitrary code API. SQL.js database latihan terpisah. Timeout dan terminate best effort; browser hard memory limit tidak dijanjikan. Jangan aktifkan bahasa bila boundary gagal diuji.

## 7. Headers and CSP

| Control | Proposed policy |
|---|---|
| HTTPS | TLS produksi; HSTS setelah HTTPS stabil dan semua origin terkait diverifikasi |
| CSP main | default-src self; script-src nonce/hash sesuai Next.js; object-src none; base-uri none; frame-ancestors none; frame-src hanya compiler origin yang disetujui; connect-src allowlist |
| CSP runtime | terpisah, default-src none; hanya asset runtime terverifikasi, koneksi jaringan pengguna ditolak, frame-ancestors origin utama; WASM exception hanya bila diperlukan dan diuji |
| MIME | X-Content-Type-Options nosniff |
| Referrer | no-referrer atau strict-origin-when-cross-origin sesuai konteks; khusus Unlisted/signed link no-referrer |
| Permissions | disable camera, microphone, geolocation dan kemampuan tak diperlukan |
| Cache | protected content, preview, grant dan auth no-store; public distribution harus dapat dicabut |

CSP konkret bergantung versi dan runtime; uji report-only di nonproduction lalu enforce. Jangan melemahkan CSP utama demi compiler.

REV-18/19 — Upload grant hanya untuk staging key. Service menulis final key berbeda; cegah perubahan selama verifikasi/finalize, verifikasi bytes, ukuran, tipe dan hash final object sebelum commit metadata verified. Grant lama tidak dapat menimpa final object. Penggantian membuat objek final baru dan wajib diverifikasi. Commit gagal: objek yatim tidak dapat didistribusikan; cleanup mengikuti OD-04. Conditional write, copy, checksum dan enforcement kredensial R2 Pending Technical Verification.

REV-21 — Trusted editor pada main origin menyimpan source dan preferences secara browser-local serta menangani save/load/export/reset. Runtime terisolasi hanya menerima source/stdin sementara, menghasilkan output dan execution state, menggunakan disposable worker serta pesan lintas origin tervalidasi. Runtime tidak dapat membaca editor storage, sesi, DOM utama atau database produksi. Namespace bukan security boundary. OD-04: data lokal bertahan sampai reset atau browser menghapusnya.

Gunakan recovery codes sebagai mekanisme utama pemulihan faktor kedua.

Controlled local recovery menjadi pilihan terakhir apabila seluruh faktor autentikasi hilang.

Ketentuan:

- Tidak ada endpoint recovery publik yang dapat melewati TOTP.
- Recovery codes bersifat single-use.
- Controlled local recovery memerlukan akses operator yang sah.
- Cabut sesi lama.
- Lakukan enrollment authenticator baru.
- Validasi faktor kedua sebelum mengembalikan akses administrator penuh.
- Catat aktivitas pemulihan tanpa mencatat secret.
- Tidak menambah akun administrator permanen.

Mekanisme Better Auth aktual tetap Pending Verification sampai diuji.

REV-29 — Fresh reauthentication wajib untuk approval dan promotion restore melalui CMS; local operator menggunakan kredensial terpisah dan otorisasi pemilik. Mekanisme aktual Pending Technical Verification.

## 8. Logging, incident response and recovery

Log request ID, operation ID, actor reference minimal, timestamp, outcome, perubahan lifecycle dan event security; redaksi password, OTP, recovery code, token, signed URL, isi privat, source/stdin compiler dan kontak pengunjung. Retensi log approved OD-04; kontrol akses dan cleanup implementation Pending Technical Verification. Audit mutation penting terhubung dengan commit; kegagalan audit untuk operasi kritis harus ditangani tanpa mengklaim sukses palsu.

Insiden: batasi akses atau nonaktifkan modul terdampak, revoke sesi/credential, simpan bukti minimal secara aman, identifikasi scope, perbaiki dan uji nonproduction, pulihkan dari backup terverifikasi bila perlu, lakukan smoke test dan catat keputusan pemilik. Backup P0 menggunakan export DB konsisten + media + manifest checksum, encrypted copy di luar produksi/GitHub; restore isolated, verifikasi hash/FK/visibility, lalu promosi terkontrol. Jangan restore secret/session aktif tanpa prosedur eksplisit. RPO/RTO dan jadwal belum final; OD-03/04/05 policy approved, mekanisme recovery Pending Technical Verification.

## 9. Security test matrix

| Test | Scenario | Expected | Status |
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
| ST-16 | Root/subtype mismatch atau stale lockVersion | Rollback atau conflict | Not Run |
| ST-17 | Preview memakai production credential | Startup/deployment ditolak | Not Run |
| ST-18 | Restore backup rusak atau privat | Rusak ditolak, privat tidak menjadi public | Not Run |
| ST-19 | Expired/revoked/logout session | Protected read/write ditolak | Not Run |
| ST-20 | FAQ Draft/Unlisted/Private melalui search dan detail | Tidak ada question/answer leak | Not Run |

## 10. Production release gates

P0 blocked bila auth/TOTP, direct access, root/subtype integrity, upload access, environment separation, revocation atau restore drill belum lulus. P1 guestbook dan integrasi, P2 compiler/FAQ/PWA tidak boleh diaktifkan sebelum test terkait lulus. Bukti: versi dependency, konfigurasi nonsecret, automated test report, manual test browser, restore manifest dan approval pemilik. Tidak ada bukti eksekusi pada fase ini.

## 11. Traceability and open decisions

Register risiko dan test di atas memetakan FR/SEC; FR-175–186 berstatus Proposed Requirement Detail sesuai baseline bila relevan, bukan perubahan persetujuan produk. BL-01–04 masih Partially Resolved pada desain, belum Closed; BL-05–09 mengikuti gate modul. ALG-010 memerlukan cabang admin yang mengembalikan hasil protected authorization sebelum filter publik; koreksi diterapkan pada ALG-010 v0.1.1. Pending Verification: Better Auth schema, provider configuration, distributed rate limiter, CSP/WASM, R2 grant TTL, scan dan quota. Policy Approved OD-03/04/05; RPO/RTO and schedule open; recovery/restore enforcement Pending Technical Verification. Risiko residual harus ditinjau sebelum go-live.

Gunakan kebijakan retensi awal berikut.

| Data | Kebijakan |
|---|---|
| Konten aktif | Selama masih dibutuhkan |
| Trash | 30 hari sebelum eligible untuk permanent deletion |
| Orphan media | 7 hari setelah dependency check |
| Failed staging upload | 24 jam atau setelah upload grant berakhir, mana yang lebih lama |
| Operational logs | 30 hari |
| Security audit logs | 90 hari |
| Feedback selesai ditangani | Review penghapusan setelah 90 hari |
| Backup | Pertahankan tiga snapshot terakhir yang berhasil diverifikasi |
| Browser-local GPA dan compiler | Sampai pengguna melakukan reset atau browser menghapus data |

Ketentuan:

- Cleanup dilakukan secara manual pada P0.
- Tidak perlu membangun automated retention engine.
- Eligible for deletion tidak berarti otomatis dihapus.
- Jangan menghapus media yang masih direferensikan.
- Jangan menghapus backup valid sebelum penggantinya berhasil diverifikasi.
- Backup tetap terenkripsi dan terpisah dari produksi.
- Retensi dapat ditinjau kembali berdasarkan kebutuhan operasional, kapasitas dan kewajiban yang berlaku.

RPO, RTO dan jadwal backup aktual tetap harus ditetapkan sebelum production deployment.

OD-05 (Policy Approved): restore Trash menjadi Draft dengan visibility sebelumnya; validasi relasi, atribut wajib dan hak distribusi sebelum publikasi ulang manual. Disaster recovery pada environment terisolasi mempertahankan status dan visibility snapshot, menahan distribusi sampai rekonsiliasi privasi/penghapusan dan owner approval; konten meragukan tetap ditahan. Jangan pulihkan sesi lama otomatis. Distribution hold bukan enum Quarantine.

REV-27 media integrity release gate (all Not Run):

| Scenario | Expected | Status |
|---|---|---|
| Old upload grant after finalize | Final object unchanged | Not Run |
| Staging changes after inspection | Only verified final bytes distributed | Not Run |
| Concurrent finalize | Single valid commit; no unverified delivery | Not Run |
| DB commit fails after final object creation | Orphan inaccessible | Not Run |
| Published media replaced | New final object verified before distribution | Not Run |

## 12. References

- Approved Baseline FAQ: PRD.md, DECISIONS.md (DEC-012, DEC-024–029), CONTENT_MODEL.md.
- Phase 04 Master Prompt; TECH_STACK.md, ARCHITECTURE.md, INFRASTRUCTURE.md, DATABASE.md, DATA_DICTIONARY.md, UML.md, ALGORITHMS.md, API.md, INTEGRATIONS.md, COMPILER.md v0.1.0.
- OWASP ASVS https://owasp.org/www-project-application-security-verification-standard/ ; OWASP Cheat Sheet Series https://cheatsheetseries.owasp.org/ (referensi normatif; tidak diperiksa ulang pada batch ini).
- Better Auth https://www.better-auth.com/docs ; Next.js https://nextjs.org/docs ; Cloudflare R2 https://developers.cloudflare.com/r2/ (konfigurasi aktual Pending Verification).

Reconciliation reference: approved OD-01–05 and targeted remediation prompt, 6 Desember 2026. Version references to v0.1.0 above identify original design sources; use reconciled package for current policy. Documentation Fixed / Policy Approved do not mean implemented or tested.

## 13. Revision History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-05 | Initial security proposal; all controls planned and tests not run |
| v0.1.1 | 6 Desember 2026 | REV-01/18/19/21/27/29, OD-03/04/05; targeted reconciliation, no runtime tests. |
