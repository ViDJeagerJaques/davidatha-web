# CONTENT_MODEL.md — Model konseptual

## 1. Document Control

| Atribut | Nilai |
|---|---|
| Lokasi | docs/content/CONTENT_MODEL.md |
| Versi | v0.2.4 |
| Tanggal | 4 Desember 2026 |
| Status | Approved with Conditions |
| Persetujuan baseline | 4 Desember 2026 — DEC-024–028 (DEC-A–E); DEC-029 (Ask About Me); detail terbuka dan coverage belum terverifikasi tetap berlaku. |
| Sumber | Master Prompt Phase 03; CONTEXT.md, docs/product/FEATURES.md, docs/product/DECISIONS.md, docs/product/ROADMAP.md, docs/content/SITEMAP.md, docs/content/CONTENT.md |
| Pemilik persetujuan | Pemilik website |

### Riwayat revisi

 v0.1.0 — 4 Desember 2026 — Penyusunan awal.

 v0.2.0 — 4 Desember 2026 — Remediasi A-11–A-14; detail baru menunggu review pemilik.

 v0.2.1 — 4 Desember 2026 — A-11–A-14: proporsionalitas Project, validasi Media Item dan hubungan domain. Detail usulan tetap Pending Owner Decision.

 v0.2.2 — 4 Desember 2026 — Owner approval dan baseline freeze DEC-024–028; sinkronisasi bagian terdampak, tanpa promosi coverage.

 v0.2.3 — 4 Desember 2026 — DEC-029: perubahan terarah Ask About Me; riwayat ID dipertahankan, tanpa promosi coverage.

v0.2.4 — 6 Desember 2026 — Reuse MOD-048 untuk Appearance dan proyeksi aktif.

## 2. Atribut bersama dan aturan

Identitas unik, waktu pembuatan/pembaruan dihasilkan sistem. Judul dan slug wajib untuk konten beralamat; deskripsi, kategori, tag, bahasa, urutan, SEO, media, revisi opsional sesuai jenis. Status publikasi dan visibilitas wajib untuk konten yang dapat dipublikasikan; waktu publikasi dihasilkan sistem; jadwal wajib hanya jika Scheduled. Field detail berikut adalah rekomendasi konseptual Pending Review, bukan skema fisik, kecuali kewajiban yang eksplisit disetujui melalui DEC-027. Terapkan uji proporsional: atribut hanya wajib bila diperlukan untuk fungsi, integritas, keamanan, relasi atau izin distribusi; perubahan detail per model yang belum diverifikasi tetap backlog, tanpa menghapus aturan bisnis.

## 3. Model Catalog

### MOD-001 — Home Configuration

Tujuan: Sumber informasi untuk Home. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-008. Content: CNT-001.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| referensi profil | profil sumber | Optional | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| referensi proyek | proyek pilihan | Optional | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| referensi aktivitas | Now Page | Optional | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| urutan | urutan tampilan | Required on Publication | Urutan dapat diubah; peringkat tidak duplikat dalam koleksi yang sama. |
| judul perkenalan | judul perkenalan | Required on Publication | Isi berdasarkan judul perkenalan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| deskripsi | deskripsi | Required on Publication | Isi berdasarkan deskripsi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| pengaturan bagian | pengaturan bagian | Required on Publication | Isi berdasarkan pengaturan bagian yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Relasi tambahan: MOD-003; MOD-008; MOD-002. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: MOD-003 Profile, MOD-008 Project, MOD-002 Now Activity.


### MOD-002 — Now Activity

Tujuan: Sumber informasi untuk Now Page. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-009. Content: CNT-002.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| aktivitas | catatan terkini | Required on Publication | Isi berdasarkan catatan terkini yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| tanggal | periode aktual | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| kategori | kategori | Required on Publication | Isi berdasarkan kategori yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| deskripsi | deskripsi | Required on Publication | Isi berdasarkan deskripsi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| sumber | sumber | Required on Publication | Isi berdasarkan sumber yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| status domain | status domain | Required on Publication | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |
| periode | periode | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| pembaruan terakhir | pembaruan terakhir | System Generated | Catat peristiwa aktual; waktu sinkron hanya setelah sinkronisasi berhasil. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-003 — Profile

Tujuan: Sumber informasi untuk About Me. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-010. Content: CNT-003.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| nama | identitas dari pemilik | Required on Publication | Isi berdasarkan identitas dari pemilik yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| biografi | deskripsi autentik | Required on Publication | Isi berdasarkan deskripsi autentik yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| nama panggilan | nama panggilan | Optional | Isi berdasarkan nama panggilan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| foto | foto | Optional | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |
| biografi singkat | biografi singkat | Required on Publication | Isi berdasarkan biografi singkat yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| biografi lengkap | biografi lengkap | Required on Publication | Isi berdasarkan biografi lengkap yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| filosofi | filosofi | Optional | Isi berdasarkan filosofi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| minat | minat | Optional | Isi berdasarkan minat yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| lokasi umum | lokasi umum | Optional | Isi berdasarkan lokasi umum yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-004 — Social Link

Tujuan: Sumber informasi untuk Social Links. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-011. Content: CNT-004.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| platform | nama layanan | Required on Publication | Isi berdasarkan nama layanan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| url | alamat sah | Optional | Alamat menggunakan skema yang diizinkan; tidak mengandung rahasia atau token sesi. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-005 — Certificate

Tujuan: Sumber informasi untuk Certificates. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-012. Content: CNT-005.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| penerbit | lembaga pemberi | Required on Publication | Isi berdasarkan lembaga pemberi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| tanggal | terbit | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| bukti | referensi sertifikat | Optional | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |
| judul | judul | Required on Publication | Isi berdasarkan judul yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| kategori | kategori | Required on Publication | Isi berdasarkan kategori yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| tanggal kedaluwarsa | tanggal kedaluwarsa | Optional | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| nomor kredensial | nomor kredensial | Optional | Isi berdasarkan nomor kredensial yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| tautan verifikasi | tautan verifikasi | Optional | Alamat menggunakan skema yang diizinkan; tidak mengandung rahasia atau token sesi. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-006 — Curriculum Vitae

