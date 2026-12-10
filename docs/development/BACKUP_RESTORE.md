# Kebijakan, Runbook, dan Test Plan Backup & Recovery Operasional

| Metadata | Nilai |
|---|---|
| Proyek | Personal Digital Ecosystem (`davidatha.my.id`) |
| Task Terkait | `TASK-026` (Kebijakan) → `TASK-027` (Implementasi Dasar) |
| Fase | Phase 07 — Development · Batch 09 |
| Status | **Proposed Policy — Menunggu Persetujuan Pemilik** |
| Referensi Utama | `OD-04`, `OD-05`, `REV-29`, `NFR-013`, `FR-074`, `FR-130`, `FR-131` |
| Lokasi Dokumen | `docs/development/BACKUP_RESTORE.md` |

> [!IMPORTANT]
> Dokumen ini menetapkan **usulan kebijakan operasional**, format manifest, arsitektur enkripsi/key custody, runbook recovery, dan rencana pengujian nonproduksi untuk `TASK-026`. **Seluruh angka RPO, RTO, jadwal, dan kapasitas masih berstatus USULAN hingga disetujui secara eksplisit oleh pemilik.** Implementasi backup (`TASK-027`) belum dijalankan.

---

## 1. Pemetaan Sumber Data, Secret Exclusion, dan Failure Domain

### 1.1 Sumber Data yang Dicakup dalam Backup

| Komponen | Sumber | Data yang Dicakup | Catatan Konsistensi |
|---|---|---|---|
| **Database PostgreSQL** | Neon PostgreSQL (produksi) / PostgreSQL disposable-lokal (nonprod) | Seluruh schema Drizzle (`0000`–`0009`): `content_items`, `projects`, `project_technologies`, `repository_references`, `profiles`, `now_activities`, `profile_social_links`, `profile_certificates`, `profile_contact_methods`, `categories`, `tags`, `content_categories`, `content_tags`, `content_media`, `media_assets`, `media_usage_buckets`, `website_settings`, `cms_mutation_results`, `audit_logs`, `rate_limit`, `auth_recovery_event`, serta `user`, `account`, `two_factor` (tanpa sesi hidup). | Diekspor menggunakan koneksi direct (`DATABASE_DIRECT_URL`) pada transaksi/snapshot konsisten (`pg_dump --format=custom` atau logical dump tervalidasi). |
| **Media Privat** | Cloudflare R2 (`davidatha-dev` nonprod / private prod bucket) | Objek final immutable `final/<assetId>/v<version>-<sha256>` dengan `verification_status = 'verified'` dan tercatat pada `media_assets`. | Objek `staging/` tidak dipulihkan sebagai aset sah; objek `orphan`/`rejected` dibersihkan manual sesuai `OD-04`. |
| **Metadata & Schema** | `drizzle/__drizzle_migrations` + `manifest.json` | Versi schema migrasi aktif, timestamp UTC snapshot, checksum SHA-256, jumlah baris tabel, dan pemetaan kunci media. | Wajib cocok sebelum proses restore dimulai. |

### 1.2 Pengecualian Secret & Data Sesi (`Secret Exclusion`)

