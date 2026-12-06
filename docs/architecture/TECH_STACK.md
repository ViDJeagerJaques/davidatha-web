# TECH_STACK.md — Personal Digital Ecosystem

## 1. Document Control

| Field | Value |
|---|---|
| Document Name | TECH_STACK.md |
| Path | docs/architecture/TECH_STACK.md |
| Version | v0.1.0 |
| Status | Draft — Pending Final Approval |
| Phase | Phase 04 — Technical Architecture |
| Owner | David Atha |
| Source Baseline | Phase03 Approved Baseline FAQ |
| Last Updated | 5 Desember 2026 |

**Purpose.** Menetapkan pilihan teknologi bersyarat, alasan pemilihan, batas penggunaan dan syarat verifikasi sebelum implementasi.

**Scope.** Website publik, CMS administrator tunggal, database, autentikasi, penyimpanan media, utilitas browser, integrasi eksternal dan alat pengembangan. Dokumen ini bukan persetujuan versi paket, rancangan database fisik, atau bukti deployment.

Baseline produk tetap Approved with Conditions (DEC-028); Phase 04 masih Documentation In Progress. Keputusan TECH-01–TECH-14 berasal dari Master Prompt Phase 04. Persetujuan teknologi pada tingkat perencanaan tidak sama dengan kompatibilitas yang telah diuji.

## 2. Technology Selection Criteria

| Kriteria | Implikasi pemilihan |
|---|---|
| Kesederhanaan | Satu aplikasi full-stack dan satu repositori; tidak perlu backend terpisah. |
| Keterpeliharaan | TypeScript, kontrak tipe, modul domain dan dokumentasi yang mudah dipahami satu pengembang. |
| Keamanan | Otorisasi server, 2FA P0, validasi input, pemisahan lingkungan dan media privat. |
| Biaya | Target Rp0/bulan dalam kuota gratis; biaya domain merupakan pengecualian yang disetujui. |
| Kesesuaian produk | CMS tanpa deployment ulang untuk konten aktual; tidak bergantung pada integrasi eksternal. |
| Performa | Muat library berat hanya saat fitur terkait dibuka; ukur sebelum optimasi. |
| Portabilitas | PostgreSQL standar, ekspor data dan media, pembatasan ketergantungan vendor. |
| Lisensi | Periksa lisensi versi dan paket transitif; jangan mengadopsi ekstensi berbayar tanpa izin. |
| AI-assisted development | Ekosistem terdokumentasi, perubahan kecil, review manusia dan pengujian regresi. |

Urutan evaluasi: kebutuhan dan keamanan terlebih dahulu, kemudian biaya, kompatibilitas, kesederhanaan, dan performa. Tidak ada skor numerik pemilihan yang diklaim sebagai hasil pengukuran.

## 3. Approved Technology Stack

Approved Core berarti pilihan tingkat perencanaan yang diterima bersyarat. Conditional Candidate berarti adopsi baru diputuskan setelah kebutuhan dan kelayakan diperiksa. Deferred berarti tidak dipasang pada fondasi; Rejected berarti pendekatan tidak dipilih untuk baseline ini; Superseded berarti keputusan lama tidak lagi aktif.

| Lapisan | Teknologi | Status |
|---|---|---|
| Language | TypeScript | Approved Core |
| Application | Next.js App Router, React | Approved Core |
| Styling | Tailwind CSS, shadcn/ui | Approved Core |
| Server runtime | Node.js yang kompatibel dengan Next.js dan Vercel | Conditional Candidate — versi TBD |
| Architecture | Modular Monolith, Server Components, Server Actions, Route Handlers | Approved Core |
| Relational data | PostgreSQL, Neon Free | Approved Core |
| Data access | Drizzle ORM, Drizzle Kit | Approved Core |
| Authentication | Better Auth, TOTP 2FA | Approved Core |
| Hosting | Vercel Hobby | Approved Core |
| Object storage | Cloudflare R2 Standard | Approved Core |
| Package management | pnpm | Approved Core |
| Development | VS Code, Git, GitHub | Approved Core |
| Quality | Vitest, Playwright, ESLint, Lighthouse | Approved Core |
| Documentation | Markdown, Mermaid; PlantUML/Draw.io bila diperlukan | Approved Core, MODEL-04 |
| Compiler | Browser-based isolated execution | Approved Core sebagai pendekatan P2; runtime kondisional |
| Generative AI untuk FAQ | Tidak digunakan | Superseded, DEC-029 |

Tidak ada versi dependency yang dikunci dalam dokumen ini. Approved Core tidak berarti seluruh alat harus menjadi dependency produksi.

## 4. Technology Decision Register

Semua 14 keputusan berikut memiliki status persetujuan **Accepted with Conditions**. Kolom verifikasi menunjukkan bukti yang masih diperlukan, bukan perubahan persetujuan pemilik.

