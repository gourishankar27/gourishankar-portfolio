# Phase 4 acceptance matrix

Scope follows the owner's latest direction. Independent local work is authorized. The owner will handle Vercel on a different account. No hosted project, review deployment or beta exists from this run. Each row refers to its matching phase document. **Completed** applies to the stated scope. External dependencies are listed separately.

| Package | Requirement | Status | Implementation and verification |
| --- | --- | --- | --- |
| P4.0 | Repository and workspace isolation | Completed | Verified 10506a8 and all worktrees. Isolated new branch and preserved local work. |
| P4.0.1 | Independent Studio database copy | Completed | Read-only source snapshot. 86 objects verified. Separate home, owner key, ports and backup. |
| P4.0.2 | Baseline and verification | Completed | Phase 3 install, original 97 tests, 107 matching output hashes and independent staging. |
| P4A.1 | Existing production audit | Partially completed | Public endpoints, Git deployment history and stable markers recorded. Provider account and project ownership unverified. |
| P4A.2 | Phase 3 outstanding issue review | Partially completed | Fixed aliases, public biography coverage, image descriptions and retrieval. Human review and physical tests remain. |
| P4A.3 | Editorial warning classification | Completed | 56 original issues triaged individually in 4A. 28 notices remain in local content health. |
| P4A.4 | Scientific evidence verification | Pending manual verification | Evidence field gate, source and simulation scope checked. Original report and precise run date unavailable. |
| P4A.5 | Hosting and cost evaluation | Completed | Compared Vercel, Netlify and Cloudflare with server and free-tier constraints. See cost review. |
| P4B.1 | Release candidate architecture | Completed | Versioned schema 2, sorted approved revisions, edges, withdrawals and target. |
| P4B.2 | Approved file allowlist | Completed | Reviewed code list, separate public lock, approved data and referenced assets only. 169 files. |
| P4B.3 | Private content exclusion | Completed | Canary, private articles, provider links and credential patterns checked across staging and served output. |
| P4B.4 | Release comparison interface | Completed | Field, page, route, largest file and order comparisons. One changed home record in B. |
| P4B.5 | Independent production build | Completed | Independent offline install, optimized Next build and 16 routes working without Phase 4 Studio. |
| P4B.6 | Release integrity validation | Completed | Digest and revalidation, manual approval, missing and modified files, stale approvals refused. |
| P4C.1 | Hosting provider configuration | Partially completed | Pinned CLI, profile and target contract ready. No intended provider login. |
| P4C.2 | Deployment target safeguards | Completed | Exact destination and quota fixtures, rejected protected domains, no automatic project creation or fallback. |
| P4C.3 | External authorization checkpoint | Pending manual verification | Owner declined connected account and chose self-service. Follow the Windows guide. |
| P4C.4 | Isolated hosting project setup | Pending manual verification | Owner to create and verify a new, empty, Git-disconnected project. |
| P4C.5 | Protected placeholder deployment | Pending manual verification | Owner to apply all-deployment protection and upload only an inert page. |
| P4C.6 | Access protection verification | Pending manual verification | Loopback protection passed. Owner to verify both hosted addresses and direct requests. |
| P4D.1 | Publication Manager 2.0 | Completed | Owner UI, change review, approval, separate publish confirmation, job history, targets and locked beta. |
| P4D.2 | Deployment provider abstraction | Partially completed | Provider interface and pinned CLI adapter implemented. No real provider contract run. |
| P4D.3 | Local provider simulation | Completed | Independent simulation with protected review, beta, progress and re-verification. |
| P4D.4 | Secure authentication integration | Partially completed | Owner, CSRF and missing credential tests passed. Real profile, provider session and renewal unverified. |
| P4D.5 | Deployment execution | Partially completed | Local queue, validation, handoff and checks exercised. Real transfer/build pending. |
| P4D.6 | Publication history | Completed | SQLite jobs, release data, channel selection, inspection, archive, receipt details. |
| P4D.7 | Failure handling and recovery | Partially completed | Local recovery, duplicate protection, retry and interrupted process fixtures. Real reconciliation pending. |
| P4D.8 | Open on Phone functionality | Pending manual verification | Local HTTPS-only QR generation gated on hosted evidence. Physical phone testing pending. |
| P4E.1 | Release A | Partially completed | Local protected A approved and verified. Hosted A pending. |
| P4E.2 | Release B | Partially completed | B swapped the first two highlights. No other changed record. Hosted B pending. |
| P4E.3 | Recovery rehearsal | Partially completed | Returned to verified A with private URL selection in simulation. Provider rollback untested. |
| P4E.4 | Website independence verification | Partially completed | 272 requests on 16 pages with editor and preview off. Hosted operation with computer offline pending. |
| P4E.5 | Failure scenario verification | Completed | Local and mocked failure coverage in deployment and publication tests and disposable UI drill. |
| P4E.6 | Existing production comparison | Completed | 18 stable entries matched twice. Existing aliases, public pages, PDFs and redirects preserved. |
| P4F.1 | Public beta workflow | Completed | Separate target, private review prerequisite, digest and explicit decision. Loopback beta tested. |
| P4F.2 | Public content verification | Partially completed | Local beta verified. Human rights, historic deployments and hosted public bytes remain open. |
| P4F.3 | SEO and indexing controls | Completed | Local crawler access and noindex verified in beta. Hosted crawler response pending activation. |
| P4F.4 | Public beta authorization checkpoint | Awaiting authorization | Requires separate public approval after a verified private deployment and privacy review. |
| P4F.5 | Optional authorized public beta publication | Awaiting authorization | Disabled. No public beta URL or production change. |
| P4G.1 | Release history and rollback | Partially completed | Verified local history and private reselection. No actual provider rollback. |
| P4G.2 | Backup and recovery | Partially completed | Encrypted same-device rehearsal and verified owner backup. Separate-device test outstanding. |
| P4G.3 | Cost monitoring | Partially completed | Local usage, manual estimates and limits present. Verified intended account telemetry unavailable. |
| P4G.4 | Security verification | Partially completed | Local security suite passed. Real hosting identity and access checks outstanding. |
| P4G.5 | Performance and accessibility | Partially completed | Three engines, seven viewport sizes, axe and Lighthouse. Manual physical device, NVDA and field data absent. |
| P4G.6 | Complete automated regression | Completed | 111 tests passed, 45 browser passes, six intentional skips. Build, audits and HTTP suites passed. |
| P4G.7 | Operator documentation | Completed | Local launch, commands, private hosting, verification, withdrawal and recovery documented. |
| P4G.8 | Final acceptance review | Completed | Local review and 49-image gallery completed. External work clearly separated. |

