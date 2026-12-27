# Verification runbook

Use PowerShell in the sibling worktree. Run the following for a clean rebuild with the development server stopped. The final development server uses a different port from production QA.

```powershell
Set-Location -LiteralPath 'G:\Project\AllFeaturedProjects\gourishankar-portfolio-night-sky'
$env:NEXT_TELEMETRY_DISABLED = '1'
npm.cmd ci
npm.cmd audit
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run start -- --hostname 127.0.0.1 --port 3101
```

In a second PowerShell window at the same path run the following. The browser install can be skipped when the pinned binaries are already present.

```powershell
npx.cmd playwright install chromium firefox webkit
npm.cmd run test:http
npm.cmd run test:e2e
```

| Test family | Evidence |
| --- | --- |
| P0 reference | From the extracted G-Shankar-Night-Sky directory run node tests/check.mjs. The portable HTML is only a review artifact. |
| Unit tests | tests/models.test.ts covers canonical mapping, all algorithms and local retrieval, including all supplied questions. tests/content.test.ts exercises Markdown tables and figures through the article workflow, KaTeX, typed snapshots, duplicate IDs, private fields, stale revisions, simulated outage, withdrawal and real SQL policies in PGlite. |
| Build | The prebuild checks 8 model assignments, stills and public links. The postbuild checks output for the supplied draft, withdrawn IDs and selected credential patterns. A new confidential source needs its own exclusion checks. |
| HTTP | Both legacy validators retain content, factual assertions, image, document, filter, OG and redirect checks. The profile validator separately pins archive identity and the verified Night Sky content base. The UI assertions now follow three highlights and two resume cards. |
| Browsers | Playwright checks 15 routes, all chapter IDs, query semantics, history, refresh, no JS, disabled WebGL, keyboard, touch, menu, downloads, invalid IDs, answer traffic, playback and reset. Screens cover 320×568, 390×844, 768×1024, 1024×768, 1440×900, 1920×1080 and 667×375. |
| Accessibility | Chromium axe checks WCAG 2 A and AA tags through 2.2. Also exercise the light theme, search, focus return, 200% CSS zoom and touch input. WebKit explicitly focuses the skip link before Enter because of native link tab preferences. A screen reader session is still recommended. |
| Performance | Use a fresh Chrome profile on each run against the optimized localhost server. Report the median of three Lighthouse mobile runs. INP from a scripted local browser is a lab sample. No local check establishes real-user p75. |

The sibling gourishankar-portfolio-night-qa folder contains capture.mjs, matrix.mjs, input.mjs, measure.mjs, the extracted kit, raw reports, fixture output and screenshots. Run the QA-only scripts there while the optimized site is on port 3101. Example commands are `node matrix.mjs`, `node input.mjs` and `node measure.mjs after /`. The QA tool dependencies remain separate from the app. The fixture Markdown authoring test used a disposable copy of the worktree, with the supplied draft and a published test note in a separate input directory.

After verification stop only the QA server with Ctrl+C in its own console. For local editing run `npm.cmd run dev -- --hostname 127.0.0.1 --port 3100`.
