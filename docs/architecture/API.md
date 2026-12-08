# API Architecture

## 1. Document Control

| Field | Value |
|---|---|
| Document Name | API.md |
| Version | v0.1.5 |
| Status | Draft — Pending Final Approval |
| Phase | Phase 04 |
| Owner | David Atha |
| Source Baseline | Phase03 Approved Baseline FAQ |
| Last Updated | 8 Desember 2026 |

## 2. Purpose and scope

Kontrak komunikasi modular monolith Next.js untuk davidatha.my.id. API-01 memilih Server Actions dan Route Handlers sesuai kebutuhan; API-02 mewajibkan validasi serta otorisasi server. Nama operasi di bawah merupakan proposal identifier, bukan endpoint yang telah tersedia. P0 hanya mengaktifkan domain yang diperlukan; 57 tabel usulan Batch 01 bukan syarat implementasi serentak. Tidak ada endpoint eksekusi kode pengunjung maupun kalkulasi GPA.

## 3. Communication architecture

```mermaid
flowchart LR
  Visitor --> PublicRead[Server Components / public handlers]
  Admin --> Protected[Protected Server Actions]
  Admin --> Auth[Better Auth]
  Auth --> Protected
  PublicRead --> Policy[Public distribution policy]
  Protected --> Guard[Full admin session guard]
  Guard --> Services[Domain services]
  Policy --> Services
  Services --> DB[(PostgreSQL)]
  Services --> R2[(Private R2)]
  Services --> Provider[External clients]
  Visitor --> Local[Browser GPA / isolated compiler]
```

Server Components memanggil service langsung tanpa HTTP internal. Server Actions menangani mutasi CMS; Route Handlers dipakai untuk auth provider, akses media, dan format distribusi seperti RSS. Search interaktif dapat menggunakan handler GET; tidak perlu API CRUD publik generik. Provider eksternal hanya dihubungi server, kecuali tautan keluar yang dipilih pengunjung. GPA memakai fungsi lokal; compiler menggunakan pesan runtime terisolasi, bukan API server.

## 4. Contract conventions

- `FullAdmin`: sesi server sah, identitas administrator tunggal, TOTP selesai, belum kedaluwarsa/dicabut. Tidak menerima role, identitas, atau klaim MFA dari body. Challenge login bukan sesi penuh. Pemeriksaan setiap operasi, bukan hanya layout/middleware.
- `PublicRead`: status `published`, visibilitas `public` untuk discovery; `unlisted` hanya detail langsung yang diizinkan; FAQ selalu `published + public`. Periksa parent, aset, izin distribusi dan jenis konten. Admin read terpisah: Draft, Private dan Trash dapat dibaca dalam konteks terlindungi sesuai operasi; tidak menggunakan filter publik sebagai syarat admin. Tidak mengirim DTO admin melalui jalur publik.
- Input UUID canonical untuk ID aplikasi, auth identifier mengikuti provider; `kind` dari allowlist server. `lockVersion` integer nonnegatif dipetakan ke `content_items.lock_version`. Field tidak dikenal ditolak, assignment status/visibility khusus melalui service lifecycle. Validasi DATA_DICTIONARY masih proposal; setiap domain harus menguji aturan bisnis sebelum rilis.
- Response sukses logis: `{ok: true, data: ...}`; gagal: `{ok: false, error: {code, message, fieldErrors?, requestId}}`. Route Handler memakai HTTP 400 invalid, 401 tanpa sesi, 403 izin tidak cukup, 404 resource publik tidak diizinkan/tidak ada, 409 konflik, 429 rate limit, 503 layanan tidak tersedia. Server Actions mengembalikan hasil logis, bukan mengandalkan status HTTP transport. Error internal tidak memuat stack/SQL/token.
- DTO publik memakai allowlist atribut; metadata internal, email pengirim, object key dan kredensial tidak ikut. DTO admin tetap tidak mengembalikan secret, hash password, TOTP seed atau recovery code kecuali tampilan enrollment/recovery code satu kali yang disediakan provider.
- Semua mutasi menggunakan POST semantik, validasi origin/CSRF yang kompatibel framework, rate limit dan guard. Log operation ID, request ID, outcome, waktu, actor_ref jika perlu; jangan log body privat, signed URL, stdin, kode, atau kredensial. Angka batas request/rate/TTL Pending Verification. Rate limit lintas instance harus memiliki storage konsisten, bukan counter memori serverless.

## 5. Public operations