Tujuan: Sumber informasi untuk Curriculum Vitae. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-013. Content: CNT-006.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| isi | riwayat nyata | Required on Publication | Isi berdasarkan riwayat nyata yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| berkas | CV yang diizinkan | Optional | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |
| ringkasan profil | ringkasan profil | Required on Publication | Isi berdasarkan ringkasan profil yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| pendidikan | pendidikan | Required on Publication | Isi berdasarkan pendidikan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| pengalaman | pengalaman | Required on Publication | Isi berdasarkan pengalaman yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| kemampuan | kemampuan | Required on Publication | Isi berdasarkan kemampuan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| perangkat lunak | perangkat lunak | Required on Publication | Isi berdasarkan perangkat lunak yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| pencapaian | pencapaian | Required on Publication | Isi berdasarkan pencapaian yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| tanggal pembaruan | tanggal pembaruan | System Generated | Catat peristiwa aktual; waktu sinkron hanya setelah sinkronisasi berhasil. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-007 — Contact Method

Tujuan: Sumber informasi untuk Contact. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-014. Content: CNT-007.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| jenis | kanal | Required on Publication | Isi berdasarkan kanal yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| nilai | alamat kontak | Required on Publication | Mengikuti konfigurasi akademik terverifikasi; aturan kampus dan pembulatan masih DEC-018. |
| izin | persetujuan tampil | Conditionally Required: berkas akan didistribusikan | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-008 — Project

Tujuan: Sumber informasi untuk Projects. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-015. Content: CNT-008.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| ringkasan | studi kasus | Required on Publication | Isi berdasarkan studi kasus yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| kontribusi | peran pribadi | Required on Publication | Isi berdasarkan peran pribadi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| tim | peran tim | Optional | Isi berdasarkan peran tim yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| bantuan AI | porsi bantuan | Optional | Isi berdasarkan porsi bantuan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| teknologi | referensi | Optional | Isi berdasarkan referensi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| media | bukti | Optional | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |
| judul | judul | Required on Publication | Isi berdasarkan judul yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| latar belakang | latar belakang | Optional | Isi berdasarkan latar belakang yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| tujuan | tujuan | Optional | Isi berdasarkan tujuan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| metode pengerjaan | metode pengerjaan | Optional (Proposed) | Isi berdasarkan metode pengerjaan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| periode | periode | Optional (Proposed) | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| status domain | status domain | Conditionally Required — jika status proyek dinyatakan atau digunakan dalam filter | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |
| dokumentasi | dokumentasi | Optional | Isi berdasarkan dokumentasi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| repository URL | repository URL | Optional | Alamat menggunakan skema yang diizinkan; tidak mengandung rahasia atau token sesi. |
| demo URL | demo URL | Optional | Alamat menggunakan skema yang diizinkan; tidak mengandung rahasia atau token sesi. |
| download URL | download URL | Optional | Alamat menggunakan skema yang diizinkan; tidak mengandung rahasia atau token sesi. |
| featured | featured | Optional (Proposed) | Default tidak diunggulkan (usulan); hanya proyek yang diizinkan dapat ditampilkan di Home. |

DEC-027: judul, ringkasan dan kontribusi pribadi adalah minimum publikasi; tanggal selesai tidak wajib (jika periode tersedia). Featured dan detail lain yang tidak eksplisit disetujui tetap usulan. Izin distribusi, integritas dan relasi wajib sesuai kondisi.

Relasi tambahan: MOD-011; MOD-044; MOD-017. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: MOD-011 Technology, MOD-017 Academic Work.


### MOD-009 — Project Version

Tujuan: Sumber informasi untuk Project Version History. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-043. Content: CNT-009.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| versi | label versi | Required on Publication | Label versi mengikuti konvensi proyek; tidak duplikat pada proyek yang sama. |
| tanggal | rilis | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| perubahan | catatan aktual | Required on Publication | Isi berdasarkan catatan aktual yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| referensi proyek | referensi proyek | Required on Creation | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| status rilis | status rilis | Required on Publication | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |
| download URL | download URL | Optional | Alamat menggunakan skema yang diizinkan; tidak mengandung rahasia atau token sesi. |

Relasi tambahan: MOD-008. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: MOD-008 Project.


### MOD-010 — Repository Reference

Tujuan: Sumber informasi untuk GitHub Activity. Sumber: Administrator / integrasi eksternal. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-016. Content: CNT-010.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| url | alamat repositori | Optional | Alamat menggunakan skema yang diizinkan; tidak mengandung rahasia atau token sesi. |
| sumber | manual atau integrasi | Required on Publication | Isi berdasarkan manual atau integrasi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| waktu sinkron | aktual | System Generated | Catat peristiwa aktual; waktu sinkron hanya setelah sinkronisasi berhasil. |

Relasi tambahan: MOD-008; MOD-050. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: MOD-008 Project.


### MOD-011 — Technology

Tujuan: Sumber informasi untuk Technical Overview. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-031. Content: CNT-011.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| nama | teknologi | Required on Publication | Isi berdasarkan teknologi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| peran | penggunaan aktual | Required on Publication | Isi berdasarkan penggunaan aktual yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-012 — College

Tujuan: Sumber informasi untuk College. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-017. Content: CNT-012.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| institusi | nama resmi | Required on Publication | Isi berdasarkan nama resmi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| program studi | nama resmi | Required on Publication | Isi berdasarkan nama resmi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| fakultas | fakultas | Optional | Isi berdasarkan fakultas yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-013 — Semester

Tujuan: Sumber informasi untuk Courses. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-018. Content: CNT-013.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| nomor | urutan semester | Required on Publication | Isi berdasarkan urutan semester yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| periode | periode akademik | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| tahun akademik | tahun akademik | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| referensi College | referensi College | Required on Creation | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |

Relasi tambahan: MOD-012. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-014 — Course

Tujuan: Sumber informasi untuk Courses. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-018. Content: CNT-014.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| kode | identitas mata kuliah | Required on Publication | Isi berdasarkan identitas mata kuliah yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| nama | nama resmi | Required on Publication | Isi berdasarkan nama resmi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| SKS | bobot | Required on Publication | Mengikuti konfigurasi akademik terverifikasi; aturan kampus dan pembulatan masih DEC-018. |
| referensi Semester | referensi Semester | Required on Creation | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| dosen | dosen | Optional | Isi berdasarkan dosen yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| deskripsi | deskripsi | Required on Publication | Isi berdasarkan deskripsi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Relasi tambahan: MOD-013. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: MOD-013 Semester.


### MOD-015 — Course Syllabus

Tujuan: Sumber informasi untuk Courses. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-018. Content: CNT-015.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| dokumen | RPS berizin | Required on Publication | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |
| sumber | asal resmi | Required on Publication | Isi berdasarkan asal resmi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| referensi Course | referensi Course | Required on Creation | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| judul | judul | Required on Publication | Isi berdasarkan judul yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| versi | versi | Required on Publication | Label versi mengikuti konvensi proyek; tidak duplikat pada proyek yang sama. |
| periode | periode | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| deskripsi | deskripsi | Required on Publication | Isi berdasarkan deskripsi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| url | url | Optional | Alamat menggunakan skema yang diizinkan; tidak mengandung rahasia atau token sesi. |

