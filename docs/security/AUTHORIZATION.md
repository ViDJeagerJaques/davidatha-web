# Authentication and Authorization

## 1. Document Control

| Field | Value |
|---|---|
| Document Name | AUTHORIZATION.md |
| Version | v0.1.2 |
| Status | Draft — Pending Final Approval |
| Phase | Phase 04 |
| Owner | David Atha |
| Source Baseline | Phase03 Approved Baseline FAQ |
| Last Updated | 6 Desember 2026 |

## 2. Purpose and scope

Dokumen menetapkan batas akses Personal Digital Ecosystem, dengan administrator tunggal dan pengunjung tanpa akun (SEC-01). Authentication membuktikan identitas dan penyelesaian faktor autentikasi; authorization memutuskan apakah operasi dan resource diizinkan. Better Auth adalah kandidat inti yang diterima bersyarat; konfigurasi, skema fisik dan format sesi Pending Verification. Tidak ada multi-role RBAC atau registrasi publik. Seluruh kontrol Planned dan seluruh test Not Run.

## 3. Actors and session states

| Actor/state | Definition | Access |
|---|---|---|
| Public Visitor | Tidak memiliki sesi administrator penuh | Operasi publik saja |
| Authenticated Administrator / FullAdmin | Identitas pemilik yang sah, TOTP selesai, sesi valid dan tidak dicabut | Operasi terlindungi sesuai domain dan kondisi |
| Unauthenticated Admin Request | Akses route/action admin tanpa sesi | Deny; arahkan login pada UI, 401 pada handler |
| Pending TOTP Challenge | Password valid tetapi faktor kedua belum selesai | Challenge verification atau cancel; tidak boleh membaca data admin |
| Expired Session | Sesi melampaui expiry atau dicabut | Deny; autentikasi ulang |
| Invalid 2FA Challenge | Challenge invalid, replayed, expired atau salah | Deny; tidak menghasilkan sesi penuh |

State tersebut adalah model logis, bukan kolom baru pada skema autentikasi. Identitas administrator berasal dari provider server dan provisioning yang diotorisasi; tidak berasal dari parameter request. Pengunjung tidak memperoleh role administrator melalui perubahan cookie, query atau client state.

## 4. Provisioning, login and TOTP

Provisioning P0 diusulkan melalui proses lokal terkendali pada environment tujuan, tanpa endpoint registrasi publik. Buat satu identitas administrator, gunakan credential unik, lakukan enrollment authenticator melalui bootstrap terbatas, konfirmasi kode TOTP dan simpan recovery codes secara aman di luar aplikasi. Bootstrap tidak mengizinkan CMS sampai enrollment sah; nonaktifkan jalur provisioning setelah selesai. Mekanisme provider yang tepat, proteksi bootstrap dan enforcement satu identitas wajib diverifikasi. Dev/Preview memakai identitas sintetis, auth secret, database dan cookie scope terpisah.

```mermaid
stateDiagram-v2
    [*] --> Anonymous
    Anonymous --> Challenge: Valid password
    Anonymous --> Anonymous: Invalid password
    Challenge --> FullAdmin: Valid second factor
    Challenge --> Anonymous: Cancel or expiry
    Challenge --> Challenge: Invalid code within allowed attempts
    FullAdmin --> Anonymous: Logout or revocation or expiry
```

OP-010 menerima identifier dan password, memberi error generik bila salah, atau memulai challenge. OP-011 memvalidasi challenge, expiry, attempt limit dan faktor kedua menggunakan provider; setelah faktor valid, terbitkan sesi penuh baru, bukan menaikkan kepercayaan pada klaim client. Challenge tidak boleh dipakai ulang. OP-013 mengevaluasi sesi pada server. OP-012 mencabut sesi server dan membersihkan cookie; clear cookie saja tidak cukup. Jika revocation gagal, jangan melaporkan logout server sukses. Mekanisme replay protection dan race handling Pending Verification. Trusted-device bypass tidak menjadi default usulan; perubahan yang melemahkan SEC-02 memerlukan keputusan pemilik.

## 5. Password, recovery and account lifecycle

