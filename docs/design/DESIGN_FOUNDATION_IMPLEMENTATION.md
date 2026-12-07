# Batch 05 — Fondasi desain

| Versi | Tanggal | Lingkup |
|---|---|---|
| v0.1.0 | 8 Desember 2026 | Implementasi TASK-059 dan checkpoint aset TASK-060 |
| v0.1.1 | 8 Desember 2026 | Rapikan ukuran, ritme, dan reflow kontrol berdasarkan review visual pemilik |
| v0.1.2 | 8 Desember 2026 | Sejajarkan ikon tema dengan label dan pindahkan Reset ke header kontrol |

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

## TASK-060 — Blocked

Referensi asli `image(20261206-044525).webp` berukuran 150 × 150 px disebut di Design System. File tersebut atau sumber asli berizin yang setara belum tersedia di checkout. Tracing, overlay visual, varian light/dark, uji 16/24/28/32 px, dan favicon menunggu aset serta persetujuan visual pemilik (FR-202/AC-202, QA-025). Identitas teks existing tetap dipakai untuk login.
