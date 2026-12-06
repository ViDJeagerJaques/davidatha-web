# GIT_WORKFLOW.md — Git dan GitHub Workflow

| Metadata | Nilai |
|---|---|
| Project | Personal Digital Ecosystem |
| Phase | 05 — Development Preparation |
| Batch | 01 — Development Foundation |
| Version | v0.1.3 |
| Status | Draft — Pending Development Review |
| Owner | Project Owner |
| References | [CONTEXT](../../CONTEXT.md), [ROADMAP](../product/ROADMAP.md), [DECISIONS](../product/DECISIONS.md), [TECH_STACK](../architecture/TECH_STACK.md), [INFRASTRUCTURE](../architecture/INFRASTRUCTURE.md), [SECURITY](../security/SECURITY.md), [ENVIRONMENT](ENVIRONMENT.md), [CODING_STANDARDS](CODING_STANDARDS.md) |

## 1. Tujuan dan keputusan dasar

Workflow ini menjaga perubahan proyek solo tetap kecil, dapat ditelusuri, diuji dan dikembalikan. GitHub Flow dalam satu repository menjadi strategi yang disetujui. Pemilik proyek adalah pemberi persetujuan akhir, bukan asumsi adanya tim reviewer tambahan. AI coding agent membantu implementasi dan review tetapi tidak mengambil alih keputusan pemilik. Dokumen ini adalah prosedur rencana; status repository, remote, branch protection, CI dan deployment aktual belum diverifikasi.

| Decision | Kebijakan |
|---|---|
| DEV-01 | Dokumentasi bahasa Indonesia; code dan identifier bahasa Inggris |
| DEV-02 | GitHub Flow: main dan feature branch, tanpa develop permanen |
| DEV-03 | Single repository untuk seluruh website |
| DEV-04 | Agent mandiri dalam batas task; perubahan besar harus disetujui pemilik |
| DEV-05 | Conventional Commits |
| DEV-06 | Lint, typecheck, test dan build sesuai perubahan |
| DEV-07 | Dependency baru atau perubahan dependency memerlukan alasan dan persetujuan |
| DEV-08 | Dokumentasi terdampak diperbarui ketika implementasi berubah |
| DEV-09 | Squash Merge sebagai standar |
| DEV-10 | Semantic Versioning vMAJOR.MINOR.PATCH |
| DEV-11 | Proprietary — All Rights Reserved untuk source code pemilik, lisensi pihak ketiga tetap berlaku |

## 2. Single repository dan branch policy

Satu repository memuat aplikasi Next.js, source, schema/migration, test dan dokumentasi. Tidak perlu repository terpisah untuk frontend, backend, compiler, docs atau database schema tanpa keputusan baru. Runtime compiler terisolasi secara origin, bukan otomatis repository berbeda. Backup, data produksi, `.env` rahasia, credential dan artifact privat tidak disimpan di Git.

| Branch | Fungsi | Ketentuan |
|---|---|---|
| `main` | Baseline integrasi stabil | Merge setelah review, quality gate sesuai perubahan, persetujuan owner |
| `feat/...` | Fitur dalam task | Dibuat dari main terbaru |
| `fix/...` | Perbaikan bug terukur | Uji regresi terkait |
| `docs/...` | Dokumentasi | Tidak menyisipkan perubahan aplikasi |
| `chore/...` | Maintenance/config yang disetujui | Review dampak dependency dan environment |
| `refactor/...` | Perubahan internal tanpa perubahan perilaku | Buktikan perilaku tetap |
| `hotfix/...` | Perbaikan mendesak | Tetap review, gate dan approval |

Prefix di atas merupakan Proposed naming convention; GitHub Flow dan tidak adanya develop permanen merupakan Approved. Gunakan kebab-case deskriptif dan Task ID ketika TASKS.md tersedia, misalnya `feat/task-xxx-profile-cms` (placeholder, bukan task yang sudah dibuat). Branch hanya untuk satu tujuan. Jangan menumpuk pekerjaan tidak terkait pada branch yang sama.

