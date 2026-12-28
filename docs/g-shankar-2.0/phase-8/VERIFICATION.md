# Local verification record

[Acceptance](ACCEPTANCE.md) · [Review and recovery](REVIEW.md) · [Human checks](USABILITY.md)

The tests used Windows, the existing source checkout, isolated copies of the allowlisted build inputs and local SQLite. Installation for the isolated builds used the locked dependencies and the offline npm cache. The approved site, editor and preview use three distinct loopback ports. The synthetic publisher and rollback probes ran on separate temporary listeners.

## Results

| Check | Observed result |
| --- | --- |
| Production builds | Both the Phase 7 baseline and Phase 8 passed validation, compilation, type checking and output checks. Postbuild checked 288 and 292 files respectively. The separate Studio package build also passed. |
| TypeScript and ESLint | Passed in the source checkout. Incremental type metadata stayed under Review8. |
| Node tests | 168 passed, zero failures, one test deliberately filtered out before execution. Includes validation, calculations, Studio revision and private comparison behavior, export, rights, backup, restore, approval and branch safeguards. |
| Playwright | 78 passed, zero failed, six explicit browser skips. Chromium 28, Firefox 25 and WebKit 25. Three workers, no retries. |
| Portfolio and profile HTTP validators | Both passed on port 3802. Coverage includes eight detail pages, six filter queries, 44 assets, project social images, canonical metadata, redirects, anchors, identity and skills, résumé selection, exact PDF bytes, downloads, sitemap and unknown URLs. |
| Studio package probes | 97 checks passed on the running candidate. Release marker matched the validated manifest. The 719-file build exclusion scan and distinct 697-file output inventory use overlapping file sets and are not added together. |
| Search | All 57 curated cases passed the search function tests. A separate Chromium run replayed all 57 against the search dialog after loading, with networking disabled, zero requests and zero mismatches. Empty input has no answer rows and shows four role and PDF shortcuts. |
| Drive model | 21 forward × 21 lateral × 41 yaw inputs × 2 modes. All 36,162 inverse and forward conversions matched the applied command within 1e−12. Checked signs, zero, reverse, spin, diagonal, mixed commands and the supplied HTML companion. |
| Responsive and accessibility | Existing full-page Chromium axe checks and scoped cross-browser checks passed. Both themes, keyboard, history, script-free reading, reduced motion, emulated touch, no WebGL and context-loss cases ran within the browser matrix. No automatic result substitutes for an assistive-technology user. |
| Printing | Chromium generated each role on a single A4 and US Letter sheet with 12 mm margins. Inspected all four rendered images. Browser tests also check print layout. Private brief tests intercepted print and clipboard actions and inspected print media without writing real notes to the clipboard or printer. |
| Local-only behavior | No hosted writes, deployments, owner actions, question logging, new services or real approvals. A read-only redirect check observed HTTP 308 from the apex to the original Vercel hostname and HTTP 200 from www. No change made. Revisit the apex destination separately if desired. |

### Exact exclusions

The existing live-publish integration test beginning “An isolated master publishes” performs a bare clone and exercises a Git push. It was excluded to respect the single-checkout and no-push requirements. The remaining live-publish guard tests ran. The older fixed-port Studio regression driver targets protected profiles and was not launched. Isolated Studio tests, HTTP validators and direct Review8 UI checks covered the relevant actions instead.

The six Playwright skips are three cases declared Chromium-only, each skipped by Firefox and WebKit. They cover WebGL context loss, the alternate-theme dialog and zoom scan, and the all-pages axe sweep. Scoped role, investigation and drive checks ran on all three engines.

The public suites were run with these commands from a Review8-scoped PowerShell session. They assume the approved candidate is running. Use the launchers for ordinary review.