| ID | Keputusan | Alasan dan konsekuensi | Verifikasi |
|---|---|---|---|
| TECH-01 | TypeScript | Tipe lintas UI/server; validasi runtime tetap diperlukan. | Versi compiler dan konfigurasi strict: Pending Verification. |
| TECH-02 | Next.js App Router dan React | Satu codebase publik dan CMS; rendering server dan interaksi client. | Kombinasi versi, runtime, cache dan build: Pending Verification. |
| TECH-03 | Tailwind CSS dan shadcn/ui | Komponen konsisten dan dapat disesuaikan; kode komponen menjadi tanggung jawab proyek. | Kompatibilitas Tailwind, React dan komponen: Pending Verification. |
| TECH-04 | PostgreSQL | Relasi akademik/proyek, constraint dan transaksi CMS. | Versi PostgreSQL layanan dan fitur SQL: Pending Verification. |
| TECH-05 | Drizzle ORM dan Drizzle Kit | Akses bertipe, migrasi dapat direview dan SQL tetap terlihat. | Driver Neon, transaksi, migrasi dan adapter auth: Pending Verification. |
| TECH-06 | Better Auth | Autentikasi satu admin; dukungan TOTP dan recovery codes terdokumentasi pada pemeriksaan sebelumnya. | Konfigurasi plugin, schema dan pengujian sesi/2FA: Pending Verification. |
| TECH-07 | Vercel Hobby | Deployment Next.js dengan beban operasional rendah; penggunaan pribadi nonkomersial. | Kuota, runtime dan kelayakan akun: Pending Verification. |
| TECH-08 | Neon Free | PostgreSQL terkelola dengan biaya awal rendah. | Kuota, pool, cold start dan isolasi environment: Pending Verification. |
| TECH-09 | Cloudflare R2 Standard | Media terpisah dari database, API kompatibel S3; biaya pemakaian di luar allowance. | CORS, signed URL, kuota dan biaya: Pending Verification. |
| TECH-10 | Online Compiler berbasis browser terlebih dahulu | Eksekusi lokal menghindari server arbitrary code; tidak menjamin keamanan tanpa isolasi. | Runtime, CSP, network isolation, Stop: Pending Verification pada P2. |
| TECH-11 | VS Code, Git, GitHub, pnpm | Workflow satu pengembang, lockfile, histori dan review perubahan. | Versi pnpm/Node serta batas layanan GitHub: Pending Verification. |
| TECH-12 | Vitest, Playwright, ESLint, Lighthouse | Unit/integration, E2E, static analysis dan benchmark aktual. | Kompatibilitas dan konfigurasi CI: Pending Verification. |
| TECH-13 | davidatha.my.id, Exabytes, Vercel DNS | Domain aktual menggantikan rencana .me. | Status Active dan DNS aktif dilaporkan pemilik; HTTPS/deployment belum diverifikasi. |
| TECH-14 | Zero-cost infrastructure dalam kuota gratis | Tidak mengaktifkan paket berbayar tanpa persetujuan; domain dikecualikan. | Kuota dan proyeksi pemakaian: Pending Verification. |

Rekonsiliasi: domain TECH-13 menggantikan kandidat .me pada baseline; SEC-02 menetapkan 2FA P0 dan SEC-04 menetapkan kebijakan Unlisted. Perubahan ini merupakan keputusan terbaru dalam master prompt, bukan modifikasi diam-diam terhadap delapan dokumen sumber. DEC-024–029 tetap berlaku. Detail implementasi, termasuk pemulihan admin, masih terbuka.

## 5. Technology Alternatives and Rationale

| Area | Pilihan | Alternatif | Trade-off / alasan tidak dipilih |
|---|---|---|---|
| Web | Next.js full-stack | Vite SPA + Express; Astro | SPA + backend menambah deployment dan kontrak jaringan; Astro layak untuk situs konten tetapi kebutuhan CMS interaktif tetap perlu integrasi server. |
| Architecture | Modular Monolith | Microservices | Microservices menambah koordinasi, observability dan biaya; Rejected untuk baseline. |
| Database | PostgreSQL/Neon | SQLite; Supabase PostgreSQL | SQLite sederhana lokal, tetapi file database tidak cocok untuk penulisan persisten di filesystem serverless; Supabase alternatif portabel, tetapi mengganti pilihan layanan yang telah disetujui. |
| ORM | Drizzle | Prisma; SQL langsung | Prisma menawarkan tooling yang luas; SQL langsung memberi kontrol tetapi lebih banyak pemeliharaan tipe. Drizzle dipilih bersyarat. |
| Auth | Better Auth | Auth.js; layanan auth terkelola | Alternatif memerlukan evaluasi ulang TOTP/recovery, biaya dan kepemilikan data. Tidak ada migrasi otomatis. |
| Storage | R2 Standard | S3; storage layanan database | S3 kompatibel tetapi struktur biaya berbeda; menyimpan berkas besar sebagai blob database memperbesar backup. |
| Hosting | Vercel Hobby | Cloudflare Workers; VPS | Alternatif memerlukan uji runtime/adapters atau menambah operasi server. |
| FAQ | CMS + pencarian kata kunci | LLM/RAG | Superseded oleh DEC-029; tidak ada vector database maupun AI Provider. |
| Compiler | Isolated browser runtime | Server execution | Server arbitrary code pada backend utama ditolak; runtime lanjutan Deferred. |