Relasi tambahan: MOD-014. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: MOD-014 Course.


### MOD-016 — Course Material

Tujuan: Sumber informasi untuk Courses. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-018. Content: CNT-016.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| jenis | jenis materi | Required on Publication | Isi berdasarkan jenis materi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| dokumen | referensi | Required on Publication | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |
| izin | hak distribusi | Conditionally Required: berkas akan didistribusikan | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |
| referensi Course | referensi Course | Required on Creation | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| judul | judul | Required on Publication | Isi berdasarkan judul yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| versi | versi | Required on Publication | Label versi mengikuti konvensi proyek; tidak duplikat pada proyek yang sama. |
| periode | periode | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| nomor pertemuan | nomor pertemuan | Optional | Isi berdasarkan nomor pertemuan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| sumber | sumber | Required on Publication | Isi berdasarkan sumber yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| deskripsi | deskripsi | Required on Publication | Isi berdasarkan deskripsi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| url | url | Optional | Alamat menggunakan skema yang diizinkan; tidak mengandung rahasia atau token sesi. |

Relasi tambahan: MOD-014. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: MOD-014 Course.


### MOD-017 — Academic Work

Tujuan: Sumber informasi untuk Courses. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-018. Content: CNT-017.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| jenis | tugas/makalah/laporan/presentasi/proyek | Required on Publication | Isi berdasarkan tugas/makalah/laporan/presentasi/proyek yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| dokumen | hasil | Required on Publication | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |
| kontribusi | peran | Required on Publication | Isi berdasarkan peran yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| judul | judul | Required on Publication | Isi berdasarkan judul yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| referensi Course | referensi Course | Required on Creation | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| deskripsi | deskripsi | Required on Publication | Isi berdasarkan deskripsi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| tanggal | tanggal | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| anggota kelompok | anggota kelompok | Optional | Isi berdasarkan anggota kelompok yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| referensi proyek | referensi proyek | Optional | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| izin | izin | Conditionally Required: berkas akan didistribusikan | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |

Relasi tambahan: MOD-014; MOD-008. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: MOD-014 Course.


### MOD-018 — Academic Transcript

Tujuan: Sumber informasi untuk Academic Transcript. Sumber: Administrator. Default: Private. Feature: FEAT-019. Content: CNT-018.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| nilai | nilai aktual | Required on Publication | Mengikuti konfigurasi akademik terverifikasi; aturan kampus dan pembulatan masih DEC-018. |
| SKS | bobot | Required on Publication | Mengikuti konfigurasi akademik terverifikasi; aturan kampus dan pembulatan masih DEC-018. |
| periode | semester | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| referensi Course | referensi Course | Required on Creation | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| bobot | bobot | Required on Publication | Mengikuti konfigurasi akademik terverifikasi; aturan kampus dan pembulatan masih DEC-018. |
| informasi pengulangan | informasi pengulangan | Required on Publication | Mengikuti konfigurasi akademik terverifikasi; aturan kampus dan pembulatan masih DEC-018. |
| visibilitas | visibilitas | Required on Publication | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |

Relasi tambahan: MOD-014; MOD-013; MOD-020. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: MOD-014 Course, MOD-013 Semester.


### MOD-019 — Campus Activity

Tujuan: Sumber informasi untuk Campus Activities. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-020. Content: CNT-019.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| tanggal | waktu kegiatan | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| peran | kontribusi | Required on Publication | Isi berdasarkan kontribusi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| media | bukti | Optional | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-020 — GPA Configuration

Tujuan: Sumber informasi untuk GPA Calculator. Sumber: Konfigurasi aplikasi. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-021. Content: CNT-020.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| skala | bobot resmi | Required on Publication | Mengikuti konfigurasi akademik terverifikasi; aturan kampus dan pembulatan masih DEC-018. |
| aturan ulang | kebijakan kampus | Required on Publication | Mengikuti konfigurasi akademik terverifikasi; aturan kampus dan pembulatan masih DEC-018. |
| pembulatan | aturan resmi | Required on Publication | Mengikuti konfigurasi akademik terverifikasi; aturan kampus dan pembulatan masih DEC-018. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-021 — Personal Thought

Tujuan: Sumber informasi untuk Personal Thoughts. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-022. Content: CNT-021.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| isi | tulisan | Required on Publication | Isi berdasarkan tulisan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| sumber | atribusi | Required on Publication | Isi berdasarkan atribusi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-022 — Learning Item

Tujuan: Sumber informasi untuk Learning Tracker. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-023. Content: CNT-022.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| topik | hal dipelajari | Required on Publication | Isi berdasarkan hal dipelajari yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| status domain | perkembangan | Required on Publication | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |
| bukti | referensi | Optional | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |
| tujuan pembelajaran | tujuan pembelajaran | Required on Publication | Isi berdasarkan tujuan pembelajaran yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| sumber belajar | sumber belajar | Required on Publication | Isi berdasarkan sumber belajar yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| kategori | kategori | Required on Publication | Isi berdasarkan kategori yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| progres | progres | Required on Publication | Tidak negatif; progres tidak melebihi total yang diketahui; rating mengikuti skala yang disetujui (TBD). |
| catatan | catatan | Optional | Isi berdasarkan catatan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-023 — Library Item

Tujuan: Sumber informasi untuk Digital Library. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-024. Content: CNT-023.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| jenis | buku/jurnal/artikel/dokumen/arsip | Required on Publication | Isi berdasarkan buku/jurnal/artikel/dokumen/arsip yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| penulis | atribusi | Required on Publication | Isi berdasarkan atribusi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| sumber | tautan | Required on Publication | Isi berdasarkan tautan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| izin | hak distribusi | Conditionally Required: berkas akan didistribusikan | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |
| judul | judul | Required on Publication | Isi berdasarkan judul yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| penerbit | penerbit | Required on Publication | Isi berdasarkan penerbit yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| tahun terbit | tahun terbit | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| kategori | kategori | Required on Publication | Isi berdasarkan kategori yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| tag | tag | Required on Publication | Isi berdasarkan tag yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| bahasa | bahasa | Required on Publication | Isi berdasarkan bahasa yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| ISBN atau DOI | ISBN atau DOI | Optional | Isi berdasarkan ISBN atau DOI yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| deskripsi | deskripsi | Required on Publication | Isi berdasarkan deskripsi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| catatan pribadi | catatan pribadi | Optional | Isi berdasarkan catatan pribadi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| status bacaan | status bacaan | Required on Publication | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |
| sampul | sampul | Optional | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |
| berkas | berkas | Optional | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |
| lisensi | lisensi | Conditionally Required: berkas akan didistribusikan | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-024 — Media Item