- Password diproses provider menggunakan hashing yang didukung; tidak disimpan plaintext atau dicatat. Kebijakan panjang, breached-password check dan parameter hashing Pending Verification. Hindari password default produksi.
- OP-014: perubahan password melalui FullAdmin, reauthentication dan current password sesuai kontrak API. Usulan: revoke sesi lain dan autentikasi ulang setelah perubahan; detail sesi aktif Pending Owner Decision. FR-175 masih Proposed Requirement Detail.
- OP-015: enrollment atau rotasi TOTP memerlukan bootstrap terbatas atau FullAdmin dengan reauthentication. Tidak mengizinkan penggantian faktor hanya karena password diketahui.
- Recovery codes adalah faktor pemulihan utama sekali pakai sesuai OD-03; mekanisme provider menunggu Technical Verification. Tampilkan satu kali melalui provider, simpan salinan pengguna offline; penyimpanan server harus dilindungi sesuai mekanisme provider. Konsumsi atomik dan replay rejection wajib diuji. Tidak log kode atau seed.
- Bila semua faktor hilang, akun masuk kondisi recovery terkendali. Verifikasi kepemilikan melalui prosedur operator yang disetujui, revoke sesi lama, re-enroll authenticator dan baru berikan FullAdmin setelah faktor kedua tervalidasi. Email reset saja tidak memberi akses admin. Recovery policy approved OD-03; actual mechanism Pending Technical Verification; jangan mengaktifkan jalur fallback tidak aman.

## 6. Session and cookie security

| Control | Proposal / condition |
|---|---|
| Session issuance | Setelah TOTP valid, rotate identifier untuk mencegah fixation |
| Expiry | Absolute expiry dan inactivity policy ditetapkan setelah review; tidak mengarang angka |
| Revocation | Server-side pada logout, compromise dan pergantian credential sesuai policy |
| Validation | Identitas tunggal, expiry, revocation dan MFA completion pada setiap protected operation |
| Cookie | HttpOnly, Secure pada HTTPS, SameSite sesuai auth flow, host-only tanpa Domain wildcard; prefix __Host- kandidat |
| Challenge cookie | Scope dan lifetime terbatas, tidak dianggap full session |
| Caching | Tidak menyimpan sesi/DTO admin dalam shared cache; hindari stale authorization setelah revoke |
| Rate limit | Login, TOTP, recovery dan sensitive actions; distributed state; batas angka Pending Verification |
| CSRF | Origin check dan mekanisme framework/provider; mutasi POST, bukan GET |

Tidak ada token di localStorage atau URL. Saat auth store unavailable, protected operation gagal tertutup. Logout, expiry, dan revoke diuji dengan replay cookie lama. Provider schema generator, session adapter, plugin dan kompatibilitas serverless wajib diverifikasi sebelum implementasi.

## 7. Authorization policy and enforcement

```mermaid
flowchart TD
    R[Request] --> K{Operation class}
    K -->|Protected| A{FullAdmin valid}
    A -->|No| D[Deny]
    A -->|Yes| B{Domain and operation rules}
    B -->|Valid| C[Protected service and admin DTO]
    B -->|Invalid| D
    K -->|Public| P{Published and channel allowed}
    P -->|No| N[Public not found]
    P -->|Yes| M{Parent and media permission}
    M -->|Yes| O[Public DTO]
    M -->|No| N
```

Evaluasi public distribution tidak digunakan untuk menentukan apakah FullAdmin boleh membaca Draft, Private atau Trash dalam operasi terlindungi. Public operation tetap menggunakan filter publik meski dipanggil oleh browser admin. Admin tidak otomatis dapat melakukan tindakan yang melanggar integritas atau lifecycle, misalnya publish tanpa field wajib atau izin distribusi. ALG-010 Batch 01 memiliki pseudocode yang dapat jatuh ke filter publik setelah guard admin; interpretasi yang berlaku untuk rancangan ini adalah cabang terpisah sesuai API.md. Perbaikan sumber algoritma diusulkan pada Technical Review, bukan dilakukan dalam batch ini.

Pseudocode konseptual:

```text
if operation is protected:
    require valid full administrator session
    require operation belongs to enabled domain
    require target and business/lifecycle constraints
    return protected result with admin DTO allowlist
else if operation is public:
    evaluate publication, visibility, channel, parent and asset rules
    return public allowlisted result or generic not-found
else:
    deny
```

Guard berada pada service/entry point server untuk RSC terlindungi, Server Action, Route Handler dan akses media; layout/middleware hanya UX atau defense in depth. Tidak menerima `admin=true`, user ID, role, MFA state, bucket/key, atau kind bebas sebagai bukti hak. Validate UUID dan kind allowlist, resolve actual association. Root `content_items` dan subtype dengan PK/FK yang sesuai ditulis dalam satu transaksi; `lock_version` mencegah overwrite stale. Status dan visibilitas hanya dimutasi lewat lifecycle service. DTO publik dan admin terpisah; bahkan DTO admin tidak memuat secret/hash/token.

## 8. Administrator permission matrix

A = allow jika kondisi terpenuhi; D = deny; C = conditional. Domain hanya aktif bila prioritas dan release gate terpenuhi. OP identifier mengacu API.md v0.1.0.

| Operation | Visitor | FullAdmin | No session on admin route | Expired | Invalid/partial TOTP | Condition / reference |
|---|---|---|---|---|---|---|
| Public list/detail/search/FAQ | A | A | A via public path | A via public path | A via public path | OP-001–004, public policy |
| Public RSS/sitemap/graph/stats | A | A | A via public path | A via public path | A via public path | OP-005–008 |
| Public media | C | C | C via public path | C via public path | C via public path | OP-009, permission and context |
| Admin list/detail | D | A | D | D | D | OP-020–021; Draft/Private allowed |
| Create/update/autosave draft | D | A | D | D | D | OP-022–023, OP-032; valid subtype |
| Preview | D | A | D | D | D | OP-024, no-store, no status change |
| Publish/schedule/archive | D | C | D | D | D | OP-025–027; publication validation, schedule P2 |
| Trash/restore | D | C | D | D | D | OP-028–029; OD-05: restore Draft, retain visibility |
| Change visibility | D | C | D | D | D | OP-030; withdrawal distribution |
| Revision history | D | A | D | D | D | OP-031; P1, snapshot privacy |
| Profile/social/project/repository | D | A | D | D | D | OP-033–036, domain priority |
| Academic resource/transcript/library | D | C | D | D | D | OP-037–039; P1, permission and private default |
| Favorites/FAQ/settings/benchmark | D | C | D | D | D | OP-040–044; domain priority |
| Bulk/import/export | D | C | D | D | D | OP-045–046; P2/P1, revalidation per item |
| Upload/finalize/attach/link | D | C | D | D | D | OP-050–053; verified storage and distribution |
| Admin media access | D | C | D | D | D | OP-054; legitimate association, no-store |
| Guestbook/feedback submit | C | C | C via public path | C via public path | C via public path | OP-060–061; validate and rate limit |
| Moderation/read feedback | D | A | D | D | D | OP-062–063; P1 |
| Configure/sync/disconnect/status integration | D | C | D | D | D | OP-070–073; P1, no credential output |
| Register backup/validate/approve restore | D | C | D | D | D | OP-080–082; controlled operator and reauth |
| Change password | D | C | D | D | D | OP-014; reauth |
| Verify TOTP | D | N/A | D | D | C only if valid pending challenge | OP-011; invalid challenge always denied |

## 9. Content access matrix

Status publikasi dan visibilitas independen. Admin column berlaku hanya untuk protected read, bukan public route. Parent/asset restrictions dan domain-specific rules tetap berlaku.

| Publication | Visibility | Public discovery | Public direct | Protected admin read |
|---|---|---|---|---|
| Draft | Any | D | D | A |
| Scheduled | Any | D | D | A |
| Published | Public | C | C | A |
| Published | Unlisted | D | C, exact permitted link; FAQ excluded | A |
| Published | Private | D | D | A |
| Archived | Any | D | D | A |
| Trash | Any | D | D | A in trash context |