| ID | Identifier / transport | Input dan validasi | Response | Failure / transaction / retry | Requirement |
|---|---|---|---|---|---|
| OP-001 | listPublicContent / RSC | kind, filter, sort, cursor; allowlist dan limit | DTO publik + nextCursor | 400 invalid; read only, aman diulang | FR-001, FR-051, FR-126 |
| OP-002 | getPublicDetail / RSC | kind, slug valid; cek parent dan status | DTO publik atau Unlisted direct | 404 indistinguishable; read only | FR-015, FR-018, FR-019, FR-177 |
| OP-003 | GET /search (handler bila diperlukan; halaman ROUTE-059 tetap) | q, cursor; trim, bounded, parameterized | hasil Published Public | 400/429, read only; tanpa hasil daftar kosong | FR-039, FR-122 |
| OP-004 | listFaq / RSC atau filter lokal atas DTO publik | q opsional; pencarian pertanyaan, order stabil | id, question, answer, order | kosong jika tak cocok; read only | FR-040, FR-125, FR-191, FR-192 |
| OP-005 | GET /rss.xml (usulan teknis) | tanpa input mutasi | XML dari Public Published yang diizinkan | 503 jika gagal, tidak fallback privat | FR-045, FR-178 |
| OP-006 | sitemap / server metadata handler | route registry | URL kanonik yang diizinkan | tanpa draft/unlisted/private | FR-033, FR-178 |
| OP-007 | getPublicGraph / RSC | filter domain diizinkan | nodes dan edges publik | hilangkan edge ke node terlarang | FR-038, FR-178 |
| OP-008 | getPublicStatistics / RSC | filter period yang diizinkan | aggregate publik | tidak menghitung item privat; no fabricated counts | FR-034, FR-129 |
| OP-009 | getPublicMedia / GET /api/media/[id] (proposal) | UUID dan konteks konten; validasi asosiasi aktual | stream atau redirect grant terbatas | 404 jika ditolak; no-store; baca saja | FR-054, FR-176, FR-178, FR-186 |

Semua operasi tabel ini tanpa akun. Tidak ada bypass dengan query `admin=true`. OP-009 tidak menerima object_key dari pengunjung; server memilih key berdasarkan relasi yang sah. Untuk Unlisted, konteks akses detail harus benar-benar sah, bukan sekadar ID media yang ditebak. Jika aset direferensikan beberapa konten, gunakan izin aset dan konteks konten yang diberikan; jangan menganggap parent publik membolehkan semua berkas.

## 6. Authentication operations (P0)

Provider Better Auth menggunakan handler framework yang didokumentasikan oleh versi terpilih. Route mount kandidat `/api/auth/[...all]`; nama subroute, format challenge dan skema fisik Pending Verification. Tidak membuat tabel autentikasi duplikat. Public sign-up dan social login tidak diaktifkan. Provisioning administrator dilakukan terkontrol melalui proses lokal, bukan route publik.

| ID | Logical operation / transport | Auth dan input | Validation / response | Failure / atomicity / retry | Requirement |
|---|---|---|---|---|---|
| OP-010 | signIn / provider POST | public; identifier, password | generic response atau challenge TOTP | invalid generic; rate limit, provider transaction; jangan retry otomatis | FR-091, FR-092; SEC-02 |
| OP-011 | verifyTotp / provider POST | challenge sah; OTP | validasi expiry, replay protection; sesi penuh | invalid/expired ditolak; konsumsi challenge secara atomik sesuai provider | FR-093, FR-094; SEC-02 |
| OP-012 | signOut / provider POST | session cookie | cabut sesi dan hapus cookie | idempotent secara logis; gagal server tetap laporkan | FR-095 |
| OP-013 | getAdminSession / server only | cookie | full session atau deny; tidak ekspor token | fail closed saat DB unavailable | FR-093, FR-094 |
| OP-014 | changePassword / protected provider POST | FullAdmin, currentPassword, newPassword | kebijakan password dan reauthentication; acknowledgement | invalid/conflict; revoke sesi sesuai kebijakan | FR-175 (proposed detail) |
| OP-015 | enrollment / recovery / provider operations | bootstrap terbatas atau FullAdmin + reauth; recovery challenge | konfirmasi TOTP; recovery code single-use | tidak memberi akses admin sebelum faktor sah; recovery policy OD-03 approved; mekanisme Pending Technical Verification | SEC-02, FR-093 |

