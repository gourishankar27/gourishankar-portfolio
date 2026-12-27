# G Shankar 2.0 • Phase 2 local review

[Phase 2 preview](http://localhost:3200) · [Phase 1 preview](http://localhost:3100) · [Visual comparison](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-2-qa/review.html) · [Acceptance matrix](PHASE_2_ACCEPTANCE_MATRIX.md)

The local implementation spans 2A through 2G. Eight reproducible engineering challenges and a seven-step research story extend the existing case studies. Professional records, historical measurements, reports and both resume files are preserved. The Journal has zero published articles. The three complete drafts are separate local files. The outstanding decisions concern human review, original experiment assets and release authorization.

## Workspace

| Item | Value |
| --- | --- |
| Parent | feature/g-shankar-2.0, clean at ee6cd8bfe2ca6e809a4c04c1c951017b25203664 |
| Local branch | feature/g-shankar-2.0-phase-2 |
| Worktree | G:\Project\AllFeaturedProjects\gourishankar-portfolio-phase-2 |
| Verified application commit | 3036fbd1117eff9794bd98316e40d2afe25169c5 |
| Handoff revision | Documentation-only commit following the verified application. Use git log -1 --oneline for its ID. |
| Original worktree | Clean on feature/portfolio-project-modernization at 0aac605 |
| QA folder | G:\Project\AllFeaturedProjects\gourishankar-portfolio-phase-2-qa |
| Runtime | Loopback 3200 for this worktree. Phase 1 kept 3100. The optimized QA process used 3201. |
| Status | Local commits only. No push, PR, merge, hosted resource, domain or production change. |

## Where to start

[Home](http://localhost:3200/) · [Resumes](http://localhost:3200/about#resume) · [Education & Skills](http://localhost:3200/education-skills#connections) · [Experience](http://localhost:3200/experience) · [Projects](http://localhost:3200/projects) · [Achievements](http://localhost:3200/achievements) · [Publications](http://localhost:3200/publications) · [Journal](http://localhost:3200/journal)

1. [Close a street](http://localhost:3200/projects/mission-x-citycar#demo). Choose Try a road closure, then Block route. Drive, undo and copy the configuration. Opening the copied link in another tab restores the map.
2. [Read the research story](http://localhost:3200/projects/event-based-star-tracking#research-story). Select a chapter or scroll naturally. Adjust the [sensor](http://localhost:3200/projects/event-based-star-tracking#demo), toggle projection and inspect in 3D.
3. [Reach a target](http://localhost:3200/projects/vision-guided-diff-physics#demo). Flip the elbow, inspect in 3D or use manual joint control. Try an unreachable target.
4. [Review an RFQ](http://localhost:3200/projects/ownerpilot-ai-operating-copilot#demo). Compare A, B and C. Changing quantity after approval invalidates the decision.
5. [Revise memory](http://localhost:3200/projects/adaptive-digital-assistant#demo). Change a fictional preference and query the approved record before and after saving.
6. [Tune landing](http://localhost:3200/projects/autonomous-drone-navigation#demo). Compare error curves at the same speed.
7. [Intercept a shot](http://localhost:3200/projects/automated-goalie#demo). Vary observation noise and launch. Check the crossing against paddle coverage.
8. [Reweight a forecast](http://localhost:3200/projects/sp500-deep-learning-forecasting#demo). Inspect the synthetic weekly errors and sign changes.

## Packages and checkpoints

| Package | Local delivery |
| --- | --- |
| [2A](PHASE_2A_VISUAL_REFINEMENT.md) · e2d98d1 | [Baseline](PHASE_2_BASELINE.md), [screen review](PHASE_2_DESIGN_REVIEW.md), shorter project intros and phone control refinements. |
| [2B](PHASE_2B_ENGINEERING_CHALLENGES.md) · 21299b6 | CityCar pilot, deterministic registry and sharing. The measured detour adds two steps. |
| [2C](PHASE_2C_CINEMATIC_RESEARCH.md) · b8c5f39 | Seven research chapters, manual sensor and synthetic motion measurements. |
| [2D](PHASE_2D_ADVANCED_DEMOS.md) · 1a50a4a | Six other guided experiments. See the linked inventory for goals, limits and solutions. |
| [2E](PHASE_2E_ENGINEERING_JOURNAL.md) · 2d740e4 | Reading routes, evidence inventory, two supported failure analyses and private writing workflow. |
| [2F](PHASE_2F_PORTFOLIO_EXPERIENCE.md) · 8123d7b | Skills, five disciplines, resume actions and local assistant. |
| [2G](PHASE_2G_RELEASE_READINESS.md) · 3036fbd | Browser, access, build, Studio and hosting rehearsal. See [architecture](PHASE_2_ARCHITECTURE.md), [decisions](PHASE_2_DECISIONS.md), [plan](PHASE_2_PLAN.md) and [progress](PHASE_2_PROGRESS.md). |

## Private editorial review

- [Why My Simulated Robot Pushed Forward and Barely Sideways](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-2-qa/private/why-the-cube-slid.md.preview.html) draws on the supplied draft and confirmed Gazebo measurements.
- [How Spacecraft Determine Their Orientation Using Stars](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-2-qa/private/orientation-using-stars.md.preview.html) connects the two-vector geometry to speed-aware centroids and the recorded runtime conditions.
- [When an AI-Generated Quote Should Stop for Human Review](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-2-qa/private/quote-human-review.md.preview.html) distinguishes fictional unit prices from the held-out evaluation.

All previews open directly on disk. The image and project links use localhost:3200. The Markdown and editorial notes remain outside Git and the application. Do not copy the private folder to a public server.

## Verification

| Check | Result |
| --- | --- |
| Clean install, audit | 564 packages installed, 565 audited, zero reported vulnerabilities. |
| ESLint, strict TypeScript, build | Passed. Prebuild validated eight projects, mappings, stills and links. Postbuild scanned 267 files for restricted markers and withdrawals. |
| Unit and fixtures | 88 passed. Includes 61 local assistant questions, eight achievable solutions, invalid inputs, privacy, article rendering, snapshot and local PostgreSQL policy tests. |
| Assistant scope | All 30 new expected answer sets passed plus 31 prior evaluations. Browser tests checked no question traffic. The system uses curated evidence and can miss unanticipated wording. |
| HTTP validators | Eight project metadata images, 44 project image responses, six server query scenarios, chapters, canonical links, files, redirect status, PDF bytes and missing routes passed. |
| Playwright | 45 passed, 0 failed, 6 intentional exclusions. Chromium, Firefox and WebKit covered core flows, every guided objective, fresh tabs, history, inputs, journal, assistant, missing WebGL and no-JS behavior. Chromium-only extras for axe, GL loss and the light-theme/zoom sweep account for the exclusions on other engines. |
| Accessibility | No detected violations in scoped axe WCAG scans of the original 15 routes, Journal, representative challenge states, search and alternate theme. The magnified phone navigation test ran in all three engines. Additional 390 and 1440 px Chromium 200% CSS zoom checks on all eight labs had no horizontal overflow. |
| Visual comparison | 193 Chromium PNGs across 43 scenes. Six specified sizes plus 667 × 375 landscape. Reopened all captures in the viewer. No failed responses, console errors or page overflow in the route capture sweep. Home pixel differences above 16 RGB levels were at most 0.051% of pixels across seven sizes. |
| Development preview | All 16 routes returned 200 with noindex. The 18-step detour and all three private file previews worked. |

### Mobile Lighthouse

Medians from three cold Chrome profiles per sampled route against a local optimized build. These measurements preceded the final narrow, magnified header wrap fix. The final production build and browser checks include the fix.

| Route | Performance / accessibility / practices / SEO | LCP | CLS | TBT | Initial scripts |
| --- | --- | ---: | ---: | ---: | ---: |
| Phase 1 Home, repeated | 100 / 100 / 100 / 100 | 1.655 s | .00109 | 1.5 ms | 153.1 KiB |
| Phase 2 Home | 100 / 100 / 100 / 100 | 1.655 s | .00109 | 0 ms | 154.3 KiB |
| Phase 2 Projects | 100 / 100 / 100 / 100 | 1.054 s | .00529 | 2.5 ms | 161.2 KiB |
| Phase 2 Star Tracking | 100 / 100 / 100 / 100 | .904 s | .00338 | .5 ms | 192.5 KiB |
| Phase 2 CityCar | 100 / 100 / 100 / 100 | .904 s | .00290 | 0 ms | 192.5 KiB |
| Phase 2 Manipulation | 100 / 100 / 100 / 100 | .905 s | .01398 | 0 ms | 192.5 KiB |

All 15 Phase 2 samples scored 100 across the four categories. The Phase 1 report lists 159.3 KiB for Projects and 173.5 KiB for Star Tracking. The extra filter state, typed challenge logic, diagrams and controls add 1.9 KiB on Projects and 19 KiB on the tracker. Home grew 1.2 KiB. R3F remains on request. CityCar and Manipulation had no Phase 1 reports for a direct comparison.

**Interaction timing.** Repeated the mobile menu, Escape, search, typing ROS 2 and Escape at 390 × 844 in Chromium. Ten new contexts plus a second page in each measured cold and warm sessions. Both medians and nearest-rank p90 values were 40 ms. The slowest cold sample was a 48 ms button keydown and the slowest warm sample was 40 ms. Event records are in interactions.json. The historical 232 ms sample did not recur. Its cause remains unknown. Neither this nor the earlier 8/40/40 ms repeats establishes real-user p75.

**Graphics.** No initial canvas on Home, Projects, the tracker or the arm. The moving sphere made 59 SVG updates in two seconds. Yaw remained stable offscreen and under a simulated hidden signal. Across three 3D open/close cycles per flagship, idle WebGL draws were zero during each 550 ms sample and both context-loss checks returned to the fallback. JS heap after close and explicit collection measured 7.2, 7.4, 7.6 MiB for the tracker and 7.2, 7.4, 7.7 MiB for the arm. Short samples include cached modules and do not prove leak freedom or measure physical VRAM.

## Inspect local evidence

[Comparison viewer](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-2-qa/review.html) · [CityCar](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-2-qa/final/mission-x-citycar-challenge-1440.png) · [Research on mobile](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-2-qa/final/chapter-3-390.png) · [Arm in 3D](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-2-qa/final/vision-guided-diff-physics-depth-1440.png) · [Skills](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-2-qa/final/skills-1440.png)

Raw files include approved-build.log, verified-unit.log, verified-lint.log, verified-typecheck.log, verified-audit.log, http.log, browser.log, visual-check.log, captures.log, viewer.log, smoke.log, graphics.log, light.log, times.log and route JSON reports. Earlier iteration logs document issues found before the final checks. Opening local links may require using File Explorer if a Markdown reader blocks file links.

## Windows restart

The preview is already running. To restart Phase 2 only, use PowerShell. The guard refuses to stop unrelated listeners.

```powershell
Set-Location -LiteralPath 'G:\Project\AllFeaturedProjects\gourishankar-portfolio-phase-2'
$listener = Get-NetTCPConnection -LocalPort 3200 -State Listen -ErrorAction SilentlyContinue
if ($listener) {
  $worker = Get-CimInstance Win32_Process -Filter "ProcessId=$($listener.OwningProcess)"
  $parent = Get-CimInstance Win32_Process -Filter "ProcessId=$($worker.ParentProcessId)"
  if ($worker.Name -ne 'node.exe' -or !$worker.CommandLine.Contains((Get-Location).Path) -or $parent.CommandLine -notmatch 'next.+dev.+3200') { throw 'Unrelated process on port 3200' }
  Stop-Process -Id $parent.ProcessId
  if (Get-Process -Id $worker.ProcessId -ErrorAction SilentlyContinue) { Stop-Process -Id $worker.ProcessId }
}
$env:NEXT_TELEMETRY_DISABLED = '1'
if (!(Test-Path -LiteralPath '.\node_modules\next')) { npm.cmd ci }
npm.cmd run dev -- --hostname 127.0.0.1 --port 3200
```

## Recommendation and remaining work

Keep the native server build. [Hosting checks and rollback](PHASE_2G_RELEASE_READINESS.md) document personal-use eligibility, quotas, provider links and the static trial. Current added cost is $0. No hosting entitlement was assumed. The direct static build failed on request-dependent images and the empty article list. A static-only release is deferred.

Phase 3 should start with owner and first-time visitor review, NVDA, physical phones and low-power timing. Then verify clearance for each source, review the three private articles and collect approved synchronized traces before expanding replay. The current three-dimensional arm is a planar teaching model. No new hardware trial, measured Panda playback, real-user field data or hosted policy verification is claimed. Only after separate approval should publication, host evaluation against the actual account or GitHub integration proceed.