Vendor lock-in dikurangi melalui SQL standar, migration files, adapter storage tipis, export manifest dan pemisahan kontrak domain dari API vendor. Migrasi hosting masih memerlukan evaluasi fitur Next.js yang spesifik platform.

## 6. Frontend Stack

React Server Components menjadi pilihan awal untuk membaca konten melalui layanan server. Client Components dibatasi untuk interaksi yang memerlukan browser: form, editor, pencarian interaktif, GPA Calculator, FAQ dan Online Compiler. Rendering statis atau caching hanya digunakan setelah aturan invalidasi dan visibilitas dipenuhi. Konten privat dan preview admin tidak boleh masuk shared cache.

Tailwind CSS dan shadcn/ui menyediakan fondasi styling dan komponen; desain visual final bukan bagian dokumen ini. Komponen wajib mendukung keyboard, label aksesibel, fokus, keadaan loading, empty dan error. Rich Text Editor merupakan P0 (DEC-025); Tiptap Core adalah kandidat, bukan dependency final. Markdown Editor dan revision history P1 tidak menjadi syarat editor P0.

Tujuh kelompok navigasi baseline tetap: Home, Profile, Portfolio, Campus, Personal, Website, Guestbook. FAQ menggunakan ROUTE-073 tanpa menu utama baru. Konten aktual berasal dari CMS, bukan data produksi fiktif atau hardcoded.

## 7. Backend Stack

Next.js menyediakan backend dalam aplikasi yang sama. Node.js merupakan runtime server awal yang diusulkan; Edge runtime hanya dievaluasi jika dependency mendukungnya. Tidak ada proses Express terpisah atau asumsi server persisten.

- Server Components: pembacaan data server-side melalui service/repository, bukan HTTP internal yang tidak diperlukan.
- Server Actions: mutasi CMS dan operasi admin; setiap action memeriksa sesi penuh, otorisasi, input serta aturan domain.
- Route Handlers: kebutuhan HTTP nyata seperti auth handler, upload authorization, akses media dan integrasi yang memerlukan callback.
- Domain services: aturan publikasi, visibilitas, Trash, validasi proyek dan FAQ; tidak mengandalkan route guard frontend.
- External clients: panggilan provider server-side, timeout, retry terbatas dan fallback manual; tidak memblokir halaman inti.
- Browser-local functions: GPA dan compiler; tidak ada endpoint server untuk eksekusi kode pengunjung.

Validasi runtime menggunakan kandidat Zod atau alternatif kompatibel. Query harus terparameterisasi; rich text disanitasi sebelum ditampilkan. Error publik tidak memuat stack trace atau rahasia. Operasi lintas database/storage memerlukan status dan kompensasi karena tidak ada transaksi atomik lintas vendor. P0 tidak bergantung pada library P1/P2.

## 8. Database and ORM

PostgreSQL/Neon adalah sumber kebenaran konten dan metadata; R2 menyimpan berkas, URL eksternal disimpan sebagai referensi. Drizzle ORM menangani akses data, Drizzle Kit menghasilkan migrasi yang harus direview. Model konseptual bukan jumlah tabel fisik; rancangan tabel dan data dictionary dibahas pada batch berikutnya.

Gunakan constraint, foreign key, transaksi dan indeks berdasarkan kebutuhan domain. Pilihan driver pooled/serverless harus diuji untuk transaksi dan kompatibilitas Better Auth; jangan mengasumsikan semua transport HTTP mendukung transaksi interaktif. Gunakan koneksi yang sesuai untuk migrasi terkontrol, terpisah dari request publik. Preview dan development tidak boleh terhubung ke database produksi.

DEC-027: judul, ringkasan dan kontribusi pribadi adalah minimum publikasi Project; atribut lain tidak wajib secara umum. Nullability database dan kewajiban saat publikasi berbeda. Status publikasi dan visibilitas terpisah. Data simulasi GPA disimpan lokal di browser, tidak masuk Academic Transcript. SQL.js hanya menggunakan database latihan lokal, bukan PostgreSQL produksi.

