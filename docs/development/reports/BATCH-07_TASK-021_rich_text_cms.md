# Laporan checkpoint Batch 07 — TASK-021 Rich Text dan CMS Dasar

| Identitas | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem — davidatha.my.id |
| Fase dan tanggal | Phase 07 — Development · 10 Desember 2026 |
| Status | **TASK-021 Completed** |
| Branch | `codex-independent/task-021-rich-text-cms` → `main` |
| Base | `2714bb7e2ef1d53f90b83cc42557dde6ac9aafff` |
| HEAD yang disetujui | `64ca0212c0cfa430f53f9feda31fb34076bb0006` |
| Squash merge | `d52e843cced3ef13845c942d124789d2e72baf27` (2026-12-10 00:11 KST / 2026-12-09T15:11:26Z) |
| Statistik PR | 7 commit · 26 file diubah · `+5973` / `-24` baris |
| Pull request | [PR #14](https://github.com/ViDJeagerJaques/davidatha-web/pull/14) |

## 1. Lingkup dan hasil

TASK-021 mengimplementasikan editor rich text berbasis Tiptap (`@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-link` v3.35.2), validator & normalizer JSON AST ber-allowlist di server ([rich-text.ts](../../../src/lib/rich-text.ts)), renderer AST React tanpa `dangerouslySetInnerHTML` ([RichTextRenderer.tsx](../../../src/components/rich-text/RichTextRenderer.tsx)), serta antarmuka pengelolaan draf dan pratinjau admin (`Cache-Control: private, no-store`) pada `/admin/content` dan `/admin/content/[id]` beserta integrasi Asset Picker `TASK-020` sesuai `FR-075`/`AC-075`, `FR-127`/`AC-127`, dan `DEC-025`.

[PR #14](https://github.com/ViDJeagerJaques/davidatha-web/pull/14) · [TASKS.md](../../product/TASKS.md) · [Laporan Konsolidasi Batch 07](BATCH-07_content_management.md)

## 2. Database, dependency, dan kontrak server

- **Dependency baru (disetujui sesuai `DEV-07`)**: `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-link` (`3.35.2`).
- **Migration `0007` ([0007_cms_rich_text_body.sql](../../../drizzle/0007_cms_rich_text_body.sql))**: Menambahkan kolom nullable `content_items.body` (`NULL` untuk body kosong), memperbarui column-level runtime grants pada [cms-runtime-grants.sql](../../../scripts/cms-runtime-grants.sql), serta mempertahankan kompatibilitas `lock_version` dan idempotency `TASK-018`.
- **Keamanan & validasi**: Validasi AST node/mark/atribut/kedalaman/ukuran payload dilakukan di server; URL skema berbahaya ditolak; body malformed ditandai terpisah agar metadata-only save tidak menghapus konten tersimpan; preview hanya dapat diakses `FullAdmin` dengan header `Cache-Control: private, no-store`.

[Schema](../../../src/db/schema.ts) · [SECURITY.md](../../security/SECURITY.md)

## 3. Verifikasi, CI, dan riwayat review

| Check / Pengujian | Cakupan & Target | Hasil |
|---|---|---|
| [Foundation CI PR #14 (#45)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48330199263) | Workflow penuh pada HEAD `64ca0212c0cfa430f53f9feda31fb34076bb0006` | Lulus (`success`) |
| [CI pascamerge `main` (#46)](https://github.com/ViDJeagerJaques/davidatha-web/actions/runs/48333154688) | Verifikasi penuh pada `main` commit `d52e843cced3ef13845c942d124789d2e72baf27` | Lulus (`success`) |

- **Riwayat review PR #14**:
  - CodeRabbit review melaporkan 18 temuan (7 Major + 11 Minor) yang ditindaklanjuti dalam commit remediasi.
  - Copilot Lite melaporkan 4 temuan pada putaran pertama dan 4 temuan pada putaran kedua.
  - Codex review menghasilkan receipt tanpa saran perubahan tambahan.
  - Pemilik memutuskan melakukan squash merge pada HEAD `64ca0212c0cfa430f53f9feda31fb34076bb0006` karena loop review AI tidak efisien.

## 4. Lingkup di luar task, residual, dan tindak lanjut

- **Pengecualian lingkup**: Autosave berkala, riwayat revisi penuh, dan Scheduled Publish (`P2`, `DEC-025`) tetap di luar scope `TASK-021`.
- **Residual TASK-021 (belum diverifikasi melalui putaran review ulang sebelum merge)**:
  1. Menonaktifkan kontrol edit draf dan penyisipan aset saat proses publikasi sedang berjalan (bukan hanya tombol lifecycle).
  2. Memisahkan link media milik body rich text dari attachment independen saat penghapusan relasi.
  3. Memakai ulang `idempotencyKey` dan payload yang sama saat retry aksi Archive setelah respons terputus.
- **Tindak lanjut**: Inspeksi kode pada implementasi `TASK-023` menunjukkan pola tersebut telah ditangani pada editor proyek ([AdminProjectEditorClient.tsx](../../../src/components/admin/AdminProjectEditorClient.tsx)), helper `syncEmbeddedMediaLinks` ([cms-draft.ts](../../../src/lib/server/cms-draft.ts)), dan `pendingLifecycleRef`; statusnya dicatat sebagai **ditangani di kode, menunggu verifikasi formal** dan belum diklaim terverifikasi penuh.
- Migration `0007` hanya diverifikasi pada PostgreSQL disposable dan Foundation CI; database permanen dan produksi belum disentuh.
