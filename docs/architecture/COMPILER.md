# Online Compiler Architecture

## 1. Document Control

| Field | Value |
|---|---|
| Document Name | COMPILER.md |
| Version | v0.1.1 |
| Status | Draft — Pending Final Approval |
| Phase | Phase 04 |
| Owner | David Atha |
| Source Baseline | Phase03 Approved Baseline FAQ |
| Last Updated | 6 Desember 2026 |

## 2. Purpose and scope

Online Compiler adalah tool publik P2 pada ROUTE-028 `/website/compiler`, tanpa akun. FEAT-035 mencakup editor, pilihan bahasa, input, Run, Stop, output/error, Reset, download, penyimpanan lokal dan contoh kode. FEAT-070 mengatur konfigurasi dan contoh melalui administrator (ROUTE-055 `/admin/compiler`). CMP-01 menetapkan browser execution terlebih dahulu; CMP-02 menetapkan kandidat awal HTML/CSS/JavaScript/Python/SQL; CMP-03 dan SEC-07 mewajibkan isolasi runtime dari aplikasi utama dan sesi admin. Tidak ada server-side execution endpoint, database latihan di PostgreSQL produksi, atau fitur AI. Tidak semua bahasa harus dirilis bersamaan. Tidak ada runtime yang dinyatakan lolos uji keamanan pada tahap dokumentasi.

## 3. Language capability matrix

| Language | Candidate runtime | Input / output | Stop and isolation | Status |
|---|---|---|---|---|
| HTML | sandboxed preview iframe | markup -> rendered document | destroy frame; no script for HTML-only mode | Conditional |
| CSS | sandboxed preview iframe | CSS + controlled markup -> visual preview | destroy frame; block external loads | Conditional |
| JavaScript | disposable worker within isolated runtime origin | explicit stdin adapter / console and errors | terminate worker; separate origin and CSP required | Conditional |
| Python | Pyodide WebAssembly in disposable worker | stdin adapter / stdout/stderr | terminate worker; no arbitrary package/network access | Conditional |
| SQL | SQL.js in-memory SQLite exercise DB in disposable worker | SQL text -> bounded rows/errors | terminate worker, discard database; no production connector | Conditional |
| C | none selected | N/A | no backend fallback | Deferred |
| C++ | none selected | N/A | no backend fallback | Deferred |
| Java | none selected | N/A | no backend fallback | Deferred |
| PHP | none selected | N/A | no backend fallback | Deferred |

HTML and CSS rendered rather than compiled. JavaScript executes in browser runtime. Python and SQL libraries are conditional candidates, not installed dependencies. No language offered to visitors until its compatibility, limits and isolation gates pass. Exact supported browser versions, input semantics and package subsets Pending Verification.

## 4. Architecture and trust boundaries

```mermaid
flowchart LR
  subgraph Main[Main application origin]
    E[Public editor and local project state]
    C[Controller and message validator]
    E --> C
    A[Protected CMS configuration]
    DB[(PostgreSQL)]
    A --> DB
  end
  subgraph Sandbox[Separate untrusted execution boundary]
    B[Minimal runtime bootstrap]
    W[Disposable JS / Python / SQL worker]
    P[Restricted HTML CSS preview]
    B --> W
    B --> P
  end
  C -->|Validated run request| B
  B -->|Bounded result| C
```

No route from untrusted execution boundary to main DB, private R2, credentials, session, main-origin DOM or local storage. Diagram describes logical boundaries, not proof that a browser enforces every restriction. Separate static runtime origin is recommended (candidate separate site or dedicated subdomain, exact DNS/hosting Pending Verification); a subdomain alone is not a sufficient cookie/CSRF boundary. Use host-only secure main session cookies, no shared domain cookies, restrictive origin checking and no permissive credentialed CORS. Runtime origin contains no authentication endpoints, environment secrets, shared storage, service worker with broad access, or privileged network client. Development/Preview/Production use separate origin allowlists and test data; never embed production admin sessions in preview runtime. Runtime hosted as static assets only, no additional paid service unless approved.

### 4.1 Frame and worker boundary

Parent embeds isolated runner in sandboxed iframe with minimum flags; no forms, popups, top navigation, downloads or same-origin privilege unless justified by documented runtime requirement and separate origin test. Preferred HTML/CSS preview uses opaque-origin nested sandbox without scripts. For JS/Python/SQL, use disposable worker under isolated runner, not worker in main application origin. Worker alone is not a security boundary. If runtime needs `allow-same-origin` for assets/workers, combine only with genuinely separate origin, never an iframe sharing main site origin; test runner cannot remove its own sandbox or read parent. Untrusted program must not run in trusted broker window; only in disposable worker or restricted preview document. No `eval` or dynamic user code on main origin.

### 4.2 Network restrictions and CSP

