# Phase 8 · Local acceptance

27 December 2026, Windows · [Review and recovery](REVIEW.md) · [Verification and performance](VERIFICATION.md) · [Five-reader protocol](USABILITY.md)

**Local implementation ready for review.** All seven packages have local implementations. The CSV, four measurement proposals and one article remain withheld. Human evaluation, physical-device checks and external search data are outstanding. No production release, content transfer or approval took place.

## Scope and isolation

- Used only the existing portfolio checkout on `feature/g-shankar-2.0-phase-8`. At preflight, the clean default branch `master`, its tracking ref and remote master resolved to `91ca81dcaaaa3827fcdc7126301e15e885891fbb`. Origin was `https://github.com/gourishankar27/gourishankar-portfolio.git`. The retained Phase 6 and detached production worktrees remained in place. No new clone, worktree or sibling QA directory.
- Existing Owner and Phase 7 services stayed running with their original processes. Read-only database comparisons are recorded below. No Owner startup against this code, reconciliation, migration or transfer of existing drafts. Production publishing requires this checkout on clean master matching origin/master.
- Review8 uses offline mode with its own data, temporary files, keys and build outputs under `%LOCALAPPDATA%\GShankarPortfolio\Review8`. Listeners bind to loopback. The two existing launchers and the separate Phase 8 launcher are described in the [README](../../../README.md).
- The approved candidate was built from application revision `7a9a63f`. Its 18-route release manifest validated, the app served the expected release marker and both HTTP suites passed. The subsequent test and documentation commits do not change the packaged files.
- Next.js, TypeScript, Tailwind, Three.js, the React 3D stack and local SQLite remain in place. No dependency, service or billing additions. The portfolio keeps the portrait, Night Sky themes, individual pages, eight projects and interactive demos, two résumé PDFs, downloads and old links. No Ollama or hosted inference is required. Added recurring cost is **$0**.

## Implementation and acceptance matrix

| Package | Local result | Verification and outstanding decisions |
| --- | --- | --- |
| 8A · Engineering Journal | Implemented. Start from an approved project, insert verified measurements, permitted figures and named steps, edit the outline, correction note and related excerpt. Homepage controls the ordered recommendations. One complete new story is private in Review8. | Project picker, step insertion, approved plot, simulation bounds, history and draft exclusion checked. Synthetic publication and withdrawal exercised locally, including a 404 for the withdrawn social image. The owner decides whether to revise, transfer or approve any real text later. |
| 8B · Recruiter profiles | Implemented. Home and quick search pair each role with its PDF. Contribution, outcome, scope and action can be edited per project. The eight legacy IDs retain their search mappings. | All 57 cases passed. A ninth software project using the drone model did not inherit a landing result or a hardware classification. Both profiles print on one sheet in both formats. Human discovery and timing remain pending. |
| 8C · Mission-X | Implemented inside kinematics, alongside the existing planner. TypeScript calculates commands. SVG shows the chassis, signs and motion. Studio can edit the question, explanation, four preset labels and reviewed diagram. | All 36,162 round trips passed. Reference signs, keyboard, emulated touch, reset, history, named links, fallback, reduced motion, zoom and both themes checked. This model makes no physical measurement. |
| 8D · OwnerPilot | Implemented with a rights gate. One approved investigation supplies the five groups for the table, chart, narrative and optional CSV. Changes compare with the approved values in Studio. | Denominators, totals, missing and duplicate groups, non-integers, out-of-range values, source conflicts and synthetic permission withdrawal tested. Real redistribution permission remains unverified. The candidate has no CSV download. |
| 8E · Application brief | Implemented as ephemeral browser state. Local terms, skill mappings and published evidence suggest a role, résumé, up to three projects and questions. Correct gaps, change selections, copy public URLs, print privately or clear. | Two offline synthetic briefs, edits, print layout, clearing, storage checks and 10 signed-out link checks passed. A keyword match suggests a citation for review. No scoring, automatic submission or approved résumé edits. |
| 8F · Studio workflow | Implemented. Explicit profile labels, release controls, dated launcher guidance and a review queue grouped by record. Decisions require reasons, have a separate review date and reopen after relevant changes. | All 39 editor links returned to their original groups. Preserved the 41 baseline reminders. Four draft proposals added 12 reminders and four blocking checks. Decisions cannot confer rights, remove files or authorize publishing. |
| 8G · Verification | Local checks completed within the workspace limits. Production builds, browser coverage, approved-only output, protected preview, synthetic rehearsal, repeat exports, backups, restore and rollback checked. | 168 eligible Node tests and 78 browser tests passed. One clone-dependent test excluded and six browser skips. The human protocol is ready. Real touch hardware, NVDA, five readers and Search Console remain pending. |

## Engineering decisions

### Journal and project identity