Strategi migrasi: perubahan kecil, review SQL, backup sebelum perubahan berisiko, uji pada environment nonproduksi, lalu persetujuan sebelum produksi. Tidak menjalankan migration pada fase dokumentasi. Skema auth mengikuti versi Better Auth yang dipilih, tanpa tabel duplikat buatan sendiri.

## 9. Authentication

Better Auth dipilih untuk administrator tunggal; tidak ada registrasi publik. SEC-02 mewajibkan TOTP 2FA pada P0. Dukungan TOTP dan recovery codes tercatat dalam pemeriksaan dokumentasi sebelumnya; konfigurasi aktual belum diuji.

Alur yang disyaratkan: provisioning admin melalui prosedur terbatas, validasi kredensial, challenge 2FA, sesi administrator penuh, pengecekan sesi pada setiap operasi terlindungi, logout/revokasi. Sesi pra-2FA tidak boleh mengakses CMS atau media privat. Recovery codes diperlakukan sebagai rahasia, tidak ditulis di log; mekanisme pemulihan tidak boleh menjadi bypass 2FA.

Cookie sesi Secure, HttpOnly, cakupan host dan SameSite sesuai alur yang telah diuji. Terapkan CSRF/origin checks pada mutasi, pembatasan percobaan login dan pesan kesalahan yang tidak membocorkan keberadaan akun. Password hashing mengikuti library, bukan algoritma buatan proyek. Session lifetime, recovery flow, adapter schema dan kebijakan rotasi masih Pending Verification/Owner Decision. Backup dan restore admin memerlukan otorisasi server; detail reautentikasi merupakan usulan teknis.

## 10. Hosting and Storage

| Komponen | Pilihan | Batas penggunaan |
|---|---|---|
| Registrar | Exabytes Indonesia | Domain aktif menurut informasi pemilik; perpanjangan perlu diperiksa saat jatuh tempo. |
| DNS | Vercel DNS | ns1.vercel-dns.com, ns2.vercel-dns.com; status aktif dilaporkan pemilik. |
| Hosting | Vercel Hobby | Penggunaan pribadi nonkomersial; jangan menyimpulkan kuota tanpa verifikasi. |
| Database | Neon Free | Environment terpisah, pooling, monitoring compute/storage. |
| Media | Cloudflare R2 Standard | Bucket privat, akses melalui otorisasi, CORS terbatas, biaya operasi di luar allowance. |
| Repository | GitHub | Source code saja; tidak menyimpan kredensial atau backup sensitif. |

Pemeriksaan sebelumnya mencatat batas payload Vercel Functions 4,5 MB. Karena batas dapat berubah, periksa ulang sebelum implementasi. Usulan upload: admin meminta izin upload berumur pendek untuk object key tertentu; browser mengunggah langsung ke R2; server memverifikasi ukuran, jenis, kepemilikan dan hasil upload sebelum metadata dianggap siap. Objek yang belum diverifikasi tidak boleh dibagikan. Batasi ukuran dan jumlah upload pada aplikasi, bersihkan orphan melalui prosedur terkontrol. Jangan menganggap presigned URL selalu dapat dicabut seketika; masa berlaku pendek dan pemeriksaan ulang akses diperlukan.

Development, Preview, Production memakai secret, database dan bucket terpisah. Preview tidak membaca data produksi. HTTPS harus diverifikasi setelah deployment; DNS aktif bukan bukti aplikasi telah online. Untuk P2 compiler, origin terpisah merupakan usulan yang memerlukan evaluasi DNS, cookie dan CSP. Tidak ada perubahan DNS pada fase ini.

Backup dasar P0: ekspor PostgreSQL, salinan media, manifest dan checksum, enkripsi backup sensitif, penyimpanan terpisah, restore uji dan pemeriksaan visibilitas. Proses lokal menjadi kandidat untuk backup besar agar tidak bergantung pada batas serverless. Google Drive opsional, bukan integrasi wajib. Jadwal, retensi, RPO/RTO belum disepakati.

## 11. Feature-specific Libraries

