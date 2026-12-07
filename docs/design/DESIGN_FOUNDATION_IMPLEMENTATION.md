# Batch 05 — Fondasi desain

| Versi | Tanggal | Lingkup |
|---|---|---|
| v0.1.0 | 8 Desember 2026 | Implementasi TASK-059 dan checkpoint aset TASK-060 |
| v0.1.1 | 8 Desember 2026 | Rapikan ukuran, ritme, dan reflow kontrol berdasarkan review visual pemilik |
| v0.1.2 | 8 Desember 2026 | Sejajarkan ikon tema dengan label dan pindahkan Reset ke header kontrol |
| v0.1.3 | 8 Desember 2026 | Rekonstruksi monogram dan siapkan kandidat favicon untuk review visual |
| v0.1.4 | 8 Desember 2026 | Catat persetujuan pemilik, aktifkan favicon dan rekonsiliasi bukti TASK-059–060 |

Sumber visual adalah [DESIGN_SYSTEM](DESIGN_SYSTEM.md) §11 dan sumber perilaku adalah [UI_UX](UI_UX.md). Implementasi mengikuti FR-049/199/200 dan bukti QA-021–023. Token FDA-09 dipetakan melalui CSS custom properties dan alias Tailwind. Warna diwariskan di halaman awal, login, dan pengaturan akun. Judul editorial memakai Instrument Serif. Judul fungsional dan form memakai Geist, serta metadata dan kode memakai Geist Mono.

## Inisialisasi dan penyimpanan

- `public/theme-init.js` dimuat dari origin aplikasi sebagai script eksternal di head. Script membaca satu key, `pde.preferences.theme.v1`, dan hanya memberi atribut `data-theme` pada `<html>` untuk nilai `light` atau `dark`. Atribut absen berarti System.
- CSS memakai `color-scheme` dan `prefers-color-scheme`. Perubahan OS diterapkan saat System aktif tanpa listener JavaScript. Light adalah fallback CSS ketika sinyal dark tidak tersedia. Bila JavaScript tidak tersedia, kontrol dinonaktifkan dan CSS tetap mengikuti OS.
- React memakai snapshot SSR System dan kemudian membaca atribut root. Penanganan hydration warning dibatasi pada `<html>` karena atribut itu ditulis sebelum React berjalan. Theme Switcher menggunakan radio native dengan state terpilih, penanda visual dan fokus keyboard.
- Reset menghapus key tema saja. Nilai invalid memakai System. Saat storage ditolak, pilihan bertahan hanya pada dokumen yang aktif. Key yang berubah dari tab lain ikut disinkronkan.
- Script adalah resource same-origin dan tidak memerlukan inline script. Uji browser mengisolasi startup tema dengan CSP `script-src 'self'` dan bundle React diblokir. DoD CSP untuk aplikasi lengkap tetap mengikuti verifikasi deployment. CSS `light-dark()` memerlukan browser modern; bukti batch ini menggunakan Chromium.

## Font dan ukuran aset

WOFF2 Latin dan Latin Extended diambil dari stylesheet distribusi Google Fonts untuk browser modern. Seluruh file dibundel lokal. Browser meminta subset yang dipakai tampilan dan fallback tersedia untuk glyph di luar subset. File OFL 1.1 asli disertakan bersama masing-masing keluarga di `src/app/fonts`.