Main site policy proposes strict script sources/nonces, `object-src 'none'`, restrictive `base-uri`, `frame-ancestors`, and `frame-src` only to approved runtime origin. Exact CSP compatible with Next.js Pending Verification. Runtime uses separate strict policy: deny default network; explicitly allow only required pinned runtime assets, scripts and worker sources; block forms, arbitrary connect, images, media, navigation where possible. HTML/CSS preview policy denies external resources (including CSS url/import), scripts and forms, blocks base URLs and navigation; sanitize content for dangerous elements/attributes and never insert into parent DOM. Browser limitations mean CSP is not a complete network isolation guarantee, especially navigation and resource loading edge cases. Test browser egress including WebSocket, fetch, imports, nested frames and URL-bearing CSS. Runtime assets bundled or preloaded from trusted static origin before untrusted execution where possible; execution worker policy should deny arbitrary network after initialization. Pyodide/WASM may require specific CSP allowances such as wasm-unsafe-eval, only on isolated runtime after verification. Never relax main origin policy for compiler. If a candidate cannot enforce the required isolation, defer it. Use cross-origin resource headers only as necessary; no cross-origin isolation requirement assumed for all WASM builds.

### 4.3 Cross-origin message protocol (proposal)

| Message | Direction | Fields |
|---|---|---|
| READY | runner -> parent | protocolVersion, sessionNonce |
| RUN | parent -> runner | runId, language, source, stdin, approved limits |
| OUTPUT | runner -> parent | runId, sequence, stream, text |
| RESULT | runner -> parent | runId, status, elapsedMs |
| ERROR | runner -> parent | runId, sanitized category, text |
| STOP | parent -> runner | runId |
| RESET | parent -> runner | runId or sessionNonce |

Validate schema, direction, run state, nonce, runId, source window, exact origin when nonopaque, length and frequency. Never accept arbitrary HTML, script, URLs or commands from runtime to parent. For opaque sandbox `event.origin` is null; bind to the exact iframe source and unguessable per-session channel/nonce; use dedicated MessageChannel after constrained handshake if supported; wildcard targetOrigin only when opaque origin requires it and never send sensitive data. For nonopaque runner use exact targetOrigin. Source validation alone does not make untrusted output safe: render text as text, not HTML. Reject late/stale run IDs, invalid sequence, unknown message type, oversized result and malformed payload. Stop/timeout invalidates the run before cleanup so queued messages cannot overwrite next result. Message quotas and nonce mechanism Pending Verification.

## 5. Editor and browser-local persistence

Monaco Editor candidate; fallback plain text editor if bundle, accessibility or mobile performance unsuitable. Load heavy editor/runtime only when tool opened and language selected; navigation to other pages must not load Pyodide/SQL.js. Maintain language, source, input, output state locally. Code examples are authorized static text loaded via public policy; no execution on load. `compiler_configurations` and `code_examples` use root content_items with matching kind and PK/FK id; admin writes through protected CMS. `language_name`, `enabled`, `resource_limits` and `source_code` follow proposed dictionary; numeric resource policies and domain validation not final. Admin can inspect Draft config via protected read, but public runner receives only permitted enabled settings. No visitor source or stdin in these tables, analytics or logs. No P0 dependence on compiler tables.

| Operation | Behavior |
|---|---|
| Select language | Only enabled, verified runtimes; keep independent draft state where supported |
| Edit | Text only, no auto-execution |
| Example | Load authorized example text; replacement confirmation policy pending |
| Save local | Versioned browser storage scoped to compiler; no account or server write; storage failure surfaced |
| Load local | Validate format, language and size; don't auto-run saved code |
| Download | Generate local Blob with sanitized filename and extension; exact source, not execution output unless separate approved need |
| Reset | Stop active run, clear execution state and restore initial code according to approved UX; confirmation pending |

Browser storage may be unavailable or cleared. Do not promise cross-device sync. Local source may be sensitive; avoid persisting stdin by default as proposal, warn that browser storage is not encryption. No automatic collection of code. PWA cache only approved static runtime assets, no admin/private data or run output. Storage migration/versioning strategy Pending Verification.

## 6. Execution lifecycle (ALG-018 / UML-11)

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Loading: select enabled runtime
  Loading --> Ready: initialized
  Loading --> Failed: load failure
  Ready --> Running: run valid input
  Running --> Completed: result
  Running --> Failed: syntax/runtime error
  Running --> Terminated: stop or timeout
  Completed --> Ready: next run
  Failed --> Idle: recover
  Terminated --> Idle: dispose context
  Ready --> Idle: reset