FAQ (DEC-029, FR-125, FR-191–198) hanya Published + Public untuk seluruh operasi pengunjung, termasuk pencarian dan direct access. Academic Transcript default Private (FR-185), tidak ikut public statistics kecuali aturan distribusi yang telah diverifikasi. Preview adalah protected action, bukan publication state; tidak membuat public link atau menaikkan visibility. Unlisted bukan mekanisme rahasia dan tidak boleh dimasukkan ke discovery channels.

## 10. Media, backup and integrations

Media grant OP-009/054 diperoleh dari server setelah akses konten dan asset permission dicek; object key dipilih server. Private R2 tidak menerima akses anonim langsung. Admin preview media Draft memakai jalur terlindungi. Rekomendasi streaming proxy no-store untuk private; signed URL dapat tetap valid sampai expiry, TTL dan revocation mechanism Pending Verification. Upload/finalize memerlukan FullAdmin, validasi file dan relasi; external link tetap pilihan sah. Tidak mengizinkan publikasi berkas tanpa izin distribusi (FR-186).

Backup/restore OP-080–082 adalah operasi kritis P0, dengan FullAdmin dan fresh reauthentication wajib untuk persetujuan dan promotion restore melalui CMS. Jika local operator tool digunakan, akses dibatasi oleh credential terpisah dan owner authorization; bukan endpoint anonim. Validasi manifest, schema dan media di isolated environment; jangan promosi konten private menjadi public. Keputusan status publikasi setelah restore tetap terbuka; fail closed sampai review. Integration configuration dan sync dilindungi, credential server-only, scope minimum. Tidak ada akses publik ke provider secret atau konfigurasi.

## 11. Negative test scenarios

| ID | Scenario | Expected | Requirement | Status |
|---|---|---|---|---|
| AZT-01 | Public registration through auth provider | No account created | SEC-01, FR-093 | Not Run |
| AZT-02 | Invalid password | Generic failure, no session | FR-092 / AC-092 | Not Run |
| AZT-03 | Correct password before TOTP accesses admin list | Deny, no draft DTO | FR-093 / AC-093, SEC-02 | Not Run |
| AZT-04 | Replay expired challenge or OTP | No new full session | SEC-02 | Not Run |
| AZT-05 | Valid full admin reads Draft through OP-021 | Allow protected read; public OP-002 denies | FR-097, FR-098, FR-177 | Not Run |
| AZT-06 | Expired/revoked cookie calls publish | No mutation | FR-094 / AC-094, FR-095 / AC-095 | Not Run |
| AZT-07 | Forged admin flag or kind mismatch | Deny / validation error | FR-093, FR-004 | Not Run |
| AZT-08 | Cross-origin mutation with cookie | Reject | SEC-03 | Not Run |
| AZT-09 | Private media ID or arbitrary object key | No content or grant | FR-176 / AC-176 | Not Run |
| AZT-10 | Published Unlisted FAQ accessed directly | Deny | FR-125 / AC-125 | Not Run |
| AZT-11 | Password reset without second factor | No full session | SEC-02, FR-175 | Not Run |
| AZT-12 | Recovery code replay | Deny | SEC-02 | Not Run |
| AZT-13 | Preview with production credentials | Reject deployment/startup | ARCH-06 | Not Run |
| AZT-14 | Anonymous approve restore or integration sync | Deny | FR-131, FR-180 | Not Run |
| AZT-15 | Restore private record | No public distribution | FR-131, FR-178 | Not Run |

## 12. Traceability and open decisions

SEC-01–06, SEC-08; DEC-024/025/027/029; FEAT-002, FEAT-005, FEAT-074, FEAT-083, FEAT-040. FR-091–095 and AC counterparts cover authentication and session; FR-175–178 are proposed details; FR-125 and FR-198 enforce FAQ policy. TOTP P0 is resolved at policy level by SEC-02; it is not yet implemented or tested. BL-01/02/04 remain partially resolved. Pending Verification: Better Auth schema and challenge/session API, storage and revocation behavior, CSRF integration, cookie configuration, distributed throttling. Policy Approved OD-03/04/05; session lifetime and actual reauthentication/recovery enforcement Pending Technical Verification. No new product decisions are asserted.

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