Main tidak menjadi lokasi eksperimen agent. Hindari direct push; perubahan melalui PR dan approval owner. Branch protection, required checks dan akses GitHub masih Pending Verification. Jika paket GitHub tidak mendukung enforcement otomatis yang dibutuhkan, gunakan disiplin review manual; jangan mengklaim perlindungan aktif.

## 3. Alur GitHub Flow

```mermaid
flowchart TD
 A[Task disetujui] --> B[Sync main dan periksa working tree]
 B --> C[Feature branch]
 C --> D[Perubahan kecil dan commit atomik]
 D --> E[Quality gate lokal]
 E --> F[PR dan self-review]
 F --> G{Owner approval dan checks}
 G -->|Perlu perbaikan| D
 G -->|Disetujui| H[Merge oleh owner]
 H --> I[Verifikasi main dan catat hasil]
```

Tidak ada branch develop permanen atau release branch wajib. Preview deployment opsional hanya jika environment dapat diisolasi. Merge bukan persetujuan deployment atau migration produksi.

## 4. Task-based development dan perintah Git

Sebelum perubahan, catat goal, acceptance criteria, prioritas, scope file, dependency, risiko dan kontrak baseline yang relevan. Gunakan identifier dari TASKS.md. Perubahan di luar task yang ada dicatat melalui proses persetujuan backlog. Agent wajib memeriksa `git status`, diff dan branch; perubahan pengguna yang sudah ada tidak boleh ditimpa atau dibersihkan tanpa izin. Simpan checkpoint yang disetujui bila diperlukan.

Contoh prosedur CLI **Planned**, dijalankan pada task implementasi nanti setelah remote dan working tree terverifikasi. Ini bukan perintah yang dieksekusi dalam batch dokumentasi.

```bash
git status
git branch --show-current
git diff
git switch main
git pull --ff-only origin main
git switch -c feat/task-xxx-profile-cms
```

Jika working tree tidak bersih atau main divergen, hentikan langkah yang berisiko dan rekonsiliasi perubahan dengan owner. Jangan otomatis stash/pop, reset atau membuang perubahan yang tidak dipahami. Setelah implementasi, stage file secara selektif dan review isi yang akan masuk commit:

```bash
git diff
git add <reviewed-file>
git diff --cached
git commit -m "feat(profile): add profile editing"
git push -u origin feat/task-xxx-profile-cms
```

`<reviewed-file>` adalah placeholder. Jangan menggunakan staging massal tanpa review file, khususnya pada secret, fixture, binary dan generated artifact. Push hanya ke branch kerja yang diizinkan; pembuatan PR dilakukan setelah review dan sesuai mandat task. Tidak ada repository atau remote aktual yang diubah pada batch ini.

## 5. Conventional Commits dan atomic commits

Format: `type(scope): description`. Deskripsi singkat dalam bahasa Inggris, kata kerja jelas, scope sesuai domain. Body menjelaskan alasan dan dampak ketika perlu. Breaking change diberi penanda `!` atau footer `BREAKING CHANGE:` setelah perubahan kontrak disetujui. Tidak menambahkan breaking change hanya karena format mendukungnya.

| Type | Penggunaan | Contoh ilustratif |
|---|---|---|
| feat | Kemampuan baru yang disetujui | `feat(profile): add profile editing` |
| fix | Perbaikan perilaku | `fix(auth): deny partial sessions` |
| docs | Dokumentasi | `docs(api): clarify media verification` |
| refactor | Struktur internal, tanpa perubahan perilaku | `refactor(cms): extract publication policy` |
| test | Pengujian | `test(media): cover stale upload grants` |
| chore | Maintenance/config | `chore(tooling): pin approved pnpm version` |
| ci | Pipeline | `ci(quality): add typecheck job` |
| perf | Performa terukur | `perf(search): reduce repeated queries` |
| revert | Pembalikan perubahan | `revert: remove faulty change` |

