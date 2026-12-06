# UML.md — Personal Digital Ecosystem

## Document Control

| Field | Value |
|---|---|
| Document Name | UML.md |
| Version | v0.1.1 |
| Status | Draft — Pending Final Approval |
| Phase | Phase 04 |
| Owner | David Atha |
| Source | Phase03 Approved Baseline FAQ |
| Last Updated | 6 Desember 2026 |

## Purpose and notation

MODEL-01–05: diagrams document critical flows, not implementation classes. Use Case uses PlantUML; sequence/class/state diagrams use Mermaid; flowcharts describe activity flows, not formal UML activity notation. All embedded source blocks are proposals; no renderer/validator run. Actor permissions follow SEC-01–08. No public account; TOTP P0. Requirement references below are source-derived candidate feature group links; validate exact scenario mapping before final technical approval.

## UML-01 — Use cases

- Actors: Visitor; Administrator.
- Trigger: Open website.
- Preconditions: Public network available; admin operations need full session.
- Main flow: Browse authorized content and tools; admin manages content, moderation, integrations and backups.
- Alternative: Visitor uses public utilities without account.
- Failure: Protected operations deny anonymous access.
- Traceability: FEAT-001: FR-001 / AC-001, FR-126 / AC-126; FEAT-002: FR-002 / AC-002, FR-091 / AC-091, FR-092 / AC-092, FR-093 / AC-093, FR-094 / AC-094, FR-095 / AC-095, FR-175 / AC-175; FEAT-003: FR-003 / AC-003, FR-096 / AC-096, FR-127 / AC-127; FEAT-035: FR-035 / AC-035, FR-112 / AC-112, FR-113 / AC-113, FR-114 / AC-114, FR-115 / AC-115, FR-116 / AC-116, FR-117 / AC-117, FR-168 / AC-168, FR-169 / AC-169, FR-170 / AC-170, FR-171 / AC-171, FR-172 / AC-172, FR-173 / AC-173, FR-174 / AC-174; FEAT-074: FR-074 / AC-074, FR-130 / AC-130, FR-131 / AC-131.

```plantuml
@startuml
left to right direction
actor Visitor
actor Administrator
rectangle "Personal Digital Ecosystem" {
 usecase "Browse published content" as Browse
 usecase "Search and FAQ" as Search
 usecase "Run local utilities" as Tools
 usecase "Submit guestbook or feedback" as Submit
 usecase "Authenticate with TOTP" as Login
 usecase "Manage content" as Manage
 usecase "Moderate submissions" as Moderate
 usecase "Manage backups" as Backup
}
Visitor --> Browse
Visitor --> Search
Visitor --> Tools
Visitor --> Submit
Administrator --> Login
Administrator --> Manage
Administrator --> Moderate
Administrator --> Backup
@enduml
```

## UML-02 — Authentication and TOTP

- Actors: Admin, Auth service, Better Auth.
- Trigger: Submit credentials.
- Preconditions: Provisioned single admin; no public signup.
- Main flow: Verify credentials; issue restricted challenge; verify TOTP; issue full session; logout revokes session.
- Alternative: Recovery code through verified library flow; consume once.
- Failure: Invalid/expired challenge or bad password denies full session and rate limits.
- Traceability: FEAT-002: FR-002 / AC-002, FR-091 / AC-091, FR-092 / AC-092, FR-093 / AC-093, FR-094 / AC-094, FR-095 / AC-095, FR-175 / AC-175; FEAT-090: FR-090 / AC-090; FEAT-073: FR-073 / AC-073, FR-132 / AC-132.

```mermaid
sequenceDiagram
 actor A as Admin
 participant S as Auth service
 participant B as Better Auth
 A->>S: Credentials
 S->>B: Verify password
 alt Valid
 B-->>S: Restricted TOTP challenge
 S-->>A: Request TOTP
 A->>S: TOTP or approved recovery code
 S->>B: Verify second factor
 alt Valid second factor
 B-->>A: Full session cookie
 A->>S: Logout
 S->>B: Revoke session
 else Invalid or expired
 S-->>A: Deny full session
 end
 else Invalid credentials
 S-->>A: Generic error
 end
```

## UML-03 — Content lifecycle