Reset akun tanpa faktor kedua tidak boleh menghasilkan akses penuh. OD-03 menyetujui recovery codes single-use dan pemulihan lokal terkendali sebagai jalur terakhir. Bentuk provider, atomic consumption, revocation, konfigurasi cookie dan rate limit menunggu Technical Verification.

## 7. CMS and domain operations

### 7.1 Root/subtype consistency

`content_items` adalah root dengan `id`, `kind`, `publication_status`, `visibility`, `lock_version`. Subtype seperti `projects`, `course_materials`, `faq_items` menggunakan PK sekaligus FK `id`. Service menetapkan mapping kind ke subtype di server; satu transaksi membuat root dan subtype yang tepat, mengubah keduanya, serta memvalidasi relasi. Jangan menulis root tanpa subtype yang diwajibkan, atau menerima subtype yang tidak sesuai kind. Junction seperti `content_tags`, `content_categories`, `content_media` ditulis dalam transaksi yang sama saat terkait. Constraint lintas tabel belum dibuktikan; negative test orphan/mismatch wajib sebelum release. Tidak semua record operasional adalah subtype. Domain validator menetapkan field wajib create/publish terpisah menurut DEC-027; Project minimum publish title, summary, kontribusi pribadi. Draft boleh belum lengkap. `lockVersion` mencegah lost update.

### 7.2 Protected operations

Semua operasi berikut FullAdmin; transport Server Action POST kecuali read yang dapat RSC terlindungi. Setiap operasi menolak sesi parsial, expired, atau tanpa akses sebelum query sensitif. Mutasi audit outcome; error 409 untuk versi usang, 400 input invalid, 404 target tidak ada, 503 dependency failure. Transaksi DB mencakup perubahan terkait; tidak menahan transaksi selama network I/O. Retry baca aman; mutasi hanya jika outcome diketahui atau idempotency terverifikasi, jangan blind retry.

| ID | Identifier | Input / validation | Response / transaction / idempotency | Requirement |
|---|---|---|---|---|
| OP-020 | adminList | kind, status, filters; domain allowlist | DTO admin termasuk Draft; read only | FR-003, FR-060, FR-093 |
| OP-021 | adminDetail | id, kind; subtype consistency | DTO terlindungi; no-store; read only | FR-093, FR-097, FR-098 |
| OP-022 | createDraft | kind, domainFields; required-on-create | id, lockVersion; root+subtype atomic; duplicate request perlu dedup policy | FR-096, FR-097 |
| OP-023 | updateContent | id, lockVersion, patch; per-field validation | increment version, atomic root/subtype/junction; conflict jika stale | FR-075, FR-096 |
| OP-024 | previewContent | id atau draft input valid | admin-only sanitized preview, no-store; no publish | FR-078, FR-098 |
| OP-025 | publishContent | id, lockVersion; validate publication, relation, permissions; explicit distribution confirmation for Project text subset | published status + timestamp; atomic; cache withdrawal/revalidation setelah commit | FR-099, FR-178 |
| OP-026 | scheduleContent | id, lockVersion, scheduledAt future UTC | scheduled; transaction; P2 scheduler feasibility pending | FR-079, FR-100 |
| OP-027 | archiveContent | id, lockVersion; valid transition | archived; withdraw public channels | FR-101, FR-178 |
| OP-028 | trashContent | id, lockVersion | trash + trashed_at; withdraw distribution | FR-102, FR-184 |
| OP-029 | restoreTrash | id, lockVersion; dependencies exist | Draft; retain prior visibility; validate relationships and permissions; no silent publication (OD-05) | FR-103 |
| OP-030 | changeVisibility | id, lockVersion, visibility enum; explicit distribution confirmation for Project text subset when widening published visibility | update root only in transaction with policy checks; invalidate public grants/cache | FR-104, FR-178 |
| OP-031 | listRevisions | id; authorized content | sanitized revision history; read | FR-081, FR-105 |
| OP-032 | autosaveDraft | id, lockVersion, patch | protected draft snapshot; never auto-publish | FR-080 |
| OP-033 | updateSocialLink | id, validated URL and fields | canonical social_links update; same source for contact/footer | FR-011, FR-189 |
| OP-034 | saveProject | id optional, lockVersion, project fields, technology IDs | projects and root atomic; optional repository/demo/download URL | FR-015, FR-062, DEC-027 |
| OP-035 | saveRepositoryReference | projectId, URL, source | repository_references manual; no provider needed P0 | FR-016, DEC-026 |
| OP-036 | saveProjectVersion | projectId, label, fields | project_versions unique per project label; priority pending | FR-043, FR-190 |
| OP-037 | saveAcademicResource | kind, courseId, exactly one of mediaId or externalUrl, provenance; reject both; atomic source replacement (OD-01) | root+course_syllabi/course_materials/academic_works atomic; source validation | FR-018, FR-107 |
| OP-038 | saveTranscript | courseId, semester relation, grade; default private | academic_transcripts; no visitor simulation writes | FR-019, FR-185, FR-111 |
| OP-039 | saveLibraryItem | fields, media or link, distribution permission | library_items; deny unauthorized distribution | FR-024, FR-186 |
| OP-040 | reorderFavorites | collectionId, ordered entry IDs; no duplicates | favorite_collection_entries atomic; conflict on stale order | FR-118, FR-187 |
| OP-041 | saveFaq | id optional, question, answer, order, lockVersion | faq_items + root atomic; draft creation; publish via OP-025 | FR-193, FR-194, FR-197, FR-198 |
| OP-042 | reorderFaq | ordered IDs + versions; all eligible records | atomic sort_order updates; tie rule pending | FR-196, FR-198 |
| OP-043 | updateSiteSettings | allowlisted keys and typed values | website_settings/navigation_settings; atomic, audit | FR-073, FR-132 |
| OP-044 | saveBenchmark | page, measurement date, actual evidence, scores | benchmark_results; validate metric ranges/source; no invented scores | FR-030, FR-128, FR-188 |
| OP-045 | bulkChange | ids, versions, allowed action | validated per item; blocked until failure policy approved | FR-085 |
| OP-046 | importExport | format, selected domain/records, authorized file | export redacted; import dry-run then approved atomic batches | FR-086 |

