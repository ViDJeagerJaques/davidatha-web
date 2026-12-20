# Laporan Prototype Homepage Batch 10 — `/prototype`

## 1. Identitas

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Cakupan | Prototype homepage interaktif satu halaman pada route sandbox `/prototype` untuk menilai scrolling, cursor, transisi, navbar, background, tipografi, dan motion |
| Tanggal | 21 Desember 2026 |
| Status | **Ready for Review — prototype, belum diterapkan ke website utama** |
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

Tidak diubah: route publik utama, `WorkspaceShell`, `theme.css`, `globals.css`, schema, migration, auth, CMS, API, R2, backup, environment, dan `distribution_hold`. Tidak ada tindakan terhadap Neon, R2, atau DNS.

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