- Actors: Admin, CMS.
- Trigger: Save or change content state.
- Preconditions: Full session, domain validation.
- Main flow: Save draft; preview without transition; publish after permissions; archive or trash; restore to quarantine proposal.
- Alternative: Schedule P2 if enabled; edit published content with version check.
- Failure: Invalid attributes or stale version retain previous state; restore policy not finalized.
- Traceability: FEAT-003: FR-003 / AC-003, FR-096 / AC-096, FR-127 / AC-127; FEAT-077: FR-077 / AC-077, FR-097 / AC-097, FR-099 / AC-099, FR-101 / AC-101; FEAT-078: FR-078 / AC-078, FR-098 / AC-098; FEAT-079: FR-079 / AC-079, FR-100 / AC-100; FEAT-082: FR-082 / AC-082, FR-102 / AC-102, FR-103 / AC-103; FEAT-083: FR-083 / AC-083, FR-104 / AC-104, FR-178 / AC-178.

```mermaid
stateDiagram-v2
 [*] --> Draft
 Draft --> Draft: Preview or save
 Draft --> Published: Validate and publish
 Draft --> Scheduled: Schedule P2
 Scheduled --> Published: Due and valid
 Scheduled --> Draft: Cancel or invalid
 Published --> Archived: Withdraw
 Archived --> Draft: Reopen draft
 Draft --> Trash: Trash
 Published --> Trash: Trash and withdraw
 Archived --> Trash: Trash
 Scheduled --> Trash: Cancel and trash
 Trash --> Draft: Proposed safe restore

```

## UML-04 — Privacy evaluation

- Actors: Visitor, policy service.
- Trigger: Read content or asset.
- Preconditions: Content lookup by ID/slug.
- Main flow: Require Published, permitted visibility and parent/asset access; discovery requires Public; FAQ always Public.
- Alternative: Admin preview through protected operation.
- Failure: Deny without leaking metadata if access fails.
- Traceability: FEAT-005: FR-005 / AC-005, FR-176 / AC-176, FR-177 / AC-177; FEAT-019: FR-019 / AC-019; FEAT-039: FR-039 / AC-039, FR-122 / AC-122; FEAT-040: FR-040 / AC-040, FR-125 / AC-125, FR-191 / AC-191, FR-192 / AC-192, FR-193 / AC-193, FR-194 / AC-194, FR-195 / AC-195, FR-196 / AC-196, FR-197 / AC-197, FR-198 / AC-198; FEAT-083: FR-083 / AC-083, FR-104 / AC-104, FR-178 / AC-178.

```mermaid
flowchart TD
 A[Visitor request] --> B{Published?}
 B -- No --> X[Deny]
 B -- Yes --> C{Parent and asset allowed?}
 C -- No --> X
 C -- Yes --> D{Public?}
 D -- Yes --> Y[Return allowlisted fields]
 D -- No --> E{Unlisted direct link and not FAQ?}
 E -- Yes --> Y
 E -- No --> X
```

## UML-05 — Upload or external link

- Actors: Admin, CMS, R2.
- Trigger: Add academic file or link.
- Preconditions: Full session; course exists.
- Main flow: Validate exactly one active source (OD-01); reject both; authorized upload to staging, promote and verify final object before attach; or validate URL reference.
- Alternative: Link without file; failed uploads remain pending.
- Failure: Reject invalid type/size/permission; do not expose orphan.
- Traceability: FEAT-004: FR-004 / AC-004, FR-106 / AC-106; FEAT-018: FR-018 / AC-018, FR-107 / AC-107; FEAT-063: FR-063 / AC-063, FR-185 / AC-185; FEAT-054: FR-054 / AC-054.

```mermaid
sequenceDiagram
 actor A as Admin
 participant C as CMS
 participant R as Private R2
 A->>C: Choose source and course
 alt Upload
 C-->>A: Authorized short-lived PUT
 A->>R: Upload bytes
 A->>C: Finalize upload
 C->>R: Promote to separate final key and verify final bytes
 R-->>C: Verification result
 else External link
 A->>C: Submit URL reference
 end
 alt Valid and authorized
 C-->>A: Save draft reference
 else Invalid
 C-->>A: Reject or quarantine
 end
```