OP-028 handles FAQ deletion (FR-195). OP-025 and OP-030 apply FAQ-specific Public-only visitor policy and FR-197; OP-041/042 require full session even if called outside UI (FR-198). For other domain modules, reuse OP-020–030 only after subtype mapping and validator approved; no generic arbitrary table CRUD. Profile, Campus, Personal, Website and other module boundaries follow ARCHITECTURE.md and priorities DEC-024/025. FR references to capability parents do not imply complete atomic coverage.

## 8. Media upload and links

```mermaid
sequenceDiagram
  participant A as Admin
  participant S as Protected service
  participant D as PostgreSQL
  participant R as Private R2
  A->>S: Request upload intent
  S->>D: Reserve pending metadata
  S-->>A: Short-lived scoped PUT grant
  A->>R: Upload bytes
  A->>S: Finalize asset ID
  S->>R: Verify object and metadata
  S->>D: Mark verified or rejected
  S-->>A: Asset result
```

| ID | Operation / transport | Input, validation | Result / transaction / retry | Requirement |
|---|---|---|---|---|
| OP-050 | authorizeUpload / protected action | originalName, mimeType, sizeBytes; allowlist, configured quota, FullAdmin | pending `media_assets` row, unique staging key and scoped staging-only grant; no public access | FR-004, FR-106 |
| OP-051 | finalizeUpload / protected action | assetId; promote to separate final key, verify final bytes/size/type/hash, never trust client metadata | verified/rejected; DB update conditional on state; repeat safe if verified same object | FR-106, FR-176 |
| OP-052 | attachMedia / protected action | contentId, assetId, purpose; verified asset and kind | content_media or specific media_id relation; atomic, no duplicate attachment | FR-004, FR-107, FR-186 |
| OP-053 | insertExternalLink / protected action | contentId, HTTPS URL, provenance; no automatic fetch | domain external_url; transaction; no claim of external permission | FR-018, FR-107 |
| OP-054 | adminMediaAccess / protected handler GET | assetId; FullAdmin, applicable record access | scoped stream or short grant; no-store, audit sensitive access | FR-176, FR-098 |

Direct R2 upload avoids function payload limits but is not validation by itself. Pending object never distributed; REV-18/19 — Upload grant hanya untuk staging key. Service menulis final key berbeda; cegah perubahan selama verifikasi/finalize, verifikasi bytes, ukuran, tipe dan hash final object sebelum commit metadata verified. Grant lama tidak dapat menimpa final object. Penggantian membuat objek final baru dan wajib diverifikasi. Commit gagal: objek yatim tidak dapat didistribusikan; cleanup mengikuti OD-04. Conditional write, copy, checksum dan enforcement kredensial R2 Pending Technical Verification.. If upload fails, pending metadata retained for controlled cleanup, no linked publication. Signed PUT cannot generally enforce all size/content constraints; quotas, short expiry and post-upload inspection required. Do not fetch arbitrary external URLs for previews; if later approved, SSRF controls and redirect validation mandatory. Signed GET cannot necessarily be revoked before expiry; sensitive content prefer checked proxy where feasible. Deletion/revocation must stop new grants and invalidate controlled caches; no promise to erase downloaded copies.