| Font | Distribusi | Latin | Latin Extended |
|---|---|---:|---:|
| Geist Sans | [Google Fonts](https://fonts.google.com/specimen/Geist) | 29.400 B | 16.512 B |
| Geist Mono | [Google Fonts](https://fonts.google.com/specimen/Geist+Mono) | 23.128 B | 14.696 B |
| Instrument Serif | [Google Fonts](https://fonts.google.com/specimen/Instrument+Serif) | 21.032 B | 11.604 B |

Setiap file berada di bawah anggaran 45 KiB. Total enam file adalah 116.372 B dan subset Latin Geist Sans serta Instrument Serif berjumlah 50.432 B. Angka tersebut adalah ukuran aset mentah, tanpa klaim tentang total transfer halaman atau Core Web Vitals.

## Bukti aksesibilitas

Perhitungan kontras sRGB dari token yang dipakai menghasilkan rasio berikut. Hasil berlaku pada pasangan warna yang diperiksa.

| Pasangan | Warm Ivory | Midnight Cobalt |
|---|---:|---:|
| Teks utama / canvas | 13,17:1 | 13,89:1 |
| Teks muted / canvas | 5,79:1 | 9,08:1 |
| Teks muted / surface | 6,93:1 | 7,85:1 |
| Label tombol primer / latar default | 8,21:1 | 6,55:1 |
| Label terpilih / latar terpilih | 9,09:1 | 8,24:1 |
| Batas kontrol / surface | 4,60:1 | 5,17:1 |
| Indikator fokus / canvas | 6,23:1 | 11,47:1 |

`tests/e2e/theme.spec.ts` mencakup tema awal sebelum hydration, interaksi keyboard, pilihan tersimpan, perubahan OS, reset, penyimpanan ditolak dan reflow 320 px. Jalankan `pnpm exec playwright test tests/e2e/theme.spec.ts` dengan browser yang tersedia. Set `PDE_THEME_CAPTURE=1` jika memerlukan tangkapan Warm Ivory dan Midnight Cobalt di `test-results`.

Theme Switcher memakai tiga kolom Grid dengan lebar setara. Ikon Sun, Moon, dan Monitor berukuran 20 px dan selalu tampil di samping label. Garis bawah menandai pilihan aktif tanpa mengubah ukuran atau posisi kontrol. Reset rata kanan di baris judul dan menjadi target Tab sebelum grup radio. Ukuran minimum 44 px dan radius 6 px berasal dari token kontrol Design System. Login dan pengaturan akun memakai ukuran minimum serta ritme panel dan form bersama. Regression test memeriksa dimensi pilihan, alignment ikon dan label, posisi label saat pilihan berubah, target Reset, dan overflow pada viewport 320 px dan 1280 px.

## TASK-059 — Bukti acceptance criteria

| Acceptance criteria | Hasil verifikasi |
|---|---|
| AC-049 · QA-021/022 | Chromium memverifikasi Warm Ivory, Midnight Cobalt, System mengikuti OS, kontrol radio dan reflow 320 px. CSS dasar memakai Light dan beralih ke Dark saat media query gelap cocok. |
| AC-199 · QA-022/023 | Pilihan bertahan saat reload. Uji yang menahan bundle React memverifikasi pilihan tersimpan telah diterapkan oleh script head di bawah CSP `script-src 'self'`. Alur normal memeriksa error hydration di console. Verifikasi first paint dan CSP pada lingkungan rilis tetap menjadi bagian dari gate rilis. |
| AC-200 · QA-023 | Reset menghapus key tema saja dan kembali ke System. Storage yang ditolak atau rusak memakai fallback aman dan pilihan sementara untuk dokumen aktif. |

## TASK-060 — Aset dan persetujuan

Pemilik menyerahkan WebP 150 × 150 px di `docs/design/references/monogram/image.webp` sebagai sumber tracing. SHA-256 sumber adalah `c20603107a9ba64f55f8722350bbd28b3cb157f10951cf88ad48f43766283919`. Raster disimpan lokal. Pada 8 Desember 2026, pemilik menyatakan logo adalah karya dan identitas pribadinya, menyetujui hasil visual, serta mengizinkan publikasi hasil tracing di repository `davidatha-web` dan penggunaannya di situs `davidatha.my.id`. Hak kepemilikan logo tetap pada pemilik.

Tiga bagian monogram dijiplak manual dengan path SVG. Varian [Warm Ivory](../../src/assets/brand/monogram-warm-ivory.svg) memakai cobalt dan varian [Midnight Cobalt](../../src/assets/brand/monogram-midnight-cobalt.svg) memakai ivory. Kedua varian berbagi geometri dan kanvas 150 × 150. Celah dan lubang di bagian bawah tetap transparan. [Favicon](../../src/app/icon.svg) memakai path yang sama, dengan margin kanvas lebih rapat dan warna yang mengikuti preferensi terang atau gelap browser. Next.js mendaftarkannya sebagai ikon tab lewat [konvensi metadata App Router](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/app-icons).

| Bukti QA-025 | Hasil |
|---|---|
| Overlay pada ukuran sumber | Tumpang tindih siluet 97,19% berdasarkan rasio irisan terhadap gabungan area. Raster diukur dari selisih biru dan merah di atas 95, SVG dari alfa minimal 128. Angka ini mendampingi review visual pemilik. |
| Varian tema | Dirender di Chromium pada 16, 24, 28 dan 32 px di atas warna kanvas masing-masing. Detail celah yang kurang dari satu piksel mengandalkan antialiasing pada 16 px. |
| Favicon | Dirender di atas simulasi tab terang dan gelap pada 16, 32 dan 48 px. Ukuran berkas 612 byte, di bawah anggaran 6 KiB. Uji integrasi memeriksa tag ikon di halaman utama dan respons SVG dari URL yang ditautkan. |
| Hak dan persetujuan | Pemilik menyetujui visual dan memberi izin penggunaan terbatas sebagaimana dicatat di atas. |