## UML-06 — Project and campus domain

- Actors: Admin, domain service.
- Trigger: Manage project/course.
- Preconditions: Full session and referenced parents exist.
- Main flow: Manage domain-specific data under shared content root; associate work with project optionally.
- Alternative: Project may omit repository and demo; course may use link.
- Failure: Reject orphan references and invalid publication.
- Traceability: FEAT-015: FR-015 / AC-015; FEAT-018: FR-018 / AC-018, FR-107 / AC-107; FEAT-062: FR-062 / AC-062, FR-190 / AC-190; FEAT-063: FR-063 / AC-063, FR-185 / AC-185.

```mermaid
classDiagram
 class ContentItem {
  uuid id
  publication_status status
  visibility visibility
 }
 class Project {
  summary
  contribution
 }
 class ProjectVersion
 class College
 class Semester
 class Course
 class AcademicWork
 ContentItem "1" -- "0..1" Project
 ContentItem "1" -- "0..1" Course
 Project "1" -- "0..*" ProjectVersion
 College "1" -- "0..*" Semester
 Semester "1" -- "0..*" Course
 Course "1" -- "0..*" AcademicWork
 Project "0..1" -- "0..*" AcademicWork
```

## UML-07 — GPA browser utility

- Actors: Visitor, local calculator.
- Trigger: Change course or assumption.
- Preconditions: Valid local configuration.
- Main flow: Validate courses; resolve retake per selected rule; weighted calculation; display result; save locally or export.
- Alternative: No eligible credits yields unavailable result; reset requires confirmation proposal.
- Failure: Invalid configuration or storage failure reports error without sending data to server.
- Traceability: FEAT-021: FR-021 / AC-021, FR-108 / AC-108, FR-109 / AC-109, FR-110 / AC-110, FR-111 / AC-111, FR-162 / AC-162, FR-163 / AC-163, FR-164 / AC-164, FR-165 / AC-165, FR-166 / AC-166, FR-167 / AC-167, FR-182 / AC-182.

```mermaid
flowchart TD
 A[Enter semester and course] --> B{Valid credits and weights?}
 B -- No --> X[Show validation error]
 B -- Yes --> C[Apply selected retake rule]
 C --> D{Eligible credits positive?}
 D -- No --> N[Result unavailable]
 D -- Yes --> E[Calculate IPS and IPK]
 E --> F[Display simulation]
 F --> G[Local save or export]
```

## UML-08 — FAQ and global search

- Actors: Visitor, read service.
- Trigger: Enter keyword or open FAQ.
- Preconditions: No account required.
- Main flow: Filter eligible published public records; match question/allowed text; order and paginate; open permitted answer.
- Alternative: Empty search lists eligible FAQ; no matches displays empty state.
- Failure: Private record not returned; query failure shows retry.
- Traceability: FEAT-039: FR-039 / AC-039, FR-122 / AC-122; FEAT-040: FR-040 / AC-040, FR-125 / AC-125, FR-191 / AC-191, FR-192 / AC-192, FR-193 / AC-193, FR-194 / AC-194, FR-195 / AC-195, FR-196 / AC-196, FR-197 / AC-197, FR-198 / AC-198.

```mermaid
sequenceDiagram
 actor V as Visitor
 participant R as Read service
 participant P as Publication policy
 V->>R: Search keyword
 R->>P: Filter Published and Public
 P-->>R: Allowed candidates
 R->>R: Match and sort
 R-->>V: Allowed results or empty state
 V->>R: Open FAQ
 R->>P: Recheck permission
 R-->>V: Answer or not found
```

## UML-09 — Guestbook moderation

- Actors: Visitor, Admin, CMS.
- Trigger: Submit message.
- Preconditions: Valid public input and rate limit.
- Main flow: Store pending private submission; admin reviews; approved and explicitly public published message can be shown.
- Alternative: Reject or trash; feedback separate.
- Failure: Spam or invalid input rejected, contact never displayed.
- Traceability: FEAT-036: FR-036 / AC-036, FR-119 / AC-119, FR-120 / AC-120, FR-181 / AC-181; FEAT-037: FR-037 / AC-037, FR-121 / AC-121; FEAT-068: FR-068 / AC-068, FR-183 / AC-183, FR-184 / AC-184.