| Kandidat | Kebutuhan | Tahap / status | Syarat adopsi |
|---|---|---|---|
| Zod | Validasi input server dan kontrak | P0 / Conditional Candidate | Uji schema, error handling dan integrasi form. |
| React Hook Form | Form CMS | P0 / Conditional Candidate | Gunakan bila form kompleks; validasi server tetap wajib. |
| Tiptap Core | Rich text | P0 / Conditional Candidate | Sanitasi, format penyimpanan, lisensi extension, aksesibilitas. |
| TanStack Table | Tabel admin | P0–P1 / Conditional Candidate | Pagination/filter dan aksesibilitas; tabel sederhana dapat native. |
| Lucide | Ikon antarmuka | P0 / Conditional Candidate | Import selektif dan label aksesibel. |
| Recharts | Grafik/statistik | Sesuai modul / Conditional Candidate | Lazy load; jangan memasang hanya untuk dashboard sederhana. |
| next-themes | Preferensi tampilan | Sesuai fitur / Conditional Candidate | Uji hydration dan penyimpanan preferensi lokal. |
| next-intl | Bilingual content | P2 / Deferred | Strategi routing dan fallback bahasa belum final. |
| Cytoscape.js | Knowledge Graph | P2 / Deferred | Hanya node/edge berizin; evaluasi ukuran bundle. |
| PDF.js | Document Viewer | Sesuai prioritas fitur / Conditional Candidate | Worker, akses dokumen privat, dukungan perangkat. |
| Monaco Editor | Online Compiler | P2 / Deferred | Lazy load, worker dan kompatibilitas browser. |
| Pyodide | Python lokal | P2 / Deferred | WASM, isolasi origin, penghentian runtime dan pembatasan jaringan. |
| SQL.js | SQL lokal | P2 / Deferred | Database latihan terpisah, reset dan batas sumber daya realistis. |
| Serwist atau service worker alternatif | PWA | P2 / Deferred | Cache hanya data berizin; uji pencabutan distribusi. |

Tidak ada library AI untuk Ask About Me. FAQ P2 menggunakan data terkelola CMS, pencarian deterministik berdasarkan pertanyaan, urutan dan filter Published + Public (FEAT-040, MOD-056, CNT-060, FR-040, FR-125, FR-191–FR-198). FEAT-089 dan requirement AI Provider historis tidak menjadi dependency.

Compiler: HTML/CSS menggunakan preview iframe sandbox, JavaScript runtime browser terisolasi, Python kandidat Pyodide, SQL kandidat SQL.js. C/C++, Java dan PHP ditunda. Web Worker sendiri bukan security boundary. Evaluasi origin terpisah, sandbox, CSP, message schema, pembatasan jaringan dan Stop/Reset. Jangan memberi runtime akses sesi, DOM utama, database, storage privat, token atau data origin utama. Hard memory limit browser tidak dijanjikan.

Integrasi aktif: GitHub (manual P0, API P1), Spotify, MyAnimeList, Letterboxd, Lighthouse. Kelayakan akses API dan izin belum diverifikasi ulang; Letterboxd API tidak diasumsikan tersedia. Gunakan data manual/tautan atau hasil benchmark aktual sebagai fallback; musik dalam Media Collection tetap keputusan terbuka. Tidak ada scraping atau API berbayar tanpa persetujuan.

## 12. Development and Testing Tools

| Alat | Fungsi | Kebijakan |
|---|---|---|
| VS Code | Editor dan review | AI-generated changes diperiksa manusia; rahasia tidak disertakan dalam prompt. |
| Git/GitHub | Version control | Commit kecil dan review diff; branch protection bila tersedia; tidak ada commit pada fase ini. |
| pnpm | Dependency management | Lockfile dikomit saat implementasi; versi package manager dipatok setelah verifikasi. |
| ESLint | Static analysis | Konfigurasi kompatibel dengan Next.js dan TypeScript. |
| Vitest | Unit/integration | Aturan publikasi, validator, GPA, pencarian FAQ dan data mapping. |
| Playwright | E2E | Login/2FA, CMS, akses privat, perubahan visibilitas, upload, logout. |
| Lighthouse | Benchmark | Gunakan hasil pengukuran nyata, catat perangkat, URL, tanggal dan kondisi pengujian. |
| Mermaid | Diagram | Default untuk arsitektur, ERD dan sequence. |
| PlantUML / Draw.io | Diagram pendukung | Untuk notasi UML yang tidak terwakili dengan benar oleh Mermaid. |

Versioning strategy: pilih versi stabil yang saling kompatibel pada saat setup, pin Node.js dan pnpm, gunakan lockfile reproducible, review update serta advisory sebelum merge. Hindari dependency eksperimen tanpa alasan. Dependency baru wajib memiliki kebutuhan fitur, alasan tidak cukup menggunakan platform/native API, lisensi dan dampak bundle, risiko keamanan, serta rencana penghapusan. Tidak ada instalasi dependency atau test aplikasi dalam penyusunan dokumen.

## 13. Compatibility Matrix

