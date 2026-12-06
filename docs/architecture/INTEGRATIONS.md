# External Integrations

## 1. Document Control

| Field | Value |
|---|---|
| Document Name | INTEGRATIONS.md |
| Version | v0.1.2 |
| Status | Draft — Pending Final Approval |
| Phase | Phase 04 |
| Owner | David Atha |
| Source Baseline | Phase03 Approved Baseline FAQ |
| Last Updated | 6 Desember 2026 |

## 2. Purpose and scope

Integrasi memperkaya data aktual website tanpa menjadikan provider sebagai dependensi wajib halaman utama. Lima integrasi masih dalam scope produk, bukan berarti akses API atau implementasinya sudah tersedia. INT-01: sinkronisasi melalui backend; INT-02: fallback manual melalui CMS; INT-03: tidak mengaktifkan API berbayar tanpa persetujuan pemilik. DEC-026 mempertahankan GitHub manual P0 dan API P1. DEC-029 meniadakan AI Provider; FEAT-089 dan FR-089/158–161 historis tidak menjadi pekerjaan aktif. AI-assisted development tetap bagian dokumentasi proyek.

## 3. Integration architecture

```mermaid
flowchart LR
  A[Full administrator session] --> C[CMS integration controls]
  C --> S[Bounded sync service]
  S --> P[Provider allowlist]
  P --> G[GitHub]
  P --> M[MyAnimeList]
  P --> SP[Spotify]
  P --> L[Letterboxd if approved]
  P --> LH[Lighthouse actual reports]
  S --> V[Validate and normalize]
  V --> D[(Domain tables)]
  S --> LG[(Redacted logs)]
  C --> D
  D --> F[Public publication policy]
  F --> W[Website]
```

Tidak semua integrasi memerlukan request API: Lighthouse mulai dari pengukuran manual, Letterboxd dapat menggunakan ekspor resmi. Tidak ada scraping otomatis sebagai fallback. Pengunjung membaca snapshot yang telah diizinkan dan disimpan; permintaan halaman tidak menunggu provider. Sinkronisasi tidak mengubah publication_status atau visibility menjadi public secara otomatis. FullAdmin dapat mengelola Draft melalui jalur admin terpisah. Integrasi development/preview memakai kredensial, database, bucket dan konfigurasi terpisah; produksi tidak dipakai untuk tes.

## 4. Shared contracts and persistence

| Component | Batch 01 identifier | Responsibility |
|---|---|---|
| Provider settings | integration_configurations | provider allowlist, enabled, credential_ref, updated_at; satu konfigurasi per provider |
| Sync audit | integration_logs | configuration_id, started_at, finished_at, outcome, error_code |
| Repository projection | repository_references | project_id, url, source, external_id, synced_at |
| Collection projection | media_items | media_type, source, external_id, integration_id, synced_at, rating/progress/review as permitted |
| Benchmark evidence | benchmark_results | page_url, measured_at, device, method, metric/value or category scores, tool_version, evidence_id |
| Common content state | content_items | id, kind, publication_status, visibility, lock_version |

Operation contracts: OP-070 configureIntegration, OP-071 syncIntegration, OP-072 disconnectIntegration, OP-073 integrationStatus, OP-035 saveRepositoryReference, OP-044 saveBenchmark in API.md. Semua terlindungi sesi admin penuh. Secrets dikelola environment/secret store atau mekanisme penyimpanan terenkripsi yang disetujui; credential_ref hanya pointer, bukan token plaintext. Refresh token tidak dikirim ke browser, log atau DTO. Bila secret store yang kompatibel dan gratis belum tersedia, integrasi yang membutuhkan refresh token tetap disabled. Perubahan kredensial tidak mencampur environment. OAuth callback hanya jika dibutuhkan, dengan state, PKCE sesuai provider dan exact redirect allowlist.

Root + subtype ditulis atomik sesuai mapping kind; jangan insert media_items/repository_references/benchmark_results tanpa root yang sah. Data provider tidak menggantikan kontribusi pribadi, ulasan manual, metadata privat, izin distribusi, atau pilihan publikasi. Hindari transaksi DB terbuka selama request network. Batasi waktu, jumlah halaman, ukuran response dan concurrency. P0 tidak bergantung pada integration_configurations maupun seluruh 57 tabel; data repositori manual tetap dapat digunakan tanpa API.