Commit atomik memiliki satu tujuan logis dan tetap dapat dipahami saat review atau revert. Jangan menggabungkan fitur, reformat massal, upgrade dependency, migration dan dokumentasi tak terkait dalam satu commit. Jika dokumentasi dan migration merupakan bagian tak terpisahkan dari kontrak yang berubah, pertahankan konsistensinya dalam rangkaian commit/PR yang sama. Hubungkan Task ID dan finding ID pada body atau PR ketika tersedia. Nama dan contoh commit bukan bukti pekerjaan telah dilaksanakan.

## 6. Pull request workflow untuk solo developer

1. Pastikan scope sesuai task; bandingkan diff dengan main. Baca semua file yang diubah, termasuk generated migration dan lockfile.
2. Jalankan quality gates yang relevan; simpan command, hasil, commit dan alasan jika Not Run.
3. Lakukan self-review sebagai owner/developer. AI review independen dapat membantu mencari defect, tetapi bukan persetujuan manusia.
4. Buat PR ke main; beri judul Conventional Commits yang menjelaskan perubahan, Task ID bila ada dan bukti pengujian.
5. Resolusi komentar dan temuan; review ulang diff final serta jalankan ulang checks yang terdampak.
6. Pemilik menyetujui merge. AI agent tidak boleh melakukan merge sendiri tanpa persetujuan eksplisit. Tidak mengasumsikan reviewer kedua yang tidak ada.
7. Verifikasi main setelah merge, catat commit/PR dan status task. Hapus branch yang selesai hanya setelah owner mengizinkan dan memastikan tidak ada pekerjaan unik yang hilang.

### Template deskripsi PR (Proposed)

```markdown
## Tujuan
- Task ID: (jika tersedia)
- Requirement/decision/finding: (referensi aktual)

## Perubahan
- Ringkasan dan file/modul terdampak.

## Batasan
- Scope yang tidak dikerjakan dan keputusan terbuka.

## Quality gates
| Check | Command | Result | Evidence |
|---|---|---|---|
| Lint | ... | Not Run | ... |
| Typecheck | ... | Not Run | ... |
| Test | ... | Not Run | ... |
| Build | ... | Not Run | ... |

## Risiko dan pemulihan
- Auth/privacy, data/migration, dependency, environment, biaya.
- Rencana rollback dan keterbatasan.

## Dokumentasi
- Dokumen yang diperbarui atau alasan tidak terdampak.

## Approval
- Owner approval: Pending.
```

Tidak boleh menandai test Passed tanpa output aktual. Evidence tidak boleh mengandung private content, credential, cookie, connection string atau signed URL. Jika ada gate yang diperlukan tetapi tidak dapat dijalankan, PR belum memenuhi gate; laporkan blocker untuk keputusan owner, bukan mengganti status menjadi Passed.

## 7. Self-review dan AI-assisted code review

| Area | Pemeriksaan |
|---|---|
| Scope | Perubahan hanya memenuhi task; tidak menambah fitur atau route tanpa approval |
| Correctness | Normal, alternative, failure path dan boundary conditions |
| Authorization | FullAdmin vs partial session; server-side enforcement; public route tetap public policy |
| Privacy | DTO allowlist, cache, search/RSS/sitemap/graph/media dan data akademik |
| Database | Root/subtype invariant, rollback, constraint, optimistic concurrency, migration |
| Media | Staging dan verified final object, duplicate finalize, orphan dan hak distribusi |
| Integration | Stable external identity, ownership, fallback, token secrecy, quota |
| Compiler | Origin terisolasi, no backend execution, message validation, resource control |
| Dependency | Persetujuan, license, security, kompatibilitas, bundle/cost |
| Quality | Test benar-benar menguji perilaku, tidak melonggarkan assertions untuk lolos |
| Dokumentasi | Kontrak, requirement refs, status kebijakan dan revision history konsisten |

Agent harus memberi bukti file/lokasi dan membedakan defect, policy decision, Pending Verification, Release Gate dan Deferred. Jangan mengarang API/library, hasil test, akun atau data. Jika review agent menyarankan perubahan besar, buat proposal terpisah. Jangan refactor seluruh proyek ketika task hanya memperbaiki satu masalah.