## 9. Community operations (P1)

| ID | Operation | Auth / input | Response / transaction / errors | Requirement |
|---|---|---|---|---|
| OP-060 | submitGuestbook / public action POST | visitor; name/message/contact if allowed; sanitize, rate limit, reject invalid | pending guestbook_entries, no public message yet; duplicate detection pending; no raw contact output | FR-036, FR-119, FR-181 |
| OP-061 | submitFeedback / public action POST | visitor; feedback text and optional approved contact fields | feedback stored private; generic ack; reject abuse | FR-037, FR-121 |
| OP-062 | moderateGuestbook / admin action | FullAdmin; id, decision; validate current moderation state | approve/reject/delete atomically; public DTO without contact | FR-119, FR-120, FR-183, FR-184 |
| OP-063 | readFeedback / protected RSC | FullAdmin; id/filter | private DTO no-store; read only | FR-121, FR-068 |

Public guestbook list applies approved moderation plus publication policy, not merely content status. Do not merge feedback into guestbook. Rate limits and consent/retention details pending owner review.

## 10. Integration and operations contracts

| ID | Operation / transport | Auth / input and validation | Output / transaction / retry | Requirement |
|---|---|---|---|---|
| OP-070 | configureIntegration / admin action | FullAdmin; provider allowlist, enabled flag, secret reference; no AI Provider | integration_configurations update; no secret response | FR-072, FR-180 |
| OP-071 | syncIntegration / admin action | FullAdmin; configurationId, approved scope | bounded sync; integration_logs, dedup per INTEGRATIONS; preserve manual data on failure | FR-133–157 (active provider-specific entries) |
| OP-072 | disconnectIntegration / admin action | FullAdmin; configurationId, reauth when required | disable, revoke credential where supported, preserve manual data; repeated disable safe | FR-135, FR-140, FR-145, FR-150, FR-155, FR-180 |
| OP-073 | integrationStatus / protected RSC | FullAdmin; config ID | redacted status and outcome, read-only | FR-072, FR-180 |
| OP-080 | registerBackup / protected action or approved local tool | FullAdmin or separate operator process authorized by owner; scope, manifest ref/hash | backup_records; verified only after ALG-019; partial failure explicit | FR-130 |
| OP-081 | validateRestore / protected action or approved local tool | FullAdmin + fresh auth; backupId, isolated target | verification report; no production mutation | FR-131 |
| OP-082 | approveRestore / controlled operator workflow | owner approval, mandatory fresh reauthentication for CMS approval/promotion (or separately authorized local operator), verified manifest and rollback copy | promotion eligibility; never auto overwrite production; recovery steps separate | FR-131, FR-176, FR-177 |

No large backup or arbitrary restore runs as an unbounded serverless request. Local workflow credentials separated from browser; exact transport and identity audit pending. Scheduled integrations/publication require verified scheduler and bounded work; no persistent in-memory job timer. OAuth callbacks only if provider requires them, state/PKCE as appropriate and strict redirect allowlist; exact routes pending.

## 11. Browser-only functions

| Function | Input / output | Guard | Requirement |
|---|---|---|---|
| calculateGpa | semester/course weights -> IPS/IPK | validate SKS, weights; zero denominator handling; local only | FR-108–111, FR-162–166 |
| persistGpa/export/reset | simulation -> local record/file | versioned local data; no owner transcript mutation | FR-167, FR-182 |
| compilerRun/Stop/Reset | language, source, stdin -> local output | isolated runtime, run ID, no main server API | FR-112–117, FR-168–174 |

## 12. Error, rate limit and verification gates

Rate categories: login/TOTP/recovery, anonymous submissions, search, media grants/upload bytes, admin mutations, provider requests. Distributed counters, limits and storage costs Pending Verification; fail safely on security-critical guard failure. Per-operation error codes: INVALID_INPUT, UNAUTHENTICATED, FORBIDDEN, NOT_FOUND, CONFLICT, RATE_LIMITED, UPLOAD_NOT_VERIFIED, UPSTREAM_UNAVAILABLE, RESTORE_BLOCKED. No raw provider message. For write conflict, reload record and ask admin to resolve; never silently overwrite. Public content cannot fall back to stale private cache; start with dynamic authorization-sensitive reads.