```mermaid
flowchart TD
 A[Submit] --> B{Valid and rate allowed?}
 B -- No --> X[Reject]
 B -- Yes --> C[Pending private]
 C --> D[Admin review]
 D --> E{Approve?}
 E -- No --> F[Rejected or trash]
 E -- Yes --> G{Publish and public allowed?}
 G -- Yes --> H[Public message without contact]
 G -- No --> I[Remain nonpublic]
```

## UML-10 — Integration sync

- Actors: Admin, integration service, provider.
- Trigger: Manual sync or authorized scheduled trigger.
- Preconditions: Provider enabled, credentials allowed.
- Main flow: Fetch bounded batch; validate; dedupe; merge per policy; log result.
- Alternative: Manual fallback when provider unavailable.
- Failure: 429 respect Retry-After; auth failure disable retry until corrected.
- Traceability: FEAT-042: FR-042 / AC-042, FR-133 / AC-133, FR-134 / AC-134, FR-135 / AC-135, FR-136 / AC-136, FR-137 / AC-137; FEAT-041: FR-041 / AC-041, FR-148 / AC-148, FR-149 / AC-149, FR-150 / AC-150, FR-151 / AC-151, FR-152 / AC-152; FEAT-046: FR-046 / AC-046, FR-138 / AC-138, FR-139 / AC-139, FR-140 / AC-140, FR-141 / AC-141, FR-142 / AC-142; FEAT-047: FR-047 / AC-047, FR-143 / AC-143, FR-144 / AC-144, FR-145 / AC-145, FR-146 / AC-146, FR-147 / AC-147; FEAT-072: FR-072 / AC-072, FR-180 / AC-180; FEAT-088: FR-088 / AC-088, FR-153 / AC-153, FR-154 / AC-154, FR-155 / AC-155, FR-156 / AC-156, FR-157 / AC-157.

```mermaid
sequenceDiagram
 actor A as Admin
 participant S as Integration service
 participant P as Provider
 A->>S: Request sync
 S->>P: Bounded authorized request
 alt Valid response
 P-->>S: Items
 S->>S: Validate dedupe and merge
 S-->>A: Result and sync timestamp
 else Provider failure
 P-->>S: Error or rate limit
 S-->>A: Preserve manual data; retry status
 end
```

## UML-11 — Compiler execution

- Actors: Visitor, isolated runtime.
- Trigger: Run source code.
- Preconditions: Supported runtime enabled; isolated origin ready.
- Main flow: Validate language and message; execute only in isolated browser context; capture output; stop/reset destroys runtime.
- Alternative: Runtime lazy load; unsupported language unavailable.
- Failure: Timeout, malformed message, crash or denied network terminates or resets.
- Traceability: FEAT-035: FR-035 / AC-035, FR-112 / AC-112, FR-113 / AC-113, FR-114 / AC-114, FR-115 / AC-115, FR-116 / AC-116, FR-117 / AC-117, FR-168 / AC-168, FR-169 / AC-169, FR-170 / AC-170, FR-171 / AC-171, FR-172 / AC-172, FR-173 / AC-173, FR-174 / AC-174; FEAT-070: FR-070 / AC-070.

```mermaid
sequenceDiagram
 actor V as Visitor
 participant E as Main editor
 participant I as Isolated origin
 V->>E: Run code
 E->>I: Validated message with run ID
 I->>I: Execute locally in sandbox/worker
 alt Completes
 I-->>E: Bounded output and run ID
 else Stop or timeout
 E->>I: Terminate worker or destroy iframe
 I-->>E: Reset state
 end
```

## UML-12 — Backup and restore

- Actors: Admin, controlled local tool, isolated environment.
- Trigger: Request backup or restore.
- Preconditions: Full session and owner authorization; local operational credentials.
- Main flow: Consistent DB/media snapshot; encrypted manifest; verify; restore only to isolated resources; verify privacy and promote with approval.
- Alternative: Large jobs performed locally; restore policy approved OD-05.
- Failure: Hash/row/permission failure stops promotion; keep old production.
- Traceability: FEAT-074: FR-074 / AC-074, FR-130 / AC-130, FR-131 / AC-131; FEAT-005: FR-005 / AC-005, FR-176 / AC-176, FR-177 / AC-177.

