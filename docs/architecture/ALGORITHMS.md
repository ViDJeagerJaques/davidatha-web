# ALGORITHMS.md — Personal Digital Ecosystem

## Document Control

| Field | Value |
|---|---|
| Document Name | ALGORITHMS.md |
| Version | v0.1.1 |
| Status | Draft — Pending Final Approval |
| Phase | Phase 04 |
| Owner | David Atha |
| Source | Phase03 Approved Baseline FAQ |
| Last Updated | 6 Desember 2026 |

## Purpose and common rules

MODEL-01–05: deterministic algorithms with testable inputs, no runtime implementation. All fixtures below synthetic and manually specified, not automated test results. Source linkage is candidate mapping by Feature/FR; exact AC coverage pending. Numeric limits outside synthetic examples are not final. GPA local storage and export use versioned browser data; save/reset/load validate schema and handle quota errors. Export contains only visitor-owned simulation; reset clears simulation namespace, not other site preferences. No account, AI or production database write. Weighted average uses decimal arithmetic strategy pending compatibility; display rounding separate. Retake policy and official campus weights require verification.

## ALG-001 — IPS

| Property | Definition |
|---|---|
| Input | Semester courses with credits, configured grade weights, inclusion rule |
| Output | Weighted semester result or unavailable |
| Preconditions and rules | Credits positive, weights finite and configured; missing grades excluded only under chosen policy; round display only |
| Edge cases | Zero credits; pending grades; invalid credits |
| Failure handling | Reject inconsistent config, never coerce unknown grade to zero |
| Complexity | O(n) over eligible inputs |
| Synthetic fixture | 3 SKS×4 + 3×3 + 2×3.5 = 28; 28/8 = 3.5 |

```text
eligible = validated included courses in semester
credits = sum(eligible.credits)
if credits == 0: return unavailable
return sum(credits_i * weight_i) / credits
```

Traceability: FEAT-021: FR-162 / AC-162, FR-108 / AC-108, FR-109 / AC-109.

## ALG-002 — IPK

| Property | Definition |
|---|---|
| Input | All semesters after selected retake rule |
| Output | Cumulative weighted GPA |
| Preconditions and rules | Do not average IPS without weights; use unrounded totals |
| Edge cases | Empty dataset; duplicate course identity |
| Failure handling | Block unknown retake policy when repeats exist |
| Complexity | O(n) over eligible inputs |
| Synthetic fixture | Semester A 28/8; B 14/4; combined 42/12 = 3.5 |

```text
rows = apply_retake_policy(all_valid_rows)
return weighted_average(rows)
```

Traceability: FEAT-021: FR-163 / AC-163, FR-108 / AC-108, FR-109 / AC-109.

## ALG-003 — Target GPA

| Property | Definition |
|---|---|
| Input | Existing quality points Q, credits C, future credits F, target T, configured range |
| Output | Required future mean or infeasible |
| Preconditions and rules | F positive; estimate from rounded IPK must be labeled approximate; no ML |
| Edge cases | Target beyond scale; negative credits; no future credits |
| Failure handling | Reject invalid values, label estimate |
| Complexity | O(1) |
| Synthetic fixture | Q=28 C=8 F=4 T=3.6 => 3.8; T=4 => 5, infeasible if max=4 |

```text
if F <= 0: return unavailable
required = (T*(C+F)-Q)/F
if required > max_weight: return infeasible
if required < min_weight: return already attainable at minimum
return required
```

Traceability: FEAT-021: FR-165 / AC-165.

## ALG-004 — Grade simulation

| Property | Definition |
|---|---|
| Input | Original rows and assumption overrides |
| Output | Simulation result and difference |
| Preconditions and rules | Do not mutate original academic records; visitor browser only |
| Edge cases | Missing original grades; reset; storage disabled |
| Failure handling | Report local persistence failure without server upload |
| Complexity | O(n) over eligible inputs |
| Synthetic fixture | Change 3 SKS weight 3 to 4: 31/8=3.875; delta .375 |

```text
copy rows
apply validated grade overrides
compute IPS/IPK on copy
return scenario, baseline delta
```

Traceability: FEAT-021: FR-164 / AC-164.

## ALG-005 — Retake simulation