Negative tests: anonymous/partial MFA call OP-020/022/041 => denied; full admin draft read OP-021 succeeds while OP-002 returns 404; kind mismatch and orphan subtype rollback; stale lockVersion rejects; FAQ Unlisted excluded; pending upload cannot attach/publish; guestbook invalid input not persisted; provider failure retains manual content; isolated restore with private transcript exposed blocks promotion. AC numbers correspond to same-number FR where present; execution not performed.

## 13. Traceability and open decisions

API-01/02, ARCH-03/05/06/07, DB-03/05, SEC-02/03/05/06, DEC-026–029. UML-02/03/04/05/08/09/10/12 and ALG-006/007/010/011/015/016/019/020 support contract design. Material correction to ALG-010 pseudocode: protected administrator authorization branches separately before public publication filter; do not let admin Draft reads fall through to visitor deny. ALG-010 corrected in reconciled baseline. BL-01–04 partially addressed by contract proposal, not closed. BL-05–09 remain open for domain validation, integration proof, GPA rules, runtime and decisions.

Pending: Better Auth actual endpoints/schema/recovery, exact upload grant enforcement and limits, root/subtype DB constraints, restore enforcement (OD-05 approved), bulk partial failure, FAQ default visibility/order ties/permanent delete/admin placement, per-domain validation, retention enforcement (OD-04 approved), rate limits and scheduler quotas. Integration and backup idempotency storage/unique keys not fully represented in Batch 01 physical proposal; design review required before implementation. Proposed route/action names are not changes to SITEMAP navigation.

REV-02 — Setiap content root yang memerlukan subtype memiliki tepat satu subtype sesuai kind pada akhir setiap transaksi, termasuk Draft. Pembuatan atomik; subtype salah, ganda atau gagal menyebabkan rollback. Validasi kelengkapan publikasi terpisah. Record operasional non-content tidak wajib subtype. Trigger/constraint final Pending Technical Verification.

OD-01 (Policy Approved): satu sumber aktif, media_id XOR external_url. Draft boleh belum memiliki sumber, tetapi tidak boleh memiliki keduanya; publikasi memerlukan tepat satu sumber valid. Request dengan kedua sumber ditolak sebagai validation error. Penggantian jenis sumber atomik, hapus referensi sumber lama tanpa menghapus objek yang masih digunakan; periksa provenance, hak distribusi dan verified media.

OD-02 (Policy Approved): hanya atribut milik provider boleh diperbarui otomatis; kontribusi, ulasan dan perubahan administrator dipertahankan. Gunakan stable external identity, bukan judul; konflik ambigu direview admin. Sync tidak mengubah publication status atau visibility dan kegagalan tidak menghapus data manual. API berbayar perlu persetujuan. Detail matrix dan schema sebelum implementasi integrasi.

OD-05 (Policy Approved): restore Trash menjadi Draft dengan visibility sebelumnya; validasi relasi, atribut wajib dan hak distribusi sebelum publikasi ulang manual. Disaster recovery pada environment terisolasi mempertahankan status dan visibility snapshot, menahan distribusi sampai rekonsiliasi privasi/penghapusan dan owner approval; konten meragukan tetap ditahan. Jangan pulihkan sesi lama otomatis. Distribution hold bukan enum Quarantine.

REV-29 — Fresh reauthentication wajib untuk approval dan promotion restore melalui CMS; local operator menggunakan kredensial terpisah dan otorisasi pemilik. Mekanisme aktual Pending Technical Verification.

Gunakan recovery codes sebagai mekanisme utama pemulihan faktor kedua.

Controlled local recovery menjadi pilihan terakhir apabila seluruh faktor autentikasi hilang.

Ketentuan:

- Tidak ada endpoint recovery publik yang dapat melewati TOTP.
- Recovery codes bersifat single-use.
- Controlled local recovery memerlukan akses operator yang sah.
- Cabut sesi lama.
- Lakukan enrollment authenticator baru.
- Validasi faktor kedua sebelum mengembalikan akses administrator penuh.
- Catat aktivitas pemulihan tanpa mencatat secret.
- Tidak menambah akun administrator permanen.

Mekanisme Better Auth aktual tetap Pending Verification sampai diuji.

REV-11/12: generic schemas and createDraft dedup remain Phase 05 tasks; lock_version is not universal idempotency. Do not blindly retry ambiguous mutations; resolve committed state first. No universal extra table mandated.

