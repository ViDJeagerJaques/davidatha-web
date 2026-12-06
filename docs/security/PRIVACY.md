# Privacy and Content Distribution

## 1. Document Control

| Field | Value |
|---|---|
| Document Name | PRIVACY.md |
| Version | v0.1.2 |
| Status | Draft — Pending Final Approval |
| Phase | Phase 04 |
| Owner | David Atha |
| Source Baseline | Phase03 Approved Baseline FAQ |
| Last Updated | 6 Desember 2026 |

## 2. Purpose and scope

Melindungi informasi pribadi pemilik, data akademik, data pengirim guestbook/feedback, metadata media, kredensial dan data lokal pengunjung pada Personal Digital Ecosystem (davidatha.my.id). Dokumen menetapkan aturan distribusi yang konsisten untuk halaman, API, cache, media, global search, RSS, sitemap, Knowledge Graph dan statistik. Kebijakan ini mengikuti DEC-012, DEC-027, DEC-029, SEC-04 dan SEC-05. Tidak ada pengumpulan data untuk AI generatif. Seluruh kontrol di bawah Planned; verifikasi runtime Not Run. Dokumen ini bukan pemberitahuan privasi hukum final.

## 3. Privacy principles

- Privacy by default: konten baru tidak otomatis didistribusikan; Academic Transcript default Private. Default visibilitas FAQ masih Pending Owner Decision; rekomendasi aman adalah Private saat penciptaan sampai pemilik mengatur visibilitas secara sadar.
- Minimization: simpan atribut yang diperlukan untuk tujuan fitur, pisahkan data kontak dari isi yang dapat dipublikasikan. Jangan membuat tracking atau registrasi pengunjung yang tidak disetujui.
- Purpose limitation: data simulasi GPA dan source compiler lokal bukan data akademik milik pemilik; tidak dikirim ke database produksi secara default.
- Explicit publication: status publikasi dan visibilitas merupakan dua dimensi berbeda. Perubahan status tidak otomatis mengubah visibilitas.
- Server-side enforcement: seluruh kanal memakai pemeriksaan akses; menyembunyikan elemen UI bukan perlindungan.
- Revocability: distribusi yang dikendalikan website dapat dihentikan; salinan yang telah diunduh atau disimpan pihak ketiga tidak dapat dijamin hilang.

## 4. Data inventory and classification

Klasifikasi berikut adalah proposal teknis, bukan keputusan baru tentang konten mana yang harus dipublikasikan. Status konten menentukan akses aktual; label Public-eligible bukan izin otomatis.

| Data category | Classification | Purpose / source | Storage | Distribution rule |
|---|---|---|---|---|
| Profile, social links, contact information | Public-eligible / Private | Konten aktual pemilik melalui CMS | PostgreSQL, R2 bila media | Hanya field yang sengaja disetujui; Published + Public untuk discovery |
| Projects, repository references, project documents | Public-eligible / Private | Karya aktual, dokumentasi dan kontribusi | PostgreSQL + R2 / external link | Hak distribusi diperiksa; repositori privat tidak otomatis diambil |
| Courses, semester, academic materials | Public-eligible / Restricted | Arsip akademik melalui CMS | PostgreSQL + R2 atau external link | Periksa hak cipta, data pihak lain dan izin berkas |
| Academic Transcript | Private by default | Nilai akademik pemilik | PostgreSQL | Protected admin path; tidak tersalin ke GPA visitor |
| Digital Library, personal/media collections, roadmap | Public-eligible / Private | Koleksi dan catatan aktual | PostgreSQL + media | Izin distribusi terpisah dari publikasi metadata |
| FAQ question, answer, order | Public-eligible / Private | Administrator melalui CMS | PostgreSQL `faq_items` / `content_items` | Pengunjung hanya Published + Public; tidak menggunakan AI |
| Guestbook content | Restricted until moderated | Kiriman pengunjung | PostgreSQL | Pesan yang disetujui dan memenuhi aturan publikasi saja |
| Guestbook sender contact, feedback | Private | Kontak jika memang diperlukan, isi feedback | PostgreSQL | Admin saja; tidak masuk DTO publik |
| Authentication data | Secret / Restricted | Provisioning, login, TOTP | Better Auth schema; Pending Verification | Tidak pernah dipublikasikan |
| Integration credentials | Secret | Provider yang diotorisasi | Server-only configuration / protected credential storage | Tidak pada log, browser atau DTO |
| Integration imported records | Restricted / Public-eligible | GitHub, Spotify, MAL, Letterboxd, Lighthouse | PostgreSQL | Review sumber, izin provider dan publikasi sebelum tampil |
| Audit / operations logs | Restricted | Diagnostik dan keamanan | Server-side logging / operational records | Redacted; akses operator/admin terkait |
| GPA simulation and preferences | Browser-local | Input pengunjung | LocalStorage/IndexedDB sesuai desain | Tidak ke transkrip pemilik atau DB produksi |
| Compiler source, stdin/output and examples | Browser-local / Public-eligible examples | Pengunjung / contoh sah | Isolated browser runtime; contoh terkelola bila diaktifkan | Kode pribadi tidak dikirim ke backend utama |
| Backup exports and media copies | Highly Restricted | Recovery | Encrypted local/external backup approved by owner | Tidak di GitHub atau public bucket |

