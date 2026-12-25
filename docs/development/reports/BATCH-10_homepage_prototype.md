# Laporan Prototype Homepage Batch 10 — `/prototype`

## 1. Identitas

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Cakupan | Prototype homepage `/prototype` yang telah diterapkan ke homepage `/` dan seluruh halaman publik (`/now`, `/profile`, `/contact`, `/portfolio/projects`, `/portfolio/projects/[slug]`, `/portfolio/github`), dengan `/prototype` tetap dipertahankan sebagai sandbox |
| Tanggal | 25 Desember 2026 |
| Status | **Draft PR #35 — Diterapkan ke halaman publik; menunggu review & persetujuan merge pemilik** |
| Branch | `codex-independent/batch-10-homepage-prototype` → `main` |
| Base (`main`) | `70fbe53a6b2e99a452c7ff85b460280438aa0383` (`70fbe53`, PR #34 merged) |
| Referensi | [page.tsx](../../../src/app/prototype/page.tsx), [prototype-shell.tsx](../../../src/app/prototype/_components/prototype-shell.tsx), [navbar.tsx](../../../src/app/prototype/_components/navbar.tsx), [sections.tsx](../../../src/app/prototype/_components/sections.tsx), [prototype.spec.ts](../../../tests/e2e/prototype.spec.ts), [theme.css](../../../src/app/theme.css) |

## 2. Cara Membuka

- Lokal: `pnpm dev`, lalu buka `http://127.0.0.1:3000/prototype`.
- Setelah merge dan deployment production (persetujuan terpisah): `https://davidatha.my.id/prototype`. Route ini memakai `robots: noindex` dan tidak masuk sitemap.

## 3. Apa yang Dibangun

Route baru beserta komponennya berada di `src/app/prototype/`. Halaman dirender server sebagai konten statis; animasi hanya menyentuh `transform` dan `opacity`, sehingga isi tetap terbaca tanpa JavaScript.

| Area | Implementasi |
|---|---|
| Palet | Token asli `--pde-*` dan alias Tailwind dari [theme.css](../../../src/app/theme.css). Tidak ada warna hardcode; nilai 15 token yang diminta identik dengan token repo |
| Font | `next/font/google`: Bricolage Grotesque (display), Plus Jakarta Sans (isi dan UI), IBM Plex Mono (label dan metadata). Variabel `--font-proto-*` hanya berlaku di dalam `/prototype`; token font repo (`--pde-sans` dan kawan-kawan) tidak diubah |
| Navbar | Fixed top, 72 px desktop. Transparan di hero, berubah menjadi `surface` dengan blur dan border tipis setelah scroll. Kiri: monogram DA dan nama. Kanan: satu ikon tema. Tanpa tombol Light/Dark/System dan tanpa kontrol animasi logo |
| Dropdown | Home, Profile, Portfolio. Membuka lewat hover (mouse), klik, Enter/Space, dan ArrowDown. Escape menutup dan mengembalikan fokus ke trigger. Fokus keluar grup menutup panel |
| Menu mobile | Overlay layar penuh di bawah 64rem, tipografi besar, tombol "Tutup menu", fokus awal ke tombol tutup, Tab berputar di dalam overlay, Escape menutup, fokus kembali ke tombol menu. Konten di belakang memakai `inert` dan `aria-hidden` |
| Background | Token canvas, grain SVG sangat halus, grid cobalt samar dengan mask radial, glow cobalt lembut yang mengikuti cursor dengan jeda dan bergeser mengikuti scroll |
| Hero | Label mono, judul besar, pernyataan, dua aksi ke route aktif (`/portfolio/projects`, `/profile`), label 01/02/03 yang terhubung garis tipis. Satu garis tipis mengikuti cursor di hero |
| Cursor | Ring dan titik cobalt hanya pada `(pointer: fine) and (hover: hover)`. Cursor asli tetap terlihat |
| Motion | Lenis untuk smooth scroll, GSAP + ScrollTrigger untuk reveal section, reveal judul editorial, drift horizontal halus, dan parallax latar. Motion untuk dropdown, overlay mobile, ikon tema, dan efek pointer |
| Section | Hero, Proyek Pilihan, Profil, Now, Kontak/Guestbook, footer |
| Reduced motion | Lenis, GSAP, ring, garis hero, dan glow tidak aktif. Konten langsung terlihat. Transisi CSS dinetralkan |

### Item yang belum aktif di navbar

Sumber navigasi tetap [navigation.ts](../../../src/lib/navigation.ts). Subitem P1/P2 yang belum aktif **disembunyikan** dari dropdown. Grup yang seluruhnya belum aktif (Campus, Personal, Website, Guestbook) ditampilkan sebagai teks dengan chip "Segera", bukan tautan dan bukan tombol.

Alasan: ketiga grup yang punya route aktif seluruh item-nya aktif, sehingga tidak ada dropdown campuran. Menyembunyikan subitem mati menghindari tautan buntu dan mengurangi perhentian Tab untuk elemen yang tidak berfungsi. Label "Segera" menjaga ketujuh grup tetap terlihat sesuai SITEMAP tanpa mengarahkan ke route yang belum ada.

## 4. Dependency yang Ditambah

| Paket | Versi | Lisensi | Alasan |
|---|---|---|---|
| `motion` | 15.0.3 | MIT | Dropdown, overlay mobile, ikon tema, dan efek pointer (`MotionConfig`, `AnimatePresence`, `useMotionValue`, `useSpring`) |
| `gsap` | 3.15.1 | Lisensi kustom "Standard no charge" (gratis, komersial diizinkan, bukan OSI) | `ScrollTrigger` untuk reveal, drift, dan parallax yang mengikuti scroll |
| `lenis` | 1.3.32 | MIT | Smooth scrolling |
| `lucide-react` | 1.94.0 | ISC | Ikon kecil (tema, menu, tutup, panah). TECH_STACK mencantumkan Lucide sebagai kandidat kondisional |

- Keempatnya dipasang dengan `pnpm add --save-exact`; `package.json` dan `pnpm-lock.yaml` berubah.
- **Tidak dipasang:** shadcn/ui, karena `shadcn init` menyuntikkan palet dan variabelnya sendiri ke `globals.css`, bertentangan dengan aturan "jangan membuat palet baru", dan repo belum pernah menginisialisasinya. Three.js tidak dipasang sesuai instruksi.
- `motion`, `gsap`, dan `lenis` belum tercantum di [TECH_STACK.md](../../architecture/TECH_STACK.md).

## 5. Batas Scope

Halaman publik yang diselaraskan mengikuti [DESIGN_SYSTEM.md](../../design/DESIGN_SYSTEM.md): `/`, `/now`, `/profile`, `/contact`, `/portfolio/projects`, `/portfolio/projects/[slug]`, `/portfolio/github`, serta `/prototype` sebagai sandbox. Konten asli (email kontak, tautan sosial, proyek, profil, dan `Now`) tetap tunduk pada gerbang publikasi CMS (`Published + Public` dan `distribution_hold`), dan pada Preview Vercel (`preview-readonly`) halaman publik menampilkan keadaan kosong jujur sementara database, auth, R2, admin, dan mutasi tetap fail-closed. Tidak diubah: schema, migration, auth, CMS, API, R2, backup, `/admin/*` (tetap memakai `WorkspaceShell` tanpa ambient canvas), dan `distribution_hold` (`true`). Tidak ada tindakan terhadap Neon produksi, R2, atau DNS.

## 6. Hasil Uji `/prototype`

[prototype.spec.ts](../../../tests/e2e/prototype.spec.ts) menambah 9 test Playwright. Semua lulus, baik sendiri maupun di dalam suite E2E penuh.

| Skenario | Hasil |
|---|---|
| Desktop: tujuh grup, hanya route aktif menjadi tautan, chip "Segera", penanda item aktif, satu ikon tema, tanpa tombol Light/Dark/System | Lulus |
| Keyboard: skip link, Enter membuka dropdown, Escape mengembalikan fokus, ArrowDown memindahkan fokus ke item pertama | Lulus |
| Navbar transparan di atas dan memakai `surface` setelah scroll | Lulus |
| Satu ikon tema beralih light dan dark | Lulus |
| 390px: overlay membuka, fokus ke tombol tutup, konten belakang disembunyikan, 12× Tab tetap di dalam, Escape menutup, fokus kembali | Lulus |
| Tanpa overflow horizontal pada 320, 390, 768, dan 1280 px, light dan dark | Lulus |
| Reduced motion: semua `[data-reveal]` terlihat, tanpa ring dan garis, tanpa smooth scroll | Lulus |
| Motion aktif: Lenis aktif, ring dan garis mengikuti kursor (ring < 3 px dari kursor), reveal section dan judul saat masuk viewport | Lulus |
| 390px dengan motion aktif: judul besar tetap di dalam viewport | Lulus |

Pemeriksaan visual melalui screenshot (tidak di-commit): desktop light dan dark, 390px light dan dark, 320px light, overlay mobile, dropdown terbuka, dan keadaan motion aktif.

### Temuan dan perbaikan selama pengembangan

1. Ring kursor terlempar sekitar 280 px dari kursor saat hover elemen interaktif. Properti CSS `scale` diterapkan setelah `transform`, sehingga translate ikut diskalakan. Translate dan scale dipisahkan ke dua elemen; test posisi ditambahkan.
2. Judul proyek terpotong di 390px karena drift horizontal. Drift kini hanya aktif di layar 48rem ke atas dengan amplitudo 40 px; test batas ditambahkan.
3. Nama di navbar terpotong dua baris pada desktop, dan penanda item aktif di overlay mobile tidak tampil. Keduanya diperbaiki.
4. Grid terlalu menonjol dan margin kontras light terlalu tipis. Intensitas grid dan glow light diturunkan.

## 7. Kontras

Rasio dihitung dari warna solid token pada titik terburuk: pusat glow, garis grid, dan grain bertumpuk. Ambang 4,5:1.

| Teks | Light: canvas → terburuk | Dark: canvas → terburuk |
|---|---|---|
| Teks utama | 13,17 → 10,92 | 13,89 → 8,80 |
| Teks bantu | 5,79 → 4,80 | 9,08 → 5,75 |
| Primary dan link | 6,23 → 5,17 | 10,10 → 6,40 |
| Label tombol primer | 8,21 | 6,55 |

## 8. Hasil Quality Gates Lokal

Environment: Windows 10.0.22631 (Git Bash), Node `v24.18.0`, pnpm `11.25.0`, PostgreSQL 19 lokal, `TASK010_PG_BIN=C:\Program Files\PostgreSQL\19\bin`, base `70fbe53` ditambah perubahan branch ini (sebelum commit).

| Gate | Perintah | Hasil |
|---|---|---|
| Lint | `pnpm lint` | **PASS** (exit 0) |
| Typecheck | `pnpm typecheck` | **PASS** (exit 0) |
| Unit Tests | `pnpm test` | **PASS** — `21 passed (21)` files, `85 passed (85)` tests |
| Integration Tests | `pnpm test:integration` | **PASS** (exit 0) — `10 passed \| 1 skipped (11)` files, `19 passed \| 2 skipped (21)` tests |
| E2E Tests | `pnpm test:e2e` | **PASS** (exit 0) — `32 passed (32)` tests dengan 6 worker, termasuk 9 test prototype |
| Build | `pnpm build` | **PASS** (exit 0) — `/prototype` ter-prerender sebagai halaman statis |
| Diff | `git diff --check` | **PASS** (exit 0) |

## 9. Ukuran Aset

| Item | Hasil |
|---|---|
| Font WOFF2 terbesar | 40.908 byte (Bricolage Grotesque) dan 27.272 byte (Plus Jakarta Sans). Di bawah 45 KiB per file (FDA-13) |
| Chunk pustaka motion | 75.640 byte gzip. Hanya dirujuk `/prototype`; `_not-found`, `/admin/login`, dan `/admin/settings` tidak merujuknya |
| Transfer total, LCP, CLS, Lighthouse | **Not Run** |

`next/font/google` mengunduh font saat build. Build memerlukan akses jaringan ke Google Fonts; font disajikan self-host sehingga tetap sesuai CSP `font-src 'self'`.

## 10. Belum Selesai dan Masih Contoh

1. Seluruh teks isi adalah contoh dan diberi label demikian di halaman. Bio, Now, dan deskripsi proyek belum diambil dari Profile, Now, dan Projects.
2. Judul proyek bukan tautan ke halaman detail karena slug belum diverifikasi. Tautan yang tersedia menuju daftar proyek.
3. Prototype satu halaman, sehingga transisi antarhalaman belum dapat dinilai.
4. Section Campus dan Guestbook belum dibuat karena route-nya belum aktif.

## 11. Belum Diuji

- Pembaca layar sungguhan, forced colors, zoom 200%, dan text spacing.
- Safari dan Firefox. Uji hanya di Chromium.
- Perangkat sentuh fisik. Sentuh hanya diverifikasi lewat viewport sempit.

## 12. Keputusan Terbuka untuk Pemilik

Prototype ini sengaja berbeda dari beberapa keputusan yang disetujui. Perbedaannya sah untuk prototype (DESIGN_SYSTEM §3), tetapi penerapan ke website utama memerlukan keputusan pemilik:

1. **Tipografi.** DS-06 menetapkan Instrument Serif, Geist Sans, Geist Mono. Prototype memakai Bricolage Grotesque, Plus Jakarta Sans, IBM Plex Mono.
2. **Motion.** DS-11 menyetujui CSS motion tanpa dependency tambahan, dan §9 DESIGN_SYSTEM mengarahkan untuk menghindari parallax dan scroll hijacking. Prototype memakai Lenis, GSAP, dan parallax halus.
3. **Layout.** DS-07 menyetujui Workspace dengan sidebar sebagai default P0 dan menempatkan Site Layout di P2. Prototype memakai navbar fixed top.
4. **TECH_STACK.** `motion`, `gsap`, dan `lenis` perlu dicatat bila akan dipakai di luar prototype. Lisensi `gsap` bukan lisensi OSI.
5. **Ikon.** Lucide terpasang sebagai kandidat kondisional.

- **Persetujuan yang masih diperlukan:** review pemilik atas Draft PR. Merge dan deployment production adalah persetujuan terpisah.

## 13. Perbaikan Ronde 2 (PR #35)

- **Branch:** `codex-independent/batch-10-homepage-prototype`
- **Base (`main`):** `70fbe53a6b2e99a452c7ff85b460280438aa0383`
- **Head sebelum ronde 2:** `b587d3323024f8f3347a9627f28b8fe79fd919e6`

### Ringkasan perubahan

1. **Hero tenang & skala auto-fit:** Tata letak dua kolom di tengah layar (`clamp` terukur untuk 320px, 390px, 1280px, dan 1440px). Kiri menampilkan label mono `HI, THIS IS ME`, subbaris `David Atha. What are you gonna do?`, judul besar `David Atha.` dengan titik cobalt, pernyataan, dan tombol `Lihat proyek` (`/portfolio/projects`) serta `Tentang David` (`/profile`). Kanan menampilkan area foto tanpa bingkai, tanpa nametag, dan tanpa lanyard. Karena **foto asli pemilik belum tersedia di repository**, digunakan placeholder inisial `DA` yang menyatu dengan halftone.
2. **Kotak pencarian & Command Palette `Ctrl + K`:** Kotak ramping di tengah atas hero (`Cari halaman atau ketik perintah...` + `Ctrl + K`). Dapat dibuka lewat klik/tap (termasuk 390px) atau `Ctrl+K` / `Cmd+K`. Hanya memuat tujuan aktif di halaman ini (`Latest Activity`, `About Me`, `Proyek Pilihan`, `Mari terhubung`) dan route publik aktif dari `navigation.ts`. Mendukung pencarian ketik, panah atas/bawah, `Enter`, dan `Escape` dengan pengembalian fokus ke kotak pencarian.
3. **Halftone cobalt interaktif (Canvas + CSS fallback):** Menggunakan `<canvas>` ringan (DPR maks 2, satu lintasan gambar per frame) dengan fallback statis `radial-gradient` CSS. Memakai token `--pde-primary` (light) dan `--pde-link` (dark). Pola gelombang terkonsentrasi di kanan/belakang area foto agar sisi teks tetap bersih. Di desktop pointer halus, titik sekitar cursor membesar pelan dan kembali halus; `rAF` berhenti otomatis saat stabil dan saat tab tersembunyi (`visibilitychange`). Statis pada perangkat sentuh/HP dan `prefers-reduced-motion: reduce`. Lapisan grain, grid, dan glow lama dihapus (`background.tsx` dihapus).
4. **Urutan section:** Hero → `Latest Activity` (keadaan kosong jujur: *"Belum ada aktivitas terbaru"*) → `About Me` → `Proyek Pilihan` (contoh) → `Mari terhubung` → Footer.
5. **Empat kelemahan wajib diperbaiki:**
   - **Dropdown tetap terbuka saat fokus di dalam:** `onPointerLeave` kini memeriksa `groupRef.current?.contains(document.activeElement)` sebelum menutup. `Escape` menutup dan mengembalikan fokus ke tombol pembuka; `Tab` keluar menutup dropdown.
   - **Status aktif `Home` di `/prototype`:** Pemetaan `pathname === "/prototype" ? "/" : pathname` dihapus sehingga `Home` tidak lagi ditandai aktif (`aria-current` / `data-active="true"`) di route sandbox `/prototype`.
   - **Elemen tertutup/keluar tidak menangkap fokus atau klik:** Dropdown, overlay menu mobile, dan command palette dirender kondisional (`{open ? ... : null}`) dengan animasi masuk `@keyframes`, sehingga elemen tertutup langsung keluar dari DOM dan tidak dapat menerima `Tab` atau klik. (Alasan pembaruan test lama: test Ronde 1 mengharapkan `Home` memiliki `aria-current="page"` di `/prototype`, yang memang salah menurut syarat perbaikan Ronde 2.)
   - **Pemisahan beban motion:** Import statis `motion/react`, `gsap`, `ScrollTrigger`, dan `lenis` dihapus dari shell awal. `motion-enhancements.tsx` dimuat malas lewat `next/dynamic` (`ssr: false`) hanya pada perangkat pointer halus tanpa `prefers-reduced-motion: reduce`.

### Ukuran chunk `/prototype.html` (sebelum vs sesudah)

| Metrik | Sebelum (`b587d33`) | Sesudah (Ronde 2) | Selisih |
|---|---|---|---|
| Script awal di `/prototype.html` | 10 file | 9 file | −1 file |
| Total raw awal | 853.705 byte | 619.116 byte | −234.589 byte (−27,5%) |
| Total gzip awal | 281.535 byte | 193.603 byte | −87.932 byte (−31,2%) |
| Chunk `gsap/ScrollTrigger` + `lenis` | 209.050 byte raw / 75.806 byte gzip (di HTML awal) | `0tznpg8kz9dsn.js`: 185.639 byte raw / 67.588 byte gzip (`inInitialHtml: false`) | Dipindah ke lazy chunk |

### Hasil verifikasi Ronde 2

- `pnpm lint`: **PASS** (exit 0)
- `pnpm typecheck`: **PASS** (exit 0)
- `pnpm test`: **PASS** (`21 passed (21)` files, `85 passed (85)` tests)
- `pnpm test:integration`: **PASS** (exit 0 — `1 passed | 10 skipped (11)` files, `1 passed | 20 skipped (21)` tests; suite DB-gated dilewati karena `TASK010_PG_BIN` tidak disetel di sesi ini)
- `pnpm build`: **PASS** (exit 0 — `/prototype` prerender statis)
- `git diff --check`: **PASS** (exit 0)
- `pnpm test:e2e tests/e2e/prototype.spec.ts`: **PASS** (`10 passed (42.6s)` — desktop 7 grup & tanpa `aria-current` salah pada `Home`, dropdown focus/Escape/Tab-out, `Ctrl+K` search/arrows/Enter/Escape/focus-restore, urutan `Latest Activity` → `About Me`, navbar scroll surface, toggle light/dark, mobile 390px menu & `Ctrl+K`, overflow & posisi hero di 320/390/1280/1440px, reduced motion statis, dan motion aktif + halftone canvas bereaksi pada pointer + `visibilitychange` tanpa error)

### Catatan & batasan

- Foto asli pemilik belum ada di repo, sehingga masih memakai placeholder inisial `DA`.
- Sebagian teks proyek tetap diberi label contoh.
- Integration test yang bergantung pada PostgreSQL terisolasi lokal (`TASK010_PG_BIN`) berstatus skipped pada sesi ini.
- Uji manual pada perangkat sentuh fisik, screen reader sungguhan, Safari, dan Firefox belum dilakukan (uji otomatis di Chromium).