## 14. References

- Phase03 Approved Baseline FAQ: PRD.md, FEATURES.md, DECISIONS.md, SITEMAP.md, CONTENT_MODEL.md.
- TECH_STACK.md, ARCHITECTURE.md, INFRASTRUCTURE.md, DATABASE.md, DATA_DICTIONARY.md, UML.md, ALGORITHMS.md (v0.1.0).
- Next.js documentation: https://nextjs.org/docs ; Better Auth: https://www.better-auth.com/docs ; OWASP ASVS: https://owasp.org/www-project-application-security-verification-standard/ . External references for later verification; no new web audit in this batch.

Reconciliation reference: approved OD-01–05 and targeted remediation prompt, 6 Desember 2026. Version references to v0.1.0 above identify original design sources; use reconciled package for current policy. Documentation Fixed / Policy Approved do not mean implemented or tested.

### Implikasi Phase 06 untuk kontrak existing

FR-206 memakai OP-050–052 dan OP-054 sesuai izin. Asset picker hanya menautkan final object Verified. Kebijakan distribusi asset/parent tetap berlaku.

FR-204/205 (P2) menilai OP-043 dan `website_settings` sebagai jalur reuse. Gunakan keys typed allowlist untuk draf dan aktif, server-side FullAdmin, publikasi konfigurasi atomik dengan audit, invalidasi cache dan proyeksi publik minimum. Preview draf bersifat private/no-store. Belum menetapkan endpoint, schema fisik, atau signature baru; konfirmasi kecukupan kontrak pada TASK-063. Pilihan tema pengunjung hanya browser-local.

### Implementasi TASK-017 untuk subset Project teks

OP-025 dan pelebaran visibility pada OP-030 saat status Published menerima `confirmation: { confirmed: true, id, lockVersion, action, visibility }`. `action` bernilai `publish` atau `visibility`. ID, versi awal, tindakan, dan visibility tujuan harus cocok dengan mutasi yang sedang diproses. FullAdmin memberi konfirmasi eksplisit tanpa nilai default. Identitas administrator diambil dari sesi server dan timestamp dari database. Audit atomik menyimpan target, actor, tindakan, versi awal/hasil, visibility awal/tujuan, dan waktu konfirmasi. Konfirmasi lama gagal setelah versi berubah. Pemeriksaan atribut dan relasi tetap wajib. Media, lisensi yang memerlukan verifikasi tersendiri, dan kontrak domain lain tidak tercakup oleh konfirmasi Project teks.

OP-024 mendukung preview Project yang tersimpan melalui ID, dengan guard FullAdmin, DTO admin terbatas, dan `Cache-Control: private, no-store`. OP-002 subset Project memakai slug yang valid sebagai satu segmen URL. DTO publik hanya berisi kind, slug, title, summary, dan publishedAt. Lookup langsung dapat membaca Published/Unlisted melalui slug. Kanal discovery hanya menerima Published/Public. Semua lookup mengulang pemeriksaan pada data saat ini dan memberi respons no-store. Route publik, UI preview, invalidasi cache/CDN, indeks, sitemap, dan media mengikuti task integrasi masing-masing.

### Matriks lifecycle Project P0

| Tindakan | Dari → Ke | Efek |
|---|---|---|
| Publish | Draft → Published | Atribut publikasi, relasi dan konfirmasi distribusi wajib. Tetapkan `published_at`. |
| Archive | Published → Archived | Akses publik berhenti pada lookup berikutnya. |
| Reopen | Archived → Draft | Kosongkan `published_at`. |
| Trash | Draft, Published, Archived atau Scheduled → Trash | Tetapkan `trashed_at`, pertahankan subtype, relasi dan visibility. Menangani record Scheduled existing tanpa membuat scheduler. |
| Restore | Trash → Draft | Validasi subtype dan taxonomy, pertahankan visibility, kosongkan `trashed_at` dan `published_at`. Publikasi ulang memerlukan validasi dan konfirmasi baru. |
| Visibility | Draft, Published atau Archived → status yang sama | Pelebaran pada Published memerlukan validasi publikasi dan konfirmasi. Pembatasan langsung berlaku pada lookup berikutnya. |

Setiap mutasi menggunakan versi awal untuk concurrency check dan menulis audit dalam transaksi yang sama. Jalur Scheduled Publish tetap P2 sesuai DEC-025. Rujukan P1 pada instruksi awal hanya menyatakan pengecualian scheduler dari scope dan tidak mengubah prioritas baseline.