## 5. Synchronization and retry policy

1. Validasi provider enabled, scope dan environment; periksa biaya/kuota. Buat record running yang tidak mengandung secret.
2. Fetch melalui server dengan host/provider endpoint allowlist; jangan mengikuti redirect ke host arbitrary. Parse payload sebagai data tidak tepercaya; validasi ukuran, tipe, enum dan field yang diperlukan.
3. Normalisasi source identity (provider, resource type, stable external ID). Jangan dedup dengan judul saja. Jika ID tidak ada, gunakan identifier resmi yang stabil hanya setelah review; konflik manual memerlukan konfirmasi, tidak melakukan merge spekulatif.
4. Upsert batch terbatas di transaksi bersama root/subtype; update hanya field provider-owned yang diizinkan. Simpan waktu sinkronisasi pada record setelah commit; jangan menghapus data karena tidak muncul dalam satu halaman hasil.
5. Catat outcome dan error_code yang disanitasi. Gagal sebagian tidak boleh dilaporkan sukses penuh. Schema `integration_logs.outcome` baru mengizinkan running/success/failure; gunakan failure + kode PARTIAL_SYNC untuk proposal awal, rincian jumlah hasil parsial masih gap schema. Jangan mengarang field last_success, retry_count atau cursor sebagai kolom yang sudah ada.
6. Retry transient timeout/5xx dengan exponential backoff dan jitter terbatas; 429 hormati Retry-After jika ada; 401/403 stop dan minta reconnect/scope review; invalid payload stop untuk record terkait. Jangan memakai timer proses serverless persisten. Retry manual atau scheduler terverifikasi; batas numerik Pending Verification. Jika tidak ada kuota, stop dan gunakan fallback.

```mermaid
flowchart TD
  A[Authorized sync] --> B{Provider available?}
  B -- No --> F[Keep last permitted data / manual fallback]
  B -- Yes --> C[Fetch bounded page]
  C --> D{Valid payload?}
  D -- No --> E[Record sanitized failure]
  D -- Yes --> G[Deduplicate and apply transaction]
  G --> H[Record committed outcome]
  E --> F
  H --> I[Read through publication policy]
```

ALG-015 and ALG-016, UML-10. Idempotency: `media_items` has proposed unique `(integration_id, media_type, external_id)` when populated. `repository_references` only has proposed unique `(project_id, url)`; provider stable ID uniqueness is not enforced yet. Concurrent repository sync must be disabled or serialized until provider identity constraint is reviewed; renamed repository URL cannot safely rely on URL alone. Benchmark dedup uses evidence hash/measurement identity proposal; physical uniqueness not yet established. Spotify track/playlist model not independently established. No invented DB columns. Durable sync lease, checkpoint, retry state, per-field ownership metadata and exact merge policy remain Pending Verification / owner review where affecting content ownership.

## 6. Provider contracts

### INTG-01 — GitHub

| Aspect | Design |
|---|---|
| Purpose | Show actual repository references and activity related to approved projects, not unverified claims of contributions. |
| Priority | Manual P0, API P1 under DEC-026. |
| Method | CMS URL + source label initially; optional official REST API for public repository metadata/activity. |
| Authentication | Unauthenticated public requests where supported, or least-privilege server credential if necessary; token type/scopes Pending Verification. |
| Permissions | Read approved public repositories only; no private repository access, write or organization-wide scope by default. |
| Mapping | repository_references.project_id/url/source/external_id/synced_at; root title only if permitted. project contribution fields remain owner-authored. |
| Synchronization | Admin-triggered bounded pages first; optional scheduling only after quota review. |
| Deduplication | Stable repository ID plus project context preferred; existing unique project_id/url insufficient for rename/concurrency (see §5). |
| Rate limits | Inspect official response headers and current limits; exact quotas Pending Verification. |
| Retry/failure | Common policy; repository deleted/private => stop serving provider snapshot until reviewed, retain manual record privately if needed; no auto-disclosure. |
| Credentials | Server-only, env isolated; revoke/rotate when needed. |
| Manual fallback | Maintain approved repo URL, summary and source label without API. |
| Cost / availability | Public metadata route is a candidate; quotas and eligibility Pending Verification. No paid plan approval assumed. |
| Verification | Public repo read, renamed repo dedup, private repo excluded, token expired, 429, manual-only operation with network blocked. |