Snapshot backup **dilarang** menyertakan atau disimpan bersama material berikut:
- File konfigurasi environment (`.env`, `.env.local`, `.env.test.local`, `.env.*`).
- Credential dan secret aplikasi (`DATABASE_URL`, `DATABASE_DIRECT_URL`, `BETTER_AUTH_SECRET`, `CMS_IDEMPOTENCY_HMAC_KEY`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`).
- Sesi aktif pengguna (`session`) dan token verifikasi sementara (`verification`); sesuai `OD-05`, **sesi lama tidak dipulihkan otomatis** saat disaster recovery.
- Kunci enkripsi backup (`BACKUP_ENCRYPTION_KEY`) dalam bentuk plaintext.

### 1.3 Lokasi Snapshot & Failure Domain

- **Prinsip Failure Domain:** Menyimpan snapshot di bucket R2 produksi yang sama, akun Cloudflare yang sama tanpa pemisahan akses, atau database Neon yang sama **bukan merupakan disaster recovery independen**, karena gangguan akun/region/provider atau kompromi kredensial akan melumpuhkan data utama sekaligus cadangannya.
- **Lokasi Terpisah yang Diusulkan:**
  1. **Salinan Utama (Offline/Lokal Terenkripsi):** Penyimpanan lokal terenkripsi milik pemilik (di luar Vercel, Neon, R2, dan GitHub).
  2. **Salinan Sekunder (Terpisah Provider/Akun):** Penyimpanan eksternal terenkripsi yang disetujui pemilik (mis. Google Drive terenkripsi sesuai kandidat di `INFRASTRUCTURE.md`, terpisah dari bucket R2 produksi dan tidak pernah di-commit ke GitHub).
- **Ketergantungan Provider:** Vercel Hobby (runtime aplikasi & routing), Neon Free (PostgreSQL), Cloudflare R2 Standard (penyimpanan objek privat), GitHub (source code & CI), serta Exabytes (DNS `davidatha.my.id`).

---

## 2. Usulan RPO, RTO, dan Jadwal Backup (Menunggu Approval Owner)

Seluruh angka di bawah ini adalah **USULAN** dan **belum disetujui**:

| Parameter | Nilai Usulan | Alasan & Konteks Solo Developer P0 |
|---|---|---|
| **RPO (Recovery Point Objective)** | **24 jam** (harian) + **checkpoint wajib pra-migration/pra-release** | Website pribadi solo developer dengan frekuensi pembaruan konten oleh 1 administrator. Kehilangan maksimal 24 jam data konten dapat ditoleransi pada target biaya `Rp0`, sementara perubahan skema/rilis dilindungi backup sebelum eksekusi. |
| **RTO (Recovery Time Objective)** | **4 jam** | Mencakup waktu verifikasi manifest & dekripsi lokal (`~30 menit`), provisioning/restore ke target PostgreSQL & bucket R2 terisolasi (`~60 menit`), rekonsiliasi privasi & `distribution_hold` (`~60 menit`), serta smoke test & persetujuan promosi pemilik (`~90 menit`). |
| **Jadwal Backup Rutin** | **1× per hari** secara terkontrol (usulan jendela `02:00 UTC` / `09:00 WIB` atau manual harian saat ada mutasi) + **pra-migration / pra-deployment** | Menghindari batas cron serverless dan menjaga kuota Neon Free / R2 Standard tetap dalam batas gratis. |
| **Retensi Snapshot (`OD-04`)** | **Pertahankan 3 snapshot terverifikasi terakhir** (`n`, `n-1`, `n-2`) | Sesuai `OD-04`: tidak ada penghapusan snapshot valid sebelum snapshot pengganti selesai diverifikasi checksum dan integritasnya. |

---

## 3. Format Manifest, Checksum, Enkripsi, dan Key Custody

### 3.1 Format Manifest (`manifest.json`, `schemaVersion: "1.0.0"`)

Setiap snapshot wajib memiliki berkas `manifest.json` terautentikasi dengan struktur berikut:

- `schemaVersion`: `"1.0.0"` (menggunakan SemVer manifest).
- `backupId`: UUID v4 unik snapshot.
- `createdAt`: Timestamp UTC ISO-8601.
- `environment`: `"development"` | `"preview"` | `"production"` (tidak boleh mencampur environment).
- `gitCommitSha`: Commit SHA aplikasi saat snapshot dibuat.
- `drizzleMigrationTag`: Tag migrasi terakhir pada database (mis. `0009_project_portfolio_foundation`).
- `database`: `{ format: "pg_dump-custom", filename, sizeBytes, sha256, tableRowCounts: Record<string, number> }`.
- `media`: Array `{ assetId, objectKey, mimeType, sizeBytes, sha256, visibility, verificationStatus }` khusus objek `verified`.
- `encryption`: `{ algorithm: "AES-256-GCM", kdf: "scrypt" | "HKDF-SHA256", keyId, ivHex, authTagHex }`.

### 3.2 Standar Enkripsi & Key Custody

- **Algoritma Enkripsi:** `AES-256-GCM` (authenticated encryption) untuk arsip database dan salinan media privat sebelum meninggalkan mesin operator atau disimpan ke penyimpanan sekunder.
- **Verifikasi Integritas:** Checksum `SHA-256` dihitung sebelum enkripsi dan diverifikasi ulang bersama tag autentikasi GCM (`authTag`) sebelum proses dekripsi/restore; mismatch menyebabkan penolakan fail-closed (`ST-18`).
- **Key Custody:**
  - Kunci enkripsi (`BACKUP_ENCRYPTION_KEY`) diidentifikasi dengan `keyId` (tanpa nilai rahasia) di manifest.
  - Kunci disimpan oleh pemilik pada password manager / brankas offline terpisah.
  - Kunci **dilarang keras** disimpan plaintext bersama arsip backup, di database Neon, di bucket R2, di environment variable publik, maupun di GitHub.
  - Enkripsi dan dekripsi wajib dapat diuji secara deterministik pada target nonproduksi (`TASK-027`).

---

## 4. Kapasitas Tiga Snapshot Verified, Kuota, dan Estimasi Biaya

| Komponen | Estimasi Awal (P0 Minimal) | Batas Maksimal P0 (`2 GB` Media) |
|---|---|---|
| **Database PostgreSQL terkompresi** | `~5 MB` | `~50 MB` |
| **Media privat `verified`** | `~100 MB` (batas PoC) | `2.048 MB` (`2 GB`, batas aplikasi P0) |
| **Manifest & metadata** | `< 1 MB` | `< 2 MB` |
| **Ukuran 1 snapshot** | `~105 MB` | `~2,10 GB` |
| **Total 3 snapshot verified (`OD-04`)** | **`~315 MB`** | **`~6,30 GB`** |

- **Analisis Kuota & Biaya:**
  - Karena tiga snapshot disimpan di luar R2 produksi (lokal terenkripsi + penyimpanan sekunder terpisah yang disetujui pemilik), penyimpanan snapshot tidak memakan kuota storage R2 produksi.
  - Pembacaan objek R2 saat ekspor media (`GetObject` / `ListObjectsV2`) menggunakan operasi Class B / Class A; pada ukuran P0 (`≤ 2 GB`), operasi ekspor berkala berada jauh di bawah batas gratis bulanan Cloudflare R2 Standard (`10 juta` Class B, `1 juta` Class A), namun **tetap perlu dipantau**.
  - **Peringatan Biaya:** Target `Rp0` di luar biaya domain adalah **target operasional**, **bukan jaminan bebas tagihan**. Tidak ada layanan berbayar yang diaktifkan tanpa persetujuan eksplisit pemilik.

---

## 5. Peran, Otorisasi, dan Perbedaan Restore (`OD-05` & `REV-29`)

### 5.1 Matriks Peran dan Otorisasi

| Operasi | Aktor yang Berwenang | Mekanisme Otorisasi & Audit |
|---|---|---|
| **Pembuatan Backup** | Operator lokal berizin / Pemilik | Memakai `DATABASE_DIRECT_URL` + kredensial R2 read-only terpisah; dicatat ke `audit_logs` tanpa secret. |
| **Restore ke Target Terisolasi** | Operator lokal berizin dengan izin pemilik | Hanya ke DB/bucket terisolasi (bukan langsung ke produksi aktif). |
| **Approval & Promosi Restore (`REV-29`)** | **FullAdmin** + **Pemilik** | Wajib **fresh reauthentication** (TOTP + jendela freshness `10 menit`) pada CMS dan persetujuan eksplisit pemilik. |
| **Cleanup Manual Snapshot Lama (`OD-04`)** | Pemilik / Operator berizin | Manual; hanya setelah memastikan 3 snapshot pengganti berstatus `verified`. |

### 5.2 Perbedaan Trash Restore vs Disaster Recovery (`OD-05`)

| Aspek | Trash Restore (`CMS`) | Disaster Recovery Snapshot (`DR`) |
|---|---|---|
| **Status Publikasi Hasil** | Kembali ke `draft` | Mempertahankan `publication_status` snapshot |
| **Visibilitas** | Mempertahankan `visibility` lama | Mempertahankan `visibility` snapshot |
| **Kontrol Distribusi** | Wajib validasi ulang relasi & izin sebelum publish manual | **`distribution_hold = true` aktif paksa** sampai rekonsiliasi privasi/penghapusan selesai & disetujui pemilik |
| **Sesi Autentikasi** | Sesi admin aktif tetap berjalan | **Sesi lama (`session`) tidak dipulihkan**; admin harus login & TOTP ulang |
| **Enum Status Baru** | Tidak ada | Tidak menambah enum `Quarantine` |

---

## 6. Prosedur Insiden (Key Rotation, Kehilangan Key, Backup Corrupt, Rollback)

### 6.1 Key Rotation

1. Pemilik menerbitkan `keyId` baru dan menyimpannya di vault offline terpisah.
2. Buat snapshot baru terenkripsi dengan `keyId` baru dan verifikasi proses dekripsi + hash pada target uji nonprod.
3. Pertahankan `keyId` lama secara aman sampai seluruh 3 snapshot yang masih menggunakan kunci lama tergantikan oleh snapshot baru terverifikasi.
4. Cabut/arsipkan `keyId` lama setelah tidak ada lagi snapshot aktif yang bergantung padanya; catat rotasi di log audit tanpa nilai kunci.

### 6.2 Kehilangan Key

1. Nyatakan seluruh snapshot yang hanya bisa dibuka oleh kunci yang hilang sebagai **tidak dapat dipulihkan**.
2. Hentikan seluruh penghapusan manual atas snapshot lain yang masih memiliki kunci valid (jika ada).
3. Segera lakukan key rotation dengan `keyId` baru dan buat snapshot baru dari sumber produksi aktif (bila masih utuh).

### 6.3 Backup Corrupt atau Hash Mismatch

1. Proses restore **wajib berhenti seketika (fail-closed)** jika `authTag` GCM gagal atau `SHA-256` tidak cocok dengan `manifest.json` (`ST-18`).
2. Catat kegagalan verifikasi ke log audit operasional tanpa menimpa database atau bucket target.
3. Gunakan snapshot terverifikasi sebelumnya (`n-1` atau `n-2`) untuk proses pemulihan.

### 6.4 Rollback Pasca-Promosi

1. Sebelum mempromosikan hasil restore ke lingkungan aktif, buat **rollback copy** dari state sebelum promosi.
2. Jika smoke test pasca-promosi gagal atau ditemukan kebocoran privasi:
   - Aktifkan segera `distribution_hold = true` pada `website_settings`.
   - Kembalikan routing/database ke **rollback copy**.
   - Cabut seluruh sesi aktif administrator dan catat insiden pada audit log.

---

## 7. Runbook Recovery (Operasional)

1. **Isolasi Target:** Siapkan instance PostgreSQL terisolasi dan bucket R2 nonproduksi/staging terpisah; pastikan tidak menunjuk produksi aktif.
2. **Validasi Manifest & Dekripsi:** Verifikasi struktur `manifest.json` (`schemaVersion: "1.0.0"`), dekripsi arsip menggunakan `keyId` terkait, dan cocokkan seluruh `SHA-256` file database serta media.
3. **Restore Database & Media:** Pulihkan dump PostgreSQL ke target terisolasi dan salin objek media `verified` ke key final yang sesuai tanpa mengaktifkan objek `staging/`.
4. **Penegakan Kontrol Keamanan (`OD-05`):**
   - Pastikan tabel `session` dan `verification` kosong (tidak ada sesi lama yang pulih).
   - Set `website_settings` `distribution_hold = { active: true }` secara paksa.
5. **Rekonsiliasi Privasi (`QA-011`):** Periksa konten yang sempat diubah dari `public` ke `private` atau `trash` setelah waktu snapshot; pastikan tidak ada konten privat atau aset terlarang yang terbuka.
6. **Verifikasi & Promosi (`REV-29`):** Jalankan smoke test pada target terisolasi; lakukan **fresh reauthentication** FullAdmin di CMS serta catat persetujuan eksplisit pemilik sebelum promosi (dengan rollback copy siap sedia).

---

## 8. Test Plan Nonproduksi (Untuk Implementasi `TASK-027`)

Pengujian wajib dijalankan hanya pada PostgreSQL disposable dan bucket R2 nonproduksi `davidatha-dev` (data sintetis, tanpa data atau kredensial produksi):

| Test ID | Skenario Uji | Kriteria Lulus |
|---|---|---|
| **ST-18** | Restore backup dengan payload corrupt, `authTag` GCM salah, atau file media hilang | Restore ditolak fail-closed; target terisolasi tidak berubah; konten privat tidak terbuka menjadi publik. |
| **QA-011** | Snapshot lebih lama daripada perubahan konten `Public` → `Private` | Setelah restore ke target terisolasi, `distribution_hold` aktif menahan distribusi publik hingga rekonsiliasi & approval; tidak ada sesi lama aktif. |
| **AZT-14** | Permintaan approve restore atau promosi oleh pengguna anonim / sesi parsial | Ditolak server (`401`/`403`) tanpa efek samping. |
| **FR-074 / FR-130 / FR-131** | Siklus penuh backup terenkripsi → manifest → verifikasi 3 snapshot → restore drill → fresh reauth | Enkripsi/dekripsi terverifikasi, 3 snapshot `verified` terjaga, checksum cocok, dan audit ter-redaksi tercatat. |

---

## 9. Keputusan yang Diminta dari Pemilik

Sebelum `TASK-027` dimulai, pemilik dimohon menyetujui:
1. **RPO (`24 jam` + pra-migration/pra-release)** dan **RTO (`4 jam`)**.
2. **Jadwal backup rutin** (harian `1×/hari` + wajib sebelum migration/release) dan batas kapasitas **3 snapshot verified** (`OD-04`).
3. **Format manifest `v1.0.0`**, enkripsi `AES-256-GCM`, serta **key custody offline** milik pemilik.
4. **Lokasi penyimpanan terpisah** (lokal terenkripsi + salinan eksternal terpisah di luar R2 produksi dan GitHub).
