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
> Dokumen ini menetapkan **usulan kebijakan operasional**, format manifest, arsitektur enkripsi/key custody, runbook recovery, dan rencana pengujian nonproduksi untuk `TASK-026`. **Seluruh angka RPO, RTO, jadwal, dan lokasi sekunder masih berstatus USULAN hingga disetujui secara eksplisit oleh pemilik.** Implementasi backup (`TASK-027`) belum dijalankan.

---

## 1. Pemetaan Sumber Data, Secret Exclusion, dan Failure Domain

### 1.1 Sumber Data yang Dicakup dalam Backup

| Komponen | Sumber | Data yang Dicakup | Catatan Konsistensi |
|---|---|---|---|
| **Database PostgreSQL** | Neon PostgreSQL (produksi) / PostgreSQL disposable-lokal (nonprod) | Seluruh schema Drizzle (`0000`–`0009`): `content_items`, `projects`, `project_technologies`, `repository_references`, `profiles`, `now_activities`, `profile_social_links`, `profile_certificates`, `profile_contact_methods`, `categories`, `tags`, `content_categories`, `content_tags`, `content_media`, `media_assets`, `media_usage_buckets`, `website_settings`, `cms_mutation_results`, `audit_logs`, `rate_limit`, `auth_recovery_event`, serta `user`, `account`, `two_factor` (tanpa sesi hidup). | Diekspor menggunakan koneksi direct (`DATABASE_DIRECT_URL`) dengan format `pg_dump --format=custom` pada jendela cut-off yang sama dengan daftar media. |
| **Media Privat** | Cloudflare R2 (`davidatha-dev` nonprod / private prod bucket) | Objek final immutable `final/<assetId>/v<version>-<sha256>` dengan `verification_status = 'verified'` dan tercatat pada `media_assets`. | Objek `staging/` tidak dipulihkan sebagai aset sah; objek `orphan`/`rejected` dibersihkan manual sesuai `OD-04`. |
| **Metadata & Schema** | `drizzle/__drizzle_migrations`, `manifest.json`, dan `manifest.hmac` | Versi schema migrasi aktif, timestamp cut-off UTC, checksum SHA-256, jumlah baris tabel, dan pemetaan kunci media. | HMAC manifest wajib diverifikasi terlebih dahulu sebelum isi manifest dipercaya. |

### 1.2 Pengecualian Secret & Data Sesi (`Secret Exclusion`)