```powershell
Set-Location -LiteralPath 'G:\Project\AllFeaturedProjects\gourishankar-portfolio'
$review = Join-Path $env:LOCALAPPDATA 'GShankarPortfolio\Review8'
$env:STUDIO_PROFILE = 'review'
$env:STUDIO_OFFLINE = '1'
$env:STUDIO_HOME = Join-Path $review 'studio'
$env:STUDIO_DRAFTS = Join-Path $review 'empty'
$env:STUDIO_PORT = '3800'
$env:PREVIEW_PORT = '3801'
$env:CANDIDATE_PORT = '3802'
$env:TEMP = Join-Path $review 'temp'
$env:TMP = $env:TEMP
$env:TMPDIR = $env:TEMP
$env:NEXT_TELEMETRY_DISABLED = '1'
$env:BASE_URL = 'http://127.0.0.1:3802'
npm.cmd run typecheck -- --tsBuildInfoFile "$review\qa\ts.tsbuildinfo"
npm.cmd run lint
node --import tsx --test --test-skip-pattern="An isolated master publishes" tests/*.test.ts
node node_modules/@playwright/test/cli.js test --output "$review\qa\manual-run"
node scripts/validate-portfolio.mjs --base-url $env:BASE_URL
node scripts/validate-profile.mjs --base-url $env:BASE_URL
```

## Browser observations and fixes

- Initial hidden quick links duplicated matches for navigation and résumé locators. Mounting shortcuts only while the empty dialog is active and pairing each result once restored the existing flows.
- Light theme axe failures exposed a low-contrast copy control, then the equation disclosure on the dark experiment panel. Scoped foreground colors fixed both. Firefox also observed a local Next.js prefetch during a résumé query. Disabling prefetch on the extra result links removed it. Full browser regressions were rerun.
- Across 320 × 568, 390 × 844, 768 × 1024, 1024 × 768, 1440 × 900 and 1920 × 1080 the drive and reading surfaces fit. Scoped axe scans ran at widths 390 and 1440 in dark and light themes. A separate disposable Chromium profile applied native 200% tab zoom. Home, both profiles, Mission-X and OwnerPilot showed no horizontal document overflow at 709 CSS pixels. The keyboard mode change also worked at this zoom.
- A separate touch-emulation pass used the follower, diagonal, reset and velocity slider. A five-second network-idle wait on the locked preview timed out once. The rerun waited on the actual unlock notice, verified the denied fetch and checked the candidate 404. Real phone use and screen-reader comprehension remain open.
- The first implementation delivered the drive interaction code on other project pages. After splitting the module, Chromium response inspection found the implementation on Mission-X and absent from home, Projects, Robotics, Applied AI and Automated Goalie.
- A later full run had 77 passes, six skips and one WebKit failure on a fast first click of **Block route**. Repeated navigations reproduced clicks during hydration. The model controls now stay disabled while the browser attaches the handlers. The Mecanum controls also wait for the initial query to load. A repeat on the corrected production build changed the route from 16 to 18 steps on all 26 rapid attempts. The static diagram and table remain available with scripting off.
- The next run also recorded 77 passes and one WebKit failure. The test sent End before the star tracker slider was enabled. The test now asserts the experiment is enabled before issuing any key, retaining every model, value and reset assertion. In 16 fresh WebKit loads the slider was disabled at the load event all 16 times. All 16 attempts produced the expected 72 visible stars after readiness.
- The initial article social URL could still draw a caller-supplied title after article removal. Article cards now use a slug resolved against the public snapshot, discard title overrides and request no storage. A local synthetic build returned an image, and the subsequent clean build returned 404 for that same URL. External caches were not tested.

## Privacy and recovery