## 5. Publication lifecycle and visibility

| Publication state | Meaning | Public availability |
|---|---|---|
| Draft | Konten belum dipublikasikan | No |
| Scheduled | Menunggu publikasi terjadwal P2 | No sampai transisi valid ke Published |
| Published | Status publikasi aktif | Depends on visibility and permissions |
| Archived | Konten diarsipkan | No |
| Trash | Konten dihapus secara lunak | No |

| Visibility | Discovery channels | Direct access |
|---|---|---|
| Public | Eligible jika Published | Eligible jika Published |
| Unlisted | Excluded | Eligible melalui tautan detail yang diizinkan jika Published; bukan rahasia |
| Private | Excluded | Protected administrator only |

Preview adalah operasi terlindungi, bukan publication state. Administrator dengan FullAdmin dapat membaca Draft/Scheduled/Published/Archived/Trash sesuai konteks operasi admin. Public route tetap memakai public policy sekalipun browser mempunyai sesi admin. Penjadwalan tidak boleh mengubah visibility secara implisit. FAQ merupakan pengecualian yang lebih ketat: Unlisted tidak boleh diakses pengunjung, termasuk direct URL. Penghapusan FAQ mengikuti Trash; kebijakan penghapusan permanen masih terbuka.

```mermaid
flowchart TD
  Q[Read request] --> T{Protected admin operation}
  T -->|Yes| A{FullAdmin valid}
  A -->|Yes| B[Apply admin resource and operation rules]
  A -->|No| D[Deny]
  T -->|No| P{Published}
  P -->|No| D
  P -->|Yes| F{FAQ or discovery channel}
  F -->|Yes| U{Public visibility}
  F -->|No| L{Public or permitted Unlisted detail}
  U -->|No| D
  L -->|No| D
  U -->|Yes| M[Check parent and asset permissions]
  L -->|Yes| M
  M -->|Allow| O[Public DTO allowlist]
  M -->|Deny| D
```

## 6. Server-side distribution policy

Public query harus memfilter data sebelum pagination, aggregate, relation expansion, snippet generation atau serialisasi. Gunakan allowlist field untuk response public. Jangan mengambil semua data lalu memfilter di client. Akses root `content_items` dan subtype terkait harus konsisten dengan `kind`; resource orphan atau mismatch tidak boleh ditampilkan. Periksa status/visibility parent dan permission aset; relasi ke konten tidak berizin tidak mengungkapkan nama, slug, thumbnail, ID privat atau jumlah tersembunyi. Field-level permission tetap berlaku pada konten yang berstatus Public. Admin query dipisahkan secara logis dan menggunakan DTO terlindungi serta no-store.