Traceability: FEAT-016/042; FR-016, FR-042, FR-133/AC-133 success, FR-134/AC-134 failure, FR-135/AC-135 credentials, FR-136/AC-136 rate limit, FR-137/AC-137 fallback; DEC-026; MOD-010. No API dependency for P0 Portfolio.

### INTG-02 — Spotify

| Aspect | Design |
|---|---|
| Purpose | Display owner-approved actual favorite music or links, not fabricated listening history. |
| Priority | Integration P1 per FEAT-041; conditional on eligibility; do not promote to P0; music within Media Collection remains pending owner decision. |
| Method | Official link/manual metadata first. Web API only if developer eligibility and permitted use verified. No audio download or playback feature added. |
| Authentication | Client credentials for eligible public catalog operations or authorization code/PKCE for owner-specific data if approved; exact mode eligibility Pending Verification. |
| Permissions | Minimum read scope for specifically approved resource; no playback control, write or unrelated listening history. |
| Mapping | No confirmed dedicated music subtype in Batch 01; manual link in approved content domain only. Mapping into media_items blocked pending music policy/model review. |
| Synchronization | Explicit owner request; no scheduled listening-history tracking. |
| Deduplication | Stable provider resource type and ID; no title-only merge; persistence design pending. |
| Rate limits | Respect Retry-After; developer mode limitations and current quota Pending Verification. |
| Retry/failure | Disable automated integration if account eligibility, credentials or quota fail; retain link fallback. |
| Credentials | Server-only secret; refresh token lifecycle and revoke path verified before enabling. |
| Manual fallback | Official Spotify link and owner-provided description. |
| Cost / availability | Developer account, Development Mode, subscription requirements and API terms Pending Verification. No paid subscription activated. |
| Verification | Owner permission, scope minimization, invalid token, 429, unavailable API, no exposure of private listening data. |

Traceability: FEAT-041; FR-041, FR-148–152 and matching AC (success/failure/credential/rate/fallback). Do not infer approval for music in Media Collection from provider selection.

### INTG-03 — MyAnimeList

| Aspect | Design |
|---|---|
| Purpose | Synchronize owner-approved anime/manga records; support manual collection. |
| Priority | Optional P1 integration according to FEAT-046 and DEC-024; no promotion of core dependency. |
| Method | Official API v2 candidate, read-only list/catalog access subject to registration and terms. |
| Authentication | Client ID / OAuth as required by chosen endpoint; exact flow, PKCE requirements and scope Pending Verification. |
| Permissions | Read only approved list/catalog fields; no list modification or unauthorized private account data. |
| Mapping | media_items.media_type anime/manga, external_id, source, integration_id, synced_at, rating/domain_status, episode_count/watched_count or chapter_count/read_count, genres; content_items.title. Cover only with permission. |
| Synchronization | Fetch paginated authorized list; preserve owner review and publication choices. |
| Deduplication | `(integration_id, media_type, external_id)` candidate unique; validate all key parts present. |
| Rate limits | Current quotas and response behavior Pending Verification; bounded request policy. |
| Retry/failure | Common retry; invalid episode/chapter count rejected; partial sync does not erase existing collection. |
| Credentials | Server-only, isolate environments, revoke when disconnected. |
| Manual fallback | Admin creates anime/manga metadata, status and rating directly in CMS. |
| Cost / availability | Actual application/API approval and costs Pending Verification. |
| Verification | Same external ID under anime vs manga distinct; duplicate record idempotent; manual review preserved; invalid progress rejected; no unauthorized cover distribution. |

Traceability: FEAT-025/046; FR-025, FR-046, FR-138–142 and matching AC; MOD-024. Rating scale, mapping statuses and missing-count semantics require review.

