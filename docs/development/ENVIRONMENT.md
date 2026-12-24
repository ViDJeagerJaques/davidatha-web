# ENVIRONMENT.md — Development Environment

| Metadata | Nilai |
|---|---|
| Project | Personal Digital Ecosystem |
| Phase | 05 — Development Preparation |
| Batch | 01 — Development Foundation |
| Version | v0.1.9 |
| Status | Draft — Pending Development Review |
| Owner | Project Owner |
| References | [TECH_STACK](../architecture/TECH_STACK.md), [INFRASTRUCTURE](../architecture/INFRASTRUCTURE.md), [DATABASE](../architecture/DATABASE.md), [AUTHORIZATION](../security/AUTHORIZATION.md), [PRIVACY](../security/PRIVACY.md) |

## 1. Tujuan dan batasan

Menetapkan konfigurasi yang reproducible, aman dan terisolasi untuk pengembangan solo. DEV-01–08 berlaku: dokumentasi Indonesia, identifier Inggris, satu repository, GitHub Flow, agent dalam batas task, Conventional Commits, quality gates, persetujuan dependency dan sinkronisasi dokumentasi. Dokumen ini bukan bukti konfigurasi aktual. Semua resource, versi, koneksi dan script yang belum diuji berstatus Planned atau Pending Verification.

## 2. Prasyarat perangkat dan toolchain

| Komponen | Rencana | Verifikasi sebelum setup |
|---|---|---|
| Perangkat | Komputer pengembang yang dapat menjalankan Node, browser dan database lokal | Disk, RAM, OS, kemampuan build dan browser; angka minimum belum ditentukan |
| Node.js | LTS kompatibel dengan Next.js dan Vercel | Versi dan dukungan runtime |
| pnpm | Package manager baseline | Kompatibilitas Node; versi dipatok setelah review |
| Git | Single repository dan feature branch | Identitas commit, akses repo dan remote yang benar |
| Editor | VS Code atau editor kompatibel | TypeScript, lint, kemampuan debugging |
| PostgreSQL | Lokal atau Neon nonproduksi terisolasi | Versi server, driver, TLS dan transaksi |
| Browser | Browser modern untuk CMS, pengujian dan utilitas | Matriks kompatibilitas runtime dan Playwright |

Jalankan pemeriksaan versi `node --version`, `pnpm --version`, `git --version` hanya ketika setup dimulai. Pin toolchain melalui manifest/konfigurasi yang disepakati, commit lockfile, hindari upgrade otomatis yang tidak direview. Tidak ada installer atau dependency dipasang pada batch dokumentasi ini.

## 3. Konfigurasi lokal (Planned)

1. Pastikan task setup disetujui, repository benar dan branch sesuai [GIT_WORKFLOW](GIT_WORKFLOW.md).
2. Cocokkan package.json, lockfile dan Node/pnpm. Instal dependency hanya setelah DEV-07 dipenuhi.
3. Sediakan PostgreSQL lokal atau resource nonproduksi terpisah dan bucket uji dengan hak minimum. Jika R2 belum tersedia, batasi fitur media; mock untuk unit test bukan bukti integrasi aktual.
4. Buat konfigurasi lokal dari template yang telah direview pada task berikutnya. Isi secret melalui kanal lokal yang aman, bukan Git atau percakapan AI.
5. Validasi environment di server saat startup dan sebelum operasi sensitif; jika variabel wajib hilang, hentikan modul terkait secara aman. Jangan fallback ke production.
6. Jalankan migration pada target yang telah dipastikan nonproduksi. Seed hanya data sintetis. Provisioning admin uji tidak memakai akun produksi.
7. Jalankan script lokal yang benar-benar tersedia. Periksa log tanpa secret, koneksi, build dan smoke test. Catat hasil dan commit terkait.

## 4. Environment matrix

| Resource | Development | Preview | Production |
|---|---|---|---|
| App | Lokal | Deployment branch jika diaktifkan | Deployment disetujui |
| DB | PostgreSQL lokal atau Neon dev terpisah | Neon preview terpisah | Neon production |
| Media | Bucket uji terpisah atau storage lokal | Bucket uji terpisah; namespace hanya jika enforcement akses independen terbukti | Private production R2 |
| Auth | Secret dan identitas uji sendiri | Secret, identitas uji dan origin sendiri | Secret, origin dan admin asli |
| Data | Sintetis | Sintetis | Konten aktual pemilik |
| Credential provider | Disabled default; credential uji bila diperlukan | Credential uji terpisah | Explicit activation |
| Cache | Tidak mengandalkan cache untuk revocable content | Sama dengan policy produksi untuk pengujian | P0 no-store untuk revocable/privat; aset statis boleh cache |
| Migration | Lokal dan disposable | Uji migration terkontrol | Owner approval dan backup sebelum migration |
| Biaya | Lokal diutamakan | Hanya jika isolasi dan kuota memadai | Kuota gratis target Rp0, bukan jaminan |

REV-05 mewajibkan pemisahan database, storage, auth secret dan credential. Utamakan bucket terpisah dengan kredensial minimum per environment. Prefix biasa bukan security boundary; namespace hanya dapat menjadi alternatif jika provider benar-benar menegakkan pembatasan akses independen (read, write, list, delete dan grant) dan negative tests membuktikan tidak ada akses silang. Pending Verification. Jangan memakai resource produksi untuk pengujian. Jika layanan gratis tidak memungkinkan isolasi, gunakan PostgreSQL lokal serta storage lokal untuk Development, atau nonaktifkan Preview yang tidak dapat diisolasi. Mock storage tidak menggantikan pengujian R2 aktual. Menonaktifkan write saja tidak membenarkan pembacaan data privat produksi. Jangan mengaktifkan paket berbayar sebagai fallback.

## 5. PostgreSQL dan Neon

