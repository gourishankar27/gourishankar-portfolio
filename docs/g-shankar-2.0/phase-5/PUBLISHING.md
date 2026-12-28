# Publish from G Shankar Studio

## Everyday use on this Windows PC

1. Double-click **Start G Shankar Studio.cmd** in the **gourishankar-portfolio-phase-5** folder. If Studio is already running, open [Releases](http://localhost:3400/#release). Keep the original Studio data folder and the sibling production checkout in place.
2. Unlock with your existing owner key. If needed, paste `%LOCALAPPDATA%\GShankarStudioPhase4` into File Explorer and open `owner.key` privately in Notepad. Keep the key out of articles, screenshots and Git.
3. Edit the item, use **Save draft**, and check the preview. Under **Review & approval**, choose **Ready for review**, then **Approve revision** and confirm. Repeat for each item you intend to publish. Newer unapproved edits leave the previous approved revision in use.
4. Open **Releases** and select **Publish to www.gshankar.me**. This opens a review. Check all changed files, excerpts, warnings and removals. The list covers the whole approved portfolio. For long or complex changes, inspect the full revision in its editor. Cancel or press Escape to go back.
5. Tick the permission box and select **Confirm and publish**. Keep the computer awake and Studio running. **History** displays the current step. You can safely cancel during validation and preparation. After Git handoff, the remote update may already be in progress.
6. Wait for **Live**, then open [www.gshankar.me](https://www.gshankar.me). History links to the exact GitHub commit and Vercel deployment. The local and beta rehearsal controls are separate and optional.

Only approved, publicly distributable content belongs in this workflow. Removing material from the website does not erase earlier Git commits, copies or downloads. For a correction, restore a previous revision as a draft or edit the item, approve it and publish a new release. A local backup restore cannot undo a public push.

## If Studio stops

| Studio message | What to do |
| --- | --- |
| No approved changes | The approved files already match GitHub. Check that you approved the intended revision. Studio creates no empty commit. |
| Publication stopped | Read the message in History. Correct missing references, approvals or permissions. Resolve reported build or workstation problems before trying again. |
| GitHub or local master moved, local edits, unexpected origin or different application code | Preserve the edits. Have the code and content reconciled with the production checkout and the trusted baseline reviewed. Studio will not discard work, merge external changes or force-push. |
| GitHub sign-in required | Use the Windows Git Credential Manager sign-in window for the portfolio owner. GitHub must grant push access to master. Never paste a GitHub or Vercel token into Studio. |
| Check deployment or interrupted after handoff | Open **History**. Check the GitHub and Vercel links. Select **Recheck deployment** when the build is ready or the connection returns. This reuses the same commit without a new push. A rate-limited GitHub status check may need time. |
| Build failure after GitHub accepted the commit | Inspect the linked deployment. Recheck if that commit is redeployed. If a content fix is required, approve the correction and review the new diff against the accepted commit. |
| Domain still pending | Let the domain catch up. A successful GitHub status by itself cannot mark the website live. A mismatch or failed probe leaves the release unverified. |

## Boundaries and operation

- The owner session is local. The server checks the request origin, owner header and session. Only the original Windows profile can access the fixed production path. Restores clear publication receipts and approvals for releases.
- Production uses the sibling `gourishankar-portfolio-production` worktree, [gourishankar27/gourishankar-portfolio](https://github.com/gourishankar27/gourishankar-portfolio) on `master`, and its existing Vercel Git integration. The first code merge must join `3b07ac65954c48846602a14d23a5a28f98205ace` and the local `feature/g-shankar-2.0-phase-5` tip, in that order, with the exact tree reviewed on the feature branch. Keep that branch and the Studio worktree in place. Use a new branch for future code work. Once Studio publishes, it pins subsequent updates to the exact accepted commit. Studio has no production Vercel token, project-creation or domain-management step.
- Review binds the parent commit, approved revisions, files and withdrawals to a fingerprint. The server reconstructs the plan at confirmation and before upload. Concurrent jobs are blocked. An identical request ID returns its earlier job.
- A verified private backup, Studio type check, lint, tests, content validation, local optimized candidate build and HTTP checks precede a separate production build in a disposable Git clone. The local environment needs the installed Node/npm toolchain, cached dependencies, Git for Windows and space for builds and backups. The preparation step updates the local candidate at port 3402.
- The server stages only changed public JSON records, eligible public media additions, replacements and removals, and a generated `public/release-id.txt`. It checks staged paths and bytes. The Phase 5 integration includes the Studio source and a public release ID. Subsequent Studio content commits exclude source code, unapproved revisions, local keys, database files and backups. The production worktree advances only by a checked fast-forward.
- GitHub must report the same SHA and a successful Vercel status for `gourishankar27s-projects/gourishankar-portfolio`. Studio checks the release ID over HTTPS on the real domain, approved routes and featured order, selected file hashes, feeds, redirects, social image and private-path responses. It checks the branch tip again before recording **Live**. GitHub status requests use the public API, with up to 30 polls at 15-second intervals. A status error can be rechecked later.
- Publishing history distinguishes a GitHub acceptance from the last confirmed live revision. Other ways of changing master or the Vercel project require a reviewed update of the baseline or project identity.

## Verification before the code merge

TypeScript, ESLint, 115 tests and the Next.js production build passed. The postbuild check scanned 254 files. The automated tests include a disposable Git remote, wrong branch history, stale approval, tampered bytes, unauthorized requests, wrong Vercel project or SHA, pending status and stale domain checks.

Two browser rehearsals used a separate private profile, local bare Git repository, real local builds and simulated Vercel statuses. Each approved homepage update produced one commit with exactly the homepage snapshot and release ID. The failed status stayed unverified. Rechecking the same commit completed 34 HTTP checks against the local candidate, then the review showed no remaining changes. The final review passed automated WCAG A and AA checks at widths 320, 390, 768 and 1440 in Chromium.

The real repository was checked with a Git dry run, the current GitHub commit status and read-only public requests. The first real publication of new content remains an owner action.
