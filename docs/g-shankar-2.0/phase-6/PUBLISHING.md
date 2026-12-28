# Publishing after Phase 6

## Open the owner workspace

Use **Start G Shankar Studio.cmd** in the clean `gourishankar-portfolio-production` checkout on master. Open [Studio](http://localhost:3400/) with the usual owner key. Use **Stop G Shankar Studio.cmd** in that same folder to stop the owner workspace. The editor, preview and approved candidate use loopback ports 3400, 3401 and 3402.

The sibling `gourishankar-portfolio-phase-6` checkout and its launchers still use an independent profile on ports 3600–3602 with production publishing disabled. Its local writing stays private. Keep the owner database, prior worktrees and backups in place. The [acceptance report](ACCEPTANCE.md) describes the local review before integration.

## Publish an approved edit

1. Edit a record and save a draft. Use the private preview to check it.
2. Send that revision for review. Check the affected pages and approve only the intended revision. Other drafts remain private.
3. In [Releases](http://localhost:3400/#release), select **Publish to www.gshankar.me**. Review the whole set of approved changes. Cancel if anything is unexpected. An unchanged review should show no files to publish.
4. For an intended release, check the confirmation box and select **Confirm and publish**. Keep Studio running while it backs up, validates, builds, sends the approved changes to GitHub and verifies production.
5. Check **History** and [the live site](https://www.gshankar.me/). If GitHub has accepted the update but verification is pending, recheck that release instead of sending another commit.

## When the code changes

For a reviewed code merge, verify the parent commits, the final tree, the current GitHub branch and the public release marker. Back up the owner profile. Compare its approved-only export to the reviewed public records, preserving all working revisions and withdrawals. Resolve unexpected changes before proceeding. Use the deployment receipt and Studio's production verification to reconcile the baseline. Require a clean review with no unexpected changes. Never use an isolated database as a replacement for the owner's data.
