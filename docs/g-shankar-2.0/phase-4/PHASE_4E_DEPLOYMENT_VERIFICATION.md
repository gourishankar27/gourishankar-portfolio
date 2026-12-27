# 4E · Verification log

All deployments below are **local simulations**. The actual owner database retained its original featured order. A disposable copy included a synthetic marker in one private draft. The independent build and server checks ran with the contaminated draft excluded.

| Step | Observation |
| --- | --- |
| A | a44a61d0-b965-495f-841c-381f571f8942, job a7b2b718-9df2-44a8-af8b-5b07ad999631. Missing approval denied, repeated publish coalesced. Local protection challenged direct anonymous paths. 95 verification checks. |
| B | 9e8cd998-13fb-4085-b455-78e101460d97, job 153e2710-7296-4acf-bdf2-3b4acf7f396a. Edited, reviewed and approved the order in Studio. Only home:home changed. Manipulation before star tracking. 95 checks and successful re-verification after restart. |
| Return to A | The authenticated History action reselected A. 95 checks. Both original and reordered URLs returned their exact IDs and correct first cards in Chromium. The rehearsal database was also returned to the original home order via revision review. |
| Local beta | Added one unapproved file to the test upload. Publication failed without replacing the verified review. Removed only this extra file, retried the pinned release, verified 95 checks, readable noindex and crawlable robots. |
| Existing production | before.json, afterB.json and final.json matched all 18 stable entries including titles, redirects, route IDs and two PDF checksums. No writes. |
| Independence | With Phase 4 editor and preview down, all 16 routes loaded on the independent candidate. 272 same-origin requests and zero external or Studio requests observed. This is a local browser trace. |

The browser harness initially used a single-page convenience context and then observed an older terminal job too early. Switched to a browser context supporting multiple tabs and waited on the new queue entry. The repeat recovery entries are retained. No release was uploaded. The test listeners on 3410–3411 and 3501–3503 have been stopped.

## Failure coverage

- tests/deployment.test.ts covers account, team, project, domain, hosting scope, alias, linkage, unsafe settings, missing placeholder, plan, missing quota, threshold and deployment receipt checks. Anonymous login HTTP 200, redirects to other hosts and protected bytes in error bodies fail.
- Tested missing profile, simulated expired session, network failure, provider build failure, bad verifier, duplicate request, missing owner signoff, stale approvals, asset removal, edits, refused restoration and interrupted worker across database reopening. The restart test simulates a lost PID. No live process was killed during an upload.
- tests/publication.test.ts covers draft isolation, unexpected links, hashes, credentials and exclusions. The UI rehearsal also exercised the modified directory failure and retry. Existing Studio tests cover ownership, transitions, graph integrity and backup damage. Actual hosted timeout, lost credentials, remote rollback and network failure remain untested.
- The private gallery contains the screenshots. The first 3402 run exercised full public interactions and three browser engines. No remote tests or provider IDs exist.

## First real review checklist

After [owner enrollment](PUBLISHING_GUIDE.md), compare the exact private project and deployment IDs. In anonymous and fresh private windows check both hosts, direct JS, fonts, portrait, PDFs, reports and APIs for denial. Sign in and confirm the expected release marker, all public routes, assistant, skill map, eight labs and challenges, shared URLs, filters, back/forward, journal, two résumé choices and downloads, legacy redirects, reports, images, video, data, generated OG, sitemap, RSS, 404s, reduced motion and mobile navigation. Review the network panel for private hosts, Studio, Ollama or unexpected APIs. Compare production with the saved stable markers. Repeat A/B/reselection.

On a physical phone disable Wi-Fi and VPN, stop local Phase 4 services, scan **Open on phone** from an already verified receipt and inspect the URL before opening. Require HTTPS, the exact deployment hostname and no query credentials. Check denial before login. Authenticate through Vercel, test portrait, touch controls, search, PDFs, orientation, zoom and reduced motion. Sign out and retest denial. Test NVDA with Firefox or Chrome on Windows, including landmarks, form labels, approval confirmations, history, progress announcements, dialogs, focus return and controls without a pointer. Restart Studio. Record actual device, date, account scope and findings privately.