| Property | Definition |
|---|---|
| Input | Courses with stable course identity, attempts and explicit retake policy |
| Output | Eligible attempts |
| Preconditions and rules | No official campus rule assumed; configure approved policy; historical attempts retained |
| Edge cases | Equal grade, multiple attempts, changed credits |
| Failure handling | Reject ambiguous course identity or rule |
| Complexity | O(n) over eligible inputs |
| Synthetic fixture | 3-credit attempts 2 then 4: latest-only yields 12/3=4; both yields 18/6=3; illustrative policies only |

```text
group by course identity
if repeats and no policy: return pending_rule
select attempts by configured policy
return selected rows
```

Traceability: FEAT-021: FR-110 / AC-110.

## ALG-006 — FAQ keyword search

| Property | Definition |
|---|---|
| Input | Keyword and permitted FAQ items |
| Output | Ordered questions and answers on open |
| Preconditions and rules | Published + Public only, case-insensitive question keyword; no AI; tie rule provisional |
| Edge cases | No matches; duplicate ranks; whitespace |
| Failure handling | Return empty/error without private snippets |
| Complexity | O(n log n) with sorting |
| Synthetic fixture | Public Q=Kuliah, private Q=Kuliah; search kuliah returns public only |

```text
filter visible FAQs
normalize keyword and question
match substring or all if blank
sort by sort_order then id
return permitted questions
```

Traceability: FEAT-040: FR-040 / AC-040, FR-125 / AC-125, FR-191 / AC-191, FR-192 / AC-192, FR-193 / AC-193, FR-194 / AC-194, FR-195 / AC-195, FR-196 / AC-196, FR-197 / AC-197, FR-198 / AC-198.

## ALG-007 — Global search

| Property | Definition |
|---|---|
| Input | Query, filters, public content candidates |
| Output | Limited public results |
| Preconditions and rules | Search only Published/Public and allowed fields, no private snippets; parameterized query |
| Edge cases | Blank query; withdrawn content; parent hidden |
| Failure handling | Fail closed on authorization lookup error |
| Complexity | Depends on SQL query plan; bounded result |
| Synthetic fixture | Published Public project matches; Unlisted same text excluded |

```text
validate query
apply discovery policy in query
match allowed searchable fields
sort deterministic relevance then id
limit results
```

Traceability: FEAT-039: FR-039 / AC-039, FR-122 / AC-122.

## ALG-008 — Filtering and sorting

| Property | Definition |
|---|---|
| Input | Allowed dataset, filter keys and sort order |
| Output | Filtered deterministic list |
| Preconditions and rules | Allowlist domain keys; apply visibility before filtering; no user SQL fragments |
| Edge cases | Unknown sort key; null values |
| Failure handling | Reject invalid input |
| Complexity | O(n log n) local; DB plan dependent |
| Synthetic fixture | Three rows with one private; sort returns two permitted rows |

```text
validate filter keys and operators
filter allowed rows
sort by selected key with null policy then id
```

Traceability: FEAT-051: FR-051 / AC-051.

## ALG-009 — Pagination

| Property | Definition |
|---|---|
| Input | Authorized ordered query, cursor and bounded page size |
| Output | Page plus next cursor |
| Preconditions and rules | Stable order and id tie-break; recheck visibility every page |
| Edge cases | Deleted cursor row; concurrent changes |
| Failure handling | Reject malformed cursor; avoid leaking total private count |
| Complexity | DB plan dependent |
| Synthetic fixture | IDs 1,2,3 sorted with limit 2 => 1,2 then 3 |

```text
validate cursor and limit
query authorized rows after cursor
fetch limit+1
return first limit and next cursor if extra
```

Traceability: FEAT-051: FR-051 / AC-051; FEAT-039: FR-039 / AC-039, FR-122 / AC-122.

## ALG-010 — Content visibility

| Property | Definition |
|---|---|
| Input | Actor state, content state, visibility, channel, parents/assets |
| Output | Allow or deny |
| Preconditions and rules | Admin requires full valid TOTP session; visitor Published only; Unlisted direct only; FAQ Public only; permission on assets independently |
| Edge cases | Expired session, trash, old signed URL |
| Failure handling | Fail closed; no metadata leakage |
| Complexity | O(depth of references), bounded and cycle safe |
| Synthetic fixture | Published Unlisted direct yes, search no; FAQ Unlisted no; FullAdmin protected Draft read allowed; partial TOTP protected read denied; admin cookie on public Draft route denied |