```mermaid
flowchart TD
 A[Create consistent export] --> B[Encrypt and hash manifest]
 B --> C{Verify integrity?}
 C -- No --> X[Stop and record failure]
 C -- Yes --> D[Restore isolated DB and bucket]
 D --> E{Verify references and privacy?}
 E -- No --> X
 E -- Yes --> J[Reconcile privacy and deletion; hold uncertain content]
 J --> F{Owner approval and fresh auth or authorized operator?}
 F -- No --> G[Keep isolated]
 F -- Yes --> H[Controlled promotion with rollback copy]
```

REV-02 — Setiap content root yang memerlukan subtype memiliki tepat satu subtype sesuai kind pada akhir setiap transaksi, termasuk Draft. Pembuatan atomik; subtype salah, ganda atau gagal menyebabkan rollback. Validasi kelengkapan publikasi terpisah. Record operasional non-content tidak wajib subtype. Trigger/constraint final Pending Technical Verification.

OD-01 (Policy Approved): satu sumber aktif, media_id XOR external_url. Draft boleh belum memiliki sumber, tetapi tidak boleh memiliki keduanya; publikasi memerlukan tepat satu sumber valid. Request dengan kedua sumber ditolak sebagai validation error. Penggantian jenis sumber atomik, hapus referensi sumber lama tanpa menghapus objek yang masih digunakan; periksa provenance, hak distribusi dan verified media.

OD-05 (Policy Approved): restore Trash menjadi Draft dengan visibility sebelumnya; validasi relasi, atribut wajib dan hak distribusi sebelum publikasi ulang manual. Disaster recovery pada environment terisolasi mempertahankan status dan visibility snapshot, menahan distribusi sampai rekonsiliasi privasi/penghapusan dan owner approval; konten meragukan tetap ditahan. Jangan pulihkan sesi lama otomatis. Distribution hold bukan enum Quarantine.

REV-29 — Fresh reauthentication wajib untuk approval dan promotion restore melalui CMS; local operator menggunakan kredensial terpisah dan otorisasi pemilik. Mekanisme aktual Pending Technical Verification.

UML-04: public routes always use public policy; FullAdmin protected operations return independently, including Draft. Partial MFA denied. See revised ALG-010. REV-18/19 — Upload grant hanya untuk staging key. Service menulis final key berbeda; cegah perubahan selama verifikasi/finalize, verifikasi bytes, ukuran, tipe dan hash final object sebelum commit metadata verified. Grant lama tidak dapat menimpa final object. Penggantian membuat objek final baru dan wajib diverifikasi. Commit gagal: objek yatim tidak dapat didistribusikan; cleanup mengikuti OD-04. Conditional write, copy, checksum dan enforcement kredensial R2 Pending Technical Verification.

## Coverage and limitations

12 diagrams cover the requested critical process groups; combined diagrams are intentional. Restore, recovery code handling, upload verification and compiler isolation remain provisional. Formal Activity Diagram notation not supplied; activity flowcharts serve as process diagrams. BL-01/02/05/07/08 partially modeled, not closed.

## Open Decisions

Recovery, trash/restore publication state, scheduling, moderation details, FAQ placement, retake rules and compiler isolation verification remain open.

## References

- Phase03 Approved Baseline FAQ: CONTEXT.md, FEATURES.md, DECISIONS.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md.
- Master Prompt Phase 04 dan TECH_STACK.md v0.1.0.
- Keputusan teknis bersyarat; versi dan kompatibilitas runtime belum diuji.
- DATABASE.md, ARCHITECTURE.md, INFRASTRUCTURE.md.
- https://mermaid.js.org/
- https://plantuml.com/

Reconciliation reference: approved OD-01–05 and targeted remediation prompt, 6 Desember 2026. Version references to v0.1.0 above identify original design sources; use reconciled package for current policy. Documentation Fixed / Policy Approved do not mean implemented or tested.

## Revision History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 5 Desember 2026 | Proposal teknis awal untuk review |
| v0.1.1 | 6 Desember 2026 | REV-01/02/18/19/29, OD-01/05; targeted reconciliation, no runtime tests. |