Tujuan: Sumber informasi untuk Media Collection. Sumber: Administrator / integrasi eksternal. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-025. Content: CNT-024.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| jenis | anime/manga/film | Required on Publication | Isi berdasarkan anime/manga/film yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| judul | judul karya | Required on Publication | Isi berdasarkan judul karya yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| rating | penilaian pribadi | Optional | Nilai mengikuti skala rating yang dikonfigurasi; skala belum disepakati. |
| ulasan | opini | Optional | Isi berdasarkan opini yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| status domain | status tonton/baca | Required on Publication | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |
| genre | klasifikasi | Optional | Genre yang sesuai karya; tidak wajib bila metadata belum tersedia. |
| daftar | watchlist/reading list | Optional | Watchlist untuk anime/film, reading list untuk manga. |
| sumber | manual/integrasi | Required on Publication | Isi berdasarkan manual/integrasi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| sampul | sampul | Optional | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |
| tahun rilis | tahun rilis | Optional | Tahun kalender valid; tidak mengarang tahun yang belum diketahui. |
| identitas eksternal | identitas eksternal | Conditionally Required: jika ditautkan ke penyedia yang memerlukan identitas | Unik dalam lingkup penyedia dan jenis media; tidak menduplikasi entri manual yang telah ditautkan. |
| waktu sinkron | waktu sinkron | System Generated | Catat peristiwa aktual; waktu sinkron hanya setelah sinkronisasi berhasil. |
| jumlah episode | jumlah episode | Optional | Bilangan bulat tidak negatif bila total diketahui; hanya anime. |
| progres tontonan | progres tontonan | Optional | Untuk anime, bilangan bulat tidak negatif dan tidak melebihi total episode jika diketahui. |
| jumlah chapter | jumlah chapter | Optional | Bilangan bulat tidak negatif bila total diketahui; hanya manga. |
| progres bacaan | progres bacaan | Optional | Untuk manga, bilangan bulat tidak negatif dan tidak melebihi total chapter jika diketahui. |
| sutradara | sutradara | Optional | Isi berdasarkan sutradara yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Relasi tambahan: MOD-050. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-025 — Favorite Collection

Tujuan: Sumber informasi untuk Media Collection. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-025. Content: CNT-025.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| nama | judul koleksi | Required on Publication | Isi berdasarkan judul koleksi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| deskripsi | kriteria | Required on Publication | Isi berdasarkan kriteria yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| jenis koleksi | jenis koleksi | Required on Publication | Isi berdasarkan jenis koleksi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| visibilitas | visibilitas | Required on Publication | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-026 — Favorite Collection Entry

Tujuan: Sumber informasi untuk Media Collection. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-025. Content: CNT-026.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| referensi | item media | Required on Publication | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| unit | episode/chapter/karakter/adegan bila relevan | Required on Publication | Isi berdasarkan episode/chapter/karakter/adegan bila relevan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| urutan | posisi | Required on Publication | Urutan dapat diubah; peringkat tidak duplikat dalam koleksi yang sama. |
| jenis favorit | jenis favorit | Required on Publication | Isi berdasarkan jenis favorit yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| peringkat | peringkat | Required on Publication | Urutan dapat diubah; peringkat tidak duplikat dalam koleksi yang sama. |
| catatan | catatan | Optional | Isi berdasarkan catatan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| referensi episode | referensi episode | Optional | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| referensi chapter | referensi chapter | Optional | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| referensi karakter | referensi karakter | Optional | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| referensi adegan | referensi adegan | Optional | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |

Relasi tambahan: MOD-025; MOD-024. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: MOD-025 Favorite Collection, MOD-024 Media Item.


### MOD-027 — Gallery Album

Tujuan: Sumber informasi untuk Personal Gallery. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-026. Content: CNT-027.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| judul | nama album | Required on Publication | Isi berdasarkan nama album yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| deskripsi | konteks | Required on Publication | Isi berdasarkan konteks yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-028 — Gallery Photo

Tujuan: Sumber informasi untuk Personal Gallery. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-026. Content: CNT-028.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| media | foto | Optional | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |
| izin | hak publikasi | Conditionally Required: berkas akan didistribusikan | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |
| caption | keterangan | Required on Publication | Isi berdasarkan keterangan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| referensi album | referensi album | Required on Creation | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |

Relasi tambahan: MOD-027; MOD-044. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: MOD-027 Gallery Album, MOD-044 Media Asset.


### MOD-029 — Roadmap Item

Tujuan: Sumber informasi untuk Public Roadmap. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-027. Content: CNT-029.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| target | tujuan pribadi | Required on Publication | Isi berdasarkan tujuan pribadi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| status domain | perkembangan | Required on Publication | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |
| periode | rentang opsional | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| kategori | kategori | Required on Publication | Isi berdasarkan kategori yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| deskripsi | deskripsi | Required on Publication | Isi berdasarkan deskripsi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| prioritas | prioritas | Required on Publication | Isi berdasarkan prioritas yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| tanggal target | tanggal target | Optional | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| progres | progres | Required on Publication | Tidak negatif; progres tidak melebihi total yang diketahui; rating mengikuti skala yang disetujui (TBD). |
| referensi proyek | referensi proyek | Optional | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-030 — Website Information

Tujuan: Sumber informasi untuk About Website. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-028. Content: CNT-030.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| isi | informasi aktual | Required on Publication | Isi berdasarkan informasi aktual yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-031 — Website Release

Tujuan: Sumber informasi untuk Changelog. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-029. Content: CNT-031.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| versi | versi aktual | Required on Publication | Label versi mengikuti konvensi proyek; tidak duplikat pada proyek yang sama. |
| tanggal | rilis | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| tanggal rilis | tanggal rilis | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| status rilis | status rilis | Required on Publication | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-032 — Changelog Entry

Tujuan: Sumber informasi untuk Changelog. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-029. Content: CNT-032.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| perubahan | catatan perubahan | Required on Publication | Isi berdasarkan catatan perubahan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| jenis | kategori perubahan | Required on Publication | Isi berdasarkan kategori perubahan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| referensi versi website | referensi versi website | Required on Creation | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |

Relasi tambahan: MOD-031. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: MOD-031 Website Release.


### MOD-033 — Benchmark Result