The draft was written independently from approved case-study sources. It links the original failure, two-post fixture and signed plot, distinguishes lateral movement from the separate flange result and limits the conclusion to the documented simulation configurations. The preview is accessible only after a Review8 login. No private title, slug, article body or screenshot belongs in this repository. The public Journal remains useful through three curated case studies.

The stable project ID determines evidence, search aliases, skills, sources and role actions. The compatibility map in `src/lib/facets.ts` keeps the existing identifiers. Reuse of a simulation template carries its behavior and controls. New projects need their own evidence, title, skills and result. In the disposable profile, the ninth project appeared on its own card and page, the robotics profile, search and print. Hardware filtering excluded it and its action targeted its own results. The signed-out Review8 export still has eight projects.

### Command model and reviewed data

Mission-X uses an assumed 0.05 m radius, 0.30 m wheelbase and 0.20 m track. The follower preserves forward and yaw input while forcing applied lateral velocity to zero. Wheel order is front left, front right, rear left, rear right. All values below are rad/s.

| Requested command | Manual | Follower |
| --- | --- | --- |
| Left 0.30 m/s | −6, +6, +6, −6 | 0, 0, 0, 0 |
| Forward 0.30 m/s | +6, +6, +6, +6 | +6, +6, +6, +6 |
| Both 0.30 m/s | 0, +12, +12, 0 | +6, +6, +6, +6 |
| Yaw +0.80 rad/s | −4, +4, −4, +4 | −4, +4, −4, +4 |

Only named examples and modes are shared. Custom slider values stay out of copied links. Invalid or duplicate parameters fall back safely. The initial examples and equations remain readable with scripts off. There is no ROS, hardware connection, calibration or slip estimate.

The OwnerPilot investigation covers 12 fictional requests at each size of 1, 2, 4, 8 and 12 lines. The hybrid checked 324 lines and verified 52 of 60 whole requests, five below the goal of 57. A verified 51 and B verified 56. At eight lines B verified 11 while the hybrid verified 7. The table explains both denominators and links to the evaluation. The reviewed counts and source measurements must agree before approval. A new recorded evaluation would require updating the pinned evidence. No supplier records or individual requests were imported.

CSV generation requires explicit rights confirmation and an HTTPS evidence link on the approved investigation. Editing the counts resets the permission state. A permitted download is generated from those rows on demand. There is no standalone public file that could outlive withdrawal. The rights exercise used a synthetic approval in disposable storage. Drone results remain aggregate only.

### Studio reminders and evidence

| Profile | Approved | Private working | Pending approved changes | Public articles | Approved reminders | Working reminders |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Owner | 207 | 3 | 0 | 0 | 41 | 41 |
| Phase 7 review | 207 | 0 | 0 | 0 | 41 | 41 |
| Phase 8 review | 207 | 5 | 0 | 0 | 41 | 53 |

All three approved sets had zero validation errors. A read-only check under the Phase 8 validation rules flagged one issue in the existing Owner working set. Its private content was left in place. Phase 7 had no working errors. In Review8, the four unverified proposals fail the verification and rights gate as intended. All five working revisions are excluded from the candidate.

- Each approved profile has 14 missing source dates, 21 media items without an explicit reference and six contextual alt-text reviews. No dates were guessed. The queue shows the editor, related views, source, possible static references and résumé checks. Generated paths, technical descriptions and embedded PDF uses require human judgment. No media was removed.
- Phase 8 proposes 336 Android unit tests per selected PersonalVoice and CoreRelease host build, 92% detector mAP for the goalie, and 57.9% baseline and 59.4% regime-aware weekly directional accuracy for the historical 2020–2025 test window. These are proposed structured representations of existing portfolio evidence. The counts establish neither physical voice testing nor saves nor future forecasting performance.
- The proposals add four source-date reminders, four checks of affected outputs and four missing evidence reminders. Keep unresolved entries open or record an explicit reason for deferral or unknown status. Marking an image decorative requires a reason. Keep review date distinct from publication date.

## Local history

| Commit | Scope |
| --- | --- |
| `feacd23` | Project-linked Journal tools and recommendations |
| `2865181` | Role links, résumé pairing and project identity |
| `3c6a0c0` | Mission-X drive experiment and exhaustive numerical tests |
| `11ad68e` | Five-group evaluation and CSV gating |
| `8e41b5f` | Search shortcuts and résumé result visibility |
| `715b986` | Private application preparation |
| `d507c0d` | Launchers, advisory decisions and evidence proposals |
| `3f422f0` | Route-specific loading, contrast and browser tests |
| `91a8119` | Search prefetch and equation contrast fixes |
| `d10e8bd` | Approved article social images and withdrawal regression test |
| `7a9a63f` | Activate model controls after hydration and preserve no-script readings |
| `adbba42` | Assert readiness before sending keyboard input |

Keep the site and Studio profiles as they are until the owner separately authorizes any transfer, approval, merge, push, deployment, domain change or reconciliation.
