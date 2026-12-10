# Laporan penutupan Batch 05 — Design Foundation

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Fase | Phase 07 — Development |
| Checkpoint | 8 Desember 2026, Asia/Seoul |
| Task | TASK-059 dan TASK-060 |
| Repository dan branch | `ViDJeagerJaques/davidatha-web`, `codex/batch-05-design-foundation` → `main` |
| Pull request | [PR #7 — Batch 05 Design Foundation](https://github.com/ViDJeagerJaques/davidatha-web/pull/7) |
| Base sebelum merge | `520f73f5b3a0466b553cf6f0ffbbcd0e94b4dac0` |
| HEAD PR yang disetujui | `039d2da5170d05a919458e66b3eedcac6f4190e2` |
| Squash merge commit | `017d377a4e84c27f84b0a988f38df314d505b5e6` |
| Disposition | **Completed** untuk kedua task. Gate rilis P0 masih terbuka. |

## 1. Ringkasan eksekutif

Batch 05 mengintegrasikan dua tema P0, Theme Switcher yang dapat dioperasikan dengan keyboard, tipografi lokal, dan monogram SVG yang telah disetujui pemilik. Favicon SVG terdaftar melalui metadata Next.js App Router. PR #7 di-squash merge ke `main` setelah persetujuan pemilik. Foundation CI lulus pada HEAD PR dan commit pascamerge. Main lokal sinkron dengan origin pada checkpoint penutupan. [PR #7](https://github.com/ViDJeagerJaques/davidatha-web/pull/7) · [CI main](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/47872510545)

## 2. Tujuan dan ruang lingkup

- Menetapkan fondasi visual Warm Ivory dan Midnight Cobalt melalui semantic tokens, tipografi dan kontrol tema P0 pada halaman awal, login, serta pengaturan akun.
- Mendukung Light, Dark, dan System tanpa akun pengunjung, termasuk initialization, hydration, persistensi, reset, focus state, dan responsive reflow.
- Menjiplak raster monogram milik pemilik, menyiapkan varian terang dan gelap, dan mengintegrasikan favicon. Workspace shell dan logo motion masuk cakupan task tersendiri. [TASKS.md](../../product/TASKS.md) · [DESIGN_SYSTEM.md](../../design/DESIGN_SYSTEM.md) · [UI_UX.md](../../design/UI_UX.md)

## 3. Status task

| Task | Status eksekusi | Dasar penutupan |
|---|---|---|
| TASK-059 — Fondasi tema dan kontrol P0 | **Completed** | Scope dan refinement telah direview. QA-021–023 membuktikan cakupan development. Implementasi terintegrasi ke `main` dengan CI lulus. |
| TASK-060 — Rekonstruksi manual monogram SVG | **Completed** | Varian SVG, transparansi, render ukuran kecil dan favicon diverifikasi. Approval visual serta izin penggunaan tercatat. Implementasi terintegrasi ke `main` dengan CI lulus. |

Status pascamerge dicatat dalam [MASTER_ROADMAP.md](../MASTER_ROADMAP.md). Entri **Ready for Review** di [TASKS.md](../../product/TASKS.md) merupakan snapshot pada saat PR disiapkan.

## 4. Implementasi design tokens

`src/app/theme.css` memetakan token FDA-09 ke CSS custom properties dan alias Tailwind. Token mencakup canvas, surface, teks, border, interaksi, focus ring, status, shadow, spacing dan dimensi kontrol. `light-dark()` memakai `color-scheme` untuk menyelesaikan pasangan token. Halaman awal, login, dan pengaturan akun menggunakan token bersama.

Contoh rasio kontras sRGB Warm Ivory / Midnight Cobalt yang dicatat adalah teks utama terhadap canvas **13,17:1 / 13,89:1** dan indikator fokus terhadap canvas **6,23:1 / 11,47:1**. Hasil tersebut berlaku untuk pasangan yang dihitung. [Dokumentasi implementasi](../../design/DESIGN_FOUNDATION_IMPLEMENTATION.md#bukti-aksesibilitas)

## 5. Implementasi tipografi

Instrument Serif digunakan pada judul editorial, Geist Sans pada judul fungsional dan form, serta Geist Mono pada metadata dan kode. Ketiganya tersedia sebagai WOFF2 lokal dengan subset Latin dan Latin Extended, `font-display: swap`, dan fallback. Lisensi OFL 1.1 disertakan. Enam berkas font berjumlah **116.372 byte** mentah. Setiap berkas berada di bawah anggaran **45 KiB** per subset. [Inventaris font dan ukuran](../../design/DESIGN_FOUNDATION_IMPLEMENTATION.md#font-dan-ukuran-aset)

## 6. Implementasi Theme Switcher

- Radio native dalam `fieldset` menyediakan Light, Dark, dan System. CSS mengikuti perubahan preferensi OS jika System aktif, dengan Light sebagai fallback saat sinyal Dark tidak tersedia. Tanpa JavaScript, tema tetap mengikuti CSS dan kontrol dinonaktifkan.
- Script same-origin `public/theme-init.js` membaca `pde.preferences.theme.v1` sebelum hydration. Hanya nilai eksplisit yang valid menetapkan `data-theme` pada elemen `html`. React membaca atribut tersebut setelah snapshot SSR System. Penanganan hydration warning dibatasi pada elemen root.
- Reset menghapus key tema saja dan kembali ke System. Penyimpanan yang ditolak memakai pilihan sementara pada dokumen aktif. Nilai rusak kembali ke System. Implementasi juga menangani perubahan storage dari tab lain. [Dokumentasi inisialisasi](../../design/DESIGN_FOUNDATION_IMPLEMENTATION.md#inisialisasi-dan-penyimpanan)

## 7. Riwayat refinement UI

| Tahap | Perubahan |
|---|---|
| Fondasi | Tema semantik, tipografi dan radio native dengan focus ring bersama. |
| Review layout | Grid tiga kolom dengan lebar setara, area interaksi minimum 44 px, radius 6 px, dan spacing berbasis token. Ritme panel dan form login serta pengaturan akun diseragamkan. |
| Refinement akhir | Ikon Sun, Moon, dan Monitor 20 px selalu tampil mendatar di samping label dengan alignment terpusat. Garis bawah menandai pilihan tanpa mengubah posisi atau ukuran. Reset berada di kanan judul Tema dan dapat dijangkau dengan Tab sebelum radio aktif. |
| Bukti reflow | Chromium memeriksa geometri dan overflow pada 320 dan 1280 px. |

Artefak visual lokal yang sudah tersedia mencakup [Warm Ivory desktop](assets/batch-05-design-foundation/final-light-desktop.png), [Warm Ivory mobile](assets/batch-05-design-foundation/final-light-mobile.png), [Midnight Cobalt desktop](assets/batch-05-design-foundation/final-dark-desktop.png), dan [Midnight Cobalt mobile](assets/batch-05-design-foundation/final-dark-mobile.png).

## 8. Rekonstruksi monogram dan favicon

Raster WebP 150 × 150 px dijiplak manual sebagai path pada kanvas 150 × 150. Kontur dirapikan sambil mempertahankan tiga bagian siluet, proporsi, celah dan lubang bawah. Riwayat verifikasi mencatat **97,19%** tumpang tindih siluet berdasarkan irisan terhadap gabungan mask raster dan SVG. Perbandingan ukuran aktual mencakup **16/24/28/32 px** pada dua tema.

Favicon memakai path yang sama dengan margin kanvas lebih rapat. Warna mengikuti preferensi tema browser. Render pada simulasi tab terang dan gelap diperiksa di **16/32/48 px**. Berkas berukuran **612 byte**. Playwright memeriksa `link[rel="icon"]` dan respons SVG dari URL yang ditautkan. Log build CI mencatat rute statis `/icon.svg`. [Perbandingan raster, SVG dan overlay](assets/batch-05-design-foundation/task-060-comparison.png) · [Dokumentasi monogram](../../design/DESIGN_FOUNDATION_IMPLEMENTATION.md#task-060--aset-dan-persetujuan)

## 9. Persetujuan visual dan hak penggunaan

Pada 8 Desember 2026, pemilik menyatakan logo adalah karya dan identitas pribadinya, menyetujui hasil visual, serta mengizinkan publikasi hasil tracing di repository `davidatha-web` dan penggunaannya di `davidatha.my.id`. Hak kepemilikan tetap pada pemilik. Raster sumber tetap lokal di `docs/design/references/monogram/image.webp`. Persetujuan squash merge diberikan untuk HEAD PR yang tercatat. [Catatan approval dan identitas sumber](../../design/DESIGN_FOUNDATION_IMPLEMENTATION.md#task-060--aset-dan-persetujuan) · [PR #7](https://github.com/ViDJeagerJaques/davidatha-web/pull/7)

## 10. Rekonsiliasi acceptance criteria

| Acceptance criteria | Bukti | Disposition |
|---|---|---|
| AC-049 · QA-021/022 | Token Light/Dark/System, perubahan OS, radio dan keyboard, reflow 320 px, serta startup tema di Chromium. | Lulus pada cakupan development. |
| AC-199 · QA-022/023 | Reload mempertahankan pilihan. Script head diuji saat bundle React ditahan dengan CSP `script-src 'self'` terisolasi. Console dipantau pada alur hydration normal. | Lulus untuk skenario lokal atau terisolasi. First paint dan CSP di lingkungan rilis masih terbuka. |
| AC-200 · QA-023 | Reset hanya menghapus key tema. Storage invalid atau ditolak diuji. | Lulus pada Chromium. |
| AC-202 · QA-025 | Overlay, transparansi, dua varian, ukuran kecil, respons favicon, approval visual dan izin pemilik. | Lulus. Bukti teknis dan persetujuan dicatat terpisah. |

Rujukan acceptance criteria dan status baseline tersedia di [catatan implementasi](../../design/DESIGN_FOUNDATION_IMPLEMENTATION.md), [TASKS.md](../../product/TASKS.md) dan [TESTING.md](../../quality/TESTING.md#phase-06--kasus-tambahan).

## 11. Hasil pengujian dan bukti verifikasi

| Pemeriksaan | Hasil aktual | Bukti atau batas cakupan |
|---|---|---|
| Playwright lokal, `tests/e2e/theme.spec.ts` | **6 lulus** | Favicon, geometri desktop/mobile, keyboard dan reset, startup pra-hydration, storage invalid/ditolak, dan CSS tanpa JavaScript. [PR #7](https://github.com/ViDJeagerJaques/davidatha-web/pull/7) |
| Lint, TypeScript dan pemeriksaan diff lokal | **Lulus** | `pnpm lint`, `pnpm exec tsc --noEmit` dan `git diff --check` pada finalisasi. [PR #7](https://github.com/ViDJeagerJaques/davidatha-web/pull/7) |
| Foundation CI pada HEAD PR | **Success** | Frozen install, lint, typecheck, unit, integrasi, E2E, build, peer check dan audit. [Run 47871458022](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/47871458022) |
| Foundation CI pada `main` | **Success** | 19 unit, 3 integrasi, dan 7 E2E lulus. Build mencantumkan `/icon.svg`. Peer check dan audit lulus. Log audit melaporkan nol kerentanan yang diketahui saat dijalankan. Migration dan grants pada CI memakai database sintetis terisolasi. [Run 47872510545](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/47872510545) |
| Review visual monogram | **Disetujui pemilik** | Approval visual atas hasil tracing, varian, dan bukti ukuran kecil. [Catatan approval](../../design/DESIGN_FOUNDATION_IMPLEMENTATION.md#task-060--aset-dan-persetujuan) |
| First paint cold/warm, CSP produksi, dan pengukuran performa rilis | **Belum diverifikasi** | Bukti startup lokal dan ukuran berkas belum mencakup pengukuran rilis. [Gate rilis PR #7](https://github.com/ViDJeagerJaques/davidatha-web/pull/7) |

Laporan ini memakai hasil historis yang tersedia. Tidak ada pengujian ulang untuk penyusunan laporan.

## 12. Riwayat commit, PR, dan squash merge

| Commit | Perubahan |
|---|---|
| `e3aded143d5f8713af18c06d856852471de3f03b` | Fondasi tema persisten dan aksesibel. |
| `99ecedde6334fa5b3a8cd5d295b54ba0eed7b460` | Alignment Theme Switcher, ukuran kontrol dan spacing form. |
| `ab939b0b79d88e119916e9197cb9c7e71bce0b7d` | Ikon permanen, indikator pilihan dan posisi Reset. |
| `53cf09b3d79a3f650b75a75bdfaf764a79dcbfe5` | Tracing monogram dan kandidat favicon untuk review visual. |
| `039d2da5170d05a919458e66b3eedcac6f4190e2` | Aktivasi favicon dan rekonsiliasi bukti serta approval. |
| `017d377a4e84c27f84b0a988f38df314d505b5e6` | Squash merge ke `main`. Isi tree identik dengan HEAD PR. |

PR diperbarui untuk mencakup kedua task, dipindahkan dari Draft ke Ready for Review, lalu di-squash merge pada 8 Desember 2026 pukul 01.55.57 Asia/Seoul. [PR #7](https://github.com/ViDJeagerJaques/davidatha-web/pull/7) · [Commit pada main](https://github.com/ViDJeagerJaques/davidatha-web/commit/017d377a4e84c27f84b0a988f38df314d505b5e6)

## 13. Perubahan file

Diff squash merge mencakup **30 file**. Daftar kelompok berikut mencakup perubahan yang masuk `main`.

| Kelompok | File atau cakupan |
|---|---|
| Inisialisasi dan tema | `public/theme-init.js`, `src/app/layout.tsx`, `page.tsx`, `globals.css`, `theme.css`, `theme-preference.ts`, `theme-switcher.tsx`, dan `theme-switcher.module.css`. |
| UI existing | `src/app/admin/login/{login.module.css,page.tsx,sign-in.tsx}` dan `src/app/admin/settings/{page.tsx,settings-panel.tsx}`. |
| Tipografi | `src/app/fonts.css`, enam WOFF2 dan tiga file lisensi OFL di `src/app/fonts/`. |
| Aset identitas | Dua varian di `src/assets/brand/` dan `src/app/icon.svg`. |
| Regresi | `tests/e2e/theme.spec.ts`. |
| Dokumentasi | `docs/design/DESIGN_FOUNDATION_IMPLEMENTATION.md`, `docs/product/TASKS.md`, dan `docs/quality/TESTING.md`. |

Checkpoint roadmap dan raster asli berada di luar diff squash. Tidak ada perubahan dependency, lockfile, schema, migration atau aturan autentikasi dalam diff Batch 05. [Diff squash merge](https://github.com/ViDJeagerJaques/davidatha-web/commit/017d377a4e84c27f84b0a988f38df314d505b5e6)

## 14. Penyimpangan, keterbatasan, dan risiko tersisa

- TASK-060 sempat menunggu aset sumber. Pemilik kemudian menyerahkan raster, menyetujui hasil tracing, dan memberi izin publikasi serta penggunaan. Status Blocked pada deskripsi awal sudah dicabut.
- Kompatibilitas visual dalam batch ini dibuktikan di Chromium. `light-dark()` memerlukan dukungan browser modern. Celah monogram yang kurang dari satu piksel mengandalkan antialiasing pada 16 px.
- Bukti aksesibilitas mencakup perhitungan pasangan kontras yang didokumentasikan, keyboard, focus state dan reflow yang diuji. Penilaian aksesibilitas rilis tetap mengikuti gate P0.
- CodeRabbit berstatus **Skipped**. Foundation CI berstatus **Success**. GitHub Actions mencatat peringatan target Node.js 20 pada actions yang dijalankan dengan Node.js 24.
- Pada penutupan, GitHub melaporkan `main` tanpa branch protection atau required checks yang dikonfigurasi. CI PR dan CI main diverifikasi langsung. [PR #7](https://github.com/ViDJeagerJaques/davidatha-web/pull/7) · [CI main](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/47872510545) · [Checkpoint lokal](../MASTER_ROADMAP.md)

## 15. Carry-over menuju rilis P0

| Area | Gate yang masih berlaku |
|---|---|
| First paint dan CSP | Verifikasi first paint pada cold/warm load dengan CSP produksi. |
| Performance budget | Ukur transfer halaman, Lighthouse dan Core Web Vitals pada lingkungan rilis. Ukuran font dan favicon hanya membuktikan anggaran per aset yang diukur. |
| ESLint EOL | Selesaikan migrasi yang kompatibel atau dokumentasikan pengecualian terbatas yang disetujui pemilik sebelum rilis P0. |
| GitHub | Evaluasi branch protection dan enforcement required checks sebelum rilis. |
| Integrasi desain lanjutan | Workspace shell dan motion logo mengikuti TASK-024 dan TASK-061. Release readiness tetap mengikuti TASK-028 dan persetujuan deployment terpisah. |

Rujukan gate tersedia di [MASTER_ROADMAP.md](../MASTER_ROADMAP.md#11-carry-over-dan-keputusan-berikutnya) dan [TESTING.md](../../quality/TESTING.md).

## 16. Evaluasi Definition of Done

| Kriteria | Disposition |
|---|---|
| Scope dan acceptance criteria pada cakupan batch | Terpenuhi dengan QA-021–023 dan QA-025 serta batas bukti yang dicatat. |
| Review dan approval pemilik | Refinement UI ditinjau, hasil monogram disetujui, izin penggunaan tercatat dan squash merge disetujui untuk HEAD final. |
| Quality gates yang relevan | Pemeriksaan lokal dan Foundation CI pada PR serta `main` lulus. |
| Dokumentasi dan integrasi | Catatan teknis tetap di `DESIGN_FOUNDATION_IMPLEMENTATION.md`, bukti acceptance direkonsiliasi dan status pascamerge dicatat di roadmap lokal. |
| Keputusan | **Completed** untuk TASK-059 dan TASK-060. Carry-over tetap menjadi bagian dari persiapan rilis P0. |

## 17. Kesiapan melanjutkan Batch 06

Batch 05 sudah memiliki checkpoint stabil di `main`. Roadmap menempatkan Batch 06A pada TASK-016–018 untuk fondasi CMS. TASK-016 bergantung pada TASK-008 dan TASK-013 yang tercatat selesai pada checkpoint, sedangkan TASK-017 dan TASK-018 bergantung pada TASK-016. Batch 06 berstatus **Planned** dan dimulai setelah persetujuan scope pemilik serta pemeriksaan Definition of Ready. [TASKS.md](../../product/TASKS.md#task-016--rootsubtype-dan-transaksi-cms) · [MASTER_ROADMAP.md](../MASTER_ROADMAP.md#4-phase-07--development-p0)