```text
if protected admin operation:
    require FullAdmin (valid session, completed TOTP), operation permission and domain conditions
    return protected result (or deny), without public filters
# Public route remains public even with admin cookie
if distribution hold or not published or parent denied: deny
if FAQ or discovery: require public
else require public or (unlisted and authorized direct channel)
if asset: require verified final object and distribution permission and asset policy
return allow with public DTO allowlist
```

Traceability: FEAT-005: FR-005 / AC-005, FR-176 / AC-176, FR-177 / AC-177; FEAT-083: FR-083 / AC-083, FR-104 / AC-104, FR-178 / AC-178; FEAT-040: FR-040 / AC-040, FR-125 / AC-125, FR-191 / AC-191, FR-192 / AC-192, FR-193 / AC-193, FR-194 / AC-194, FR-195 / AC-195, FR-196 / AC-196, FR-197 / AC-197, FR-198 / AC-198; FEAT-019: FR-019 / AC-019.

## ALG-011 — Scheduled publishing

| Property | Definition |
|---|---|
| Input | Due scheduled rows, UTC clock and policy |
| Output | Published or retained/error rows |
| Preconditions and rules | P2; bounded authenticated trigger; idempotent claim; validate again; no automatic visibility promotion |
| Edge cases | Duplicate triggers; missed schedule; invalid asset |
| Failure handling | Retry bounded transient failures; report validation issue |
| Complexity | O(n) over eligible inputs |
| Synthetic fixture | Two triggers for same due row publish once |

```text
claim due rows transactionally
for row: recheck state, time, mandatory fields and rights
if valid: set published_at and status
else: retain nonpublic and record error
```

Traceability: FEAT-079: FR-079 / AC-079, FR-100 / AC-100.

## ALG-012 — Slug generation

| Property | Definition |
|---|---|
| Input | Title, domain kind and existing slug namespace |
| Output | Unique URL slug proposal |
| Preconditions and rules | Only for addressable content; unique kind+slug; preserve existing URL unless approved change |
| Edge cases | Unicode-only title; race; renaming |
| Failure handling | Return conflict after bounded retry |
| Complexity | O(length), bounded retries |
| Synthetic fixture | Two titles Project A produce distinct slugs |

```text
normalize title to safe slug
if empty: use generated safe id fragment
reserve candidate with unique constraint
if collision: append deterministic or random suffix and retry bounded
```

Traceability: FEAT-003: FR-003 / AC-003, FR-096 / AC-096, FR-127 / AC-127; FEAT-077: FR-077 / AC-077, FR-097 / AC-097, FR-099 / AC-099, FR-101 / AC-101.

## ALG-013 — Related content

| Property | Definition |
|---|---|
| Input | Current permitted item, explicit relations/tags |
| Output | Permitted related list |
| Preconditions and rules | No inferred personal relationships; use verified links and authorized targets |
| Edge cases | Missing target; no relations |
| Failure handling | Return empty when none; fail closed if policy fails |
| Complexity | O(n) over eligible inputs |
| Synthetic fixture | A linked to public B and private C => B only |

```text
fetch explicit relation and shared tags
filter discovery policy
exclude self and duplicates
rank explicit relation before shared tag
limit
```

Traceability: FEAT-015: FR-015 / AC-015; FEAT-038: FR-038 / AC-038.

## ALG-014 — Knowledge Graph

| Property | Definition |
|---|---|
| Input | Permitted nodes and actual relation edges |
| Output | Graph of authorized nodes/edges |
| Preconditions and rules | No private count or edge leak; only relationships from actual source |
| Edge cases | Cycles valid in graph; disconnected nodes |
| Failure handling | Bound graph size; no invented connections |
| Complexity | O(V+E) |
| Synthetic fixture | A public, B private, A-B edge => A only |

```text
nodes = visible public items
for edge in explicit relations: include only if both endpoints in nodes
return nodes and edges
```

Traceability: FEAT-038: FR-038 / AC-038; FEAT-033: FR-033 / AC-033.

## ALG-015 — Integration deduplication

| Property | Definition |
|---|---|
| Input | Validated provider records and source identities |
| Output | Insert/update/no-change counts |
| Preconditions and rules | Unique provider/type/external ID; preserve manual data; merge policy pending |
| Edge cases | Duplicate payload; missing external ID; conflicting manual edit |
| Failure handling | Skip invalid record and report, do not mark whole sync successful |
| Complexity | O(n) plus indexed lookups |
| Synthetic fixture | Same provider/type/id twice => one logical record |

