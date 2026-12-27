# Phase 3 acceptance matrix

Use [the operator guide](REVIEW.md), [test report](PHASE_3G_RELEASE_READINESS.md) and [visual evidence](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-phase-3-qa/review.html) together. Status describes this machine and the stated test scope. A passing rehearsal does not mean every use case in the corresponding package has been independently verified.

- **Completed** means implemented and exercised at the stated scope.
- **Partially completed** identifies a working subset and the remaining gap.
- **Blocked** identifies missing material or access.
- **Pending manual verification** needs a human or different device.
- **Deferred with justification** indicates an intentional scope or authorization boundary.

## Context and foundation

| Request | Status | Implementation, verification and remaining work |
| --- | --- | --- |
| 1 · Night Sky and independent routine management | Partially completed | All requested content families have editors. Home comparison at seven sizes and legacy HTTP checks passed. Some extended biography, structured templates and engineering logic still require code. |
| 2 · Zero additional recurring service cost | Completed | Local filesystem, SQLite, on-demand services, installed optional model and independent public build. No paid provider, hosted resource, upgrade, trial, tracking or tunnel. See [cost limits](ZERO_COST_ARCHITECTURE.md). |
| 3 / P3.0 · Verify and isolate Git and ports | Completed | Clean local Phase 2 b78b33b ancestor. Separate feature/g-shankar-2.0-phase-3. Existing worktrees and 3100/3200 preserved. Local checkpoints only. |
| 4 / P3A.1 · Audit prior delivery | Completed | [Baseline](PHASE_3_BASELINE.md) includes the actual data, routes, tests, lab registry, previews, drafts, SEO, adapter and prior release constraints. 88 initial tests passed. |
| 5 · Documentation | Completed | Twenty requested documents in this directory. [Decisions](DECISIONS.md), [log](PROGRESS.md) and [architecture](PHASE_3_ARCHITECTURE.md) include ownership, storage, dependency and license notes. |
| 6.1 / P3A.2 · Separate private application | Completed | Private React and Tailwind entry, Node and esbuild. Shared types, renderer, pages, search and labs. Standalone public Next build passed without editor source. |
| 6.2 / P3A.3 · SQLite architecture | Completed | [Schema](DATABASE_SCHEMA.md), [22 record kinds](CONTENT_MODEL.md), FK pointers, version 1 migration, transactions, optimistic checks, revision history, relational indexes and recovery. Import and rollback tests passed. Future versions will need new migrations. |
| 6.3 / P3A.4 · Import, backup, reconcile | Completed | Dry run, original archive plus seven private source files, 193 documents, three private drafts, 88 file paths, no broken references. Idempotent initialization, deep comparisons and reader checks passed. Source differences are reported for manual reconciliation. |
| 6.4 / P3A.5 · Security and local identity | Completed | [Security](SECURITY.md) and tests/owner.test.ts. Loopback, owner session, origin and CSRF guard, constrained storage, Markdown and media validation, preview lock, anonymous rejection, logout and public exclusion exercised. Single trusted Windows user is assumed. |
| 6.5 / P3A.6 · Dashboard | Completed | Orbital brand, collapsible rail, search and shortcuts, statuses, confirmations, document recovery, counts, linked warnings, storage and release history from the database. Three-engine sweep and axe. No fabricated analytics. |

## Editing, preview and engineering

