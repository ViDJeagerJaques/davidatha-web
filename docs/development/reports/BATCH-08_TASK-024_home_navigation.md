# Laporan checkpoint Batch 08 — TASK-024 Home, Navigasi, dan Responsive Shell

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Fase dan tanggal | Phase 07 — Development · 10 Desember 2026 |
| Status | **TASK-024 Completed** |
| Branch | `codex-independent/task-024-home-navigation` → `main` |
| Base / Parent | `cb5abaff5ddfc786c62cb856724669780f954f22` |
| HEAD yang disetujui | `a33032d56b76dfaf8e759e72ddaa57491e16697d` |
| Squash merge | `8d23bf2dbc0e95bf4efba9671098cca89f31c49a` (2026-12-10 11:42 KST / 2026-12-10T02:42:04Z) |
| Statistik PR | 1 commit · 17 file diubah · `+1175` / `-33` baris |
| Pull request | [PR #18](https://github.com/ViDJeagerJaques/davidatha-web/pull/18) |

## 1. Lingkup dan hasil

TASK-024 mengimplementasikan tujuh kelompok navigasi SITEMAP ([navigation.ts](../../../src/lib/navigation.ts)), layanan agregasi Home berbasis sumber tunggal CMS Batch 07 ([home-service.ts](../../../src/lib/server/home-service.ts)), shell responsif Workspace dengan sidebar desktop persisten 256 px dan drawer mobile ([WorkspaceShell.tsx](../../../src/components/shell/WorkspaceShell.tsx), [WorkspaceShellClient.tsx](../../../src/components/shell/WorkspaceShellClient.tsx), [MonogramMark.tsx](../../../src/components/shell/MonogramMark.tsx)), serta mengintegrasikan `WorkspaceShell` pada halaman Home ([page.tsx](../../../src/app/page.tsx)) dan seluruh halaman publik P0 sesuai `FR-001`/`AC-001`, `FR-006`/`AC-006`, `FR-008`/`AC-008`, `FR-126`/`AC-126`, `NFR-003`, dan `NFR-005`.

[PR #18](https://github.com/ViDJeagerJaques/davidatha-web/pull/18) · [TASKS.md](../../product/TASKS.md) · [Laporan Konsolidasi Batch 08](BATCH-08_homepage_workspace.md)

## 2. Cakupan requirement, file, dan pengujian

- **Navigasi 7 kelompok & pencegahan tautan palsu (`FR-001`, `FR-126`)**: Katalog `PUBLIC_NAV_GROUPS` memuat `Home`, `Profile`, `Portfolio`, `Campus`, `Personal`, `Website`, dan `Guestbook`. Hanya route P0 aktif yang memiliki `href`; item P1/P2 berstatus `aria-disabled="true"` tanpa elemen tautan; `Academic Transcript` tidak ditampilkan pada menu publik. Terbukti melalui [navigation.test.ts](../../../tests/unit/navigation.test.ts) dan [navigation-shell.spec.ts](../../../tests/e2e/navigation-shell.spec.ts).
- **Home discovery dinamis (`FR-008`)**: `getPublicHomeData` membaca Profile, Now, dan Projects (`Published + Public`, maksimal 3 proyek) tanpa duplikasi konten manual. Draft, Private, Archived, Trash, dan Unlisted dikecualikan dari discovery. Terbukti melalui [home-discovery.test.ts](../../../tests/integration/home-discovery.test.ts) dan [bootstrap.spec.ts](../../../tests/e2e/bootstrap.spec.ts).
- **Aksesibilitas shell & responsivitas (`FR-006`, `NFR-003`, `NFR-005`)**: Urutan DOM skip link → header → navigasi → main → footer, penutupan menu mobile dengan `Escape` beserta pengembalian fokus ke tombol `Menu`, serta nol horizontal overflow pada viewport `320px` dan `1280px`. Terbukti melalui [navigation-shell.spec.ts](../../../tests/e2e/navigation-shell.spec.ts) dan [theme.spec.ts](../../../tests/e2e/theme.spec.ts).

## 3. Verifikasi, CI, dan riwayat review

| Check / Pengujian | Cakupan & Target | Hasil |
|---|---|---|
| [Foundation CI PR #18 (#56)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48457885145) | Workflow penuh pada HEAD `a33032d56b76dfaf8e759e72ddaa57491e16697d` | Lulus (`success`) |
| [CI pascamerge `main` (#57)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48458585285) | Verifikasi penuh pada `main` commit `8d23bf2dbc0e95bf4efba9671098cca89f31c49a` | Lulus (`success`) |

- **Riwayat review**: Tidak menggunakan AI reviewer; Badouka memverifikasi laporan, CI, dan kode secara langsung sebelum squash merge.

## 4. Residual dan catatan tindak lanjut

1. Item anchor di kelompok `Profile` (`#social`, `#certificates`, `#cv`) pada [navigation.ts](../../../src/lib/navigation.ts) tidak menerima atribut `aria-current` saat berada di `/profile`.
2. Bagian `"Pintasan Bagian Aktif"` pada [page.tsx](../../../src/app/page.tsx) tetap menampilkan tautan ke route P0 aktif (`/profile`, `/now`, `/portfolio/projects`, `/portfolio/github`, `/contact`) meskipun Profile atau Now belum dipublikasikan; tautan tersebut tidak rusak dan halaman tujuannya menampilkan empty state autentik.
