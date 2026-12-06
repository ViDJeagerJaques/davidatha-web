# ENVIRONMENT.md — Development Environment

| Metadata | Nilai |
|---|---|
| Project | Personal Digital Ecosystem |
| Phase | 05 — Development Preparation |
| Batch | 01 — Development Foundation |
| Version | v0.1.4 |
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

Gunakan satu administrator per environment, tanpa public registration. Provisioning lokal terkendali; TOTP wajib P0. Sesi parsial tidak memenuhi FullAdmin. Exact origin, cookie HttpOnly/Secure pada HTTPS, host-only, SameSite sesuai alur dan diuji. Development HTTP lokal hanya jika konfigurasi yang terisolasi memang membutuhkannya; jangan membawa kelonggaran ini ke Preview/Production.

OD-03 Approved: recovery code single-use sebagai mekanisme utama faktor kedua; controlled local recovery terakhir dengan akses operator sah, revoke sesi, enrollment authenticator baru dan verifikasi faktor kedua. Tidak ada akun admin permanen tambahan atau bypass publik. Physical schema, API plugin, cookie policy, challenge expiry, session expiry, revocation, recovery code consumption dan distributed limiter masih Pending Verification. Fresh reauthentication wajib untuk approval/promotion restore melalui CMS.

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

## 19. Riwayat revisi

| Versi | Tanggal | Perubahan |
|---|---|---|
| v0.1.0 | 6 Desember 2026 | Rancangan environment terisolasi, registry, verifikasi dan workflow operasional; semua pengujian Not Run. |
| v0.1.1 | 6 Desember 2026 | DEV-REV-01; perjelas storage boundary, fallback lokal dan negative test. |
| v0.1.2 | 6 Desember 2026 | Batch 03: guard dan workflow PostgreSQL lokal; isolasi cloud tetap belum diverifikasi. |
| v0.1.3 | 6 Desember 2026 | Remediasi Batch 03: preflight server dan validasi riwayat migration. |
| v0.1.4 | 6 Desember 2026 | Pisahkan hak runtime DML dan owner migration. |