```text
normalize provider identity
validate record
upsert using unique key inside batch transaction
update allowed provider fields only
record success timestamp after commit
```

Traceability: FEAT-042: FR-042 / AC-042, FR-133 / AC-133, FR-134 / AC-134, FR-135 / AC-135, FR-136 / AC-136, FR-137 / AC-137; FEAT-046: FR-046 / AC-046, FR-138 / AC-138, FR-139 / AC-139, FR-140 / AC-140, FR-141 / AC-141, FR-142 / AC-142; FEAT-047: FR-047 / AC-047, FR-143 / AC-143, FR-144 / AC-144, FR-145 / AC-145, FR-146 / AC-146, FR-147 / AC-147; FEAT-072: FR-072 / AC-072, FR-180 / AC-180.

## ALG-016 — Integration retry

| Property | Definition |
|---|---|
| Input | Provider error, attempt count, retry-after |
| Output | Retry schedule or terminal state |
| Preconditions and rules | Bound retry and concurrency; respect provider limits; no retry on revoked credentials |
| Edge cases | Missing retry-after; quota unavailable |
| Failure handling | No infinite retries; no persistent in-process timer |
| Complexity | O(1) per failure |
| Synthetic fixture | 401 => no retry; 429 => defer per provider instruction |

```text
if unauthorized: stop and require reconnect
if rate_limited: honor retry_after if valid
if transient and attempts below configured limit: schedule backoff with jitter
else: record failure and preserve fallback
```

Traceability: FEAT-072: FR-072 / AC-072, FR-180 / AC-180; FEAT-042: FR-042 / AC-042, FR-133 / AC-133, FR-134 / AC-134, FR-135 / AC-135, FR-136 / AC-136, FR-137 / AC-137.

## ALG-017 — Website statistics

| Property | Definition |
|---|---|
| Input | Authorized public items, aggregate metric definition, time range |
| Output | Actual public counts |
| Preconditions and rules | Exclude private/unlisted, no invented counts; admin analytics separate |
| Edge cases | No data vs unavailable source; private state transition |
| Failure handling | Show unavailable on query error, not zero |
| Complexity | O(n) over eligible inputs |
| Synthetic fixture | 3 public, 2 private => 3 |

```text
validate metric and period
query eligible records
aggregate allowed values
return count and observed time
```

Traceability: FEAT-034: FR-034 / AC-034, FR-129 / AC-129; FEAT-071: FR-071 / AC-071.

## ALG-018 — Compiler execution lifecycle

| Property | Definition |
|---|---|
| Input | Language, source, stdin, enabled runtime |
| Output | Bounded output, status and error |
| Preconditions and rules | No backend execution; isolated origin, sandbox, exact message validation; timeout proposed and configurable; worker is not sole boundary |
| Edge cases | Infinite loop; crash; stale message; network request |
| Failure handling | Terminate/reset and reject stale message; block release if isolation fails |
| Complexity | Runtime dependent; no hard memory guarantee |
| Synthetic fixture | Run ID 2 cannot accept output from run ID 1 |

```text
validate language and source limits
create isolated run context and run_id
start local runtime
accept matching bounded output only
on stop/timeout: terminate worker or destroy iframe
reset execution state
```

Traceability: FEAT-035: FR-035 / AC-035, FR-112 / AC-112, FR-113 / AC-113, FR-114 / AC-114, FR-115 / AC-115, FR-116 / AC-116, FR-117 / AC-117, FR-168 / AC-168, FR-169 / AC-169, FR-170 / AC-170, FR-171 / AC-171, FR-172 / AC-172, FR-173 / AC-173, FR-174 / AC-174; FEAT-070: FR-070 / AC-070.

## ALG-019 — Backup integrity

| Property | Definition |
|---|---|
| Input | Consistent DB export, object snapshot and manifest |
| Output | Verified or invalid backup |
| Preconditions and rules | Encrypt sensitive backup; manifest version and hashes; separate backup destination; no secret logs |
| Edge cases | Missing asset; mismatched hash; interrupted export |
| Failure handling | Record failed and keep prior verified backup |
| Complexity | O(total bytes) |
| Synthetic fixture | Manifest expects two files, one missing => invalid |