Snapshot backup **dilarang** menyertakan atau disimpan bersama material berikut:
- File konfigurasi environment (`.env`, `.env.local`, `.env.test.local`, `.env.*`).
- Credential dan secret aplikasi (`DATABASE_URL`, `DATABASE_DIRECT_URL`, `BETTER_AUTH_SECRET`, `CMS_IDEMPOTENCY_HMAC_KEY`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`).
- Sesi aktif pengguna (`session`) dan token verifikasi sementara (`verification`); sesuai `OD-05`, **sesi lama tidak dipulihkan otomatis** saat disaster recovery.
- Kunci enkripsi backup (`BACKUP_ENCRYPTION_KEY`) dan kunci autentikasi manifest (`BACKUP_MANIFEST_HMAC_KEY`) dalam bentuk plaintext.

### 1.3 Lokasi Snapshot Konkret & Failure Domain

- **Prinsip Failure Domain:** Menyimpan snapshot di disk internal laptop operator yang sama, bucket R2 produksi yang sama, akun Cloudflare yang sama, atau database Neon yang sama **bukan merupakan disaster recovery independen**, karena kerusakan perangkat operator maupun gangguan akun/provider akan melumpuhkan data utama sekaligus cadangannya.
- **Lokasi Terpisah Konkret yang Diusulkan:**
  1. **Salinan Utama (Media Eksternal Terenkripsi Terpisah dari Laptop Operator):** Drive eksternal (SSD/HDD eksternal) terenkripsi penuh (BitLocker/FileVault/LUKS) yang **terpisah secara fisik dari disk internal laptop operator** agar kerusakan atau kehilangan laptop tidak menghancurkan salinan utama.
  2. **Salinan Sekunder (Cloud Terpisah dengan Enkripsi Client-Side):** **Google Drive** pada akun khusus/terpisah milik pemilik (terpisah dari akun Cloudflare R2, Neon, Vercel, dan GitHub, dilindungi MFA). Hanya berkas yang sudah dienkripsi client-side (`AES-256-GCM`) beserta `manifest.json`, `manifest.hmac`, dan log operasional eksternal yang boleh diunggah; **dilarang** mengunggah data plaintext maupun kunci enkripsi ke Google Drive atau GitHub.
  3. **Syarat Kapasitas Lokasi Sekunder:** Karena 3 snapshot verified maksimal membutuhkan `~6,30 GB`, Google Drive sekunder **wajib memiliki ruang kosong minimal `7 GB`** sebelum `TASK-027` dimulai.
- **Ketergantungan Provider:** Vercel Hobby (runtime aplikasi & routing), Neon Free (PostgreSQL), Cloudflare R2 Standard (penyimpanan objek privat), GitHub (source code & CI), Exabytes (DNS `davidatha.my.id`), serta Google Drive (lokasi sekunder usulan).

---

## 2. Usulan RPO, RTO, Aturan Cut-Off, dan Jadwal Backup

Seluruh angka di bawah ini adalah **USULAN** dan **belum disetujui oleh pemilik**:

| Parameter | Nilai Usulan | Status & Alasan Operasional |
|---|---|---|
| **RPO (Recovery Point Objective)** | **24 jam** + **checkpoint wajib pra-migration, pra-release, dan pra-perubahan konten besar** | Penerimaan sadar pemilik atas potensi kehilangan maksimal `24 jam` data konten harian pada target biaya `Rp0`, dimitigasi dengan backup wajib sebelum migration skema, rilis, maupun perubahan konten besar (mis. publikasi banyak proyek sekaligus). |
| **RTO (Recovery Time Objective)** | **4 jam (PERKIRAAN BELUM TERUJI)** | Rincian estimasi: verifikasi HMAC & dekripsi (`~30 menit`), restore ke target terisolasi (`~60 menit`), rekonsiliasi privasi & `distribution_hold` (`~60 menit`), serta smoke test & persetujuan pemilik (`~90 menit`). **RTO 4 jam belum terbukti** sebelum diukur oleh minimal satu restore drill penuh berwaktu pada `TASK-027`. |
| **Asumsi Ketersediaan Pemilik saat DR** | Pemilik dapat dihubungi dalam **90 menit** | Bila pemilik tidak dapat dihubungi dalam 90 menit, lingkungan terisolasi tetap dipertahankan pada mode aman **`distribution_hold = true`** (tanpa akses publik) dan batas RTO diperpanjang sampai persetujuan promosi pemilik diterima. |
| **Jadwal Backup Rutin** | **1× per hari** (`02:00 UTC` / `09:00 WIB` atau eksekusi harian terkontrol) + **pra-migration / pra-release / pra-perubahan konten besar** | Menghindari batas cron serverless dan menjaga kuota Neon Free / R2 Standard dalam batas gratis. |
| **Retensi Snapshot (`OD-04`)** | **Pertahankan 3 snapshot terverifikasi terakhir** (`n`, `n-1`, `n-2`) | Tidak ada penghapusan snapshot valid sebelum snapshot pengganti lulus verifikasi HMAC, dekripsi, dan SHA-256. |

### 2.1 Aturan Cut-Off Tunggal (`Single Cut-Off Point`)

Untuk mencegah ketidaksinkronan antara dump database dan objek media R2:
1. Operator menetapkan satu timestamp `cutOffAt` (UTC ISO-8601) dan mengaktifkan jeda mutasi admin sementara selama pengambilan snapshot.
2. **Langkah 1 (Kunci Daftar Media):** Ambil daftar objek `verified` pada `media_assets` dan cocokkan keberadaannya pada bucket R2 tepat pada `cutOffAt`.
3. **Langkah 2 (Dump Database):** Jalankan `pg_dump --format=custom` segera setelah daftar media dikunci pada jendela `cutOffAt` yang sama.
4. **Langkah 3 (Verifikasi Silang):** Validasi seluruh referensi `media_assets` dan objek R2 terhadap daftar hasil Langkah 1. Apabila ada objek media yang bertambah, hilang, atau berubah di antara Langkah 1 dan Langkah 2, **snapshot dinyatakan GAGAL** dan wajib diulang dari awal.
5. **Fallback:** Jika pembuatan/verifikasi snapshot gagal, pertahankan dan gunakan snapshot `n-1` yang telah berstatus terverifikasi.

### 2.2 Deteksi Backup Terlewat & Verifikasi Berkala

- **Ledger Backup Eksternal (`backup-ledger.jsonl`):** Setiap jadwal backup wajib mencatat baris baru berstatus `success` atau `failed` (beserta `backupId`, `cutOffAt`, `outcome`, dan penyebab jika gagal) ke berkas `backup-ledger.jsonl` yang disimpan **di luar database** bersama paket snapshot.
- **Batas Deteksi (`≤ 24 jam`):** Backup yang terlewat wajib terdeteksi maksimal **24 jam** setelah jadwal.
- **Pemantauan Sebelum Otomatisasi (`TASK-027`):** Sebelum mekanisme alarm otomatis dibangun pada `TASK-027`, pemilik melakukan **cek manual mingguan** atas `backup-ledger.jsonl` dengan checklist tertulis (serta cek langsung setelah setiap backup pra-migration/perubahan besar).
- **Eskalasi 2 Hari Terlewat:** Jika backup gagal atau terlewat **2 hari berturut-turut**, pemilik wajib segera menjalankan backup manual darurat, menghentikan sementara perubahan skema/konten besar, dan memperbaiki akar kegagalan sebelum melanjutkan operasi normal.
- **Verifikasi Ulang Berkala Bulanan (`1×/bulan`):** Setiap bulan, pemilik atau operator berizin memverifikasi ulang **ketiga snapshot aktif** (`n`, `n-1`, `n-2`) dengan memeriksa `manifest.hmac`, melakukan uji dekripsi `AES-256-GCM`, dan memvalidasi checksum `SHA-256`. Jika ada snapshot yang gagal verifikasi berkala, snapshot tersebut segera dikarantina (dilarang untuk restore), dibuatkan snapshot pengganti baru dari sumber aktif, dan pemilik menerima notifikasi insiden.

---

## 3. Format Manifest, Autentikasi, Enkripsi, dan Key Custody

### 3.1 Autentikasi Manifest (`HMAC-SHA256`)

- **Mekanisme Tunggal yang Dipilih:** **`HMAC-SHA256`** menggunakan kunci khusus **`BACKUP_MANIFEST_HMAC_KEY`** (kunci acak 256-bit yang **berbeda dan terpisah** dari `BACKUP_ENCRYPTION_KEY`).
- **Alasan Pemilihan:** `HMAC-SHA256` didukung langsung oleh modul bawaan `node:crypto` pada Node.js LTS tanpa menambah dependency baru, memisahkan kewenangan verifikasi integritas manifest dari kunci dekripsi payload, dan mendeteksi manipulasi isi `manifest.json`.
- **Cakupan & Penyimpanan:** Tanda tangan dihitung atas representasi canonical JSON (UTF-8) seluruh berkas `manifest.json` dan disimpan di berkas pendamping **`manifest.hmac`** di samping `manifest.json`.
- **Aturan Verifikasi Wajib:** Proses restore maupun verifikasi berkala **wajib memverifikasi `manifest.hmac` terlebih dahulu** menggunakan `BACKUP_MANIFEST_HMAC_KEY` sebelum memercayai checksum `SHA-256` atau metadata apa pun di dalam `manifest.json`. Jika HMAC tidak cocok atau berkas hilang, proses **ditolak seketika (fail-closed)**.

### 3.2 Format Manifest (`manifest.json`, `schemaVersion: "1.0.0"`)

- `schemaVersion`: `"1.0.0"` (SemVer manifest).
- `backupId`: UUID v4 unik snapshot.
- `cutOffAt`: Timestamp cut-off UTC ISO-8601.
- `createdAt`: Timestamp selesai pembuatan snapshot UTC ISO-8601.
- `environment`: `"development"` | `"preview"` | `"production"`.
- `gitCommitSha`: Commit SHA aplikasi saat snapshot dibuat.
- `drizzleMigrationTag`: Tag migrasi terakhir pada database (mis. `0009_project_portfolio_foundation`).
- `database`: `{ format: "pg_dump-custom", filename, sizeBytes, sha256, tableRowCounts: Record<string, number> }`.
- `media`: Array `{ assetId, objectKey, mimeType, sizeBytes, sha256, visibility, verificationStatus }` khusus objek `verified`.
- `encryption`: `{ algorithm: "AES-256-GCM", kdf: "HKDF-SHA256", keyId, saltHex, info, ivHex, authTagHex }`.

### 3.3 Standar Enkripsi & KDF Tunggal (`HKDF-SHA256`)

- **Jenis Kunci Master:** `BACKUP_ENCRYPTION_KEY` adalah **kunci acak kriptografis 256-bit (32 byte dari CSPRNG)**, **bukan** passphrase yang diketik manusia.
- **KDF Tunggal yang Dipilih:** **`HKDF-SHA256`** dengan parameter eksplisit:
  - `salt`: 32-byte nilai acak unik per snapshot (`saltHex` disimpan di `manifest.json`).
  - `info`: String UTF-8 `"davidatha-backup-v1:<keyId>:<environment>"`.
  - Output: Kunci dekripsi/enkripsi arsip 256-bit untuk **`AES-256-GCM`** (authenticated encryption).
- **Alasan Pemilihan:** Karena `BACKUP_ENCRYPTION_KEY` berentropi penuh 256-bit, serangan kamus/brute-force passphrase tidak berlaku sehingga `HKDF-SHA256` menjadi standar derivasi kunci per-arsip yang tepat, cepat, dan deterministik (tanpa parameter `scrypt`).
- **Verifikasi Integritas:** Checksum `SHA-256` plaintext dicatat di `manifest.json` dan diverifikasi ulang bersama tag autentikasi `AES-256-GCM` (`authTag`) saat dekripsi; mismatch menyebabkan penolakan fail-closed (`ST-18`).

### 3.4 Key Custody, Cadangan Kunci Independen, dan Inventaris Key

- **Aturan Penyimpanan Minimal 2 Lokasi Independen:**
  1. **Lokasi 1 (Utama):** Password manager milik pemilik (terlindungi master password kuat + 2FA).
  2. **Lokasi 2 (Sekunder Offline Terpisah Fisik):** Salinan terenkripsi offline pada media terpisah (mis. USB flash drive terenkripsi khusus kunci yang tidak berisi arsip backup) disimpan di lokasi fisik berbeda dari laptop operator dan drive backup utama.
- **Larangan Keras:** Baik `BACKUP_ENCRYPTION_KEY` maupun `BACKUP_MANIFEST_HMAC_KEY` **dilarang keras** disimpan plaintext bersama arsip backup, di drive eksternal backup, di Google Drive, di database Neon, di bucket R2, maupun di GitHub.
- **Prosedur Uji Pemulihan Kunci (`Key Recovery Test`):** Setiap triwulan (atau sebelum `TASK-027` selesai), pemilik menguji secara lokal bahwa kunci dari Lokasi 1 dan Lokasi 2 menghasilkan `keyId` yang identik dan mampu mendekripsi arsip uji nonproduksi.
- **Skenario Kehilangan Satu Salinan Kunci:** Apabila satu lokasi kunci hilang atau rusak, salinan yang tersisa di lokasi kedua dipakai untuk memverifikasi `keyId`, kemudian pemilik **segera melakukan key rotation** ke `keyId` baru, membuat snapshot baru, dan mengisi kembali salinan cadangan kedua pada lokasi fisik yang aman.

| `keyId` | Fungsi | Lokasi 1 | Lokasi 2 | Tanggal Rotasi Terakhir | Status |
|---|---|---|---|---|---|
| `bkp-key-pending` | `BACKUP_ENCRYPTION_KEY` (256-bit CSPRNG) | Password manager pemilik | Media offline terenkripsi terpisah lokasi | Belum diterbitkan (menunggu `TASK-027`) | Pending Provisioning |
| `hmac-key-pending` | `BACKUP_MANIFEST_HMAC_KEY` (256-bit CSPRNG) | Password manager pemilik | Media offline terenkripsi terpisah lokasi | Belum diterbitkan (menunggu `TASK-027`) | Pending Provisioning |

---

## 4. Kapasitas Tiga Snapshot Verified, Kuota, dan Estimasi Biaya

| Komponen | Estimasi Awal (P0 Minimal) | Batas Maksimal P0 (`2 GB` Media) |
|---|---|---|
| **Database PostgreSQL terkompresi** | `~5 MB` | `~50 MB` |
| **Media privat `verified`** | `~100 MB` (batas PoC) | `2.048 MB` (`2 GB`, batas aplikasi P0) |
| **Manifest, HMAC, & log eksternal** | `< 1 MB` | `< 2 MB` |
| **Ukuran 1 snapshot** | `~105 MB` | `~2,10 GB` |
| **Total 3 snapshot verified (`OD-04`)** | **`~315 MB`** | **`~6,30 GB`** |

- **Prasyarat Verifikasi Ruang Kosong Lokasi Sekunder:** Ruang kosong akun Google Drive pemilik **belum dapat diverifikasi dari repository**. Sebelum `TASK-027` dimulai, pemilik wajib memeriksa ruang kosong Google Drive secara langsung dan memastikan tersedia **minimal `7 GB` ruang kosong** (atau membersihkan/memilih lokasi sekunder alternatif jika tidak mencukupi).
- **Analisis Kuota & Biaya:** Penyimpanan snapshot pada drive eksternal terenkripsi + Google Drive terenkripsi tidak membebani kuota storage bucket R2 produksi. Ekspor media berkala memakai operasi R2 Class B / Class A yang pada kapasitas P0 (`≤ 2 GB`) masih berada di bawah batas gratis bulanan R2 (`10 juta` Class B, `1 juta` Class A), namun tetap harus dipantau manual. **Target `Rp0` di luar biaya domain adalah target operasional, bukan jaminan bebas tagihan.**

---

## 5. Peran, Otorisasi, Audit Eksternal, dan Perbedaan Restore (`OD-05` & `REV-29`)

### 5.1 Matriks Peran dan Otorisasi

| Operasi | Aktor yang Berwenang | Mekanisme Otorisasi & Audit |
|---|---|---|
| **Pembuatan Backup** | Operator lokal berizin / Pemilik | Memakai `DATABASE_DIRECT_URL` + kredensial R2 read-only terpisah; dicatat ke log eksternal & `audit_logs`. |
| **Restore ke Target Terisolasi** | Operator lokal berizin dengan izin pemilik | Hanya ke DB/bucket terisolasi (bukan ke produksi aktif). |
| **Approval & Promosi Restore (`REV-29`)** | **FullAdmin** + **Pemilik** | Wajib **fresh reauthentication** (TOTP + freshness window `10 menit`) pada CMS dan persetujuan eksplisit pemilik. |
| **Cleanup Manual Snapshot Lama (`OD-04`)** | Pemilik / Operator berizin | Manual; hanya setelah 3 snapshot pengganti berstatus `verified`. |

### 5.2 Log Operasional Eksternal (Di Luar Database)

Karena log `audit_logs` di database ikut hilang apabila database utama rusak, setiap operasi `backup`, `restore_drill`, `verify`, dan `cleanup` **wajib** ditulis ke berkas log append-only **`backup-operations.log.jsonl`** yang disimpan bersama paket snapshot (di drive eksternal terenkripsi & salinan sekunder terenkripsi), tanpa nilai secret/key. Field wajib minimal: `backupId`, `timestampUtc`, `operation`, `outcome` (`success` | `failed`), `keyId`, dan `operator`.

### 5.3 Perbedaan Trash Restore vs Disaster Recovery (`OD-05`)

| Aspek | Trash Restore (`CMS`) | Disaster Recovery Snapshot (`DR`) |
|---|---|---|
| **Status Publikasi Hasil** | Kembali ke `draft` | Mempertahankan `publication_status` snapshot |
| **Visibilitas** | Mempertahankan `visibility` lama | Mempertahankan `visibility` snapshot |
| **Kontrol Distribusi** | Validasi ulang relasi & izin sebelum publish manual | **`distribution_hold = true` aktif paksa** sampai rekonsiliasi privasi/penghapusan selesai & disetujui pemilik |
| **Sesi Autentikasi** | Sesi admin aktif tetap berjalan | **Sesi lama (`session`) tidak dipulihkan**; admin harus login & TOTP ulang |
| **Enum Status Baru** | Tidak ada | Tidak menambah enum `Quarantine` |

---

## 6. Prosedur Pemulihan Konfigurasi/Secret & Prosedur Insiden

### 6.1 Pemulihan Konfigurasi & Secret Operasional

- **Sumber Utama:** Seluruh konfigurasi environment dan secret (`.env*`, `DATABASE_URL`, `DATABASE_DIRECT_URL`, `BETTER_AUTH_SECRET`, `CMS_IDEMPOTENCY_HMAC_KEY`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, serta kunci backup) disimpan di **password manager milik pemilik**.
- **Jika Mesin Operator Hilang:** Pulihkan secret melalui login pemilik + 2FA ke dashboard masing-masing provider (**Vercel**, **Neon**, **Cloudflare R2**); lakukan rotasi secret/token segera apabila mesin yang hilang dicurigai terkompromi.
- **Jika Laptop dan Password Manager Hilang Bersamaan:** Pulihkan akun password manager dan dashboard provider menggunakan **kode cadangan 2FA / master recovery key** yang dicetak dan disimpan di **lokasi fisik aman terpisah** bersama salinan kedua master key backup.

### 6.2 Key Rotation

1. Pemilik menerbitkan `keyId` baru (`BACKUP_ENCRYPTION_KEY` dan/atau `BACKUP_MANIFEST_HMAC_KEY`) dan menyimpannya pada kedua lokasi kunci independen.
2. Buat snapshot baru dengan `keyId` baru dan uji dekripsi + verifikasi `manifest.hmac` pada target uji nonprod.
3. Pertahankan kunci lama secara aman sampai seluruh 3 snapshot aktif yang memakai kunci lama tergantikan oleh snapshot baru terverifikasi.
4. Cabut/arsipkan `keyId` lama dan catat pada inventaris kunci serta log operasional eksternal.

### 6.3 Kehilangan Seluruh Salinan Kunci

1. Nyatakan seluruh snapshot yang terenkripsi dengan `keyId` yang hilang sebagai **tidak dapat dipulihkan**.
2. Hentikan seluruh cleanup manual terhadap snapshot lain yang masih memiliki kunci valid.
3. Terbitkan `keyId` baru di kedua lokasi independen dan segera buat snapshot baru dari sumber produksi aktif (jika masih tersedia).

### 6.4 Backup Corrupt, HMAC Mismatch, atau Hash Mismatch

1. Proses restore **wajib berhenti seketika (fail-closed)** jika verifikasi `manifest.hmac`, `authTag` GCM, atau checksum `SHA-256` gagal (`ST-18`).
2. Catat kegagalan pada `backup-operations.log.jsonl` tanpa menimpa database atau bucket target.
3. Karantina snapshot bermasalah dan alihkan pemulihan ke snapshot terverifikasi sebelumnya (`n-1` atau `n-2`).

### 6.5 Rollback Pasca-Promosi

1. Sebelum promosi hasil restore ke lingkungan aktif, wajib dibuat **rollback copy** dari state sebelum promosi.
2. Jika smoke test pasca-promosi gagal atau ditemukan kebocoran privasi: aktifkan segera `distribution_hold = true`, kembalikan database/pointer ke rollback copy, cabut seluruh sesi admin aktif, dan catat insiden pada log eksternal serta `audit_logs`.

---

## 7. Runbook Recovery (Operasional)

1. **Isolasi Target:** Siapkan instance PostgreSQL terisolasi dan bucket R2 nonproduksi/staging terpisah; verifikasi tidak menunjuk produksi aktif.
2. **Verifikasi HMAC & Dekripsi:** Verifikasi `manifest.hmac` dengan `BACKUP_MANIFEST_HMAC_KEY` **sebelum** membaca isi `manifest.json`; lalu turunkan kunci arsip via `HKDF-SHA256`, dekripsi `AES-256-GCM`, dan verifikasi `SHA-256` dump database serta setiap objek media.
3. **Restore Database & Media:** Pulihkan `pg_dump` ke target terisolasi dan salin objek media `verified` ke key final sesuai manifest tanpa memulihkan objek `staging/`.
4. **Penegakan Kontrol Keamanan (`OD-05`):** Pastikan `session` dan `verification` kosong (sesi lama tidak dipulihkan) dan set `website_settings` `distribution_hold = { active: true }` secara paksa.
5. **Rekonsiliasi Privasi (`QA-011`):** Periksa konten yang sempat berubah dari `public` ke `private` atau `trash` setelah `cutOffAt`; pastikan tidak ada konten privat atau aset terlarang yang terbuka.
6. **Verifikasi & Promosi (`REV-29`):** Jalankan smoke test pada target terisolasi; lakukan **fresh reauthentication** FullAdmin di CMS dan catat persetujuan eksplisit pemilik sebelum promosi dengan rollback copy siap sedia. Catat hasil di `backup-operations.log.jsonl`.

### 7.1 Operator CLI & Batas Memori Implementasi (`TASK-027`)

- **Operator Script (`pnpm backup:op`):** Jalankan `pnpm backup:op create --env=development --dir=<path>`, `pnpm backup:op verify --env=development --snapshot=<dir>`, dan `pnpm backup:op restore-drill --env=test --snapshot=<dir> --restore-prefix=restore-drill/<id> --cleanup-restore-prefix`. Script berjalan fail-closed, menolak `VERCEL_ENV` maupun target non-loopback/produksi, memakai adapter R2 nonproduksi (`davidatha-dev`/`davidatha-test`) dengan prefix terisolasi `restore-drill/`, serta menerapkan ulang least-privilege runtime grants secara otomatis pasca-`pg_restore --clean`.
- **Tanggung Jawab `QA-011` Operator:** Layanan restore memeriksa `audit_logs` (`cms.lifecycle`) di database secara otomatis untuk mendeteksi transisi `Public` → `Private`/`Trash` pasca-`cutOffAt`; namun bila database dipulihkan dari snapshot sebelum insiden, operator wajib meneruskan perubahan privasi eksternal pasca-`cutOffAt` melalui `postCutOffPrivacyChanges` atau meninjau audit eksternal sebelum menyetujui promosi (`approve-promotion` wajib menemukan `audit_logs` `backup.restore_drill` `success` untuk `backupId` terkait).
- **Batas Ukuran & Memori (`BACKUP_MAX_DECOMPRESSED_BYTES`):** Default batas dekompresi adalah `2 GiB + 128 MiB` (`2281701376` byte) agar mencakup batas media P0 `2 GB` beserta dump DB dan manifest (dapat diubah lewat env `BACKUP_MAX_DECOMPRESSED_BYTES`). **Catatan keterbatasan:** `packBackupEntries` dan `decryptBackupArchiveFromFile` saat ini masih merakit buffer payload di memori Node.js sebelum/sesudah streaming `gzip`/`AES-256-GCM`; untuk arsip mendekati `2 GB`, proses operator memerlukan heap Node.js memadai (mis. `NODE_OPTIONS=--max-old-space-size=4096`). Streaming pack/unpack per-entry penuh dicatat sebagai tindak lanjut.

---

## 8. Test Plan Nonproduksi (Untuk Implementasi `TASK-027`)

Pengujian wajib dijalankan hanya pada PostgreSQL disposable dan bucket R2 nonproduksi `davidatha-dev` (data sintetis, tanpa data atau kredensial produksi):

| Test ID | Skenario Uji | Kriteria Lulus |
|---|---|---|
| **ST-18** | Restore backup dengan `manifest.hmac` dimanipulasi, `authTag` GCM salah, atau payload/media corrupt | Ditolak fail-closed pada tahap verifikasi manifest/dekripsi; target tidak berubah; data privat tidak menjadi publik. |
| **QA-011** | Snapshot lebih lama daripada perubahan konten `Public` → `Private` | Setelah restore ke target terisolasi, `distribution_hold` aktif menahan distribusi publik hingga rekonsiliasi & approval; sesi lama kosong. |
| **AZT-14** | Permintaan approve restore atau promosi oleh pengguna anonim / sesi parsial | Ditolak server (`401`/`403`) tanpa efek samping. |
| **DR-TIMED-01** | Restore drill penuh berwaktu pada target nonproduksi (`TASK-027`) | Mencatat waktu aktual tiap tahap (termasuk respons persetujuan pemilik) untuk memvalidasi atau merevisi perkiraan RTO `4 jam`. |
| **FR-074 / FR-130 / FR-131** | Siklus penuh cut-off tunggal → enkripsi `AES-256-GCM` (`HKDF-SHA256`) → `manifest.hmac` → 3 snapshot → ledger & log eksternal | Seluruh checksum, HMAC, enkripsi/dekripsi, ledger, dan log eksternal terverifikasi deterministik. |

---

## 9. Keputusan dan Checklist yang Diminta dari Pemilik

Sebelum `TASK-027` dimulai, pemilik dimohon memberikan keputusan eksplisit atas:
1. **Penerimaan Risiko RPO (`24 jam`):** Pemilik menyatakan secara sadar menerima risiko kehilangan maksimal `24 jam` data konten di antara backup harian (dengan mitigasi backup wajib sebelum migration, release, dan perubahan konten besar).
2. **Perkiraan RTO (`4 jam`):** Menyetujui `4 jam` sebagai target awal yang **belum teruji** sampai diukur pada restore drill berwaktu `TASK-027`, beserta asumsi ketersediaan pemilik dalam `90 menit`.
3. **Jadwal Backup & Retensi:** Backup harian `1×/hari` + pra-migration/pra-release/pra-perubahan konten besar, cek manual mingguan atas `backup-ledger.jsonl`, verifikasi berkala bulanan atas 3 snapshot, dan retensi `3` snapshot verified (`OD-04`).
4. **Spesifikasi Kriptografi & Key Custody:** `HMAC-SHA256` (`BACKUP_MANIFEST_HMAC_KEY`) untuk autentikasi `manifest.json` (`v1.0.0`), kunci acak 256-bit `BACKUP_ENCRYPTION_KEY` dengan `HKDF-SHA256` + `AES-256-GCM`, serta penyimpanan kunci di minimal 2 lokasi independen (password manager + media offline terpisah fisik, beserta kode cadangan 2FA tercetak di lokasi aman).
5. **Lokasi Penyimpanan & Checklist Ruang Kosong Drive (`≥ 7 GB`):** Menyetujui media eksternal terenkripsi terpisah dari laptop sebagai lokasi utama dan Google Drive akun khusus terenkripsi client-side sebagai lokasi sekunder, serta **checklist pemilik untuk memeriksa bahwa ruang kosong Google Drive saat ini minimal `7 GB`** (atau membersihkan/menetapkan lokasi lain jika tidak mencukupi).