Tujuan: Sumber informasi untuk Benchmark. Sumber: Administrator / integrasi eksternal. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-030. Content: CNT-033.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| metrik | nama ukuran | Required on Publication | Isi berdasarkan nama ukuran yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| nilai | hasil ukur | Required on Publication | Mengikuti konfigurasi akademik terverifikasi; aturan kampus dan pembulatan masih DEC-018. |
| metode | prosedur | Required on Publication | Isi berdasarkan prosedur yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| waktu | waktu aktual | System Generated | Catat peristiwa aktual; waktu sinkron hanya setelah sinkronisasi berhasil. |
| halaman yang diuji | halaman yang diuji | Required on Publication | Isi berdasarkan halaman yang diuji yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| tanggal dan waktu | tanggal dan waktu | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |
| perangkat | perangkat | Required on Publication | Isi berdasarkan perangkat yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| Performance | Performance | Required on Publication | Nilai berasal dari laporan pengukuran aktual dan cocok dengan bukti, bukan angka perkiraan. |
| Accessibility | Accessibility | Required on Publication | Nilai berasal dari laporan pengukuran aktual dan cocok dengan bukti, bukan angka perkiraan. |
| Best Practices | Best Practices | Required on Publication | Nilai berasal dari laporan pengukuran aktual dan cocok dengan bukti, bukan angka perkiraan. |
| SEO | SEO | Required on Publication | Nilai berasal dari laporan pengukuran aktual dan cocok dengan bukti, bukan angka perkiraan. |
| versi alat | versi alat | Optional | Isi berdasarkan versi alat yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| bukti | bukti | Optional | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-034 — Technical Overview

Tujuan: Sumber informasi untuk Technical Overview. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-031. Content: CNT-034.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| teknologi | referensi aktual | Required on Publication | Isi berdasarkan referensi aktual yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| arsitektur | deskripsi aktual | Required on Publication | Isi berdasarkan deskripsi aktual yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-035 — Inspiration

Tujuan: Sumber informasi untuk Inspirations. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-032. Content: CNT-035.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| url | sumber | Optional | Alamat menggunakan skema yang diizinkan; tidak mengandung rahasia atau token sesi. |
| alasan | inspirasi | Required on Publication | Isi berdasarkan inspirasi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| atribusi | pemilik sumber | Required on Publication | Isi berdasarkan pemilik sumber yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-036 — Sitemap Graph

Tujuan: Sumber informasi untuk Sitemap Graph. Sumber: Sistem. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-033. Content: CNT-036.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| node | halaman diizinkan | Required on Publication | Isi berdasarkan halaman diizinkan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| hubungan | relasi navigasi | Required on Publication | Isi berdasarkan relasi navigasi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-037 — Website Statistics

Tujuan: Sumber informasi untuk Website Statistics. Sumber: Sistem. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-034. Content: CNT-037.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| metrik | ukuran | Required on Publication | Isi berdasarkan ukuran yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| nilai | hasil aktual | Required on Publication | Mengikuti konfigurasi akademik terverifikasi; aturan kampus dan pembulatan masih DEC-018. |
| periode | rentang | Required on Publication | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-038 — Compiler Configuration

Tujuan: Sumber informasi untuk Online Compiler. Sumber: Konfigurasi aplikasi. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-035. Content: CNT-038.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| bahasa | daftar yang disetujui | Required on Publication | Isi berdasarkan daftar yang disetujui yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| batas | konfigurasi eksekusi TBD | Required on Publication | Isi berdasarkan konfigurasi eksekusi TBD yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| aktif | status layanan | Required on Publication | Isi berdasarkan status layanan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-039 — Code Example

Tujuan: Sumber informasi untuk Online Compiler. Sumber: Administrator. Default: Private (default usulan; publikasi tidak mengubah visibilitas). Feature: FEAT-035. Content: CNT-039.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| bahasa | bahasa didukung | Required on Publication | Isi berdasarkan bahasa didukung yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| kode | contoh | Required on Publication | Isi berdasarkan contoh yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| judul | nama contoh | Required on Publication | Isi berdasarkan nama contoh yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-040 — Guestbook Entry

Tujuan: Sumber informasi untuk Guestbook. Sumber: Pengunjung. Default: Private. Feature: FEAT-036. Content: CNT-040.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| pesan | kiriman | Required on Publication | Isi berdasarkan kiriman yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| nama tampilan | nama yang diizinkan | Required on Publication | Isi berdasarkan nama yang diizinkan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| kontak | privat | Required on Publication | Isi berdasarkan privat yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| moderasi | keputusan admin | Required on Publication | Isi berdasarkan keputusan admin yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-041 — Feedback

Tujuan: Sumber informasi untuk Feedback. Sumber: Pengunjung. Default: Private. Feature: FEAT-037. Content: CNT-041.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| pesan | umpan balik | Required on Publication | Isi berdasarkan umpan balik yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| kontak | privat | Required on Publication | Isi berdasarkan privat yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| status domain | tindak lanjut | Required on Publication | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-042 — Administrator

Tujuan: Sumber informasi untuk Autentikasi administrator. Sumber: Administrator. Default: Private. Feature: FEAT-002. Content: CNT-042.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| identitas | akun tunggal | Required on Creation | Isi berdasarkan akun tunggal yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| kredensial | referensi rahasia | Required on Creation | Informasi internal tidak tersedia untuk publik atau log; mekanisme penyimpanan Phase 04. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-043 — Authentication and Session

Tujuan: Sumber informasi untuk Autentikasi administrator. Sumber: Sistem. Default: Private. Feature: FEAT-002. Content: CNT-043.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| sesi | identitas sesi | Required on Creation | Informasi internal tidak tersedia untuk publik atau log; mekanisme penyimpanan Phase 04. |
| masa berlaku | batas TBD | Required on Creation | Isi berdasarkan batas TBD yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| status | aktif/kedaluwarsa | Required on Creation | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |

Hubungan: MOD-042 Administrator.


### MOD-044 — Media Asset

Tujuan: Sumber informasi untuk Database dan penyimpanan media. Sumber: Administrator. Default: Private. Feature: FEAT-004. Content: CNT-044.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| referensi | berkas | Required on Creation | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| jenis | format | Required on Creation | Isi berdasarkan format yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| izin | hak penggunaan | Conditionally Required: berkas akan didistribusikan | Hak distribusi diperiksa sebelum publikasi; berkas privat tidak dapat dibuka publik. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-045 — Category

Tujuan: Sumber informasi untuk CMS dasar. Sumber: Administrator. Default: Private. Feature: FEAT-003. Content: CNT-045.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| nama | klasifikasi | Required on Creation | Isi berdasarkan klasifikasi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| induk | opsional | Required on Creation | Isi berdasarkan opsional yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-046 — Tag