```text
capture consistent data and object inventory
for each file: compute SHA-256 and length
create manifest and protect integrity with authenticated encryption/signature
verify each expected file and required reference
return verified only if complete
```

Traceability: FEAT-074: FR-074 / AC-074, FR-130 / AC-130, FR-131 / AC-131.

## ALG-020 — Restore validation

| Property | Definition |
|---|---|
| Input | Verified backup, target environment and owner approval |
| Output | Isolated restore report and promotion eligibility |
| Preconditions and rules | No automatic production overwrite; protect visibility; OD-05 distribution hold until privacy reconciliation and approval |
| Edge cases | Schema mismatch; missing objects; privacy regression |
| Failure handling | Keep production unchanged; report failure |
| Complexity | O(total data and checks) |
| Synthetic fixture | Restored private transcript reachable by visitor => promotion blocked |

```text
verify manifest and compatible schema
restore to isolated DB and bucket
check FK references, counts, hashes, auth access and privacy
retain snapshot status/visibility; never automatically restore old sessions
reconcile post-snapshot privacy changes/deletions; hold uncertain content
if any failure: block promotion
if owner approved and required reauthentication complete: controlled promotion with rollback copy
else keep distribution hold
```

Traceability: FEAT-074: FR-074 / AC-074, FR-130 / AC-130, FR-131 / AC-131; FEAT-005: FR-005 / AC-005, FR-176 / AC-176, FR-177 / AC-177.

## GPA local persistence and export

Proposed versioned data object includes semesters, course identity, credits, grade assumptions, weight configuration and selected retake policy. Validate on load; reject incompatible data without changing existing state. LocalStorage or IndexedDB chosen after volume test. Export structured data and human-readable result as supported by baseline; exact format pending. Test: save synthetic fixture 28/8, reload returns 3.5; reset removes only calculator records. No official campus rules asserted.

OD-05: OD-05 (Policy Approved): restore Trash menjadi Draft dengan visibility sebelumnya; validasi relasi, atribut wajib dan hak distribusi sebelum publikasi ulang manual. Disaster recovery pada environment terisolasi mempertahankan status dan visibility snapshot, menahan distribusi sampai rekonsiliasi privasi/penghapusan dan owner approval; konten meragukan tetap ditahan. Jangan pulihkan sesi lama otomatis. Distribution hold bukan enum Quarantine.

Local persistence/export traceability: FR-111/AC-111, FR-167/AC-167; grade weight configuration FR-166/AC-166. OD-02 (Policy Approved): hanya atribut milik provider boleh diperbarui otomatis; kontribusi, ulasan dan perubahan administrator dipertahankan. Gunakan stable external identity, bukan judul; konflik ambigu direview admin. Sync tidak mengubah publication status atau visibility dan kegagalan tidak menghapus data manual. API berbayar perlu persetujuan. Detail matrix dan schema sebelum implementasi integrasi.

Backup integrity: retain three verified snapshots; do not remove valid backup until replacement verified (OD-04).

## Flowchart cross-reference

UML-04, UML-07, UML-09 and UML-12 describe critical algorithm flows; no duplicate diagrams. BL-07 remains open for academic rule verification, BL-08 for compiler and FAQ behavior, BL-02 for restore drill. No algorithm executed as application code.

## Open Decisions

Official grade weights, retake rules, rounding, export formats, FAQ tie order, slug change policy, query limits, retry limits, scheduling precision, compiler resource limits and backup schedule/RPO/RTO pending; retention approved OD-04.

## References

- Phase03 Approved Baseline FAQ: CONTEXT.md, FEATURES.md, DECISIONS.md, ROADMAP.md, SITEMAP.md, CONTENT.md, CONTENT_MODEL.md, PRD.md.
- Master Prompt Phase 04 dan TECH_STACK.md v0.1.0.
- Keputusan teknis bersyarat; versi dan kompatibilitas runtime belum diuji.
- UML.md, DATABASE.md, ARCHITECTURE.md.

Reconciliation reference: approved OD-01–05 and targeted remediation prompt, 6 Desember 2026. Version references to v0.1.0 above identify original design sources; use reconciled package for current policy. Documentation Fixed / Policy Approved do not mean implemented or tested.

## Revision History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 5 Desember 2026 | Proposal teknis awal untuk review |
| v0.1.1 | 6 Desember 2026 | REV-01, REV-06 (GPA), OD-02/04/05, REV-29; targeted reconciliation, no runtime tests. |