## 8. Quality gates (DEV-06)

Script di bawah **Planned**; nama final harus cocok package.json. Seluruh pemeriksaan pada tahap dokumentasi Not Run.

| Check | Kandidat command | Kapan relevan | Bukti |
|---|---|---|---|
| Lint | `pnpm lint` | Source/config yang terpengaruh | Exit code dan ringkasan |
| Typecheck | `pnpm typecheck` | TypeScript/contract/dependency changes | Exit code |
| Unit/integration | `pnpm test` | Business logic, domain, DB/API, regression | Scope, pass/fail aktual |
| E2E | `pnpm test:e2e` | User flow, auth/CMS, regression kritis | Scenario dan hasil aktual |
| Build | `pnpm build` | Perubahan source, config atau dependency yang memengaruhi build | Exit code dan ringkasan |
| Lighthouse | Prosedur benchmark yang disetujui | Performa pada release terkait | URL, waktu, kondisi, tool version dan hasil aktual |
| Documentation | Link/path, ID, metadata dan diff | Docs changes | Pemeriksaan yang dilakukan |

Perubahan docs-only dapat menggunakan pemeriksaan dokumentasi yang relevan; gate kode yang tidak terdampak dicatat Not Applicable dengan alasan, bukan Passed. Release gate keamanan, media, restore dan compiler berlaku sebelum fitur terkait dirilis, bukan berarti seluruh P2 menghambat P0. Ikuti [TESTING](../quality/TESTING.md) dan [AGENTS](../../AGENTS.md). Status Pass berarti dijalankan dan berhasil; Fail berarti gagal; Not Run berarti belum dijalankan; Blocked berarti pemeriksaan wajib tidak dapat diselesaikan; Not Applicable memerlukan alasan sah. Gate wajib Fail, Not Run atau Blocked memblokir DoD.

## 9. Merge strategy dan konflik

**Approved (DEV-09):** Squash Merge adalah strategi standar agar satu PR/task mudah dilacak dan direvert. Strategi lain memerlukan persetujuan eksplisit pemilik. Konfigurasi GitHub aktual Pending Verification; persetujuan strategi bukan izin melakukan merge. Conventional Commit pada hasil squash harus mewakili perubahan PR. Jangan menghapus informasi migration atau approval dari PR.

Jika konflik terjadi, baca kedua sisi, identifikasi requirement/decision yang berlaku, dan selesaikan perubahan sekecil mungkin. Jangan memilih ours/theirs secara massal untuk schema, authorization atau configuration. Review ulang diff dan jalankan ulang checks terkait. Agent tidak boleh force push, menghapus branch yang masih berisi pekerjaan, reset hard atau rewrite history tanpa persetujuan pemilik. Jika rebase menuntut force push, hentikan dan koordinasikan alternatif; tidak ada kewajiban rebase untuk workflow ini.

## 10. Hotfix workflow

Gunakan branch `hotfix/...` dari main yang relevan, reproduksi defect secara aman, buat patch kecil, jalankan regression dan gate yang diperlukan, self-review dan minta approval. Untuk insiden keamanan, tahan operasi terdampak, revoke/rotate credential bila perlu, simpan evidence tanpa secret, lalu koordinasikan release. Tidak ada bypass TOTP atau akses publik darurat. Jangan otomatis deploy hanya karena perbaikan mendesak. Jika produksi dan main berbeda, identifikasi release commit dan kompatibilitas schema sebelum memutuskan jalur perbaikan. Catat perubahan dokumentasi dan incident follow-up.

## 11. Migration, dokumentasi dan dependency changes