Tujuan: Sumber informasi untuk CMS dasar. Sumber: Administrator. Default: Private. Feature: FEAT-003. Content: CNT-046.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| nama | label | Required on Creation | Isi berdasarkan label yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-047 — Content Revision

Tujuan: Sumber informasi untuk Revision History. Sumber: Administrator. Default: Private. Feature: FEAT-081. Content: CNT-047.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| referensi | konten | Required on Creation | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| perubahan | versi isi | Required on Creation | Isi berdasarkan versi isi yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| waktu | waktu perubahan | System Generated | Catat peristiwa aktual; waktu sinkron hanya setelah sinkronisasi berhasil. |

Relasi tambahan: MOD-044. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: MOD-042 Administrator.


### MOD-048 — Website Settings

Tujuan: Settings & Security dan konfigurasi Appearance P2. Sumber: konfigurasi aplikasi. Default record: Private. Feature: FEAT-073, FEAT-093. Content: CNT-048. Hanya proyeksi preset aktif yang di-allowlist dapat dibaca UI publik.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| preferensi | konfigurasi situs | Required on Creation | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| status fitur | aktif/nonaktif | Required on Creation | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


Appearance menggunakan MOD-048 dengan kandidat logical keys terpisah untuk draf dan aktif. Data konseptual: ID preset heading/body, skala dalam rentang yang diizinkan, ID palet Light/Dark, dan versi konfigurasi. Draf hanya FullAdmin dan preview terisolasi. Nilai aktif yang tervalidasi dapat mengganti default publik; preferensi lokal menentukan mode efektif. Reset memulihkan default. Gunakan `website_settings` bila konsistensi transaksi, audit dan invalidasi cache terverifikasi. Konfigurasi admin tidak menyimpan preferensi pengunjung.

### MOD-049 — Navigation Settings

Tujuan: Sumber informasi untuk Fondasi website dan navigasi. Sumber: Konfigurasi aplikasi. Default: Private. Feature: FEAT-001. Content: CNT-049.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| route | referensi halaman | Required on Creation | Isi berdasarkan referensi halaman yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| status tampil | terlihat/tersembunyi | Required on Creation | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-050 — Integration Configuration

Tujuan: Sumber informasi untuk Integrations. Sumber: Konfigurasi aplikasi. Default: Private. Feature: FEAT-072. Content: CNT-050.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| layanan | provider | Required on Creation | Isi berdasarkan provider yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| status | aktif | Required on Creation | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |
| referensi kredensial | rahasia | Required on Creation | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |
| penyedia | penyedia | Required on Creation | Isi berdasarkan penyedia yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| status aktif | status aktif | Required on Creation | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-051 — Integration Log

Tujuan: Sumber informasi untuk Integrations. Sumber: Sistem. Default: Private. Feature: FEAT-072. Content: CNT-051.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| layanan | provider | Required on Creation | Isi berdasarkan provider yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| waktu | percobaan | System Generated | Catat peristiwa aktual; waktu sinkron hanya setelah sinkronisasi berhasil. |
| hasil | berhasil/gagal | Required on Creation | Isi berdasarkan berhasil/gagal yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| referensi konfigurasi | referensi konfigurasi | Required on Creation | Merujuk entri domain yang disebutkan; jika target diarsipkan, jangan tampilkan tautan yang tidak dapat diakses. |

Relasi tambahan: MOD-050. Referensi induk wajib untuk entri anak (versi, semester, course, dokumen akademik, foto, log dan changelog); tautan lintas karya atau integrasi opsional. Jika induk diarsipkan, anak tidak otomatis tersedia melalui kanal publik; kebijakan penghapusan permanen Pending Owner Decision.

Hubungan: MOD-050 Integration Configuration.


### MOD-052 — Audit Log

Tujuan: Sumber informasi untuk Settings & Security. Sumber: Sistem. Default: Private. Feature: FEAT-073. Content: CNT-052.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| aksi | peristiwa | Required on Creation | Isi berdasarkan peristiwa yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| waktu | kejadian | System Generated | Catat peristiwa aktual; waktu sinkron hanya setelah sinkronisasi berhasil. |
| aktor | pelaku | Required on Creation | Isi berdasarkan pelaku yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: MOD-042 Administrator.


### MOD-053 — Backup Record

Tujuan: Sumber informasi untuk Backup & Restore. Sumber: Sistem. Default: Private. Feature: FEAT-074. Content: CNT-053.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| waktu | pembuatan | System Generated | Catat peristiwa aktual; waktu sinkron hanya setelah sinkronisasi berhasil. |
| cakupan | isi cadangan | Required on Creation | Isi berdasarkan isi cadangan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| hasil | status | Required on Creation | Isi berdasarkan status yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| hasil pemulihan | hasil pemulihan | Required on Creation | Isi berdasarkan hasil pemulihan yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-054 — Analytics

Tujuan: Sumber informasi untuk Analytics. Sumber: Sistem. Default: Private. Feature: FEAT-071. Content: CNT-054.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| metrik | ukuran agregat | Required on Creation | Isi berdasarkan ukuran agregat yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| periode | rentang | Required on Creation | Tanggal/periode merepresentasikan kejadian aktual; akhir tidak mendahului awal bila keduanya tersedia. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..


### MOD-055 — Service Status

Tujuan: Sumber informasi untuk System Status. Sumber: Sistem. Default: Private. Feature: FEAT-059. Content: CNT-055.

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| layanan | nama | Required on Creation | Isi berdasarkan nama yang diberikan sumber; kosong pada draf bila belum diketahui, tanpa nilai rekaan. |
| status | hasil aktual | Required on Creation | Gunakan pilihan domain yang disetujui; tidak mengubah status publikasi atau visibilitas lainnya secara implisit. |
| waktu | waktu pemeriksaan | System Generated | Catat peristiwa aktual; waktu sinkron hanya setelah sinkronisasi berhasil. |

Hubungan: Tidak ada hubungan domain wajib yang ditetapkan; media/taksonomi bersama jika relevan..

### MOD-056 — FAQ Item

Tujuan: menyimpan pertanyaan dan jawaban yang ditulis administrator. Sumber: Administrator. Default: Private (usulan, tidak otomatis Public saat publikasi). Feature: FEAT-040. Content: CNT-060. Prioritas P2 (DEC-029).