### INTG-04 — Letterboxd

| Aspect | Design |
|---|---|
| Purpose | Maintain actual film collection, rating and review with source attribution. |
| Priority | Optional P1 integration per FEAT-047; manual Media Management P1 remains viable. |
| Method | Manual CMS or user-provided official export/import where available; official API only after explicit access approval. No scraping. |
| Authentication | None for manual import; API authentication/scopes Pending Verification. |
| Permissions | Owner-approved export; import only authorized film/list/review fields; no private account inference. |
| Mapping | media_items.media_type film, source, external_id when stable, integration_id, rating, review, release_year, director, domain_status; root title; retain provenance. |
| Synchronization | Manual import preview with duplicate/conflict report; transactional batches after confirmation. API scheduling deferred until access. |
| Deduplication | Stable provider film identity if supplied; repeated viewing/review events not automatically collapsed into collection record without policy; ambiguous import needs admin review. |
| Rate limits | N/A manual local file; API Pending Verification. |
| Retry/failure | Reject malformed row; report partial/invalid input; do not overwrite manual review or fabricate rating. |
| Credentials | No credentials for export file; future API secrets server only. |
| Manual fallback | Enter title, rating, review and official link through CMS. |
| Cost / availability | API access is not assumed public or free; official export format/eligibility Pending Verification. |
| Verification | Import duplicate, malformed CSV, missing ID, film same title different year, private review excluded, fallback without API. |

Traceability: FEAT-025/047; FR-025, FR-047, FR-143–147 and matching AC; MOD-024. Import field mapping must be reviewed against real sample export; no real owner data used in fixtures.

### INTG-05 — Lighthouse

| Aspect | Design |
|---|---|
| Purpose | Show actual benchmark results, reproducible measurement context and evidence. |
| Priority | Manual benchmark supported; integration automation priority Pending Owner Decision (FEAT-088). |
| Method | Run Lighthouse locally/authorized browser or CI when approved; import/enter real report. Not an assumed external API. |
| Authentication | None for local public-page run; CI credentials only if required; no private preview leakage. |
| Permissions | Test own authorized pages; no provider write permissions. |
| Mapping | benchmark_results.page_url, measured_at, device, method, tool_version, metric/value, performance/accessibility/best_practices/seo, evidence_id; root publication policy. |
| Synchronization | Admin stores measurement as historical observation, not replace unrelated run. |
| Deduplication | Evidence hash + page/device/time/tool version proposal; schema gap §5. |
| Rate limits | Local runtime resources; CI/API quotas Pending Verification, not applicable to manual local run. |
| Retry/failure | Failed run recorded without fabricated score; prior result retains actual timestamp; retry manually after correcting environment. |
| Credentials | No token required for basic local measurement; protect report if it includes restricted URL or metadata. |
| Manual fallback | Owner enters verified report values and evidence using OP-044. |
| Cost / availability | Local tool candidate; CI usage and optional API costs Pending Verification. |
| Verification | Reject score outside report-defined scale, missing method/date, fake report; distinguish mobile/desktop, tool versions and measurement times. |

Traceability: FEAT-030/088; FR-030, FR-088, FR-128, FR-153–157 and matching AC; FR-188 proposed detail; MOD-033. Credentials/rate limit FR-155/156 apply only if automated provider uses them, not local benchmark (N/A for local method). No benchmark has been executed by this document.

## 7. Provider priority and rollout

| Release | Scope |
|---|---|
| P0 | Manual repository reference; no provider token, scheduler or sync dependency. |
| P1 | Admin integration controls and approved optional sync where baseline priority permits; manual academic/media/website content remains independent. |
| P2 / conditional | optional advanced automation, Lighthouse automation after priority decision. Provider-specific feature priorities follow FEATURES.md, not this rollout suggestion. |

## 8. Privacy, retention and operational safeguards