- **Migration:** pisahkan generated SQL agar mudah direview, pastikan target environment, data safety, dependency order dan compatibility. Root/subtype berlaku saat commit termasuk Draft. Uji dengan data sintetis di database terisolasi; jangan auto-migrate pada startup. Destructive change, migration production dan recovery memerlukan approval serta backup terverifikasi. Git revert bukan rollback data.
- **Dokumentasi:** DEV-08 mengharuskan perubahan kontrak/behavior yang disetujui diikuti update dokumen yang relevan, tidak regenerate semua baseline. Gunakan identifier dan revision history. Konflik label recovery API/AUTHORIZATION dan retention INTEGRATIONS merupakan backlog batch berikutnya; tidak mengubah 21 dokumen pada batch ini.
- **Dependency:** sebelum menambah atau mengubah, jelaskan kebutuhan, alternatif, versi kompatibel, lisensi, security, biaya dan dampak bundle; minta persetujuan. Review manifest dan lockfile. Jangan memasang kandidat P2 untuk fondasi P0. Jangan menjalankan audit fix otomatis yang mengubah versi tanpa review.

## 12. Secret protection

Jangan stage `.env` aktual, token, private key, backup/database dump, transcript atau data privat. Target `.gitignore` mencakup dependency, build output, test artifact sensitif dan local configuration sesuai ENVIRONMENT; template nonrahasia dapat dikomit setelah dibuat dan direview dalam task berikutnya. Periksa tracked files dan staged diff karena `.gitignore` tidak menghapus file yang telah dilacak. GitHub secret scanning/push protection jika tersedia dan disetujui, status Pending Verification.

Jika secret masuk Git, hentikan push yang belum terjadi. Jika sudah terekspos, revoke dan rotate segera, tinjau akses dan log. Menghapus secret dari commit terbaru tidak cukup. Pembersihan history bila diperlukan hanya melalui prosedur yang disetujui owner, bukan force push otomatis agent. Jangan menyertakan secret asli dalam issue/PR atau bukti test.

## 13. GitHub Actions dan CI strategy

**Planned, belum dikonfigurasi.** Mulai sederhana dengan workflow quality checks pada PR menuju main dan main setelah merge, sesuai DEV-06. Gunakan Node/pnpm yang dipatok, instal frozen lockfile, lint, typecheck, test dan build sesuai perubahan. Job integration/E2E menggunakan resource test terisolasi atau local service; tidak memakai database, bucket atau auth secret produksi. Fixture sintetis. Batasi permissions dan jangan mengekspos secret pada workflow yang menjalankan kode PR tidak tepercaya. Cache dependency bukan cache data privat; review third-party actions dan pin referensi yang disetujui. Jangan menggunakan trigger berprivilege untuk mengeksekusi kode tidak tepercaya.

CI tidak menjalankan migration/destructive action produksi otomatis. Preview jika dapat diisolasi dan memenuhi kuota; jika tidak, nonaktifkan. Verifikasi kuota Actions, artifact retention, permissions, branch protection dan required checks sebelum mengandalkan enforcement otomatis. Tidak membuat YAML atau workflow aktual di batch ini. Production release membutuhkan persetujuan owner, migration/recovery plan dan gate khusus; merge main saja bukan izin deployment.

## 14. Release, version tagging dan rollback

Versi dokumen tidak sama dengan versi aplikasi. Strategi tag aplikasi `vMAJOR.MINOR.PATCH` mengikuti Semantic Versioning (DEV-10, Approved): MAJOR untuk perubahan tidak kompatibel, MINOR untuk kemampuan baru yang kompatibel, PATCH untuk perbaikan kompatibel; pada 0.y.z API masih dalam pengembangan, dokumentasikan breaking changes secara eksplisit. Versi awal aktual mengikuti release yang disetujui. Tag dibuat hanya pada commit main yang telah memenuhi release gate dan disetujui. Catat release scope P0/P1/P2, commit, migration, dependency, evidence, known limitations dan rollback plan. Jangan membuat tag atau release fiktif; tidak ada release aktual pada batch ini.

| Kondisi | Strategi pemulihan |
|---|---|
| Bug pada branch belum merge | Perbaiki atau revert commit terkait secara aman, jaga perubahan pengguna |
| Bug setelah merge | Buat fix/revert PR dari main, review dan test |
| Release aplikasi gagal | Evaluasi kembali versi aplikasi sebelumnya yang kompatibel dengan schema; approval deployment |
| Migration/data gagal | Prosedur recovery DB terpisah; jangan menganggap Git revert memulihkan data |
| Secret bocor | Revoke/rotate dan incident response; history cleanup hanya jika disetujui |
| Disaster recovery | OD-05 restore terisolasi, distribution hold, rekonsiliasi privasi, approval sebelum promotion, tidak memulihkan sesi lama |