Runtime memakai pooled connection jika kompatibel dengan driver/Drizzle dan transaksi. Migration/export memakai direct connection dengan credential operator terpisah. Gunakan TLS sesuai provider, batas koneksi dan query timeout yang diuji. Hak runtime tidak otomatis mencakup migration atau restore. Jangan mengekspos connection string melalui client bundle.

- Periksa host/database tujuan sebelum generate, migrate, seed, restore atau cleanup.
- Gunakan transaksi atomik root/subtype: tepat satu subtype sesuai kind pada akhir transaksi, termasuk Draft; rollback bila gagal. Operational record tidak dipaksa memiliki subtype.
- Physical schema Better Auth dan constraint detail Pending Verification; jangan menulis tabel provider berdasarkan asumsi.
- Implementasi schema mengikuti tahap fitur; mapping 57 tabel terhadap P0/P1/P2 merupakan REV-07.

## 6. Cloudflare R2

Bucket privat; credential scoped ke environment. Browser hanya menerima grant staging terbatas setelah FullAdmin dan validasi quota, metadata serta izin target. CORS origin tepat sesuai environment. Jangan menganggap CORS sebagai authorization. Final object ditulis service pada key berbeda; verifikasi final bytes, ukuran, signature/MIME dan hash sebelum commit metadata Verified. Grant lama tidak dapat menimpa final object. Penggantian berkas menghasilkan objek baru; gagal commit berarti objek yatim tidak didistribusikan. Mekanisme conditional write, checksum, promosi dan hak akses Pending Verification.

Akses unduhan memeriksa policy konten dan media setiap kali. Signed GET memiliki residual validity hingga expiry; jangan menjanjikan pencabutan seketika. Private proxy/bounded streaming dievaluasi sesuai batas hosting. Tolak ukuran yang tidak dapat diverifikasi. Bersihkan staging setelah periode OD-04 dan grant berakhir; jangan menghapus objek yang masih direferensikan atau dibutuhkan backup.

## 7. Better Auth

Kebijakan sesi Batch 04B yang disetujui pemilik: sesi tetap berlaku 8 jam sejak diterbitkan tanpa perpanjangan otomatis. Challenge berlaku 5 menit. Operasi sensitif yang mensyaratkan reauthentication harus memeriksa usia bukti faktor terbaru dengan batas 10 menit. PostgreSQL adalah sumber sesi otoritatif dan cookie cache tidak aktif. Trusted-device bypass tidak aktif untuk P0. Sesi password hanya memberi akses ke alur MFA dan logout. FullAdmin memerlukan bukti faktor kedua pada sesi yang sama.

### Implementasi lokal Batch 04B

- `0001_auth_foundation` menambahkan tabel provider `user`, `account`, `session`, dan `verification`. Index singleton membatasi satu administrator dan `session.second_factor_at` menyimpan timestamp verifikasi sesi. `0002_auth_mfa_recovery` menambahkan enrollment `two_factor`, flag provider, dan audit recovery minimum. Migration hanya dijalankan oleh owner secara eksplisit.
- Handler HTTP menggunakan origin loopback persis, respons `no-store`, daftar operasi yang diizinkan, dan sesi PostgreSQL. Token provider tetap berada di cookie HttpOnly dan tidak dikembalikan lewat JSON. Challenge, sesi password, dan sesi FullAdmin berbeda. Bukti faktor disimpan setelah verifikasi provider dan diikat ke sesi aktual dari cookie yang ditandatangani. Permintaan trusted-device diabaikan dan cookie trusted-device dibuang sebelum provider menerima request.
- Recovery lokal memakai role operator dengan credential terpisah, konfirmasi interaktif, dan satu transaksi yang mencabut semua sesi, menghapus challenge serta enrollment, dan mencatat identitas operator serta waktu. Enrollment ulang memerlukan password akun yang ada dan TOTP baru. Audit umum dan mekanisme otorisasi CMS tetap mengikuti TASK-013–015.
- `qrcode-generator` 2.0.4 merender QR secara lokal dengan kode manual sebagai alternatif. Salin kode pemulihan ke tempat offline sebelum meninggalkan layar. UI login memakai identitas teks sementara sampai TASK-060.

| Role lokal | Hak autentikasi yang diuji pada fixture |
|---|---|
| Owner migration | Memiliki schema dan tabel serta menjalankan DDL dan grant eksplisit. |
| Runtime | `USAGE` schema, `SELECT` pada `user`/`account`, `UPDATE` kolom `two_factor_enabled` dan `updated_at` di `user`, `SELECT/INSERT/DELETE` pada `session` dan `UPDATE` kolom `second_factor_at`, DML `verification`, serta `SELECT/INSERT/UPDATE` pada `two_factor`. |
| Operator | `USAGE`, `SELECT/INSERT` pada `user`/`account`, `UPDATE` kolom `two_factor_enabled` dan `updated_at` di `user`, `SELECT/DELETE` pada `session`/`verification`/`two_factor`, dan `INSERT` ke `auth_recovery_event`. |

Untuk setup akun sintetis di database lokal terisolasi, gunakan urutan berikut. Gunakan credential yang berbeda per role dan environment. Jangan menyalin credential ke terminal, bukti atau laporan.

1. Tentukan environment `development` atau `test` dan verifikasi database target nonproduksi. Tinjau SQL migration baru. Jalankan `pnpm db:migrate development` atau `pnpm db:migrate test` dengan role owner sesudah target disetujui.
2. Administrator PostgreSQL menyiapkan role LOGIN `davidatha_dev_operator` atau `davidatha_test_operator` dengan password unik melalui prompt psql. Role tidak memiliki hak administratif, DDL, TEMP, membership, atau akses silang. Beri `CONNECT` hanya ke database terkait. Owner memberi grant sesuai tabel di atas. [SQL grant yang diuji](../../tests/poc/auth-test-grants.ts)
3. Isi `BETTER_AUTH_URL` dengan origin persis, misalnya `http://127.0.0.1:3000`, dan `BETTER_AUTH_SECRET` dengan 32 byte acak dalam 64 karakter hex. Gunakan file `.env.local` atau `.env.test.local` yang diabaikan Git dan origin serta secret berbeda di masing-masing environment. Simpan `DATABASE_OPERATOR_URL` hanya di environment terminal operator untuk command lokal. Launcher web mengosongkan `DATABASE_URL` dan `DATABASE_OPERATOR_URL` sebelum memulai Next.js. URL database mengikuti target loopback dan format yang ada.
4. Operator menjalankan `node scripts/auth-operator.mjs provision development` atau `node scripts/auth-operator.mjs provision test` dari terminal interaktif. `recover` menggantikan `provision` hanya saat menjalankan recovery lokal yang disetujui. Jangan jalankan terhadap akun asli tanpa persetujuan eksplisit.