| Kombinasi | Pemeriksaan yang diperlukan | Status |
|---|---|---|
| Node.js + pnpm + Next.js | Runtime minimum, build lokal dan Vercel | Pending Verification |
| Next.js + React + TypeScript | Peer dependency, App Router dan type check | Pending Verification |
| Tailwind + shadcn/ui + React | Styling, konfigurasi dan komponen | Pending Verification |
| Drizzle ORM + Kit + PostgreSQL/Neon | Driver, transaksi, migration dan rollback test | Pending Verification |
| Better Auth + Drizzle + Next.js | Adapter schema, cookie, route handler, TOTP dan recovery | Dukungan TOTP terdokumentasi; kombinasi belum diuji |
| R2 S3 API + browser + Vercel | Signed PUT/GET, CORS, size validation, expiry | Pending Verification |
| Vitest + Next.js | Test environment dan pemisahan server/client | Pending Verification |
| Playwright + CI | Browser binaries, secret isolation dan E2E | Pending Verification |
| Tiptap + React/Next.js | SSR/hydration, sanitasi dan serialisasi | Pending Verification |
| Monaco + Pyodide + SQL.js | Worker/WASM, CSP, origin isolation dan Stop | Deferred to P2 verification |
| Service Worker + App Router | Cache lifecycle, purge dan privasi | Deferred to P2 verification |
| Integrasi eksternal | Auth/scopes, rate limits, terms dan fallback | Pending Verification per provider |

Tidak ada compatibility test yang telah dijalankan. Status dukungan dokumentasi tidak menggantikan pengujian pada versi paket yang benar-benar dipilih.

## 14. Cost and Licensing

| Layanan | Model biaya | Kondisi |
|---|---|---|
| Domain davidatha.my.id | Rp3.000 registrasi 4 Desember 2026 | Informasi pemilik; jatuh tempo 4 Desember 2027; estimasi perpanjangan Rp54.000/tahun. |
| Vercel Hobby | Target Rp0 dalam kuota | Pribadi nonkomersial; batas compute, transfer, invocation, cron dan payload perlu dicek. |
| Neon Free | Target Rp0 dalam kuota | Storage, compute, koneksi, branching dan transfer perlu dicek. |
| R2 Standard | Allowance gratis dan biaya pemakaian berlebih | Pantau storage serta operasi Class A/B; alert bukan hard spending cap. |
| GitHub | Target Rp0 sesuai paket | Periksa Actions, artifact storage dan penggunaan repositori. |
| API eksternal | Tidak ada anggaran berbayar | Jika akses tidak tersedia atau memerlukan biaya, fallback manual. |

Target infrastruktur bukan jaminan tagihan nol. Model biaya konseptual: biaya domain tahunan + biaya hosting/database/storage/API sesuai pemakaian di luar allowance yang berlaku. Terapkan budget review sebelum aktivasi billing, pemantauan kuota dan pembatasan penggunaan aplikasi. Tidak menetapkan angka kuota yang belum diverifikasi. Tidak ada layanan berbayar yang diaktifkan.

Lisensi: TypeScript (umumnya Apache-2.0), React/Next.js/Tailwind (umumnya MIT), PostgreSQL (PostgreSQL License) merupakan referensi indikatif, bukan audit legal atas versi terpasang. Lisensi Drizzle, Better Auth, shadcn/ui, Tiptap, Monaco, Pyodide, SQL.js, alat pengujian serta seluruh dependency transitif harus diperiksa pada versi final. Komponen open-source tidak menjamin layanan cloud atau extension premium gratis. Periksa kewajiban notice dan redistribusi. Konten akademik/media hanya dipublikasikan bila memiliki izin distribusi; lisensi kode tidak memberikan izin terhadap konten.

## 15. Risks and Limitations

| Risk ID | Risiko | Mitigasi | Risiko residual / gate |
|---|---|---|---|
| TS-R01 | Perubahan versi atau advisory | Pin versi, review lockfile dan advisory | Build dan test belum dilakukan. |
| TS-R02 | Kuota gratis berubah atau overage R2 | Monitoring, pembatasan upload, fallback manual, persetujuan biaya | Tidak ada hard cap yang terverifikasi. |
| TS-R03 | Cold start/koneksi Neon | Pooling yang kompatibel dan pengukuran nyata | Latensi belum diukur. |
| TS-R04 | Auth/2FA salah konfigurasi | Uji sesi parsial, logout, recovery, akses langsung | Memblokir rilis P0 hingga lulus. |
| TS-R05 | Konten privat bocor melalui cache/URL | Filter server, cache policy, media authorization, revoke distribution | Signed URL lama dan salinan pihak ketiga memiliki batas pencabutan. |
| TS-R06 | Upload melebihi batas serverless | Direct upload, metadata verification, cleanup | CORS dan alur integritas belum diuji. |
| TS-R07 | Runtime compiler mengakses origin utama | Isolated origin/sandbox, CSP, network restrictions | Browser resource limit tidak pasti; blokir rilis compiler bila isolasi gagal. |
| TS-R08 | Provider API tidak tersedia | Manual CMS, timeout, retry terbatas | Fitur otomatis dapat ditunda. |
| TS-R09 | Backup tidak dapat dipulihkan | Manifest, checksum, uji restore nonproduksi | Retensi/RPO/RTO belum disepakati. |
| TS-R10 | AI-generated code mengubah scope | Review diff, requirement traceability, test | Backlog semantik masih terbuka. |
| TS-R11 | Vendor lock-in | SQL standar, export dan adapter | Migrasi platform tetap butuh uji. |

