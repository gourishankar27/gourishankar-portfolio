# Windows review guide

Start in `G:\Project\AllFeaturedProjects\gourishankar-portfolio`. Daily review only requires the two Windows launchers in this folder.

1. Double-click **Start G Shankar Studio.cmd**. It selects an offline review profile and opens [Studio](http://localhost:3700). Use the review key from `%LOCALAPPDATA%\GShankarPortfolio\Review7\studio\owner.key`. Keep its contents private.
2. Use [private preview](http://localhost:3701) in the same browser after unlocking. Stay on the same hostname. The [candidate](http://localhost:3702) is the most recent validated approved build. Editing a draft will only update private preview.
3. For a guided review, try the [robotics profile](http://localhost:3702/work/robotics), [AI profile](http://localhost:3702/work/ai), [arm plot](http://localhost:3702/projects/vision-guided-diff-physics?step=plot#contact-story) and [eight-line RFQs](http://localhost:3702/projects/ownerpilot-ai-operating-copilot?step=compare&size=8#investigation). Use Ctrl+K to ask which ROS 2 projects had measured hardware trials.
4. Lock Studio at the end. **Stop G Shankar Studio.cmd** stops this profile's listeners. No PowerShell is needed for daily use.

## Editing and comparing

- Measurements lists source links, dependent records, manual reviews and the approved comparison. In Public assistant use “Compare curated answers” after saving. The 57 fixed questions use approved and working snapshots locally. Visitor questions are never written to the history.
- Recruiter profiles use the three ordered approved projects, introduction and matching résumé. Check Mobile in Preview and the browser print dialog. Copy the public path only. These public paths become live after a later authorized release.
- Investigations edits structured steps. Drag-free Move up and Move down controls keep step IDs stable. Duplicate creates a new ID. Select a reviewed figure, write an alternative, add a source or question and use Preview step. Restore saved steps discards unsaved ordering. History restores earlier saved revisions privately. The comparison block stays tied to the reported RFQ study.
- Journal offers private Markdown, byline and sources, linked claim insertion, project and article preview links, reading time, figure descriptions and optional local suggestions. Authoring works with Ollama off.
- Releases → Refresh comparison lists affected public paths, approved field changes, dependencies, versioned files, prior backup verification and working exclusions. Show private comparison displays last live content, approved candidate and working preview in the same renderer. The isolated review's live baseline is its local seed. A newly seeded profile cannot reconstruct past deployed HTML. Use the saved public screenshots to compare historical layouts. Changes stale the comparison and invalidate the publication fingerprint. Recheck a pending receipt from History. Do not start a second publication for it.
- System health stores dated aggregate observations separately for Search Console, Lighthouse and usability. Record attempt counts, successes in 30 seconds and evidence confusion. Keep visitor prompts and identifying information out of these records. A page view cannot demonstrate a download.

## Moving a draft after separate owner approval

Use only an authorized source profile and a restored, offline destination for rehearsal. Review article IDs, histories, sources, rights and linked projects first. Existing private revisions in Phase 6 and the owner profile had no overlapping article IDs. Nothing has been transferred between those real profiles.

1. Open Journal → Transfer a private draft. Select one saved article. Read the preview. Include only related rights-confirmed PNG, JPEG or WebP images. Studio removes image metadata and encodes WebP. Other file types stay out of the portable package. Existing approved media can be referenced by their current paths.
2. Save the private `.journal.json` outside Git and sync folders. Treat it as sensitive plaintext. The package omits the database, credentials, history and unrelated records. Inspect the prose for sensitive information before moving it. The picker accepts files below 24 MB.
3. Select the package in the isolated destination, review the data, then run **Dry run**. Resolve media rights, IDs, project references and link errors. Select a new slug on collision or cancel. Any changes after the dry run require refreshing it.
4. **Create private draft** asks for explicit confirmation. Reimport of the same package is blocked. Imported media needs a fresh rights decision. Review the draft alongside its project and confirm sources before considering approval. Import never publishes. This workflow has only been exercised with synthetic content.
5. Retain the original and backup. Delete a transfer copy only when explicitly authorized. Never use a whole database to replace another profile.

## Developer checks and future handoff

The review launchers set STUDIO_PROFILE to review, STUDIO_OFFLINE to 1, STUDIO_HOME to the review studio folder, STUDIO_DRAFTS to its empty sibling and ports 3700–3702. These settings apply only to the launched process tree. Review and owner mode use distinct session names and keys. Loopback is required.

A clean master on the exact GitHub origin, matching remote-tracking head, explicit owner mode and original profile are necessary for production. The separate owner launchers are for a future approved handoff. Leave them unused on this branch. The verified receipt baseline, real remote head, confirmation, backup, approved-only allowlist, build checks, deployment identity and retry gates remain in place. Never edit a receipt to skip reconciliation.

The CLI commands `phase7-plan` and `phase7-stage` in `studio/cli.ts` cover offline recovery copies only. The latter backs up first and writes review proposals for exact public inputs at 4900a1c. It will stop on changed historical inputs, newer working revisions on affected keys or withdrawals. It does not approve, rewrite a live baseline or convert the actual owner profile. Reconcile against then-current master, owner changes and the accepted deployment after explicit authorization.

For a future local rerun in a dedicated PowerShell window, reserve the test ports and keep the production and Phase 6 listeners running.

```powershell
Set-Location -LiteralPath 'G:\Project\AllFeaturedProjects\gourishankar-portfolio'
$review = Join-Path $env:LOCALAPPDATA 'GShankarPortfolio\Review7'
$env:STUDIO_PROFILE = 'review'
$env:STUDIO_OFFLINE = '1'
$env:STUDIO_HOME = Join-Path $review 'studio'
$env:STUDIO_DRAFTS = Join-Path $review 'empty'
$env:STUDIO_PORT = '3700'
$env:PREVIEW_PORT = '3701'
$env:CANDIDATE_PORT = '3702'
$env:BASE_URL = 'http://127.0.0.1:3702'
$env:NEXT_TELEMETRY_DISABLED = '1'
npm.cmd run validate
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run test:e2e
```

For HTTP checks, run the production build on 127.0.0.1 port 3201 in a separate local terminal with `npm.cmd run start -- --hostname 127.0.0.1 --port 3201`, then use `npm.cmd run test:http`. The isolated full rehearsal uses `$env:CANDIDATE_PORT = '3622'` followed by `node --import tsx scripts/rehearse-phase6.ts` in the configured window. This historical script name now covers Phase 7 too. It creates disposable fixtures under Review7, uses loopback and a local bare repository, and never selects GitHub as a push destination.