Set `TASK010_PG_BIN` ke direktori binary PostgreSQL untuk `pnpm exec vitest run tests/poc/auth-foundation.test.ts tests/poc/auth-mfa.test.ts` dan `pnpm test:e2e`. Uji browser memakai UI Next.js dan handler autentikasi yang sama melalui intersepsi Playwright, dengan database disposable. Pemeriksaan konfigurasi dan grant untuk database pemilik tetap menjadi langkah lokal terpisah.

Gunakan satu administrator per environment, tanpa public registration. Provisioning lokal terkendali; TOTP wajib P0. Sesi parsial tidak memenuhi FullAdmin. Exact origin, cookie HttpOnly/Secure pada HTTPS, host-only, SameSite sesuai alur dan diuji. Development HTTP lokal hanya jika konfigurasi yang terisolasi memang membutuhkannya; jangan membawa kelonggaran ini ke Preview/Production.

OD-03 Approved: recovery code single-use sebagai mekanisme utama faktor kedua; controlled local recovery terakhir dengan akses operator sah, revoke sesi, enrollment authenticator baru dan verifikasi faktor kedua. Tidak ada akun admin permanen tambahan atau bypass publik. Physical schema, API plugin, cookie policy, challenge expiry, session expiry, revocation, recovery code consumption dan distributed limiter masih Pending Verification. Fresh reauthentication wajib untuk approval/promotion restore melalui CMS.

### TASK-010 — hasil PoC Better Auth 1.7.29