1. **Profile isolation.** Read-only comparisons of documents, revisions, jobs, channels, settings, withdrawals, releases and publication records for Owner and Review7 matched preflight fingerprints. All six original listener process IDs remained unchanged. No private drafts were transferred. Owner data was never opened for migration.
2. **Private versus approved.** The authenticated preview rendered the new working story and signed plot. Without a session the preview shell offered an unlock prompt and both draft and approved data APIs returned 403. An unauthenticated media request also returned 403. The private article URL returned 404 on the candidate. The release comparison excluded the five working revisions. The review UI exposed no production publish action.
3. **No private output.** All 22 generated JSON records or collections matched the approved source snapshots. Both isolated builds were checked for private markers, the unpublished article identifiers and content fragments, proposed measurement IDs, synthetic fixtures and credential patterns. No matches. A separate scan of the local feature-branch changes found no private story markers or private file types. The export contains zero articles. Review folders, keys, logs, screenshots and databases remain outside Git.
4. **Synthetic rehearsal.** A separate disposable database exercised a ninth project and a synthetic article. Project links, Journal, Publications, RSS, sitemap, search, article HTML and social metadata reflected publication and withdrawal. A second image-specific test returned 200 with a PNG and then 404 for the article and its social URL after removal. A previous package containing the now-withdrawn article failed validation during rollback.
5. **Offline application brief.** Two synthetic roles were prepared, edited, reordered, reduced, printed in emulation and cleared while offline. One requirement asked for an unsupported localization measurement and received an explicit gap. No requests occurred. The draft marker stayed out of URLs, browser storage, copied links, SQLite, write-ahead log, runtime logs and all 88 files in a fresh verified backup. Activity count, quality reports, export revision and release digest were unchanged. All ten generated links resolved anonymously against equivalent local paths, including their fragment targets. No employer was contacted.
6. **Advisories and migration.** All 39 groups returned from the editor to the same reminder. Reason, stale token, automatic reopening, date and approval invalidation tests passed. Evidence staging created four private proposals once, zero on repetition and zero after restore. No source dates or rights were inferred.
7. **Backup and rollback.** A verified snapshot restored to a new private directory with 212 records, 86 stored assets, zero changed records and zero active publication channels. Two clean approved exports and the restored export agreed across 110 files. A separate loopback listener switched from the newest candidate to its prior local version and back. The release marker matched all three times. The temporary listener was stopped. This exercises local rollback only.

## Production performance

The table compares Phase 7 (`91ca81d`) with Phase 8 (`7a9a63f`). Each cell shows the earlier median followed by the new median. Measurements used local production builds on the same Windows machine. Each route had one unthrottled warm-up omitted from the results and three measured navigations in fresh Chromium contexts.

| Route | LCP in ms | Load event in ms | CLS | Encoded JS in KiB | Total in KiB |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home | 1648 → 1628 | 2161 → 2165 | 0.0010 → 0.0009 | 153 → 154 | 348 → 349 |
| Robotics | 1312 → 1436 | 1878 → 1857 | 0.0074 → 0.0073 | 153 → 154 | 286 → 287 |
| Applied AI | 1296 → 1492 | 1850 → 1880 | 0.0085 → 0.0109 | 153 → 154 | 285 → 286 |
| Mission-X | 880 → 852 | 2117 → 2145 | 0.0017 → 0.0017 | 202 → 213 | 343 → 360 |
| OwnerPilot | 1180 → 1092 | 2120 → 2119 | 0.0000 → 0.0000 | 202 → 205 | 350 → 353 |

The mobile setup used 390 × 844, device scale 2, touch emulation, reduced motion, 4× CPU slowdown, 100 ms latency, 200,000 bytes/s downstream and 93,750 bytes/s upstream. Performance observers measured largest contentful paint and layout shifts without recent input. Total size includes the encoded response bodies for navigation and resources through the sampling point. The load event measures a different milestone from LCP. Raw samples are in the private QA folder.

All five final medians were below 1.7 s. The largest individual Phase 8 CLS was approximately 0.0120. The role pages took 124 and 196 ms longer to reach their largest paint. Both added approximately 1 KiB of encoded script. Investigate text and font timing on a phone before drawing a conclusion from three runs. Mission-X added 11 KiB of JavaScript and 17 KiB overall. Its LCP varied across development runs, including an earlier 1,028 ms median. These small samples do not establish a field improvement.

These are local lab measurements. There is no real-user INP, Lighthouse score, hardware trial or traffic inference in this comparison. [Manual checks and the separate reader protocol](USABILITY.md) remain pending. No readers were contacted. Search Console data was unavailable in this review.