| Request | Status | Implementation, verification and remaining work |
| --- | --- | --- |
| 7.1 / P3B.1 · Lifecycle | Completed | Draft, review, approval, archive, withdrawal, restore, prepared and baseline-live pointers. Manual approval gate tested. External publication deliberately disabled. |
| 7.1 / P3B.2 · Save and recover | Completed | Existing documents autosave, manual save, dirty guard, undo, timestamps, summaries, comparison and append-only restore. Reload, stale-base rejection and rollback tested. Finish new forms before closing. |
| 7.2 / P3B.3 · Private live preview | Partially completed | Draft and approved frames, compare, resizable phone through desktop, page selection and standalone preview. Reuses real page functions. Saved valid content appears after refresh. Next image optimization, server redirects and metadata need the actual build. |
| 7.3 / P3B.4 · Dependency tracking | Partially completed | Explicit references, measurement tokens, PDF review flags, project and skill matches. Validated affected pages and search. Independent numbers, external PDFs and implicit design references require human checks. |
| 7.4 / P3B.5 · Manipulation pilot | Completed | Disposable edit, source and distribution review, frame comparison, affected answers and résumé, restoration, approved export and withdrawal regression. No edits to original measured values. |
| 7.4 and 9.4 · Original execution log | Blocked | Local checkout lacks the original underlying execution report. Only the reviewed Phase 2 execution text was available. Recheck raw source and experiment date before independently certifying the result. |
| 8.1 / P3C.1 · Profile and home | Partially completed | Identity, affiliation, contact, GitHub, LinkedIn, introduction, portrait path/alt, desktop/mobile positioning and zoom, ordered features and CTAs. Tested crop, slot swaps, restore and preview. Extended history remains partly fixed. |
| 8.2 / P3C.2 · Visual editor | Completed | Three presets, colors, fonts, stars, intensity, orbits, branding, spacing, motion, contrast checks and visual comparison. Saved revisions use normal restore. Default baseline checked across seven widths. Full palette combinations need visual review. |
| 8.3 / P3C.3 · Career records | Partially completed | Create and edit supported roles, education, GPA, awards, certificates and publications with order, links, lifecycle and dates. Check chronology and supporting attachments per record. No universal chronology constraint or independent employer verification. |
| 8.4 / P3C.4 · Résumé slots | Completed | PDF validation, private upload, metadata, selection, confirmation, notes, independent version restore, approval, active path and byte assertions. Legacy URLs verified. No automatic PDF rewriting. |
| 8.5 / P3C.5 · Skills | Partially completed | Categories, node labels, aliases, cross-links, supporting projects and list view. Duplicate, missing, orphan and self-link diagnostics. Twelve-position map plus list. Complex graph cycles and skill equivalence require review. |
| 9.1 / P3D.1 · Project manager | Completed | Stable IDs, edit, order, copy as draft, archive, history, media, case sections, related records, reports, SEO and approval. Eight old projects and one isolated additional project verified. Slugs locked. |
| 9.1 / P3D.2 · Creation wizard | Completed | Five grouped steps generate six linked drafts. Reviewer finishes related articles, assets, claim details and release checks in linked editors. Synthetic case built and opened. |
| 9.2 / P3D.3 · Demo studio | Partially completed | Eight working model templates with defaults, bounds, limitations, instructions, links, named presets and real preview. No standalone arbitrary architecture-diagram designer, new solver or universal replay editor. |
| 9.3 / P3D.4 · Challenges | Completed | Named objectives, difficulty, feedback, starting values, supported targets, reset and share. Test Challenge runs the actual model with a known solution and rejects invalid bounds. Solvability check is conservative. |
| 9.4 / P3D.5 · Evidence | Partially completed | Source panels for eight cases. One separately normalized original pilot measurement plus editor for new sourced, classified claims. Links, conditions, rights and withdrawal enforced for tracked claims. Remaining literal claims need source-by-source normalization. |
| 9.5 / P3D.6 · Dataset management | Partially completed | Private CSV and JSON, 2–100,000 tabular rows, finite two-column samples, units, missing rows, timestamps, six chart types and scrubber. Derivatives capped at 1,000 points. No general multi-stream synchronization or raw video alignment. |

## Journal, quality and operations