## 16. Pending Technical Verification

| ID | Verifikasi | Prioritas / gate | Bukti penerimaan |
|---|---|---|---|
| TV-01 | Pilih versi Node/pnpm/Next/React/TS | P0 sebelum setup | Matriks peer dependency dan build/typecheck lulus. |
| TV-02 | Drizzle/Neon dan migrasi | P0 sebelum schema final | Transaksi, constraint dan migration test nonproduksi. |
| TV-03 | Better Auth + TOTP | P0 sebelum auth final | Login, gagal login, pra-2FA ditolak, revokasi dan recovery test. |
| TV-04 | Isolasi environment | P0 sebelum deployment | Bukti credential/database/bucket berbeda. |
| TV-05 | R2 upload dan akses | P0 sebelum media final | Upload valid, invalid, direct private access ditolak, expiry diuji. |
| TV-06 | Kuota, biaya, terms, lisensi | P0 sebelum aktivasi layanan | Catatan sumber resmi bertanggal dan persetujuan bila ada biaya. |
| TV-07 | CMS rich text dan sanitasi | P0 sebelum CMS final | Draft, preview, publish, XSS dan validasi proyek. |
| TV-08 | Backup dan restore | P0 sebelum produksi | Manifest, checksum, restore nonproduksi dan privacy test. |
| TV-09 | DNS dan HTTPS | P0 saat deployment | Resolusi domain dan sertifikat TLS valid; belum dilakukan. |
| TV-10 | Integrasi eksternal | P1 atau sesuai prioritas | Izin, biaya, mapping, rate limits dan fallback teruji. |
| TV-11 | GPA Calculator | P1 | Fixture weighted average, total SKS nol, retake/config; aturan resmi tidak diasumsikan. |
| TV-12 | FAQ, PWA, compiler | P2 | Filter Published + Public, cache revocation dan isolation test. |
| TV-13 | Test toolchain dan advisory | P0 sebelum release | Hasil unit/E2E/static analysis, audit dependency, baseline performa aktual. |

### Keputusan pemilik yang masih terbuka

Recovery admin/2FA, publikasi setelah restore, retensi, batas numerik performa, prioritas backup lanjutan, Project Version History, Lighthouse Integration, Featured Project, Bulk Actions parsial, musik, aturan akademik, default visibilitas/urutan/penghapusan/penempatan admin FAQ dan bilingual routing. Kebijakan 2FA P0 serta Unlisted tingkat tinggi sudah dipilih pada Phase 04; detail teknisnya masih terbuka. Tidak ada perubahan prioritas baru yang ditetapkan oleh dokumen ini.

### Traceability dan semantic backlog

| Backlog | Implikasi stack | Status / kondisi penyelesaian |
|---|---|---|
| BL-01 | Next.js, Better Auth, CMS editor | Partially Resolved: pendekatan dipilih; verifikasi FR-002, FR-091–FR-095, FR-175 dan alur CMS sebelum desain final. |
| BL-02 | Auth, R2, backup, cache | Partially Resolved: kontrol tingkat tinggi; TV-03–TV-08 dan kebijakan restore masih diperlukan. |
| BL-03 | PostgreSQL, Drizzle | Open: model fondasi dan atribut belum direkonsiliasi menjadi skema fisik. |
| BL-04 | DEC-024–029, TECH-01–14 | Partially Resolved: referensi pilihan stack tersedia; RTM teknis lengkap belum dibuat. |
| BL-05 | CMS akademik/personal/media/komunitas | Open: evaluasi library dan validasi domain per modul. |
| BL-06 | Lima integrasi, DEC-026 | Partially Resolved: fallback ditetapkan, akses provider masih TV-10. |
| BL-07 | GPA browser-local | Partially Resolved: pemisahan data disyaratkan, aturan akademik dan fixture belum diverifikasi. |
| BL-08 | FAQ, PWA, compiler, analytics | Partially Resolved: DEC-029 dipertahankan, runtime dan cache belum diuji. |
| BL-09 | Keputusan produk terbuka | Open: persetujuan pemilik sebelum finalisasi modul terdampak. |

Pemetaan ini berada pada tingkat stack, bukan audit penuh RTM dan bukan perubahan status coverage dalam PRD. Referensi khusus: DEC-026 (GitHub manual/API), DEC-027 (atribut proporsional), DEC-028 (gap sebelum finalisasi modul), DEC-029 (FAQ), FR-176–FR-179 (akses/distribusi/cache), SEC-02–SEC-08 (keamanan), ARCH-01–ARCH-08 (arsitektur), DB-01–DB-08 (data), API-01–API-02 (kontrak), INT-01–INT-03 (integrasi), CMP-01–CMP-03 (compiler). Pemetaan detail tiap FR/AC menjadi pekerjaan dokumen teknis terkait.

