# INFRASTRUCTURE.md — Personal Digital Ecosystem

## Document Control

| Field | Value |
|---|---|
| Document Name | INFRASTRUCTURE.md |
| Version | v0.1.1 |
| Status | Draft — Pending Final Approval |
| Phase | Phase 04 |
| Owner | David Atha |
| Source | Phase03 Approved Baseline FAQ |
| Last Updated | 6 Desember 2026 |

## Purpose and topology

Rancangan deployment modular monolith di Vercel Hobby, Neon Free, R2 Standard privat. GitHub untuk version control. Tidak ada deployment aktual. Domain davidatha.my.id, Exabytes Indonesia; nameserver ns1.vercel-dns.com dan ns2.vercel-dns.com. DNS aktif menurut pemilik; HTTPS dan mapping domain aplikasi Pending Verification.

```mermaid
flowchart LR
 U[Visitor or admin] --> DNS[Vercel DNS]
 DNS --> V[Vercel Next.js]
 V --> N[(Neon pool)]
 V --> R[(Private R2)]
 U -. authorized PUT .-> R
 G[GitHub] --> V
 V -. optional .-> E[External providers]
```

## Environment isolation

| Resource | Development | Preview | Production |
|---|---|---|---|
| Database | Local or isolated Neon | Separate nonprod DB/branch without real data | Production Neon |
| Storage | Test bucket | Separate test namespace/bucket | Private prod bucket |
| Auth | Dev secret | Preview-only secret | Prod secret and exact origin |
| Content | Synthetic | Synthetic | Actual owner content |
| Integration | Disabled by default | Test credentials only | Explicit activation |

Preview cannot use production credentials or copied private data. If free plan cannot support isolation, use local database or disable preview writes; never silently share prod. Access to preview restricted if hosting supports; otherwise no sensitive data.

## Environment variable matrix

Names are proposed, not actual secrets. Separate credentials per environment. Only explicit public configuration may use NEXT_PUBLIC prefix.

| Name | Consumer | Secret | Required |
|---|---|---|---|
| DATABASE_URL | Runtime pooled connection | Yes | P0 |
| DATABASE_DIRECT_URL | Controlled migration/export | Yes | P0 ops only |
| BETTER_AUTH_SECRET | Better Auth | Yes | P0 |
| BETTER_AUTH_URL | Auth canonical origin | No | P0 |
| R2_ACCOUNT_ID | Storage adapter | Restricted | P0 |
| R2_ACCESS_KEY_ID | Storage adapter | Yes | P0 |
| R2_SECRET_ACCESS_KEY | Storage adapter | Yes | P0 |
| R2_BUCKET | Storage adapter | Restricted | P0 |
| APP_ORIGIN | Origin validation | No | P0 |
| CRON_SECRET | Scheduled task auth | Yes | P2 if enabled |
| GITHUB_TOKEN | Optional sync | Yes | P1 if needed |
| PROVIDER_ENCRYPTION_KEY | Credential encryption | Yes | If DB credentials used |

## Database connectivity

Use pooled Neon connection for concurrent serverless requests, bounded connection use, TLS and driver compatible with Drizzle transactions. Direct connection for migration and backup with separate least-privilege role. Validate pool transaction support; no migration on every cold start. Schema changes reviewed, backup first, backward-compatible rollout then destructive cleanup separately. Retry transient reads only; write retry needs idempotency and conflict handling.

## Storage and direct upload

1. Admin authenticated with TOTP requests upload intent, filename/type/size and content reference. Check quota, allowed MIME, ownership and random object key.
2. Issue short-lived presigned PUT with constrained headers and CORS exact admin origin. PUT is not publication.
3. Browser uploads directly; server finalizes only after HEAD and content validation (size, file signature, checksum where supported). Quarantine unverified objects; reconcile abandoned keys. For large verification that exceeds function limit, use controlled local process or reject size, never mark verified without evidence.
4. Private GET gateway rechecks publication and visibility for each request. For revocable/private content prefer authorized streaming or bounded response strategy; signed GET has residual validity until expiry, cannot promise instant revocation. Verify platform limits before enabling large private download. No public bucket or arbitrary URLs.

## Deployment workflow

Local checks → reviewed GitHub branch → preview (synthetic) → test build, auth, migration dry run and security → owner approval → backup → controlled migration → production release → smoke test and rollback plan. No automatic destructive migration. Rollback application does not roll back data; maintain compatibility and restore only after explicit verification.

## Serverless, caching and scheduling

No reliance on persistent memory, local disk or background execution after response. Direct upload avoids documented Vercel function payload limit 4.5 MB (previous review; recheck before release). Use bounded pagination and request timeouts. P0 revocable content no-store; static assets cacheable. Scheduled publish P2 requires plan-compatible cron or bounded due-item processing with idempotent claim, UTC timestamps and authenticated trigger. Exact precision and plan limits Pending Verification; no guarantee of minute-level scheduling.