| Request | Status | Implementation, verification and remaining work |
| --- | --- | --- |
| 10.1 / P3E.1 · Journal | Completed | Markdown tools, split preview, headings, GFM, code, syntax, equations, media, footnotes, citations, reading aids, relationships, approval and recovery. Three existing drafts private. Synthetic article tested in built Journal. |
| 10.2 / P3E.2 · Interactive article blocks | Partially completed | Typed experiment preset, description, existing fallback, chart and links. A guided CityCar example ran on three engines. One running experiment and chart per entry with fixed placement. No arbitrary inline multi-embed layout. |
| 10.3 / P3E.3 · Media library | Completed | Private upload, search, filtering, duplicate detection, metadata, usage, version replacement, archive and restoration. Raster, PDF including exported slides, MP4, self-contained GLB, CSV and JSON. No destructive file deletion. |
| 10.3 / P3E.4 · File validation | Partially completed | Raster resizing, WebP, metadata removal, thumbnails, PDF checks, limits and raw-data exclusions tested. Video/model container checks are limited. No antivirus or universal content/rights verification. |
| 11.1 / P3F.1 · Optional Ollama | Completed | Installed local qwen3:4b tested on isolated 3315. The connector also supports installed qwen3:8b. Local-only, cloud disabled for the separate trial, no downloads. Temporary service stopped. |
| 11.1 / P3F.2 · Writing assistant | Completed | Explicit instruction, original and suggested text, edit, accept into draft, reject, manual fallback and numerical guard. Browser and model tests used synthetic content. Humans must verify facts. |
| 11.2 / P3F.3 · Knowledge | Partially completed | Editable answers, terms, questions, citations, follow-ups, associated records, ranked test console and approved-only retrieval. All expected baseline answers pass. 23/25 exact sets. Two return an extra relevant record. |
| 11.3 / P3F.4 · SEO | Partially completed | Search and sharing previews, titles, descriptions, social image, canonical path checks, indexing, sitemap, article records, duplicate and internal link checks. Structured data preview is representative. Production templates and external link checks need separate review. |
| 11.4 / P3F.5 · Content health | Partially completed | Local diagnostics, file sizes, evidence dates, search evaluation and latest single manual JSON observation. No visitor analytics, live audit service, external crawler or full Search Console export parser. |
| 12.1 / P3G.1 · Publication manager | Completed | Difference, approval, dependencies, warnings, excluded drafts, candidate history, final manifest. No new redirects. Publishing disabled. |
| 12.1 / P3G.2 · Approved export | Completed | Unique staging folders, 107 inventoried files in owner export, offline Next production build, repeat hashes. Failed builds cannot replace the previous validated selection. |
| 12.2 / P3G.3 · Private exclusions | Completed | Seeded private marker and raw dataset column, 404s, file scan, feeds, answers, static and dynamic response checks. Samples and markers cannot guarantee detection of unrelated personal text in deliberately approved documents. |
| 12.3 / P3G.4 · Recovery | Completed | Snapshot, checksums, file inventory, encrypted copy, fresh-store restore, later withdrawal, corruption and passphrase tests. Rebuilt synthetic recovered content and compared hashes. See [guide](BACKUP_AND_RECOVERY.md). |
| 12.4 / P3G.5 · Cost and health | Completed | Database, objects, derivatives, backups, release information, largest assets, optional model and local quality. Configurable thresholds, manual, stale, unknown and estimated data. No billing connection. |
| 12.5 / P3G.6 · Engineering verification | Completed | [Test report](PHASE_3G_RELEASE_READINESS.md) covers types, lint, unit, integration, database, validation, production, HTTP, three browsers, accessibility, visual, performance, dependency audit and restart. Six planned browser exclusions recorded. |
| 12.6 / P3G.7 · Zero-cost architecture | Completed | Official [plan and quota references](ZERO_COST_ARCHITECTURE.md), failure modes, Git delivery design, static constraints, optional Supabase and D1. No account change. |
| 12.5 / P3G.8 · Final review | Partially completed | Regression and visual evidence ready. Human review of imported sources, media, accessibility and experience remains. |
| 13 · Execution, checkpoints, progress | Partially completed | Ordered, grouped feature commits with checks and [progress](PROGRESS.md). Several subpackages share a commit. Final clean Next rehearsal followed the pilot content-only export. |
| 15 · Windows operation | Completed | Startup, two separate entry points, duplicate and busy-port protection, health wait, stop, validation, backup and recovery CLI. The .cmd wrapper checks prerequisites and opens via Explorer. |
| 16 · Private visual report | Completed | 63 decoded images in sibling QA directory covering all requested screens, three engines and homepage comparison. Links to owner modules avoid test-only records. |
| 17 · Handoff | Completed | [Review](REVIEW.md) covers all 26 report items. Current documentation-only commit is available from git log -1. |
| 18 · Isolation and permissions | Completed | Local only. Earlier checkouts, public website, remote branches, DNS and hosted databases untouched. No credentials, private backups or operational databases committed. |
| Deployment, cloud sync, live analytics and remote owner access | Deferred with justification | Outside this authorization. They require a separate privacy, price and eligibility decision. |
| Hardware, editorial, backup device and launcher review | Pending manual verification | Native Windows double-click in the owner's shell, NVDA, physical touch/keyboard, source rights, private file permissions, independent backup and platform eligibility remain manual. |

## Section 14 · Isolated acceptance scenarios

| Scenario | Status | Exercise and evidence in the private QA directory |
| --- | --- | --- |
| 1 · Home | Completed | Introduction, separate portrait controls, order, desktop/mobile frames, autosave, reload and restore. flows.log and tests/career.test.ts. |
| 2 · New project | Completed | Synthetic ninth project with technology, sourced teaching record, CityCar template and challenge. Generated draft preview, approved selection, independent build and three-engine challenge. tests/engineering.test.ts, synthetic.log and smoke.log. |
| 3 · Evidence | Completed | Temporary change, draft/approved frames, dependent claims and visualization, linked search, PDF review and restoration. pilot.cjs, pilot.log and tests/workflow.test.ts. |
| 4 · Article and release | Completed | Synthetic math, code, preset, chart, preview and approval. Private marker remained absent. Public Journal, feed and linked experiment exercised in restored build. synthetic.log, sweep.log and smoke.log. |
| 5 · Résumé | Completed | Test PDF, selected bytes, fixed path, independent second slot, review and restoration through approval. flows.log and tests/career.test.ts. |
| 6 · AI | Completed | Real local synthetic grammar request. Separate browser comparison, acceptance, rejection, fallback and unchanged approval checks. model3.log and flows.log. |
| 7 · Recovery | Completed | Original and restored inventories equal. Verified separate production build, encrypted recovery UI, new-store import, corruption rejection and withdrawal protection. synthetic.log, cold.log and tests/backup.test.ts. |
| 8 · Public independence | Completed | Clean approved-only build outside Studio, original route, search, model and download checks, no owner or hosted credentials. Review services restarted and disposable listeners stopped. final-profile.log, final-portfolio.log, final-browser.log and recheck.log. |