### TASK-018 — Idempotency dan rekonsiliasi mutasi

OP-022, OP-023, dan mutasi lifecycle subset Project teks menerima `idempotencyKey` wajib dengan format `<epoch-ms>.<UUID-v4-lowercase>`. Buat satu key per intent mutasi dan pertahankan key serta input yang sama selama retry. Database mengacu pada waktu server, dengan umur key kurang dari 24 jam dan toleransi maksimal 5 menit di masa depan. Key kedaluwarsa tetap ditolak setelah ledger dibersihkan.

Server menetapkan operation scope (`draft.create`, `draft.update`, atau tindakan `project.*`) dan memperoleh actor dari sesi FullAdmin. Guard same-origin dan authorization berjalan sebelum lookup replay. HMAC-SHA-256 memuat versi format, operation, actor, digest key dan input tervalidasi, termasuk target, versi awal dan konfirmasi distribusi bila relevan. Serialisasi menyortir properti object. Kumpulan ID kategori dan tag dinormalisasi ke urutan tetap. Patch mempertahankan beda antara field dihilangkan dan field yang dihapus dengan null.

PostgreSQL menserialisasi key pada scope tersebut dengan transaction-scoped lock. Mutasi, audit dan hasil minimal `{id, lockVersion}` dicatat dalam satu commit. Retry yang cocok menerima hasil asli tanpa menaikkan versi atau menulis audit lagi. Actor atau input valid yang berbeda pada key dan scope yang sama mendapat `CONFLICT` tanpa hasil lama. Mutation baru dengan versi stale tetap conflict. Key rusak atau kedaluwarsa mendapat `INVALID_INPUT`, dan database atau konfigurasi yang tidak tersedia gagal tertutup. [Konfigurasi dan rotasi HMAC](../development/ENVIRONMENT.md#konfigurasi-idempotency-cms)

Jika respons atau status commit tidak diketahui, simpan key dan input intent awal lalu lakukan retry eksplisit dengan key yang sama setelah koneksi pulih dan sesi sah. Server akan mengembalikan hasil tersimpan atau menjalankan mutasi sekali jika transaksi sebelumnya rollback. Jika key kedaluwarsa, terjadi conflict, atau status ledger setelah pemulihan database tidak dapat dipercaya, cocokkan state dan audit melalui jalur admin sebelum menentukan intent baru. Hindari retry otomatis dengan key baru.

| Operasi eksternal | Identitas dan rekonsiliasi |
|---|---|
| OP-051 finalize | Gunakan asset ID, identitas objek final yang diverifikasi server, dan SHA-256 bytes final. Cocokkan metadata serta objek final yang benar-benar terverifikasi sebelum mengembalikan hasil lama. Jika salah satu tidak dapat dipastikan, rekonsiliasi objek dan metadata. Jangan membuat final object kedua secara otomatis. |
| OP-080 register backup | Gunakan backup ID, scope, dan SHA-256 manifest terverifikasi. Periksa record dan artefak manifest pada target yang sama sebelum mengembalikan hasil lama. Manifest berbeda pada ID/scope sama menghasilkan konflik. |
| OP-081/082 restore | Periksa status job, manifest, dan keadaan target terisolasi setelah hasil ambigu. Tindakan baru memerlukan pemeriksaan, otorisasi, dan approval yang berlaku. |

Identitas eksternal hanya membuktikan kontrak rekonsiliasi. Transaksi PostgreSQL melindungi mutasi dan ledger CMS. Efek R2 dan backup eksternal memerlukan checkpoint provider, verifikasi artefak, dan prosedur pemulihan di task masing-masing.

## 15. Revision History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-05 | Initial technical contract draft with Technical Review addendum; no implementation. |
| v0.1.1 | 6 Desember 2026 | REV-01/02/18/19/29, OD-01/02/03/04/05; targeted reconciliation, no runtime tests. |
| v0.1.2 | 6 Desember 2026 | Label recovery serta reuse operasi pengaturan dan media. |
| v0.1.3 | 6 Desember 2026 | TASK-002: selaraskan label OP-015 dengan OD-03; mekanisme tetap menunggu verifikasi. |
| v0.1.4 | 8 Desember 2026 | TASK-017: catat matriks lifecycle, input konfirmasi distribusi, preview dan DTO Project. |
| v0.1.5 | 8 Desember 2026 | TASK-018: kontrak key, fingerprint, replay, expiry dan identitas eksternal. |