| Channel | Published Public | Published Unlisted | Draft/Private/Archived/Trash | Control and reference |
|---|---|---|---|---|
| Public listing / cards | Eligible | No | No | OP-001; FR-178 |
| Direct detail | Eligible | Conditional exact detail link | No | OP-002; FR-177 |
| Global Search | Eligible | No | No | OP-003; FR-039, FR-122 |
| FAQ listing/search/open | Eligible | No | No | OP-004; FR-125, FR-191, FR-192 |
| RSS | Eligible content types | No | No | OP-005; FR-045, FR-178 |
| Sitemap | Eligible canonical pages | No | No | OP-006; FR-033, FR-178 |
| Knowledge Graph | Eligible nodes and edges | No | No | OP-007; FR-038, FR-178 |
| Public statistics | Eligible aggregate | No | No | OP-008; FR-034, FR-129 |
| Media access | Conditional permission and verified state | Conditional legitimate detail context | No | OP-009; FR-176, FR-186 |
| Related content / metadata | Eligible | No discovery | No | FR-178 |
| PWA cache | Conditional revocable policy | No offline storage proposed | No | FR-179 |
| Protected admin | Separate guard | Separate guard | Separate guard | OP-020/021/024/054 |

Scheduled content is excluded until successfully published. Noindex and robots directives supplement distribution controls, not authorization. Unlisted pages should use noindex and avoid leaking URL via Referrer; cannot guarantee third-party crawlers comply. Public API must not change response scope when supplied admin flags or client-selected visibility.

## 7. Personal and academic privacy

Profile fields are chosen by the owner; avoid including personal address, ID numbers, private phone numbers or sensitive third-party information unless explicitly needed and approved. Contact display is separate from private contact records used for submissions. Academic materials support upload or insert external link. Before distribution, check ownership or license, instructor/institution permission where applicable, student identifiers, grades and metadata embedded in documents. Do not assume a publicly accessible source grants redistribution rights. Redact sensitive fields and file metadata before publication. Academic Transcript is private by default and must not appear in public GPA, global search or statistics simply because a related course is Public. GPA Calculator uses synthetic or visitor-entered simulation and mathematical weighted average; never imports or modifies the owner's actual transcript by default (FR-182, FR-185).

## 8. Guestbook, feedback, consent and copyright

Guestbook submissions require validation and moderation before public distribution. Approval permits only selected content fields; sender contact, operational metadata and moderation notes remain restricted. Feedback is protected and is not automatically posted as guestbook content. Display clear submission purpose and which fields may be published before submit. Collect only necessary information. Consent/permission evidence should be proportionate; final wording, retention, moderation and deletion request handling remain owner review items. Do not promise identity verification for anonymous submissions. No public account registration.

Library and academic resources may publish metadata or links while the file remains restricted when redistribution permission is absent (FR-186). Administrator verifies copyright and source provenance before publish. External links use valid HTTP(S) URL policy; access depends on provider permissions. Website cannot enforce access or deletion on external services. Avoid automatic metadata fetching from arbitrary URLs; follow SSRF control in SECURITY.md. Integrations retrieve only necessary fields from authorized accounts; no private repository data by default, no secrets in browser/logs, no paid API without approval. AI Provider is Superseded under DEC-029.

## 9. Media access and withdrawal

All R2 objects are private by design. Public access is mediated by OP-009; protected access via OP-054. Server resolves the actual object association, verified upload state, publication eligibility, visibility and asset distribution permission. Object key is not supplied as arbitrary client authority. Parent eligibility does not override private asset status. Public links must not expose unrestricted bucket access. Direct upload uses an authorized staging grant and finalize verification. An external link remains a reference, not a copied file.

Prefer an authorized no-store proxy for private media when feasible. Short-lived signed URLs are bearer grants; possession may allow reads until expiry, even after publication changes. New grants must stop immediately when permission is withdrawn; existing grants may require object key replacement/deletion, credential revocation or waiting for expiry, depending on provider capability. Never claim instant revocation without evidence. TTL, proxy capacity and R2 cost are Pending Verification. Previously downloaded media cannot be recalled.

## 10. Cache, indexing and PWA

P0 recommendation: use dynamic/no-store retrieval for content whose visibility may change until invalidation behavior has been verified. Static application assets may be cached independently. Protected pages, previews, session results, private media grants and Unlisted content should not enter shared caches. Never cache authorization failures or private DTO under public cache keys. Server Components, Route Handlers and metadata generation all follow same policy.