| Atribut | Makna | Kewajiban | Validasi |
|---|---|---|---|
| identitas | identitas entri | System Generated | Unik dan stabil saat diedit |
| pertanyaan | teks pertanyaan | Required on Publication | Tidak kosong setelah spasi dibuang |
| jawaban | teks jawaban | Required on Publication | Tidak kosong; hanya fakta dan informasi berizin |
| urutan | posisi tampilan | Required on Publication | Urutan dapat diubah admin; tampilan mengikuti urutan tersimpan; aturan posisi sama masih perlu review |
| status publikasi | siklus publikasi | Required on Creation | Draft, Scheduled, Published, Archived, Trash; Preview bukan status |
| visibilitas | izin akses | Required on Creation | Public, Unlisted, Private; FAQ hanya tersedia bagi pengunjung jika Public dan Published |
| waktu pembuatan/pembaruan | riwayat waktu | System Generated | Mencerminkan peristiwa aktual |
| waktu publikasi | saat diterbitkan | System Generated | Dicatat saat publikasi berhasil |
| jadwal publikasi | waktu rencana | Conditionally Required | Wajib bila Scheduled; mengikuti aturan CMS |
| bahasa | bahasa konten | Optional | Mengikuti konfigurasi bahasa CMS; strategi bilingual tetap terbuka |

Hubungan: dikelola administrator MOD-042 melalui CMS; MOD-047 opsional sesuai kemampuan riwayat revisi; tidak membutuhkan profil sebagai induk, slug tersendiri, penyedia integrasi atau model AI. Jika FAQ dihapus, diarsipkan atau kehilangan akses publik, keluarkan dari daftar, pencarian dan akses pengunjung. Penghapusan permanen mengikuti kebijakan CMS yang belum diputuskan.

## 4. Taksonomi dan hubungan

### Hubungan domain yang mengikat

| Asal → tujuan | Kondisi dan makna | Jika referensi tidak tersedia |
|---|---|---|
| MOD-001 → MOD-003, MOD-008, MOD-002 | Opsional; Home memakai sumber yang sama | Sembunyikan bagian kosong, jangan salin data privat |
| MOD-009 → MOD-008 | Wajib; versi milik proyek | Jangan tampilkan versi tanpa proyek yang dapat diakses |
| MOD-008 → MOD-010, MOD-011 | Opsional; repositori dan teknologi yang benar-benar digunakan | Hilangkan tautan usang tanpa menghapus proyek |
| MOD-013 → MOD-012; MOD-014 → MOD-013 | Wajib; semester dan mata kuliah memiliki konteks akademik | Pertahankan arsip terkait; jangan tampilkan anak tanpa konteks berizin |
| MOD-015, MOD-016, MOD-017, MOD-018 → MOD-014 | Wajib; materi, tugas dan nilai terhubung ke mata kuliah | Jangan menghapus bukti akademik otomatis; akses tetap mengikuti izin |
| MOD-017 → MOD-008 | Opsional; karya akademik yang juga proyek | Pertahankan karya dan hilangkan tautan yang tidak tersedia |
| MOD-024 → MOD-050 | Opsional; sumber integrasi | Koleksi manual tetap tersedia |
| MOD-026 → MOD-025, MOD-024 | Wajib; entri mempunyai koleksi dan media | Jangan tampilkan entri tanpa media yang berizin; tidak menghapus media asal |
| MOD-028 → MOD-027 | Wajib; foto mempunyai album | Jangan tampilkan foto melalui album yang ditarik |
| MOD-032 → MOD-031 | Wajib; perubahan terikat rilis | Jangan klaim rilis yang tidak tersedia |
| MOD-051 → MOD-050 | Wajib; log merujuk konfigurasi layanan | Riwayat tidak otomatis hilang ketika layanan dinonaktifkan |
| Konten relevan → MOD-044, MOD-045, MOD-046, MOD-047 | Media dan taksonomi opsional, revisi merujuk konten asal | Penghapusan kategori tidak menghapus konten; berkas dan revisi tunduk izin |

Penghapusan permanen dan mekanisme penyimpanan ditentukan kemudian; hubungan ini tidak menetapkan cascade atau foreign key.


Semester → Course → Syllabus, Material, Academic Work. Course dapat dirujuk Portfolio melalui Academic Work. Category dan Tag dapat digunakan ulang; menghapus kategori tidak menghapus konten. Semester dan Course bukan tag. Favorite Collection memiliki banyak Entry dengan posisi unik dan dapat diubah; jumlah tidak kaku.

## 5. Siklus hidup dan visibilitas

Draft, Scheduled, Published, Archived, Trash terpisah dari Public, Unlisted, Private dan status domain. Preview adalah tindakan. Hanya Published yang diizinkan untuk publik; transkrip privat default. Unlisted bukan Private.

## 6. Bahasa dan kepemilikan

Konten Indonesia dan Inggris dikaitkan secara konseptual dengan sumber yang sama; strategi penerjemahan/routing TBD. Pemilik mengontrol publikasi; kiriman berasal dari pengunjung; log dari sistem. Data lokal browser tidak menjadi konten pribadi pemilik.

## 7. Open Questions

Aturan wajib per model, retensi, cardinality detail, status domain dan validasi numerik memerlukan review. Tidak ada skema fisik.

## 8. Matriks kelengkapan konseptual