```

1. Validate enabled language, source and stdin size, approved runtime version and environment. Refuse unsupported runtime rather than falling back to server execution.
2. Lazy-load pinned assets with integrity/version controls where supported; show progress and recover on missing assets. Create isolated context and fresh runId. SQL database starts empty or approved synthetic exercise dataset; never production.
3. Send validated RUN message. Start parent watchdog and runner-level resource monitoring. Capture bounded stdout/stderr or result rows. No output HTML insertion into parent.
4. On completion, show output/status. On syntax error, report parser error without exposing internals. On runtime error, keep safe message and allow reset. On timeout or Stop, invalidate runId and terminate worker or destroy iframe; if browser becomes unresponsive, recovery may require tab reload.
5. Cleanup worker, frame, object URLs, listeners and runtime state; no persistent backend session. Reset discards exercise DB unless future explicitly approved local persistence mode. Code remains local as specified by UX, not a production backup.

### 6.1 Input/output semantics

JS: explicit stdin adapter contract Pending Verification; map bounded console output and thrown errors to text. No main DOM API; DOM examples use separately gated preview mode only if supported by baseline runtime review. Python: map standard streams via Pyodide supported interface; synchronous input behavior and interruption compatibility Pending Verification. SQL: execute against fresh in-memory SQLite; return bounded column names/rows, error category; document SQLite dialect differences from PostgreSQL. SQL statements operate only on exercise DB. HTML/CSS: stdin not applicable; output visual preview plus parse/render diagnostics where available; do not promise standardized compiler errors for markup/styles. Run is explicit user action; no auto-run from downloaded/imported code.

## 7. Resource management and cost

| Resource | Proposed enforcement | Limitation / status |
|---|---|---|
| Source and stdin | length/byte checks before run | numeric bounds Pending Verification |
| Concurrent runs | one active run per editor context | implementation test required |
| Time | parent watchdog plus terminate worker/destroy frame | scheduling/throttling/unresponsive browser means no absolute hard wall-clock guarantee |
| Output | cap message size/count, accumulated text, result rows | numeric thresholds pending; truncation clearly indicated |
| Memory | conservative dataset limits, lazy load, dispose worker | no portable hard memory limit; browser may terminate tab |
| Runtime assets | pinned versions, lazy load, cache only public assets | bundle sizes, transfer quota, offline behavior Pending Verification |
| SQL | bound output and exercise data, disposable context | complex query may consume memory before stop |
| Python packages | allowlisted bundled packages only | arbitrary pip/network access not approved; compatibility pending |

Target infrastructure Rp0 within quotas; browser execution avoids server compute per run but not asset transfer/hosting costs. Verify runtime downloads and R2/Vercel quotas before release; no new paid service or remote execution fallback without approval. Runtime origin availability/cost and DNS proposal Pending Verification. Browsers with low memory or unsupported WASM receive graceful unsupported message; HTML/CSS availability independent where safe.

## 8. Synthetic examples and expected results

| Fixture | Source / input | Expected |
|---|---|---|
| HTML | `<p>Hello</p>` | sandbox displays Hello |
| CSS | `p { color: red; }` with controlled paragraph | paragraph styled in preview only |
| JS | `console.log(2 + 3)` | stdout 5 |
| Python | `print(2 + 3)` | stdout 5 |
| SQL | `SELECT 2 + 3 AS result;` | one row result=5 |
| Syntax error | `print(` in Python | syntax error, no crash of main UI |
| Runtime error | `1/0` in Python | runtime error category |
| Timeout | synthetic infinite loop in isolated test context | stop/terminate or mark unsupported if browser cannot recover safely |
| Stale output | output for old runId | ignored |

Fixtures are proposed tests, not executed results or personal content. Test stdin with deterministic language-specific adapter after runtime verification. No example accesses external network or owner data.

## 9. Threat model and security tests

| Risk | Scenario / impact | Likelihood (design estimate) | Control | Verification / residual risk |
|---|---|---|---|---|
| CMP-R01 | user code reads parent DOM or session; high | medium | isolated origin, sandbox, host-only cookies, no credentials in messages | attempt parent/storage access; residual browser vulnerabilities |
| CMP-R02 | network exfiltration or authenticated main-site request; high | medium | strict runtime CSP, no permissive CORS, origin/CSRF checks, network deny | test fetch/image/CSS/import/navigation and credentials; residual browser differences; block unsafe runtime |
| CMP-R03 | infinite loop or memory exhaustion; high | high | disposable worker, watchdog, size/output limits | stop and recovery fixtures; no hard memory guarantee |
| CMP-R04 | forged or stale postMessage; high | medium | schema, origin/source, nonce, runId, sequence and bounds | wrong origin/source, old run, oversized payload denied |
| CMP-R05 | HTML output XSS in parent; high | medium | text output, opaque preview, no raw HTML insertion | malicious output displayed literally, preview unable to escape |
| CMP-R06 | SQL reads production; high | low if design implemented | SQL.js local in-memory DB, no credentials/connectors | verify runtime bundles/env and network; no production table access |
| CMP-R07 | dependency or WASM compromise; high | medium | pinned assets, provenance, security update review | verify hashes, advisories, dependency license; residual supply chain risk |
| CMP-R08 | private code persisted or leaked in telemetry; medium | medium | browser-local only, no code/stdin logging, reset controls | inspect network/storage/logs; residual shared device risk |
| CMP-R09 | runtime unavailable / data transfer costs; medium | medium | lazy load, usage monitoring, disable language | simulate asset failure and quota exhaustion; residual service limits |

Release gates: each language passes sandbox/egress/session isolation, stale message and resource recovery tests on supported browsers; no backend execution route exists; public config excludes nonpublic roots; full administrator required for management; no real user code in logs; deployment environments isolated; asset cost and compatibility verified; unresolved high-impact failure blocks affected language, not main website. Testing has not occurred. Main P0 release not blocked by deferred P2 compiler except shared security boundaries must remain intact.

## 10. Traceability

| Requirement | Design evidence | Verification |
|---|---|---|
| FR-035 / AC-035 (capability) | sections 3–8 | child operations and tests, not atomic coverage |
| FR-112 / AC-112 | successful run | deterministic fixtures |
| FR-113 / AC-113 | syntax error | invalid source |
| FR-114 / AC-114 | runtime error | exception fixture |
| FR-115 / AC-115 | timeout | watchdog + cleanup |
| FR-116 / AC-116 | Stop | terminate and ignore old messages |
| FR-117 / AC-117 | isolation | CMP-R01–07 negative tests |
| FR-168 / AC-168 | editor | edit text without execute |
| FR-169 / AC-169 | language select | only enabled verified choices |
| FR-170 / AC-170 | input | adapter-specific test |
| FR-171 / AC-171 | reset | clear run state; policy pending |
| FR-172 / AC-172 | download | byte-equivalent source |
| FR-173 / AC-173 | local save | reload same browser, no network write |
| FR-174 / AC-174 | examples | authorized text, no auto-run |
| FR-070 / AC-070 | protected management | full admin sees Draft; visitor only permitted config |

CMP-01–03, SEC-07/08, TECH-10, ARCH-06/08, DB-06, DEC-019/028. MOD-038/039, ROUTE-028/055, FEAT-035/070. UML-11 and ALG-018 preserved; worker isolation clarified as layered boundary. Coverage Partially Covered pending runtime tests; BL-08 remains open. API.md browser-local functions only, no server-side run endpoint.

REV-21 — Trusted editor pada main origin menyimpan source dan preferences secara browser-local serta menangani save/load/export/reset. Runtime terisolasi hanya menerima source/stdin sementara, menghasilkan output dan execution state, menggunakan disposable worker serta pesan lintas origin tervalidasi. Runtime tidak dapat membaca editor storage, sesi, DOM utama atau database produksi. Namespace bukan security boundary. OD-04: data lokal bertahan sampai reset atau browser menghapusnya.

REV-28 Phase 05/P2: define handshake binding dedicated channel to runtime instance, session nonce, source and origin validation, runId; reject stale/prior-runtime messages. Opaque-origin behavior and CSP must be verified before release. No test run.

## 11. Open decisions and pending verification

Owner: exact language release subset and future C/C++/Java/PHP priority; reset confirmation; persistence UX (retention approved OD-04); budget approval if separate origin has cost. Technical: isolated site/domain and DNS/cookie/CORS design, CSP per runtime and preview, WASM asset hosting, stdin interfaces, stop behavior, mobile browser support, numeric input/output/time limits, resource_limits schema, runtime versions and licenses, dependency vulnerability review. Do not infer compiler supports arbitrary libraries or hard memory isolation. No DNS changes, implementation, installation or benchmark performed.

## 12. References

- Approved Baseline FAQ: PRD.md, FEATURES.md, SITEMAP.md, DECISIONS.md, CONTENT_MODEL.md.
- TECH_STACK.md, ARCHITECTURE.md, INFRASTRUCTURE.md, DATABASE.md, DATA_DICTIONARY.md, UML.md, ALGORITHMS.md, API.md v0.1.0.
- Verification targets (not newly checked): https://microsoft.github.io/monaco-editor/ ; https://pyodide.org/ ; https://sql.js.org/ ; https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage ; https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe ; https://owasp.org/ .

Reconciliation reference: approved OD-01–05 and targeted remediation prompt, 6 Desember 2026. Version references to v0.1.0 above identify original design sources; use reconciled package for current policy. Documentation Fixed / Policy Approved do not mean implemented or tested.

## 13. Revision History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-05 | Initial browser-runtime architecture, threat model and per-language gates. |
| v0.1.1 | 6 Desember 2026 | REV-21/28, OD-04; targeted reconciliation, no runtime tests. |