On publication withdrawal or Public-to-Private transition, update root and relevant subtype atomically, then invalidate all controlled derived representations: page/data cache, CDN where applicable, search index, RSS, sitemap, graph, related content, stats, thumbnail/media grants and service worker caches. If invalidation fails, suppress affected delivery or use an uncached policy check until repaired; do not serve stale public content knowingly. Cache implementation, invalidation timing and failure recovery need verification. An offline client cannot receive an immediate invalidation; for revocable content, prefer not storing payloads offline until a safe design is tested. FR-178 and FR-179 apply to website-controlled distribution, not deletion from third-party indexes, browser history, screenshots or downloads. Remove public index entries and request re-crawl if applicable, without promising external compliance.

## 11. Browser-local storage and analytics

GPA input, grade weights, semester list, simulation, export and reset remain browser-local. Namespace/version storage by feature; validate restored local data; do not store passwords or session tokens. Reset removes the feature's stored data, not unrelated origin data. Shared computers may expose local state to other users; disclose this in UI and provide reset. REV-21 — Trusted editor pada main origin menyimpan source dan preferences secara browser-local serta menangani save/load/export/reset. Runtime terisolasi hanya menerima source/stdin sementara, menghasilkan output dan execution state, menggunakan disposable worker serta pesan lintas origin tervalidasi. Runtime tidak dapat membaca editor storage, sesi, DOM utama atau database produksi. Namespace bukan security boundary. OD-04: data lokal bertahan sampai reset atau browser menghapusnya. Do not collect source or execution output via telemetry. Browser storage is not encrypted vault storage and may be cleared by browser settings.

Analytics P2 and public statistics are separate. Public statistics use only eligible aggregates and must avoid leaking private counts or identifying individuals. Proposed analytics minimization: aggregate events, avoid unnecessary identifiers and raw payloads; any external analytics provider, cookie/consent policy, IP retention and event schema require owner review and technical verification. Do not enable an unapproved tracker.

## 12. Retention and deletion

| Category | Proposed lifecycle | Open issue |
|---|---|---|
| CMS content | Draft/Publish/Archive/Trash; permanent deletion only via approved policy | Trash retention and purge rules |
| Media | Keep while referenced; controlled orphan cleanup | Retention and irreversible delete policy |
| Guestbook/feedback | Retain only as necessary for moderation and response | Retention period and deletion request procedure |
| Integration data | Keep authorized snapshot; stop sync on disconnect; revoke credentials | Provider terms and imported data retention |
| Sessions/challenges | Expire and revoke via provider | Exact TTL and cleanup verification |
| Logs | Redacted minimal operational evidence | Retention and access policy |
| Local GPA/compiler | User-controlled reset; browser clearing | Local storage schema and export scope |
| Backups | Encrypted, separated copies with manifest | Schedule, retention, RPO/RTO and secure destruction |

OD-04 numerical retention policy approved; see table below. Deletion must respect root/subtype integrity and dependent references; no dangling media links. Trash removes public access immediately at policy level; physical purge and backup retention differ. Deleted records may persist in older authorized backup until retention expires, but restore must not reintroduce public access without review.

Gunakan kebijakan retensi awal berikut.

| Data | Kebijakan |
|---|---|
| Konten aktif | Selama masih dibutuhkan |
| Trash | 30 hari sebelum eligible untuk permanent deletion |
| Orphan media | 7 hari setelah dependency check |
| Failed staging upload | 24 jam atau setelah upload grant berakhir, mana yang lebih lama |
| Operational logs | 30 hari |
| Security audit logs | 90 hari |
| Feedback selesai ditangani | Review penghapusan setelah 90 hari |
| Backup | Pertahankan tiga snapshot terakhir yang berhasil diverifikasi |
| Browser-local GPA dan compiler | Sampai pengguna melakukan reset atau browser menghapus data |

Ketentuan:

- Cleanup dilakukan secara manual pada P0.
- Tidak perlu membangun automated retention engine.
- Eligible for deletion tidak berarti otomatis dihapus.
- Jangan menghapus media yang masih direferensikan.
- Jangan menghapus backup valid sebelum penggantinya berhasil diverifikasi.
- Backup tetap terenkripsi dan terpisah dari produksi.
- Retensi dapat ditinjau kembali berdasarkan kebutuhan operasional, kapasitas dan kewajiban yang berlaku.

RPO, RTO dan jadwal backup aktual tetap harus ditetapkan sebelum production deployment.

## 13. Backup and restore privacy

Backup includes database export and referenced media with manifest, schema version and integrity verification (SEC-06; FR-130/131). Treat backup as highly restricted, encrypt at rest and during transfer; keys stored separately, no production backups in GitHub or public storage. Nonproduction testing uses synthetic data unless an isolated recovery environment with explicit authorization is required. Keep separate DB, R2 and auth secrets for Development, Preview and Production. Restore to isolated resources, validate manifest, hashes, relationships, publication/visibility, asset permissions, and verify direct access denial. Do not automatically restore live sessions or expose secrets. Before promotion, verify that private data has not become public, clear or rebuild controlled derived channels and obtain owner approval. OD-05 (Policy Approved): restore Trash menjadi Draft dengan visibility sebelumnya; validasi relasi, atribut wajib dan hak distribusi sebelum publikasi ulang manual. Disaster recovery pada environment terisolasi mempertahankan status dan visibility snapshot, menahan distribusi sampai rekonsiliasi privasi/penghapusan dan owner approval; konten meragukan tetap ditahan. Jangan pulihkan sesi lama otomatis. Distribution hold bukan enum Quarantine.

## 14. Privacy verification matrix

| Test ID | Scenario | Expected result | Reference | Status |
|---|---|---|---|---|
| PVT-01 | Direct Draft slug without session | No content or metadata | FR-177 / AC-177 | Not Run |
| PVT-02 | FullAdmin protected preview of Draft | Allowed, no status mutation or public cache | FR-098 / AC-098 | Not Run |
| PVT-03 | Published Unlisted in search and RSS | Excluded; permitted direct detail only | SEC-04, FR-178 | Not Run |
| PVT-04 | FAQ Published Unlisted or Private | No public list/search/open | FR-125, FR-191, FR-192 | Not Run |
| PVT-05 | Public parent with private media | No public file/grant | FR-176, FR-186 | Not Run |
| PVT-06 | Public to Private transition | Controlled API/cache/search/RSS/sitemap/graph/stat entries withdrawn | FR-178 / AC-178 | Not Run |
| PVT-07 | Offline PWA then reconnect after revoke | Controlled cached copy not offered once update received | FR-179 / AC-179 | Not Run |
| PVT-08 | Approved guestbook has private contact | Public DTO excludes contact | FR-183 / AC-183 | Not Run |
| PVT-09 | Delete approved guestbook | No longer delivered publicly | FR-184 / AC-184 | Not Run |
| PVT-10 | GPA simulation and reload/reset | Local only; transcript unchanged | FR-182 / AC-182 | Not Run |
| PVT-11 | New transcript linked to public course | Private default and no graph/search leak | FR-185 / AC-185 | Not Run |
| PVT-12 | Resource lacks distribution permission | File withheld; eligible metadata/link separate | FR-186 / AC-186 | Not Run |
| PVT-13 | Integration credentials in logs/public output | No credential leak | FR-180 / AC-180 | Not Run |
| PVT-14 | Restore private records and old derived cache | No accidental public access | FR-131, FR-178 | Not Run |
| PVT-15 | Preview with production DB/storage credentials | Reject configuration | ARCH-06 | Not Run |
| PVT-16 | Compiler source and stdin inspection | No backend transfer or telemetry | CMP-03, FR-035 | Not Run |
| PVT-17 | Root/subtype mismatch and private relation edge | No disclosure; integrity failure handled | FR-004, FR-178 | Not Run |
| PVT-18 | Expired or revoked media grant | No new grant; expiry limitations documented | FR-176, SEC-05 | Not Run |

## 15. Traceability, risks and open decisions