OD-05 (Policy Approved): restore Trash menjadi Draft dengan visibility sebelumnya; validasi relasi, atribut wajib dan hak distribusi sebelum publikasi ulang manual. Disaster recovery pada environment terisolasi mempertahankan status dan visibility snapshot, menahan distribusi sampai rekonsiliasi privasi/penghapusan dan owner approval; konten meragukan tetap ditahan. Jangan pulihkan sesi lama otomatis. Distribution hold bukan enum Quarantine.

REV-29 — Fresh reauthentication wajib untuk approval dan promotion restore melalui CMS; local operator menggunakan kredensial terpisah dan otorisasi pemilik. Mekanisme aktual Pending Technical Verification.

REV-02 — Setiap content root yang memerlukan subtype memiliki tepat satu subtype sesuai kind pada akhir setiap transaksi, termasuk Draft. Pembuatan atomik; subtype salah, ganda atau gagal menyebabkan rollback. Validasi kelengkapan publikasi terpisah. Record operasional non-content tidak wajib subtype. Trigger/constraint final Pending Technical Verification.

## 13. References

- Approved Baseline FAQ, PRD.md and DECISIONS.md; Phase 04 Master Prompt and Technical Review addendum supplied by owner.
- TECH_STACK.md, ARCHITECTURE.md, DATABASE.md, DATA_DICTIONARY.md, UML.md, ALGORITHMS.md, INFRASTRUCTURE.md, API.md; SECURITY.md and PRIVACY.md v0.1.0.
- Better Auth documentation https://www.better-auth.com/docs ; OWASP Authentication, Session Management and Authorization Cheat Sheets https://cheatsheetseries.owasp.org/ ; Next.js https://nextjs.org/docs (reference pointers; no fresh verification).

Reconciliation reference: approved OD-01–05 and targeted remediation prompt, 6 Desember 2026. Version references to v0.1.0 above identify original design sources; use reconciled package for current policy. Documentation Fixed / Policy Approved do not mean implemented or tested.

### Implikasi desain Phase 06

FDA-08 P2: preview, penyimpanan draf, apply dan reset Appearance memerlukan FullAdmin server-side. Preview terlindungi dan memakai no-store; konfigurasi publik hanya berisi proyeksi aktif allowlisted. FDA-10 P0: asset picker memakai operasi media existing dan izin target; status Verified diperiksa server. Penempatan picker pada editor tidak memberi hak tambahan. Preferensi UI lokal tidak mengubah policy.

### Keputusan Batch 04C (SEC-03, SEC-04, SEC-05)

- **FR-175 / OP-014 (Approved):** Perubahan password memerlukan `FullAdmin`, `currentPassword` valid, dan `fresh` second-factor (<10 menit). Setelah berhasil: mencabut seluruh sesi (termasuk sesi saat ini), mencabut challenge aktif, membersihkan cookie, mewajibkan login ulang dengan password baru + TOTP, serta mempertahankan enrollment TOTP yang sah secara atomik.
- **Kebijakan password (`SEC-04`):** Minimum 12 karakter, maksimum 128 karakter (batas UTF-8 256 byte), mengizinkan passphrase/spasi/Unicode, tanpa pemotongan diam-diam atau aturan komposisi berlebih.
- **Feature disable (`FR-132` / `SEC-05`):** Fondasi `feature_flags` persisten pada `website_settings` dengan enforcement server-side; fitur keamanan inti tidak dapat dinonaktifkan.

## 14. Revision History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-05 | Initial single-admin authorization model and TOTP P0 proposal |
| v0.1.1 | 6 Desember 2026 | REV-02/29, OD-03/04/05; targeted reconciliation, no runtime tests. |
| v0.1.2 | 6 Desember 2026 | Label kebijakan recovery dan batas izin Appearance/picker. |
| v0.1.3 | 7 Desember 2026 | Batch 04C: catat penyelesaian detail FR-175 (`SEC-03`), kebijakan password (`SEC-04`), dan fondasi `FR-132` (`SEC-05`). |