## Quota and cost model

| Service | Baseline | Risk/verification |
|---|---|---|
| Vercel Hobby | Personal noncommercial usage | Verify plan terms, compute, payload, bandwidth and cron quotas |
| Neon Free | PostgreSQL | Verify storage, compute, connection and branch limits |
| R2 Standard | Usage-based above free allowance | Verify billing, storage and operation rates; alert not hard cap |
| GitHub | Source repository | Verify Actions/artifact/storage allowances |
| Domain | Rp3.000 paid first year | Renewal estimate Rp54.000/year, due 4 Dec 2027; owner-provided |

Target recurring infrastructure Rp0/month within allowances, not guarantee. Domain renewal equivalent Rp4.500/month if estimate holds, separate from infra. No paid plan activation without owner approval. Set application quotas for file size, total bytes and request rate before enabling upload; numeric thresholds TBD after quota verification. Meter usage, stop optional sync/uploads before budget threshold, alert owner, reconcile billing dashboards. Existing provider billing may not be stopped by application limits alone. Disable risky feature if hard spending protection unavailable and owner rejects risk.

REV-05 — Development, Preview dan Production menggunakan database, storage, auth secret dan kredensial terpisah. Development dapat memakai PostgreSQL lokal; nonaktifkan Preview yang tidak dapat diisolasi. Tidak menggunakan resource produksi untuk pengujian atau mengaktifkan layanan berbayar.

REV-18/19 — Upload grant hanya untuk staging key. Service menulis final key berbeda; cegah perubahan selama verifikasi/finalize, verifikasi bytes, ukuran, tipe dan hash final object sebelum commit metadata verified. Grant lama tidak dapat menimpa final object. Penggantian membuat objek final baru dan wajib diverifikasi. Commit gagal: objek yatim tidak dapat didistribusikan; cleanup mengikuti OD-04. Conditional write, copy, checksum dan enforcement kredensial R2 Pending Technical Verification.

## Monitoring and disaster recovery

Monitor request errors, latency, auth failures, DB/R2 usage, sync age and last verified backup. Logs redact credentials, private data and visitor contact. Alert channels pending; retention approved OD-04. Backup P0: controlled local export PostgreSQL plus object inventory and encrypted media copies; manifest schema version, file sizes and SHA-256, key mapping, timestamp. Keep backup outside prod bucket and GitHub. Consistency: temporarily pause writes or use consistent DB snapshot and immutable object versions; validate manifest and referential completeness. Restore to isolated DB/bucket, verify hashes, row counts, private access and sample records, then owner-approved promotion with rollback copy. Large jobs use controlled local tool, not unbounded serverless. RPO/RTO, schedule, retention, external backup provider TBD. Google Drive candidate only.

## Vendor portability and release gates

PostgreSQL logical export, S3-compatible object export and provider adapters; avoid proprietary database features without need. Verify DNS target and HTTPS, no preview production secrets, auth TOTP, private direct file access, upload validation, backup restore drill, quotas/terms and cost controls. Scaling trigger: observed quota pressure or errors; optimize query/bundle and defer paid upgrade until approval.

## Traceability

TECH-07–09, TECH-13–14; ARCH-04, ARCH-06; DB-04, DB-07; SEC-05, SEC-06, SEC-08; FEAT-004, FEAT-007, FEAT-074, FR-074. BL-02 and BL-06 remain partially addressed by design, verification pending.


## Open Decisions

Final quotas, max upload size, provider billing settings, backup schedule and retention, cron precision, RPO/RTO, connection driver and deployment HTTPS remain Pending Verification or owner decision as applicable.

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

## References

- Phase03 Approved Baseline FAQ: CONTEXT.md, FEATURES.md, DECISIONS.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md.
- Master Prompt Phase 04 dan TECH_STACK.md v0.1.0.
- Keputusan teknis bersyarat; versi dan kompatibilitas runtime belum diuji.
- https://vercel.com/docs/functions/limitations
- https://vercel.com/docs/plans/hobby
- https://neon.com/docs
- https://developers.cloudflare.com/r2/pricing/
- https://developers.cloudflare.com/r2/api/s3/presigned-urls/
- Previous technical review summarized in TECH_STACK.md; no fresh quota measurements.

Reconciliation reference: approved OD-01–05 and targeted remediation prompt, 6 Desember 2026. Version references to v0.1.0 above identify original design sources; use reconciled package for current policy. Documentation Fixed / Policy Approved do not mean implemented or tested.

## Revision History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 5 Desember 2026 | Proposal teknis awal untuk review |
| v0.1.1 | 6 Desember 2026 | REV-05/18/19/29, OD-03/04/05; targeted reconciliation, no runtime tests. |