SEC-04/05/06/07/08 are realized by the distribution, storage, recovery, isolation and release policies; SEC-01–03 provide actor/session foundation as detailed in AUTHORIZATION.md. DEC-029 is the FAQ-only policy; DEC-027 preserves proportional required fields and distribution permission. FR-176–186 proposed details retain their original status; no automatic semantic coverage promotion. BL-02/04/05/07/08 remain open or partially resolved until relevant proof exists. ALG-010 corrected in reconciled baseline: protected admin reads branch separately; public routes remain public. Residual risks: downloaded copies, stale external caches, signed URL expiry window, anonymous sender abuse, third-party link changes, shared-device browser data and operational errors during restore.

Pending Owner Decision: FAQ default visibility, analytics data collection/consent, RPO/RTO and backup schedule. OD-04/05 policy approved; enforcement pending. Pending Verification: provider terms, R2 signed URL expiry/revocation, public cache invalidation, PWA behavior, Better Auth physical schema and session enforcement, environment isolation, file validation, domain-specific DTO allowlists. Production and feature release gates in SECURITY.md remain applicable.

REV-18/19 — Upload grant hanya untuk staging key. Service menulis final key berbeda; cegah perubahan selama verifikasi/finalize, verifikasi bytes, ukuran, tipe dan hash final object sebelum commit metadata verified. Grant lama tidak dapat menimpa final object. Penggantian membuat objek final baru dan wajib diverifikasi. Commit gagal: objek yatim tidak dapat didistribusikan; cleanup mengikuti OD-04. Conditional write, copy, checksum dan enforcement kredensial R2 Pending Technical Verification.

REV-29 — Fresh reauthentication wajib untuk approval dan promotion restore melalui CMS; local operator menggunakan kredensial terpisah dan otorisasi pemilik. Mekanisme aktual Pending Technical Verification.

OD-01 (Policy Approved): satu sumber aktif, media_id XOR external_url. Draft boleh belum memiliki sumber, tetapi tidak boleh memiliki keduanya; publikasi memerlukan tepat satu sumber valid. Request dengan kedua sumber ditolak sebagai validation error. Penggantian jenis sumber atomik, hapus referensi sumber lama tanpa menghapus objek yang masih digunakan; periksa provenance, hak distribusi dan verified media.

## 16. References

- Approved Baseline FAQ: PRD.md, DECISIONS.md, CONTENT.md, CONTENT_MODEL.md, SITEMAP.md; Phase 04 Master Prompt and Technical Review addendum.
- TECH_STACK.md, ARCHITECTURE.md, INFRASTRUCTURE.md, DATABASE.md, DATA_DICTIONARY.md, UML.md, ALGORITHMS.md, API.md, INTEGRATIONS.md, COMPILER.md v0.1.0; SECURITY.md and AUTHORIZATION.md v0.1.0.
- OWASP Cheat Sheet Series https://cheatsheetseries.owasp.org/ ; Cloudflare R2 docs https://developers.cloudflare.com/r2/ ; Next.js docs https://nextjs.org/docs (reference pointers, not newly verified).

Reconciliation reference: approved OD-01–05 and targeted remediation prompt, 6 Desember 2026. Version references to v0.1.0 above identify original design sources; use reconciled package for current policy. Documentation Fixed / Policy Approved do not mean implemented or tested.

### Preferensi tampilan dan konfigurasi publik (FDA-03/06/07/08)

Tema dan motion P0 memakai penyimpanan browser-local per key. Site Layout dan Content View P2 memakai keys terpisah. Reset tema tidak menghapus konten, session, data utilitas atau preferensi lain. Validasi enum hasil pembacaan. Tidak menyimpan identitas, rahasia, atau token auth di preferensi. Draf Appearance dan preview hanya FullAdmin, tidak masuk discovery, SSR data publik atau shared cache. Terapkan aturan izin media yang sama pada asset picker dan preview.

## 17. Revision History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-05 | Initial privacy policy and distribution control proposal |
| v0.1.1 | 6 Desember 2026 | REV-01/18/19/21/29, OD-01/04/05; targeted reconciliation, no runtime tests. |
| v0.1.2 | 6 Desember 2026 | Preferensi tampilan lokal dan isolasi draf Appearance. |
