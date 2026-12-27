# 3G • Local release readiness

Review scope is the Windows worktree and approved export. None of these measurements describes live visitors. [Workflow](PUBLISHING_WORKFLOW.md) · [Backup](BACKUP_AND_RECOVERY.md) · [Cost model](ZERO_COST_ARCHITECTURE.md) · [Private review gallery](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-3-qa/review.html)

## Checks actually run

| Check | Outcome | Private QA evidence |
| --- | --- | --- |
| Clean install and audit | Node 24.12. Initial 88 tests green. After changes npm audit reported 0 known vulnerabilities. This is a registry snapshot. | ci.log, baseline.log, audit.log |
| TypeScript, ESLint and automated tests | Exit 0 for typecheck and lint. 97 passed, 0 failed, 0 skipped including authentication, stale writes, transactions, idempotent import, approval guards, validated model parameters, immutable reference data, recovery and private markers. | verified-typecheck.log, verified-lint.log, verified-test.log |
| Next production build | Working checkout succeeded. Postbuild inspected 268 files. A separate approved-only production build installed locked packages offline, passed content checks, built Next and scanned 656 files. | checkout-build.log, owner-prepare.log |
| Content and HTTP validation | Eight projects, six listing queries, preserved anchors, all detail pages, images, eight social images, sitemap, roles, GPAs, redirects and exact PDF bytes passed. Owner-only preview rendered three drafts while the public site returned three 404s. | final-portfolio.log, final-profile.log, owner-smoke.log |
| Browser regression | 45 Playwright cases passed in Chromium, Firefox and WebKit. Six intentional skips cover Chromium-only context-loss, zoom/theme and axe cases in the other engines. No failed cases. | final-browser.log |
| Private editor | All three engines exercised authentication, preview, search shortcut, navigation and lock. Five viewport sizes each for overview and home. Chromium captured feature workspaces. No reported layout overflow in the final sweep. | sweep.log, visual-results.json, screens |
| Accessibility | 25 Chromium Studio screens had zero axe findings with WCAG 2.0 and 2.1 A/AA tags. Public Chromium axe case passed. Manual screen reader, high contrast, hardware keyboard and physical touch tests remain. | visual-results.json, final-browser.log |
| Owner restart | 193 documents. No test fixtures detected. 190 approved documents and 88 asset paths. All 107 emitted file hashes matched the previously validated manifest after final recovery and claim filtering work. Preview, lock and blocked access rechecked. | recheck.log, owner-validate.log, owner-prepare.log |
| Recovery rehearsal | Restored 194 synthetic-workspace documents and 87 distinct file objects, 0 changed records. Matching inventory before and after. A separate nine-project build with a sample Journal article scanned 666 files and ran in all three engines. | synthetic.log, smoke.log, cold.log |
| Optional model | A synthetic grammar request succeeded on local qwen3:4b after response format tightening. Client performed offline fallback and manual decision paths. | model3.log, flows.log |

The first isolated candidate exposed a Next config import issue. The working build now resolves the approved résumé adapter. The original source-preservation checks remain active. A first unstructured AI response triggered the number guard. The adapter now requests structured JSON. Chart sizing, focusable scrolling and narrow navigation were corrected before the last sweep. Early diagnostic logs are retained separately from final results.

## Browser and visual measurements

The screen gallery uses a separate test workspace. The 63 images consist of 26 module and preview screens, 30 browser and viewport checks, and 7 public homepage captures. Sizes for Studio were 1440 × 900, 1280 × 720, 768 × 1024, 390 × 844 and 320 × 568. The public comparison used Phase 2 images on disk and counted a pixel when at least one RGB channel differed by more than 16 levels. Five sizes had zero counted pixels at 320 × 568, 390 × 844, 667 × 375, 1440 × 900 and 1920 × 1080. Differences were 489 pixels at 768 × 1024 (0.0622%) and 542 at 1024 × 768 (0.0689%). This is a sampled visual check of Home.

Lighthouse ran three times per page in local headless Chromium on the independent production server. Phase 2 comparison comes from its [review](../phase-2/PHASE_2_REVIEW.md). Scores are Performance, Accessibility, Best Practices and SEO. Timing columns use medians.

| Build | Scores | LCP | CLS | TBT | Script transfer |
| --- | --- | ---: | ---: | ---: | ---: |
| Phase 2 Home | 100 / 100 / 100 / 100 | 1.655 s | 0.00109 | 0 ms | 154.3 KiB |
| Phase 3 Home | 100 / 100 / 100 / 100 | 1.654 s | 0.00109 | 1 ms | 154.3 KiB |
| Phase 2 Projects | 100 / 100 / 100 / 100 | 1.054 s | 0.00529 | 2.5 ms | 161.2 KiB |
| Phase 3 Projects | 100 / 100 / 100 / 100 | 1.054 s | 0.00529 | 0 ms | 161.5 KiB |

All six Phase 3 runs scored 100 in each category. Projects transferred about 0.3 KiB more script. Timing differences are too small to infer an improvement. No real-user INP, geographic latency, mobile hardware or production quota readings were obtained.

## Reproduction

Run npm.cmd run typecheck, npm.cmd run lint, npm.cmd test and npm.cmd run build in the Phase 3 worktree. See [operator guide](REVIEW.md) for private commands. To recheck an independently built candidate, start it on a spare loopback port per the [workflow](PUBLISHING_WORKFLOW.md). From a separate PowerShell window in the checkout use the following.

```powershell
$env:BASE_URL='http://127.0.0.1:3325'
node scripts/validate-portfolio.mjs --base-url $env:BASE_URL
node scripts/validate-profile.mjs --base-url $env:BASE_URL
npm.cmd run test:e2e
```

The browser checks require installed Playwright engines. Run baseline-specific assertions against the unchanged approved portfolio. They intentionally flag later profile or résumé changes. The private [Studio sweep](../../../studio/browser.ts) expects only the disposable review-source fixture under STUDIO_QA on 3310 and 3311. Do not direct it at the owner. Treat all QA data as private. The owner services remain on 3300 and 3301.