Only import fields required by approved product, no raw complete API payload retention by default. Do not publish data because an external API is publicly readable; owner approval, rights and root visibility still apply. User-owned review and personal rating remain controlled separately from provider metadata. OD-04 menetapkan retensi P0 yang relevan untuk operational/security logs serta media staging/orphan. Retensi snapshot provider, kredensial kedaluwarsa dan catatan sumber yang dihapus mengikuti kebijakan yang berlaku bagi jenis datanya; detail operasional yang belum ditetapkan tetap Pending Decision. Penegakan retensi menunggu verifikasi. Disconnect revokes supported credentials, disables sync, retains authorized manual content; imported content policy requires owner review. Rate-limit alerts do not guarantee zero charges. No provider quotas or prices invented; inspect account eligibility and current terms before enabling. Data minimization and environment isolation mandatory.

## 9. Verification matrix

| Test | Expected outcome | Evidence status |
|---|---|---|
| Same stable source key twice | One logical record; no duplicate root/subtype | Planned; repository/benchmark uniqueness gap |
| 401 or revoked token | Sync stops; credential not logged | Planned |
| 429 with retry-after | Defer within approved quota; no retry storm | Planned |
| Provider returns invalid payload | Record rejected; no partial public state | Planned |
| Network disabled at public render | Manual/stored permitted content available | Planned |
| FullAdmin manages Draft | Allowed protected operation; public excludes it | Planned |
| Preview credential on production | Denied by environment separation | Planned |
| Unlisted/private imported media | Excluded from discovery and public stats | Planned |
| No approved Spotify access / Letterboxd API | Manual path works; no scraping/paid calls | Planned |
| Failed Lighthouse measurement | No synthetic score | Planned |

## 10. Traceability and open decisions

INT-01–03, ARCH-06/07, SEC-03/04, DEC-020/026/028/029, BL-06. FR-180/AC-180 credential secrecy applies across provider operations. Provider-specific FR/AC mappings above are targeted, not full RTM verification. BL-06 Partially Resolved at design level only; access, schema uniqueness, credential storage, quotas, actual provider response validation, retention and merge enforcement remain open; OD-02/04 policy approved. Owner decisions: music in Media Collection, Lighthouse automation priority, any paid service; conflict ownership and retention policy approved OD-02/04. Technical review: validate actual scopes, SDK versions, eligibility, quotas, OAuth callback, concurrency/lease, schema constraints and export mapping. No physical DB change or provider account creation performed.

OD-02 (Policy Approved): hanya atribut milik provider boleh diperbarui otomatis; kontribusi, ulasan dan perubahan administrator dipertahankan. Gunakan stable external identity, bukan judul; konflik ambigu direview admin. Sync tidak mengubah publication status atau visibility dan kegagalan tidak menghapus data manual. API berbayar perlu persetujuan. Detail matrix dan schema sebelum implementasi integrasi.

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

REV-13/14: stable repository identity constraint and secure credential rotation remain pending; no provider access assumed. REV-26 status not confirmed in owner package; partial sync recovery design remains open without assigning final disposition.

## 11. References

- Approved Baseline FAQ: FEATURES.md, PRD.md, DECISIONS.md, CONTENT_MODEL.md.
- TECH_STACK.md, ARCHITECTURE.md, INFRASTRUCTURE.md, DATABASE.md, DATA_DICTIONARY.md, UML.md (UML-10), ALGORITHMS.md (ALG-015/016), API.md v0.1.0.
- Official verification targets (not newly checked): https://docs.github.com/ ; https://developer.spotify.com/documentation/web-api ; https://myanimelist.net/apiconfig/references/api/v2 ; https://letterboxd.com/ ; https://developer.chrome.com/docs/lighthouse/ .

Reconciliation reference: approved OD-01–05 and targeted remediation prompt, 6 Desember 2026. Version references to v0.1.0 above identify original design sources; use reconciled package for current policy. Documentation Fixed / Policy Approved do not mean implemented or tested.

## 12. Revision History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-05 | Initial provider-specific contracts, fallback, persistence gaps and review gates. |
| v0.1.1 | 6 Desember 2026 | OD-02/04; REV-13/14 carry-forward; targeted reconciliation, no runtime tests. |
| v0.1.2 | 6 Desember 2026 | Label retensi OD-04 dan detail implementasi terbuka. |