| Model | Feature | Content | Atribut eksplisit | Validasi | Relasi | Status | Gap |
|---|---|---|---|---|---|---|---|
| MOD-001 | FEAT-008 | CNT-001 | referensi profil, referensi proyek, referensi aktivitas, urutan, judul perkenalan, deskripsi, pengaturan bagian | Lihat aturan per atribut | MOD-003; MOD-008; MOD-002 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-002 | FEAT-009 | CNT-002 | aktivitas, tanggal, kategori, deskripsi, sumber, status domain, periode, pembaruan terakhir | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-003 | FEAT-010 | CNT-003 | nama, biografi, nama panggilan, foto, biografi singkat, biografi lengkap, filosofi, minat, lokasi umum | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-004 | FEAT-011 | CNT-004 | platform, url | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-005 | FEAT-012 | CNT-005 | penerbit, tanggal, bukti, judul, kategori, tanggal kedaluwarsa, nomor kredensial, tautan verifikasi | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-006 | FEAT-013 | CNT-006 | isi, berkas, ringkasan profil, pendidikan, pengalaman, kemampuan, perangkat lunak, pencapaian, tanggal pembaruan | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-007 | FEAT-014 | CNT-007 | jenis, nilai, izin | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-008 | FEAT-015 | CNT-008 | ringkasan, kontribusi, tim, bantuan AI, teknologi, media, judul, latar belakang, tujuan, metode pengerjaan, periode, status domain, dokumentasi, repository URL, demo URL, download URL, featured | Lihat aturan per atribut | MOD-011; MOD-044; MOD-017 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-009 | FEAT-043 | CNT-009 | versi, tanggal, perubahan, referensi proyek, status rilis, download URL | Lihat aturan per atribut | MOD-008 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-010 | FEAT-016 | CNT-010 | url, sumber, waktu sinkron | Lihat aturan per atribut | MOD-008; MOD-050 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-011 | FEAT-031 | CNT-011 | nama, peran | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-012 | FEAT-017 | CNT-012 | institusi, program studi, fakultas | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-013 | FEAT-018 | CNT-013 | nomor, periode, tahun akademik, referensi College | Lihat aturan per atribut | MOD-012 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-014 | FEAT-018 | CNT-014 | kode, nama, SKS, referensi Semester, dosen, deskripsi | Lihat aturan per atribut | MOD-013 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-015 | FEAT-018 | CNT-015 | dokumen, sumber, referensi Course, judul, versi, periode, deskripsi, url | Lihat aturan per atribut | MOD-014 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-016 | FEAT-018 | CNT-016 | jenis, dokumen, izin, referensi Course, judul, versi, periode, nomor pertemuan, sumber, deskripsi, url | Lihat aturan per atribut | MOD-014 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-017 | FEAT-018 | CNT-017 | jenis, dokumen, kontribusi, judul, referensi Course, deskripsi, tanggal, anggota kelompok, referensi proyek, izin | Lihat aturan per atribut | MOD-014; MOD-008 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-018 | FEAT-019 | CNT-018 | nilai, SKS, periode, referensi Course, bobot, informasi pengulangan, visibilitas | Lihat aturan per atribut | MOD-014; MOD-013; MOD-020 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-019 | FEAT-020 | CNT-019 | tanggal, peran, media | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-020 | FEAT-021 | CNT-020 | skala, aturan ulang, pembulatan | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-021 | FEAT-022 | CNT-021 | isi, sumber | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-022 | FEAT-023 | CNT-022 | topik, status domain, bukti, tujuan pembelajaran, sumber belajar, kategori, progres, catatan | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-023 | FEAT-024 | CNT-023 | jenis, penulis, sumber, izin, judul, penerbit, tahun terbit, kategori, tag, bahasa, ISBN atau DOI, deskripsi, catatan pribadi, status bacaan, sampul, berkas, lisensi | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-024 | FEAT-025 | CNT-024 | jenis, judul, rating, ulasan, status domain, genre, daftar, sumber, sampul, tahun rilis, identitas eksternal, waktu sinkron, jumlah episode, progres tontonan, jumlah chapter, progres bacaan, sutradara | Lihat aturan per atribut | MOD-050 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-025 | FEAT-025 | CNT-025 | nama, deskripsi, jenis koleksi, visibilitas | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-026 | FEAT-025 | CNT-026 | referensi, unit, urutan, jenis favorit, peringkat, catatan, referensi episode, referensi chapter, referensi karakter, referensi adegan | Lihat aturan per atribut | MOD-025; MOD-024 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-027 | FEAT-026 | CNT-027 | judul, deskripsi | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-028 | FEAT-026 | CNT-028 | media, izin, caption, referensi album | Lihat aturan per atribut | MOD-027; MOD-044 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-029 | FEAT-027 | CNT-029 | target, status domain, periode, kategori, deskripsi, prioritas, tanggal target, progres, referensi proyek | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-030 | FEAT-028 | CNT-030 | isi | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-031 | FEAT-029 | CNT-031 | versi, tanggal, tanggal rilis, status rilis | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-032 | FEAT-029 | CNT-032 | perubahan, jenis, referensi versi website | Lihat aturan per atribut | MOD-031 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-033 | FEAT-030 | CNT-033 | metrik, nilai, metode, waktu, halaman yang diuji, tanggal dan waktu, perangkat, Performance, Accessibility, Best Practices, SEO, versi alat, bukti | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-034 | FEAT-031 | CNT-034 | teknologi, arsitektur | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-035 | FEAT-032 | CNT-035 | url, alasan, atribusi | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-036 | FEAT-033 | CNT-036 | node, hubungan | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-037 | FEAT-034 | CNT-037 | metrik, nilai, periode | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-038 | FEAT-035 | CNT-038 | bahasa, batas, aktif | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-039 | FEAT-035 | CNT-039 | bahasa, kode, judul | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-040 | FEAT-036 | CNT-040 | pesan, nama tampilan, kontak, moderasi | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-041 | FEAT-037 | CNT-041 | pesan, kontak, status domain | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-042 | FEAT-002 | CNT-042 | identitas, kredensial | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-043 | FEAT-002 | CNT-043 | sesi, masa berlaku, status | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-044 | FEAT-004 | CNT-044 | referensi, jenis, izin | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-045 | FEAT-003 | CNT-045 | nama, induk | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-046 | FEAT-003 | CNT-046 | nama | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-047 | FEAT-081 | CNT-047 | referensi, perubahan, waktu | Lihat aturan per atribut | MOD-044 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-048 | FEAT-073 | CNT-048 | preferensi, status fitur | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-049 | FEAT-001 | CNT-049 | route, status tampil | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-050 | FEAT-072 | CNT-050 | layanan, status, referensi kredensial, penyedia, status aktif | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-051 | FEAT-072 | CNT-051 | layanan, waktu, hasil, referensi konfigurasi | Lihat aturan per atribut | MOD-050 | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-052 | FEAT-073 | CNT-052 | aksi, waktu, aktor | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-053 | FEAT-074 | CNT-053 | waktu, cakupan, hasil, hasil pemulihan | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-054 | FEAT-071 | CNT-054 | metrik, periode | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-055 | FEAT-059 | CNT-055 | layanan, status, waktu | Lihat aturan per atribut | Lihat hubungan model | Partially Covered | Review kondisi atribut dan aturan penghapusan |
| MOD-056 | FEAT-040 | CNT-060 | pertanyaan, jawaban, urutan, status publikasi, visibilitas, identitas dan waktu | Lihat MOD-056 | MOD-042; MOD-047 opsional | Partially Covered | Verifikasi kebijakan urutan sama dan penghapusan/restore sebelum finalisasi modul (BL-08). |

Prioritas model mengikuti fitur dan konteks penggunaan di FEATURES.md / CONTENT.md (DEC-024–026); MOD-053 mendukung backup dasar P0, MOD-047 riwayat revisi P1, MOD-048 dan MOD-052 keamanan P0, MOD-050–051 integrasi P1, MOD-054 analytics P2. MOD-010 mendukung repositori manual P0 dan sinkronisasi P1 jika layak. Status matriks kelengkapan tidak berubah melalui persetujuan DEC-028.
