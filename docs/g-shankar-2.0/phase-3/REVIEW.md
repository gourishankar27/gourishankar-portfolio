# G Shankar Studio • Phase 3 review

[Open Studio](http://localhost:3300/) · [Private preview](http://localhost:3301/) · [Visual review](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-3-qa/review.html) · [Acceptance matrix](ACCEPTANCE_MATRIX.md) · [Verification report](PHASE_3G_RELEASE_READINESS.md)

## 1 · Executive summary

The private editor and companion preview are running on Windows for local owner review. You can prepare a candidate without putting the editor, database or drafts on the public host. The full path from editing to a separate validated Next build was exercised. Publication remains disabled. Several advanced editing features and manual checks are still open. The [matrix](ACCEPTANCE_MATRIX.md) gives the scope of each result.

**First review** — Unlock Studio using section 21, then open [the manipulation measurement](http://localhost:3300/#measurement/flange-error). Inspect Where this appears, compare the two page versions and check the linked PDF warning. No edit is needed. Use [Homepage](http://localhost:3300/#home) to review phone and desktop and [Releases](http://localhost:3300/#release) to inspect the prepared manifest. Valid edits autosave privately.

## 2 · Git and workspace

| Item | Value |
| --- | --- |
| Parent | feature/g-shankar-2.0-phase-2 |
| Starting revision | b78b33b2060b4e51ecb9ab674fa7d373871a2b14 |
| Development branch | feature/g-shankar-2.0-phase-3 |
| Worktree | G:\Project\AllFeaturedProjects\gourishankar-portfolio-phase-3 |
| Last application change | d0157db584e872297f6321d8bde1e705fe9611c5 |
| Verified tests and recovery docs | def8725 |
| Handoff revision and status | The handoff is a documentation-only commit after def8725. Run the commands below for the exact current ID and any subsequent edits. The final delivery message records the handoff hash and clean check. |
| Earlier environments | [Phase 1](http://localhost:3100/) and [Phase 2](http://localhost:3200/) preserved. No GitHub, production, hosting or DNS changes. |

```powershell
Set-Location -LiteralPath 'G:\Project\AllFeaturedProjects\gourishankar-portfolio-phase-3'
git log -1 --format="%H %s"
git status --short --branch
git worktree list
```

## 3 · Implementation sequence

- [3A](PHASE_3A_FOUNDATION.md) imported the reviewed portfolio, initialized private storage and protected the owner application.
- [3B](PHASE_3B_CONTENT_MANAGEMENT.md) added autosave, revision comparisons, approval, the dependency graph and manipulation pilot.
- [3C](PHASE_3C_PORTFOLIO_EDITOR.md) connected home, profile, visual settings, career, constellation and PDF management.
- [3D](PHASE_3D_ENGINEERING_STUDIO.md) integrated the wizard, original solvers, challenge checks, presets and measurements.
- [3E](PHASE_3E_JOURNAL_MEDIA.md) added the Journal editor, experiment links, chart blocks, media processing and review.
- [3F](PHASE_3F_AI_SEO.md) added optional local writing help, retrieval diagnostics, search preview and content health.
- [3G](PHASE_3G_RELEASE_READINESS.md) rehearsed independent releases, recovery, privacy checks and browser verification.

## 4 · Studio directory

Unlock first. These are private workspace links. The public portfolio still uses its existing Next routes.

| Area | Workspaces |
| --- | --- |
| Overview | [Dashboard](http://localhost:3300/#overview) |
| Portfolio | [Homepage](http://localhost:3300/#home) · [Profile](http://localhost:3300/#profile) · [Visual design](http://localhost:3300/#theme) · [Navigation](http://localhost:3300/#navigation) |
| Engineering | [Projects](http://localhost:3300/#project) · [Create a project](http://localhost:3300/#project/new) · [Demonstrations](http://localhost:3300/#demo) · [Challenges](http://localhost:3300/#challenge) · [Presets](http://localhost:3300/#preset) · [Measurements](http://localhost:3300/#measurement) · [Evidence](http://localhost:3300/#evidence) · [Datasets](http://localhost:3300/#dataset) |
| Editorial | [Journal](http://localhost:3300/#article) · [Media library](http://localhost:3300/#media) · [Résumés](http://localhost:3300/#resume) |
| Career | [Experience](http://localhost:3300/#experience) · [Education](http://localhost:3300/#education) · [Skill categories](http://localhost:3300/#skills) · [Constellation](http://localhost:3300/#node) · [Achievements](http://localhost:3300/#achievement) · [Publications](http://localhost:3300/#publication) |
| Discovery | [Writing assistant](http://localhost:3300/#write) · [Public assistant](http://localhost:3300/#knowledge) · [SEO](http://localhost:3300/#seo) · [Content health](http://localhost:3300/#health) |
| Operations | [Releases](http://localhost:3300/#release) · [Backup and recovery](http://localhost:3300/#backup) · [System health](http://localhost:3300/#system) |

## 5–8 · Database, migration, privacy and preview

**5.** [SQLite schema](DATABASE_SCHEMA.md) version 1 stores revisioned, validated records, relationships, approvals, withdrawals, manifests, settings and history. Original files are content-addressed. The sole editing store lives in %LOCALAPPDATA%\GShankarStudio. Node 24.12 prints an experimental SQLite notice.

**6.** Original Phase 2 archive and seven private input files were copied and verified. [Import results](PHASE_3A_FOUNDATION.md) include eight projects with matching demos, challenges and panels, both résumé slots, three private articles and all 88 public asset paths. The owner store contains 193 records, of which 190 are approved. None of the three article drafts is exposed in the approved site.

**7.** The public app consumes [approved output](PUBLISHING_WORKFLOW.md) only. Original data fixtures remain protected in the development checkout. The candidate excludes Studio source, sessions, secrets, raw datasets, historical private PDFs, unapproved revisions and local operational history. Never upload the private release parent, QA directory or original worktree wholesale.

**8.** Choose Draft, Approved or Compare. Use phone, tablet, laptop, desktop or a custom width and open the related page. This is a separate React and Node application using the actual Next page functions and labs, with browser adapters for navigation and images. Changes appear after valid saves. Confirm exact server behavior against the production candidate.

## 9–13 · Authoring and reliability

**9.** [Optional Ollama](PHASE_3F_AI_SEO.md) was tested with synthetic writing on an isolated qwen3:4b instance and then stopped. No model download or paid call. Start the dedicated local instance only when needed. Existing port 11434 was untouched. Manual writing works offline. Public lookup is deterministic, with 23 out of 25 strict result sets matched and the expected result first on the other two.

**10.** One original claim has an independent measurement record. The documented 0.817 mm value applies to eleven designated reachable goals in simulation. Its numeric change and restoration were tested on a disposable copy only. The underlying raw execution report and test date need verification. Many older facts still live in project text. Inspect [evidence rules](CONTENT_MODEL.md) before reuse.

**11.** The [approved candidate](file:///C:/Users/gouri/AppData/Local/GShankarStudio/releases/c55fd407-358a-4f64-9f64-9d1b1aac2fd4/manifest.json) has 107 inventoried output files totaling 29,293,907 bytes, excluding dependencies and build outputs. A clean Next build scanned 656 files. Re-exported hashes matched. Prepared remains separate from live. Actual publishing is disabled.

**12.** Owner backup c701425c-f1da-42db-b18f-e9307a64b159 passed verification. The [recovery rehearsal](BACKUP_AND_RECOVERY.md) used an isolated store. It matched original output, built a sample article and ninth project, tested encryption, cold recovery and later withdrawals. The owner backup is local and unencrypted. A separate encrypted copy on another device remains outstanding.

**13.** [Access controls](SECURITY.md) include loopback, owner authentication, session expiry, origin and CSRF checks, constrained storage, upload validation and a restricted renderer. Private preview data returned 403 before login and after lock. This model trusts the Windows account and other local software. Do not run a public tunnel.

## 14–20 · Results and evidence

| Area | Observed result |
| --- | --- |
| 14 · Automation | [97 tests passed](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-3-qa/verified-test.log), lint and types clean, production build passed. npm audit reported no known vulnerabilities at the time checked. |
| 15 · Browser | [45 public passes and six intentional exclusions](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-3-qa/final-browser.log). Three engines also exercised Studio at five widths plus a restored synthetic case and article. |
| 16 · Accessibility | [25 Studio axe scans](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-3-qa/visual-results.json) found no tagged violations. Public axe passed in Chromium. Manual accessibility checks remain. |
| 17 · Performance | [Six Lighthouse runs](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-3-qa/final-lighthouse.log) scored 100 across the four categories. Home median LCP 1.654 s versus Phase 2 at 1.655 s. Projects 1.054 s in both. CLS 0.00109 and 0.00529. Local lab only. |
| 18 · Architecture cost | [Keep the current Next hosting model](ZERO_COST_ARCHITECTURE.md) subject to authorization and eligibility. The server-independent export can be deployed later without the laptop. A fully static deployment needs additional work. |
| 19 · Monthly service estimate | $0 additional recurring service spend. Existing domain renewal, hardware, electricity, transfer quotas and backup storage remain separate. No provider usage was inferred. |
| 20 · Screenshots | [Private visual gallery](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-3-qa/review.html) contains 63 captures outside Git. [Home comparison](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-3-qa/comparison.log) has five zero-difference sizes at the threshold and two below 0.07%. |

## 21 · Unlock on this machine

Open [Studio](http://localhost:3300/) and read the owner file locally with the following command.

```powershell
notepad.exe "$env:LOCALAPPDATA\GShankarStudio\owner.key"
```

Copy the single line into Owner key, choose Unlock Studio, close Notepad and clear any clipboard copy. Then open [private preview](http://localhost:3301/) in the same browser profile. Use localhost for both. Do not send the key or a screenshot of it. Lock Studio and close private tabs after editing.

## 22 · Start, stop and operate

Double-click [Start G Shankar Studio.cmd](../../../Start%20G%20Shankar%20Studio.cmd) to start both services and open Studio. The launcher checks Node, installed tooling, ports and process ownership. It waits for readiness and reuses an existing Studio instance. There is no Windows startup task. For PowerShell use Node 24.12. Use npm.cmd ci only when installing dependencies into a fresh checkout.

```powershell
Set-Location -LiteralPath 'G:\Project\AllFeaturedProjects\gourishankar-portfolio-phase-3'
npm.cmd run studio
```

Run one of the following when needed. The terminal can close after startup.

| Action | Command |
| --- | --- |
| Start editor only | `npm.cmd run studio:studio` |
| Start preview only, requires editor sign-in | `npm.cmd run studio:preview` |
| Stop both owned listeners | `npm.cmd run studio:stop` |
| Inspect seed counts without importing | `npm.cmd run studio:dry-run` |
| Compare current source to first revisions | `npm.cmd run studio:reconcile` |
| Validate approved records | `npm.cmd run studio:validate` |
| Back up and verify | `npm.cmd run studio:backup` then `npm.cmd run studio:verify` |
| Restore latest into a new directory | `npm.cmd run studio:recover` |
| Review changes | `npm.cmd run studio:diff` |
| Prepare independent candidate | `npm.cmd run studio:prepare` |

For alternate ports set STUDIO_PORT and PREVIEW_PORT in that PowerShell window and stop from the same window. Inspect private runtime logs on launch errors. Never stop unrelated processes. For a previous backup or an encrypted file use [the recovery procedure](BACKUP_AND_RECOVERY.md).

## 23–26 · Review and next steps

**23. Limitations.** The preview approximates Next server behavior. Some biography and schema templates remain code-owned. The wizard binds reviewed models only. The dataset viewer handles two numeric columns with bounded sampling. Journal uses one interactive preset and chart per article. Video and GLB inspection is limited. There is no remote editor, automatic external publishing, unattended schedule or one-click release rollback.

**24. Manual checks.** Confirm the launcher from Explorer, Windows account permissions, NVDA, real touch and keyboard use, source record, publication rights, visual contrast with your images, document downloads and a second-device backup. Confirm hosting eligibility and current team usage only before future external work.

**25. Remaining requirements.** [Content health](http://localhost:3300/#health) reported zero broken relationships and 56 review items. There are 33 missing library alt descriptions, 21 assets with no explicit use recorded, one skill match and one source date. Existing contextual alt text may already describe those images. Do not delete assets based solely on the graph. See the [full matrix](ACCEPTANCE_MATRIX.md) for partial capabilities.

**26. Phase 4 recommendation.** First reconcile the original measurement and remaining evidence, add a second-device backup and test screen-reader workflows. Then prioritize a closer Next preview, expanded biography and SEO templates, richer article blocks, and higher-fidelity replay if actual traces are available. Review a single approved content diff and target host together before separately authorizing any publishing integration.
