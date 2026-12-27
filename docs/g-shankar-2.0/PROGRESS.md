# Night Sky development log

## P0.1 and P0.2 • Isolation and baseline

The original worktree on feature/portfolio-project-modernization was clean at 0aac605. Remote HEAD, origin/master and the reference snapshot agree on df50626f1f14838b5418870b0716761266eb2a7a. The existing checkout is an ancestor with identical files. The older local master stays at d575a75. Created feature/g-shankar-2.0 in the sibling gourishankar-portfolio-night-sky worktree. The sibling gourishankar-portfolio-night-qa holds the untracked reference, logs, reports and captures. No production changes.

Inspected the 15 HTML documents and portable preview in Chromium, styles, generator, source modules, fonts and fixtures. Reference tests passed, including 227 internal references, both PDFs, eight model scenarios and 25 search cases. Avatar and both PDF hashes match the existing repository. Baseline npm ci, ESLint, tsc, Next build and both scripts/validate-* checks against the production server passed. npm reported 19 advisories. Captured all 15 local routes at 1440 and 390. See EXISTING_SITE_AUDIT.md.

## P0.3 and P1.1–3

Added the ID-keyed catalog, typed models, static SVG generator, shared primitives, local fonts, header, footer, alternate theme control, portrait hero, grouped gallery filters and search. Retained the original category values, any-tag matching and featured semantics. Updated Next, React, ESLint config and transitive fixes locally. The final KaTeX override resolves four transitive low findings and needs a math rendering check. npm audit now reports zero. Earlier baseline medians were performance 72, accessibility 94, best practices 96, SEO 100, LCP 907 ms and TBT 2099 ms.

## P1.4–8

Implemented details, the evidence rail and source galleries, all eight labs with keyboard controls and dynamic Three.js enhancement, profile and skills pages, local answers and the article pipeline. Added supabase/migrations/0001_articles.sql and tests backed by in-memory PostgreSQL. The supplied draft was rendered to a private review file in the QA folder. No hosted project, provider client or public draft was created.

## P1.9–10 • First pass

Production build, type checking, lint and 44 unit/fixture tests passed. Initial mobile Lighthouse runs scored 99, 100, 100 on Home. The first browser run exposed Firefox dialog dismissal, a WebKit floating point difference in star radii, prefetch activity during search and overly specific assertions about a root slash, fragment-only navigation, tab defaults and the expected IK angle. Fixed the keyboard handler, prefetch behavior, numeric formatting and tests. The isolated output export trial failed at the dynamic social image handler and metadata routes. Explicitly marked robots and sitemap static, moved OG to the Node runtime, and retained the full Next server build for review.

## P1.9–10 • Review build

Repaired magnified navigation, accessible naming for the active resume, cross-engine coordinate stability, deferred star context handling, image dimensions and explicit loading of the first gallery row. The initial postbuild scan attempted to read a metadata directory as a file. Restricting the scan to files fixed it. The final scan covers 254 files. The Markdown math test and separate production article fixture passed, including exclusion of the private draft.

Final checks passed for npm ci, npm audit (zero findings), lint, TypeScript, 44 unit/fixture cases, production build and both HTTP validators. Playwright ran 27 passing cases with six intentional Chromium-only exclusions on the other two engines. The QA viewer covers 165 route capture paths across the three designs. The 115 redesigned PNGs include additional full-page and interaction captures. See REVIEW.md for Lighthouse medians and the 232 ms interaction outlier. The dev server was verified on loopback 3100 and left running.

Changed areas include src/app, src/components, src/lib, src/labs, src/content, src/data/answers.json, public/figures, public/fonts, scripts, tests, supabase/migrations, project configuration and this documentation. Next generated its default managed AGENTS.md during local startup. The local dependency install for the disposable export trial remains in the QA folder because recursive cleanup was blocked by the command policy.

Open work consists of user design review, manual assistive technology and device testing, real-user performance evidence, and sign-off before articles, any hosting or external integration. No credentials or online services were provisioned.