Gunakan revert yang mempertahankan histori bila sesuai. Rollback tidak boleh memulihkan akses yang sudah dicabut, konten yang telah diprivatkan atau data yang seharusnya dihapus. Backup terenkripsi, tiga snapshot valid terakhir (OD-04); RPO/RTO dan jadwal aktual Pending Verification/Pending Owner Decision sebelum production. Fresh reauthentication wajib untuk approval dan promotion restore melalui CMS; local operator workflow menggunakan credential terpisah.

## 15. Definition of Done dan checklist

Task baru dianggap selesai jika scope dan acceptance criteria terpenuhi, perubahan dapat direview, gate relevan lulus dengan evidence, dokumentasi konsisten, dan approval owner diberikan sesuai prosedur. Jika pekerjaan hanya menghasilkan rancangan, jangan mencatat status Implemented. DoD mengikuti TESTING.md dan AGENTS.md; detail task tersedia dalam [TASKS.md](../product/TASKS.md). Ready for Review bukan merged atau released. Completed memerlukan integrasi ke main bila diwajibkan task. Gate wajib harus Pass; Fail, Not Run atau Blocked tidak memenuhi DoD. N/A hanya untuk pemeriksaan tidak relevan dengan alasan.

- [ ] Task, priority, scope, requirement dan decision refs jelas.
- [ ] Feature branch dari main yang sesuai; perubahan lokal pengguna terlindungi.
- [ ] Commit atomik Conventional Commits; staged diff diperiksa.
- [ ] Tidak ada dependency tanpa persetujuan, secret, data privat atau fixture produksi.
- [ ] Migration/contract changes direview dan disetujui bila ada.
- [ ] Lint/typecheck/test/build yang wajib semuanya Pass dengan bukti; N/A hanya jika tidak relevan dengan alasan. Fail, Not Run atau Blocked dicatat dan task belum memenuhi DoD.
- [ ] Negative tests, authorization/privacy dan release gates terkait memiliki evidence.
- [ ] Dokumentasi, revision history dan backlog diperbarui sesuai scope.
- [ ] PR self-review selesai, temuan material ditangani, owner approval tersedia.
- [ ] Merge dan deployment merupakan keputusan terpisah; main diperiksa setelah merge.

## 16. Carry-forward dan open decisions

Pending Verification: actual repository/remote, GitHub Actions, branch protection, package scripts, Node/pnpm compatibility, environment isolation dan quota. DEV-01–11 Approved dan tidak dibuka kembali. Merge strategy, version tagging dan lisensi telah disetujui; konfigurasi aktual tetap Pending Verification. REV-03/04/07/09/11/12/13/14/16/17/22/24/27/28 harus diteruskan ke Batch 02/03; REV-26 belum terkonfirmasi. Catat pula koreksi recovery policy di API.md, retention di INTEGRATIONS.md dan recovery codes di AUTHORIZATION.md. Semua technical release gates tetap berlaku. Tidak ada workflow aktual, PR, commit, tag, deployment atau perubahan repository yang dilakukan pada batch ini.

## 17. Riwayat revisi

| Versi | Tanggal | Perubahan |
|---|---|---|
| v0.1.0 | 6 Desember 2026 | GitHub Flow, Conventional Commits, solo PR/self-review, approval, quality gate dan recovery sesuai DEV-01–08. |
| v0.1.1 | 6 Desember 2026 | DEV-REV-02/04/05; quality gate, Squash Merge, SemVer dan DEV-11. |

| v0.1.2 | 6 Desember 2026 | B02-03: referensi TASKS aktual; Completed memerlukan approval dan integrasi ke main bila diwajibkan task. |
| v0.1.3 | 6 Desember 2026 | Gunakan TASKS yang tersedia. |