Pemilik menyetujui `better-auth@1.7.29` sebagai devDependency exact untuk PoC. Package dan adapter berlisensi MIT. Adapter PostgreSQL diekspor melalui `better-auth/adapters/drizzle` dan memakai Drizzle ORM/Kit dan `pg` existing. `pnpm install --frozen-lockfile`, `pnpm peers check` dan `pnpm audit` lulus, dengan nol advisory pada hasil audit registry yang diperiksa. Baseline migration `categories` dan `tags` tetap berlaku. [Rilis Better Auth 1.7.29](https://github.com/better-auth/better-auth/releases/tag/v1.7.29)

| Gap | Sumber dan temuan | Mitigasi, task dan gate |
|---|---|---|
| AUTH-01 | REV-04. Adapter Drizzle memakai mapping fixture `user`, `session`, `account`, `verification`, `two_factor` dan `rate_limit`. Drizzle Kit menghasilkan DDL dan owner menerapkannya pada dua DB kosong. | Tinggi. TASK-011 perlu review migration, constraint dan grant aktual serta persetujuan schema. Mapping fixture membuktikan kompatibilitas subset yang diuji. |
| AUTH-02 | REV-22, FR-090–095. Sesi yang dicabut masih diterima oleh konfigurasi pembanding dengan cookie cache. Konfigurasi tanpa cache menolaknya. Middleware freshness provider membedakan sesi fresh dari sesi lama yang masih aktif. | Tinggi. TASK-011/013 memakai sumber otoritatif PostgreSQL tanpa cookie cache untuk setiap operasi terlindungi, dengan identity, expiry, revocation dan bukti faktor kedua per sesi. TASK-015 dan operasi yang mensyaratkan fresh reauth perlu guard tersendiri. Durasi produk memerlukan keputusan pemilik. |
| AUTH-03 | OD-03. TOTP enrollment dan challenge lulus. Recovery code terenkripsi, kode invalid/replay ditolak, dan satu dari dua percobaan paralel berhasil. Operator fixture dapat mencabut semua sesi dan login berikutnya kembali ke challenge parsial. | Tinggi. TASK-012 perlu alur operator terkendali dan audit, pemutusan sesi, enrollment ulang dan verifikasi faktor sebelum FullAdmin. PoC membuktikan bagian provider dan revocation operator. Prosedur pemulihan ujung ke ujung masih Not Run dan memerlukan review. |
| AUTH-04 | SEC-01/02. Signup publik mendapat HTTP 400 `EMAIL_PASSWORD_SIGN_UP_DISABLED`. Kontrol dengan signup diaktifkan pada role runtime dan grant yang sama mendapat HTTP 422 `FAILED_TO_CREATE_USER`. Fixture internal membuat satu admin sintetis. Akses harness ditolak saat anonymous atau challenge parsial dan diterima setelah faktor sah. | Tinggi. TASK-011/013 harus mengikat bukti faktor kedua ke sesi dan memastikan alur enrolment, trusted device, serta jalur penerbitan sesi tidak melewati guard. Harness hanya memeriksa identitas admin, sesi provider dan flag enrollment. Privilege provisioning terpisah dan perlu review. |
| AUTH-05 | REV-24. Dua instance adapter berbagi counter PostgreSQL untuk login HTTP, verifikasi TOTP dan recovery code, menghasilkan 429. Pencabutan grant tabel limiter dalam fixture memblokir login. Panggilan internal `auth.api` berada di luar limiter bawaan. | Tinggi. TASK-014 perlu verifikasi paralel dan lintas instance deployment, sumber IP tepercaya, seluruh jalur sensitif, failure handling dan batas kebijakan yang disetujui. Penyimpanan memory hanya untuk satu proses. |

**Mapping fisik fixture.** Keenam tabel memakai PK teks. `user.email` dan `session.token` unik. Session, account dan two-factor memiliki FK ke user dengan cascade. Fixture menambahkan unique `(provider_id, account_id)` dan index FK/identifier. Session dan verification mempunyai timestamp expiry wajib. `account.password` menyimpan hash untuk credential account dan nullable untuk model provider umum. Kolom token eksternal tetap nullable dan provider sosial tidak digunakan. Field rahasia TOTP dan recovery code terenkripsi pada skenario yang diuji. Tabel limiter opsional menyimpan key unik, count dan timestamp counter. Lihat [fixture Drizzle](../../tests/poc/auth-schema.ts) dan [dokumentasi adapter](https://better-auth.com/docs/adapters/drizzle).

**Reproduksi.** Tetapkan `TASK010_PG_BIN` ke direktori binary PostgreSQL yang memiliki `initdb` dan `pg_ctl`, lalu jalankan `pnpm exec vitest run tests/poc/better-auth.test.ts`. Harness memulai cluster sementara di loopback dengan SCRAM, credential sintetis dan port sementara, membuat dua DB terisolasi dan menghentikan cluster setelah pengujian. DB pemilik, environment aplikasi dan schema production bukan input harness. Durasi expiry/freshness dan threshold limiter di sini hanya fixture. Lihat [skenario pengujian](../../tests/poc/better-auth.test.ts).

| Skenario | Hasil aktual pada PostgreSQL disposable |
|---|---|
| Sesi valid, expired, revoke, logout | Sesi valid diterima. Expiry, revoke dan sign-out membuat cookie lama ditolak. |
| Cache stale dan freshness | Pembanding cache menerima sesi yang sudah dicabut. Konfigurasi otoritatif menolak. Endpoint provider `list-sessions` menolak sesi yang melewati fresh age dengan 403. |
| Anonymous, parsial, TOTP valid/invalid | Anonymous dan challenge parsial ditolak. TOTP invalid ditolak. TOTP sah menghasilkan sesi yang diterima harness untuk admin sintetis. |
| Kode pemulihan valid, invalid, reuse dan konkurensi | Kode valid diterima sekali. Kode salah dan replay ditolak. Dua koneksi menerima tepat satu keberhasilan saat memakai kode yang sama. |
| Isolasi dan privilege | Cookie lintas environment ditolak. Koneksi DB silang, DDL, TEMP dan penghapusan user oleh runtime ditolak. |
| Penyimpanan limiter dan kegagalan | Counter SQL dibagi dua koneksi. Rate limit HTTP menghasilkan 429. Hilangnya akses ke storage memblokir login dan tidak menerbitkan sesi. |

**Grant fixture dan handoff.** Owner membuat schema dan menjalankan provisioning sintetis. Runtime mendapat `USAGE` schema, baca `user`/`account`, pembaruan timestamp user, DML `session`/`verification`/`rate_limit`, dan baca/perbarui `two_factor`. Review grant per jalur sebelum migrasi nyata. Pertahankan origin dan secret unik per environment, cookie cache nonaktif, serta satu admin lewat jalur provisioning lokal. Belum ada approval untuk publish auth handler, migration auth, perubahan durasi sesi, atau pembukaan Preview/Production. Status TASK-010 **Ready for Review** untuk scope PoC. TASK-011 menunggu review pemilik atas hasil dan gate di atas.

## 8. Vercel dan domain

Vercel Hobby merupakan baseline untuk personal noncommercial website; persyaratan paket, payload, compute, bandwidth, deployment protection dan cron belum diverifikasi ulang. Jangan mengasumsikan project Vercel atau GitHub integration sudah dibuat. Preview hanya menggunakan konfigurasi Preview sendiri. Production deployment dan migration membutuhkan approval pemilik; jangan mengandalkan auto-deploy sebelum release control dikonfirmasi.

Domain `davidatha.my.id` tercatat pada INFRASTRUCTURE sebagai domain yang dibeli melalui Exabytes Indonesia. Nameserver yang dilaporkan pemilik: `ns1.vercel-dns.com`, `ns2.vercel-dns.com`. Mapping aplikasi dan HTTPS Pending Verification. Jangan mengubah DNS, menambah domain compiler atau mengaktifkan resource pada batch ini. Periksa certificate, canonical origin dan redirect sebelum rilis.

## 9. Environment variable registry

Nama berikut berasal dari INFRASTRUCTURE.md; seluruhnya **Proposed names** sampai konfigurasi implementasi dikonfirmasi. D = Development, V = Preview, P = Production; setiap environment memakai nilai sendiri. Required mengacu pada saat modul aktif, bukan kewajiban mengisi fitur P1/P2 saat P0. Tidak ada nilai aktual disimpan di sini.

| Variable | Purpose | Environment | Required | Sensitive | Verification Status |
|---|---|---|---|---|---|
| DATABASE_URL | Runtime pooled PostgreSQL connection | D/V/P | P0 | Yes | Pending Verification |
| DATABASE_DIRECT_URL | Migration/export operator connection | D/V/P ops only | P0 ops | Yes | Pending Verification |
| BETTER_AUTH_SECRET | Auth signing/encryption sesuai provider | D/V/P | P0 | Yes | Pending Verification |
| BETTER_AUTH_URL | Canonical auth origin | D/V/P | P0 | No | Pending Verification |
| R2_ACCOUNT_ID | Storage account identifier | D/V/P | P0 media | Restricted | Pending Verification |
| R2_ACCESS_KEY_ID | Storage adapter credential ID | D/V/P | P0 media | Yes | Pending Verification |
| R2_SECRET_ACCESS_KEY | Storage adapter secret | D/V/P | P0 media | Yes | Pending Verification |
| R2_BUCKET | Bucket target | D/V/P | P0 media | Restricted | Pending Verification |
| APP_ORIGIN | Server origin validation | D/V/P | P0 | No | Pending Verification |
| CRON_SECRET | Authenticated scheduled trigger | Environment fitur aktif | P2 if enabled | Yes | Pending Verification |
| GITHUB_TOKEN | Optional server-side repository sync | Isolated test/prod | P1 if needed | Yes | Pending Verification |
| PROVIDER_ENCRYPTION_KEY | Encryption key untuk credential persisten | Environment fitur aktif | Conditional | Yes | Pending Verification |

Nama OAuth provider, compiler origin dan konfigurasi tambahan tidak difinalkan sampai kontrak provider/runtime ditinjau. Runtime deployment tidak memerlukan direct DB credential jika migration dilakukan dari lingkungan operator; jangan menyuntikkan credential ops ke proses aplikasi tanpa alasan.

## 10. Rencana template `.env.example`

Pada task setup berikutnya, buat template dengan nama variabel di atas, nilai kosong/placeholder nonrahasia, komentar required/conditional serta pemisahan runtime dan ops. Template bukan secret store. Tidak membuat `.env` atau `.env.example` aktual di batch ini. Gunakan mekanisme config Next.js yang diverifikasi; hanya konfigurasi yang sengaja publik boleh menggunakan `NEXT_PUBLIC_`. Jangan menaruh token, DSN, storage key, recovery code atau credential encryption key dalam public prefix.

## 11. Secret lifecycle

- Simpan secret development di penyimpanan lokal yang diabaikan Git; production di konfigurasi server provider dengan akses minimal. Pisahkan kredensial per environment, service dan operator.
- Jangan menyalin file environment ke issue/PR/AI prompt atau log. Redact connection strings, Authorization header, signed URLs, cookie dan provider payload.
- Rotasi credential yang bocor segera; penghapusan dari commit tidak cukup. Revoke akses terkait, periksa audit dan lakukan prosedur incident response.
- Refresh token yang berubah memerlukan penyimpanan server-side terlindungi dan rotasi atomik jika provider mengeluarkan pengganti; mekanisme final Pending Verification (REV-14). Jangan menganggap environment variable otomatis cocok untuk token berotasi.
- Backup encryption key dikelola terpisah dari backup; prosedur akses dan recovery pemilik wajib terdokumentasi.

## 12. Migration, seed dan test fixtures

Migration Drizzle Kit dirancang per domain dan prioritas. Generate SQL, review perubahan dan dependency order, test pada DB terisolasi, simpan evidence. Jangan auto-migrate pada cold start, gunakan direct connection hanya untuk task operator. Perubahan destruktif memerlukan approval, backup terverifikasi dan rencana pemulihan; rollback aplikasi tidak otomatis membalik schema.

Fixture sintetis deterministic: root/subtype sah dan gagal, Draft/Private/Unlisted, FAQ Published+Public, media pending/verified, recovery code sekali pakai, sesi parsial, hasil GPA sintetis. Jangan menyalin transcript, kontak, data pribadi, secret atau konten produksi ke Preview. Seed hanya setelah pemeriksaan environment; blokir seed sintetis pada Production. Admin produksi diprovisioning terpisah melalui prosedur yang disetujui. Test cleanup tidak boleh menyasar database produksi.

## 13. Integrasi eksternal

| Provider | Default | Konfigurasi ketika fitur aktif |
|---|---|---|
| GitHub | Manual P0; sync P1 optional | Server credential dengan scope minimum bila diperlukan; stable external identity |
| Spotify | Disabled | Eligibility, scope, callback dan refresh lifecycle diverifikasi |
| MyAnimeList | Manual fallback | API access dan credential sesuai terms aktual |
| Letterboxd | Manual/import yang diizinkan | Jangan mengasumsikan API otomatis atau scraping |
| Lighthouse | Benchmark aktual | Catat URL, kondisi, waktu, versi alat dan hasil nyata |

OD-02 melindungi atribut manual dan status/visibility. Provider gagal tidak menghapus manual content. Jangan mengaktifkan API berbayar tanpa approval. Semua credential dan data uji terpisah. AI provider tidak termasuk integrasi aktif.

## 14. Compiler dan browser-local utility

GPA tidak mengirim simulasi ke produksi. Compiler P2 browser-first; HTML/CSS/JS, kandidat Pyodide/SQL.js; bahasa lanjutan ditunda. Trusted editor di main origin dapat menyimpan source/preferences secara lokal; runtime origin terisolasi hanya menerima pesan tervalidasi dan state sementara. Jangan memberi runtime akses cookie, storage utama, DOM, DB atau credential. Namespace bukan security boundary. CSP, sandbox, origin, dedicated channel, nonce, runId, timeout, resource limits dan kompatibilitas perlu diuji. Tidak ada jaminan hard memory limit lintas browser. Tidak membuat konfigurasi runtime atau domain baru sekarang.

## 15. Kuota dan biaya

| Resource | Baseline | Tindakan sebelum activation |
|---|---|---|
| Vercel Hobby | Target gratis personal | Verifikasi terms, compute, payload, bandwidth, cron |
| Neon Free | Target gratis | Verifikasi storage, compute, connections dan isolation |
| R2 Standard | Usage-based di atas allowance | Verifikasi billing, operasi, storage dan transfer; alert bukan hard cap |
| GitHub | Satu repository | Verifikasi Actions, artifact quota dan branch protection |
| Domain | Biaya domain di luar target Rp0 | Baseline mencatat Rp3.000 awal dan estimasi renewal Rp54.000/tahun; verifikasi ketika perlu |

Batas upload dan request ditetapkan setelah verifikasi kuota. Pantau penggunaan; hentikan grant/sync sebelum budget threshold. Jika tidak dapat membatasi risiko biaya, tunda aktivasi fitur. Catat OD-04: Trash 30 hari, orphan media 7 hari setelah dependency check, failed staging 24 jam atau expiry grant (mana lebih lama), log operasional 30 hari, audit keamanan 90 hari, feedback review 90 hari, tiga backup terverifikasi terakhir. Cleanup manual P0; eligible tidak berarti auto-delete. Backup terenkripsi terpisah, jangan hapus backup valid sebelum pengganti diverifikasi. RPO/RTO dan jadwal backup belum final.

## 16. Troubleshooting

| Gejala | Pemeriksaan aman | Tindakan |
|---|---|---|
| Build gagal | Versi Node/pnpm, lockfile, script nyata | Reproduksi lokal; jangan upgrade semua dependency sekaligus |
| DB gagal | Target environment, TLS, pool, credential scope | Redact DSN; jangan fallback prod |
| Login loop | Canonical origin, cookie, challenge/session provider | Periksa partial vs FullAdmin; jangan bypass TOTP |
| Upload gagal | Grant expiry, CORS, ukuran, staging/final state | Ulang terkontrol; jangan menandai Verified manual |
| Preview tidak terisolasi | DB/storage/secret scope | Nonaktifkan Preview; jangan menggunakan resource prod |
| Provider rate limit | Response dan Retry-After yang didukung | Backoff terbatas, fallback manual |
| Compiler tidak berhenti | Runtime lifecycle dan worker disposal | Hentikan runtime/disable bahasa; jangan pindah eksekusi ke backend |
| Kuota mendekati batas | Dashboard penggunaan dan log redacted | Tahan operasi opsional dan minta approval bila perlu biaya |

## 17. Environment verification checklist (Not Run)

- [ ] Versi toolchain dan lockfile terverifikasi; lint/typecheck/test/build tersedia.
- [ ] Development, Preview dan Production memiliki DB, media dan credential terisolasi; fixture bukan data asli.
- [ ] Secret tidak masuk client bundle, Git, log atau artifact.
- [ ] Runtime DB role tidak memiliki privilege ops; migration test rollback/recovery diperiksa.
- [ ] TOTP, partial session, recovery dan revocation diuji; public registration ditolak.
- [ ] R2 private access, staging/final overwrite, concurrent finalize dan orphan cleanup diuji.
- [ ] Backup encrypted, manifest/checksum dan restore drill; OD-05 distribution hold dan approval diperiksa.
- [ ] Origin, HTTPS dan canonical domain diperiksa sebelum production.
- [ ] Rate limiting distributed, batas upload, quota, billing dan biaya dievaluasi.
- [ ] Integrasi dan compiler masing-masing hanya diaktifkan setelah gate terkait lulus.

## 18. Pending verification dan handoff

REV-04/07/09/14/16/17/22/24/27/28 tetap terbuka secara teknis. REV-26 belum terkonfirmasi. Bawa ke TASKS/TESTING batch berikutnya: versi kompatibel, schema Better Auth, root/subtype constraint, upload integrity, rate limiter, session policy, restore drill, RPO/RTO, schedule backup, compiler CSP/protocol, kuota aktual. Koreksi label kebijakan recovery API/AUTHORIZATION dan retention INTEGRATIONS perlu dilakukan terpisah; OD-03/04 sudah Approved. Tidak ada modifikasi baseline di sini.

## Implementasi lokal Batch 03 — untuk review

Gunakan APP_ENV development atau test; Preview dan Production ditolak sampai isolasi diverifikasi. DATABASE_URL hanya untuk migration dengan role owner; DATABASE_RUNTIME_URL untuk koneksi runtime dengan role non-owner tanpa CREATE atau TEMP. Keduanya harus menunjuk 127.0.0.1:5432 ke pasangan database dan role lokal yang sesuai. Isi credential langsung dalam .env.local atau .env.test.local yang tidak dilacak; encode karakter khusus password pada URL. Jangan tampilkan atau simpan nilai credential dalam laporan. Tes hanya menggunakan data sintetis pada database test khusus. Nama dan loopback bukan bukti cukup untuk isolasi cloud.

Jalankan pnpm db:generate untuk menghasilkan SQL dan review; pnpm db:migrate test atau pnpm db:migrate development memeriksa target, identitas, privilege, membership, akses silang, hash riwayat migration dan snapshot sebelum migration. Preflight server menolak APP_ENV invalid sebelum membuka port. Tidak ada migration otomatis pada startup. Rollback transaksi bukan downgrade migration atau pemulihan backup.

## Implementasi Batch 04C — Authorization, Rate Limiting & Account Security

- **Migration aditif `0003_security_rate_limit_audit_settings`:** Menambahkan tabel `rate_limit`, `audit_logs` (retensi 90 hari sesuai `OD-04`), dan `website_settings` (`feature_flags` untuk `FR-132`).
- **Least-privilege grants `runtime`:** `rate_limit` (`SELECT, INSERT, UPDATE, DELETE`), `audit_logs` (`SELECT, INSERT` saja; `UPDATE`/`DELETE` ditolak), `website_settings` (`SELECT, INSERT, UPDATE`), dan `account` (`UPDATE (password, updated_at)` khusus operasi server sah).
- **Trusted client identity (`SEC-06`):** Header `X-Forwarded-For` / `X-Real-IP` dari client tidak dipercaya. Identitas hanya mengambil `x-vercel-forwarded-for` apabila `TRUSTED_PROXY_PLATFORM=vercel` terkonfigurasi eksplisit, atau fallback bucket non-spoofable yang di-hash SHA-256.
- **Rate limiter terdistribusi PostgreSQL (`SEC-07`):**
  - `sign_in` (5 gagal / 15 menit, reset saat login valid) + `sign_in_flood` (20 total / 15 menit).
  - `verify_totp` & `verify_backup_code` (masing-masing 5 gagal / 15 menit, reset saat verifikasi valid) + `*_flood` (20 total / 15 menit).
  - `two_factor_enable` & `change_password` (5 percobaan / 15 menit).
  - `admin_settings_mutation` (20 percobaan / 15 menit).
  - *Key derivation:* `<operation>:<sha256_prefix(identity)>`. *Reset:* otomatis saat selisih waktu melewati window (tanpa permanent lockout). *Trade-off:* memakai 1 row lock per bucket pada PostgreSQL (Rp0, konsisten lintas instance) dan fail-closed (HTTP 503) ketika storage tidak tersedia.

### Konfigurasi idempotency CMS

- Sediakan `CMS_IDEMPOTENCY_HMAC_KEY` berupa 32 byte acak dalam 64 karakter hex. Gunakan secret khusus di konfigurasi server yang diabaikan Git. Semua instance dalam satu environment harus memakai key aktif yang sama. Pisahkan nilainya antar-environment dan dari secret autentikasi. Konfigurasi yang tidak valid membuat mutasi CMS gagal tertutup.
- Untuk rotasi, distribusikan key baru sebagai `CMS_IDEMPOTENCY_HMAC_VERIFY_KEY` pada seluruh instance sementara key lama tetap aktif. Setelah rollout pertama selesai, jadikan key baru aktif dan key lama sebagai secondary. Selama rollout, kedua versi instance dapat memverifikasi hasil dari dua key. Hapus secondary lama setelah 24 jam ditambah toleransi 5 menit sejak instance terakhir berhenti menandatangani dengan key lama. Hindari rotasi bertumpuk dalam window yang sama.
- Digest idempotency key dan PK tidak berubah saat secret dirotasi. Bila key verifikasi lama hilang, replay atas record yang masih tersimpan gagal dengan conflict. Rekonsiliasi isi dan audit sebelum membuat intent baru. Setelah restore yang mungkin menghilangkan ledger, tahan retry ambigu sampai admin telah memeriksa hasil sebelumnya.
- Ledger eligible untuk cleanup manual setelah 30 hari dari `created_at`. Penghapusan berada pada operator administratif yang terotorisasi dan harus dicakup pemeriksaan TASK-057. Ini merupakan kebijakan khusus ledger yang telah disetujui untuk TASK-018. Retensi audit/log OD-04 tetap berlaku. Runtime ledger hanya memiliki SELECT dan INSERT. Cleanup produksi belum diverifikasi.

### Verifikasi R2 staging/final (TASK-019)

- Dependency yang disetujui (`DEV-07`): `@aws-sdk/client-s3` `3.1185.0` dan `@aws-sdk/s3-request-presigner` `3.1185.0` (tanpa SigV4 manual). Adapter [r2-storage.ts](../../src/lib/server/r2-storage.ts) bersifat `server-only` dan memvalidasi `assetId` UUID, `prefix`, `version`, serta asosiasi `stagingKey`.
- Batas PoC dan kuota yang disetujui: PoC maksimal `100 MB` (`100` Class A/hari, `1.000` Class B/hari), kapasitas media P0 maksimal `2 GB`, gambar maksimal `10 MB`, PDF maksimal `25 MB`, presigned PUT TTL `5 menit` (`300s`), bucket tetap privat.
- Batasan `R2BudgetGuard` (`F-01`): `R2BudgetGuard` adalah penghitung in-memory per proses untuk batas PoC, bukan enforcement persisten lintas instance/retry, bukan penghitung kapasitas bucket aktual, dan bukan jaminan Rp0. Enforcement persisten di PostgreSQL, accounting retry, konkurensi, dan batas direct upload menjadi gate wajib `TASK-020`.
- Pembacaan dan verifikasi (`F-02`, `F-03`): `promoteStagingToFinal` memeriksa `HeadObject.ContentLength` sebelum download, membaca stream secara bounded (membatalkan stream jika melebihi batas tanpa bergantung pada `Content-Length` saja), lalu memverifikasi ulang bytes, ukuran, magic-byte MIME, dan SHA-256 pada objek final aktual setelah `PutObject` kondisional (`IfNoneMatch: "*"` + `ChecksumSHA256`).
- Batasan isolasi dan domain (`F-04`): PoC pada bucket `davidatha-dev` membuktikan konektivitas bucket, penolakan akses anonim langsung pada endpoint S3, dan penolakan bucket nonexistent/tak dimiliki. Ini tidak membuktikan isolasi IAM lintas dua bucket eksisting apabila belum ada bucket kedua. Status `r2.dev` public development URL dan custom domain harus tetap nonaktif dan diverifikasi secara operasional di dashboard Cloudflare sebelum rilis; penambahan bucket terpisah memerlukan persetujuan pemilik.
- Batasan `REV-27` dan cleanup (`F-05`, `F-06`): Cleanup (`cleanupTestPrefix`) dibatasi pada prefix unik PoC dengan pagination penuh, verifikasi nol objek tersisa, dan tidak menelan error. Pengujian `REV-27` membuktikan penolakan grant lama pasca-finalize, mutasi staging di tengah proses finalize, konflik `412/409` pada concurrent finalize, dan pembuatan key `v2` baru. Simulasi kegagalan commit via callback (`onBeforeCommit`) bukan bukti transaksi PostgreSQL aktual; transaksi DB `media_assets`, rekonsiliasi orphan, serta concurrent finalize dengan bytes/versi berbeda menjadi gate integrasi wajib `TASK-020`.

### Media upload dan distribusi privat (TASK-020)

- Migration `0006_media_assets_and_quota` menambahkan `media_assets`, `content_media` (`ON DELETE RESTRICT`), dan `media_usage_buckets` (kuota persisten lintas instance: `global:p0_media` untuk `used_bytes`/`reserved_bytes` dan `daily:YYYY-MM-DD` untuk Class A/B ops termasuk accounting retry).
- Grants runtime ([media-runtime-grants.sql](../../scripts/media-runtime-grants.sql)): `SELECT`, column-level `INSERT`/`UPDATE` pada `media_assets` (tanpa `DELETE` dan tanpa hak ubah `id`/`staging_key`/`grant_expires_at`), `SELECT`/`INSERT`/`UPDATE`/`DELETE` pada `content_media`, serta `SELECT`/`INSERT`/`UPDATE` pada `media_usage_buckets` (tanpa `DELETE`).
- Route handlers: `POST/GET /api/admin/media` (`OP-050`–`OP-052`, Asset Picker `FR-206`), `GET /api/admin/media/[id]` (`OP-054`), dan `GET /api/media/[id]` (`OP-009`, menegakkan `ALG-010` dengan `Cache-Control: no-store` dan `X-Content-Type-Options: nosniff`).
- Validasi file ([media-validation.ts](../../src/lib/server/media-validation.ts)) memeriksa magic bytes serta struktur container/chunk/header/trailer (PNG `IHDR`/`IDAT`/`IEND`/CRC/zlib, JPEG `SOI`/`SOF`/`EOI`, WebP `RIFF`/`WEBP`, PDF header/`obj`/`%%EOF`) dan tidak mengklaim cakupan parser spesifikasi penuh.
- Keterbatasan dan residual gate: isolasi IAM lintas dua bucket eksisting belum dapat dibuktikan dengan satu bucket `davidatha-dev` (residual gate sebelum produksi); `r2.dev` public development URL dan custom domain wajib tetap nonaktif pada dashboard Cloudflare; presigned PUT direct upload tidak dapat ditegakkan oleh server setelah URL diterbitkan dan batas aplikasi bukan hard cap tagihan Cloudflare.

### Mode Preview Read-Only Terisolasi (Izin Pemilik Batch 10)

- Atas izin pemilik pada Batch 10, `validateRuntimeEnvironment` pada [environment.ts](../../src/lib/server/environment.ts) (dipanggil oleh [instrumentation.ts](../../src/instrumentation.ts)) mengizinkan `VERCEL_ENV="preview"` saat `APP_ENV` kosong atau `"preview"` dalam mode `preview-readonly` agar halaman publik (`/`, `/profile`, `/now`, `/contact`, `/portfolio/projects`, `/portfolio/github`, `/prototype`) dapat tampil dengan data kosong jujur atau teks contoh berlabel.
- `validateEnvironment` tetap fail-closed menolak `VERCEL_ENV="preview"` pada seluruh modul database, autentikasi, R2, backup, maintenance, migrasi, serta rute admin dan mutasi apa pun. Meskipun kredensial produksi secara tidak sengaja berada di environment preview, modul data/auth/storage tetap menolak koneksi dan halaman publik tetap fallback ke keadaan kosong jujur. `distribution_hold` tetap `true`.

## 19. Riwayat revisi

| Versi | Tanggal | Perubahan |
|---|---|---|
| v0.1.0 | 6 Desember 2026 | Rancangan environment terisolasi, registry, verifikasi dan workflow operasional; semua pengujian Not Run. |
| v0.1.1 | 6 Desember 2026 | DEV-REV-01; perjelas storage boundary, fallback lokal dan negative test. |
| v0.1.2 | 6 Desember 2026 | Batch 03: guard dan workflow PostgreSQL lokal; isolasi cloud tetap belum diverifikasi. |
| v0.1.3 | 6 Desember 2026 | Remediasi Batch 03: preflight server dan validasi riwayat migration. |
| v0.1.4 | 6 Desember 2026 | Pisahkan hak runtime DML dan owner migration. |
| v0.1.5 | 7 Desember 2026 | Catat checkpoint pemeriksaan sumber Better Auth dan gate PoC TASK-010. |
| v0.1.6 | 7 Desember 2026 | Catat hasil PoC PostgreSQL dan batas konfigurasi Better Auth TASK-010. |
| v0.1.7 | 7 Desember 2026 | Bedakan penolakan signup oleh kebijakan provider dari kegagalan privilege pada bukti AUTH-04. |
| v0.1.8 | 7 Desember 2026 | Catat keputusan pemilik mengenai expiry sesi, challenge, freshness dan status MFA per sesi. |
| v0.1.9 | 7 Desember 2026 | Dokumentasikan migration auth lokal, grant operator/runtime, MFA, recovery, dan cara verifikasi disposable. |
| v0.1.10 | 7 Desember 2026 | Batch 04C: dokumentasikan migration `0003`, least-privilege grants, trusted identity, dan kebijakan rate limiter PostgreSQL (`SEC-01`–`SEC-07`). |
| v0.1.11 | 8 Desember 2026 | TASK-018: konfigurasi dan rotasi secret HMAC, kelayakan cleanup ledger, serta rekonsiliasi retry. |
| v0.1.12 | 8 Desember 2026 | TASK-019: dokumentasikan hasil PoC Cloudflare R2 nonproduksi (`davidatha-dev`), `@aws-sdk/client-s3` `3.1185.0`, batas kuota/TTL, dan bukti `REV-18/19/27`. |
| v0.1.13 | 8 Desember 2026 | TASK-019 remediasi (`F-01`–`F-06`): bounded streaming, post-write final verification, batasan `R2BudgetGuard`, cleanup terverifikasi, dan gate `TASK-020`. |
| v0.1.14 | 8 Desember 2026 | TASK-020: dokumentasikan migration `0006`, `media-runtime-grants.sql`, kuota persisten, validasi struktural, dan residual gate produksi. |
| v0.1.15 | 8 Desember 2026 | TASK-020 remediasi (`F-01`–`F-10`): replay staging key/TTL tetap, idempotency finalize penuh, `ALG-010` media/parent/hold, rekonsiliasi orphan `final/`, accounting atomik tanpa `GREATEST(0, ...)`, attachment replay/kardinalitas, batas dekompresi PNG 32 MB / 8192 px, dan validasi expiry grant. |
| v0.1.16 | 24 Desember 2026 | Batch 10: catat izin pemilik untuk mode Preview read-only terisolasi (`preview-readonly` pada instrumentation; DB/auth/R2/admin/mutasi tetap fail-closed via `validateEnvironment`). |