## 17. References

### Sumber internal

Paket `Personal-Digital-Ecosystem-Phase03-Approved-Baseline-FAQ.zip`, diperiksa kembali 5 Desember 2026 secara terarah: identitas dan versi delapan dokumen serta keputusan terkait stack, bukan audit semantik menyeluruh.

| Dokumen | Versi |
|---|---|
| CONTEXT.md | v0.1.3 |
| docs/product/FEATURES.md | v0.1.4 |
| docs/product/DECISIONS.md | v0.1.3 |
| docs/product/ROADMAP.md | v0.1.3 |
| docs/content/SITEMAP.md | v0.1.4 |
| docs/content/CONTENT.md | v0.1.4 |
| docs/content/CONTENT_MODEL.md | v0.2.3 |
| docs/product/PRD.md | v0.2.3 |

Master Prompt Phase 04, 5 Desember 2026: TECH-01–TECH-14 dan kebijakan terkait ARCH, DB, MODEL, API, INT, CMP, SEC. Informasi domain berasal dari pemilik.

### Sumber eksternal

Pemeriksaan teknis sebelumnya pada 5 Desember 2026 dilaporkan mencakup Vercel Hobby, payload Functions, R2 Standard, Better Auth TOTP/recovery dan otorisasi Next.js. Temuan tersebut digunakan kembali, tanpa mengulang audit. URL di bawah adalah rujukan resmi untuk konfirmasi; halaman tidak dibuka ulang dalam penyusunan file ini. Versi, kuota, lisensi serta perubahan sejak pemeriksaan sebelumnya tetap Pending Verification.

| Sumber resmi | URL | Fokus |
|---|---|---|
| Next.js | https://nextjs.org/docs | App Router, auth, rendering, runtime |
| React | https://react.dev/ | Komponen dan kompatibilitas |
| TypeScript | https://www.typescriptlang.org/ | Tipe dan versi |
| Tailwind CSS | https://tailwindcss.com/docs | Styling |
| shadcn/ui | https://ui.shadcn.com/docs | Komponen dan instalasi |
| PostgreSQL | https://www.postgresql.org/docs/ | SQL, constraint, transaksi |
| Drizzle | https://orm.drizzle.team/docs/overview | ORM, Kit dan driver |
| Better Auth | https://www.better-auth.com/docs/plugins/2fa | TOTP dan recovery |
| Vercel | https://vercel.com/docs/plans/hobby | Terms dan batas Hobby |
| Vercel Functions | https://vercel.com/docs/functions/limitations | Payload dan runtime |
| Neon | https://neon.com/docs | Kuota, koneksi, pooling |
| Cloudflare R2 | https://developers.cloudflare.com/r2/pricing/ | Allowance dan billing |
| Cloudflare R2 | https://developers.cloudflare.com/r2/ | S3 API dan akses objek |
| GitHub | https://docs.github.com/ | Repositori, Actions, API |
| Spotify | https://developer.spotify.com/documentation/web-api | Akses dan izin API |
| MyAnimeList | https://myanimelist.net/apiconfig/references/api/v2 | API dan izin |
| Letterboxd | https://letterboxd.com/ | Akses resmi dan ekspor |
| Lighthouse | https://developer.chrome.com/docs/lighthouse/ | Benchmark aktual |
| OWASP | https://cheatsheetseries.owasp.org/ | Auth, upload, XSS, CSRF |
| pnpm | https://pnpm.io/ | Lockfile dan versi |
| Vitest | https://vitest.dev/ | Unit testing |
| Playwright | https://playwright.dev/ | E2E testing |
| ESLint | https://eslint.org/docs/latest/ | Static analysis |
| Monaco | https://microsoft.github.io/monaco-editor/ | Editor browser |
| Pyodide | https://pyodide.org/ | Python WASM |
| SQL.js | https://sql.js.org/ | SQLite lokal |
| Mermaid | https://mermaid.js.org/ | Diagram |
| PlantUML | https://plantuml.com/ | UML |
| Draw.io | https://www.drawio.com/ | Diagram pendukung |

## 18. Revision History

| Version | Date | Status | Change |
|---|---|---|---|
| v0.1.0 | 5 Desember 2026 | Draft — Pending Technical Review | Dokumen awal TECH-01–TECH-14, alternatif, stack P0/P1/P2, matriks kompatibilitas, biaya, risiko, verifikasi dan keterlacakan backlog. |

Dokumen belum menjadi izin implementasi atau deployment. Baseline produk tidak diubah; tidak ada dependency, database, aplikasi atau layanan eksternal yang dibuat.