## Cross-cutting requirements

| Prompt area | Status | Evidence or boundary |
| --- | --- | --- |
| 1–2 preserve the portfolio and previous phases | Completed | [Baseline](PHASE_4_BASELINE.md), public suite, identical home comparison at seven sizes |
| 3, 3.1, 3.2 local isolation | Completed | Separate owner DB, source, media, rehearsal copy, 3400–3402. Existing listeners retained |
| 4 recurring cost | Completed | No paid service, trial, upgrade, hosted database, tunnel or domain. [Cost assessment](ZERO_COST_VERIFICATION.md) |
| 5 production isolation | Completed | No changes to live project, integrations, hosting, variables, aliases, TLS, DNS or GitHub |
| 6 first decision | Pending manual verification | Owner reserved hosting. No assistant authorization to create anything remotely |
| 6 second decision | Awaiting authorization | Requires specific public address and verified private evidence |
| 7 documentation | Completed | All 20 requested files, local evidence outside source |
| 8.1 ownership | Blocked | Headers and GitHub events identify provider. Intended account access belongs to owner |
| 8.2 advanced replay | Deferred with justification | Existing labs remain functional. No release dependency |
| 8.2 original execution report | Blocked | No original dated run file available. Retained simulation qualification |
| 8.3–10.3 packaging and hosting | Partially completed | Local packaging and strategy complete. Hosted checks owner-managed |
| 11.1–11.8 manager | Partially completed | Local controls and adapter, real authentication, history and phone outstanding |
| 12.1–12.5 deployments | Partially completed | A, B, return, failure drills and independence verified locally only |
| 13.1–13.2 public beta | Awaiting authorization | Rehearsal and noindex complete. No promotion |
| 14.1–14.6 operations | Partially completed | Local checks and history complete. Physical and provider tests pending |
| 15 Windows | Completed | [Startup and operations](PHASE_4D_STUDIO_PUBLISHING.md). No new service or scheduled task |
| 16 delivery sequence | Partially completed | Local checkpoints grouped by connected changes. External packages pending |
| 17 visual QA | Completed | 49 private images and interactive gallery. No unauthorized hosted captures |
| 18 report | Completed | [32-point review](REVIEW.md), links, actual local operating status |
| 19 prohibitions | Completed | No push, PR, merge, production update, account change, hosting upload or public activation |

Additional coverage and specific failure cases are in the [verification log](PHASE_4E_DEPLOYMENT_VERIFICATION.md).
