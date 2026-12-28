# Workspace and recovery

The ongoing source checkout is `G:\Project\AllFeaturedProjects\gourishankar-portfolio`. Both Next.js and Studio use this checkout. Phase 7 uses the local branch `feature/g-shankar-2.0-phase-7`, based on verified master and origin/master at `4900a1cf456d167c6e9e6ef608186b45edf9d28c`. Production, Phase 6 and the feature review have separate profiles.

## Inventory and disposition

All names below are relative to the exact prefix `gourishankar-portfolio`. Only those named portfolio roots were in scope. There was no scan of the common projects directory, access to other projects, global Git change, force-push, branch deletion or service takeover. The procurement study uses supplied data. Its source link does not require a separate application checkout.

| Suffix | Starting point | Result |
|---|---|---|
| Main folder | `0aac605` on feature/portfolio-project-modernization | Backed up to original-checkout. Original branch retained. Switched here to the new feature branch. |
| -night-sky | `ee6cd8b` | Backed up, integrated, clean linked checkout retired through Git. |
| -night-qa | 38,121 files | Verified and archived. Standalone folder retired. |
| -phase-2 | `b78b33b` | Backed up, integrated, clean linked checkout retired through Git. |
| -phase-2-qa | 5,717 files | Verified and archived. Standalone folder retired. Historical private Markdown retained in archive. The new launcher never imports it automatically. |
| -phase-3 | `10506a8` | A launcher appeared modified. Working, index and committed bytes matched. Refreshed the index locally, verified clean, backed up and retired through Git. |
| -phase-3-qa | 123,592 files, 9 databases | Verified and archived with consistent database copies. Standalone folder retired. |
| -phase-4 | `da91cb5` | Backed up, integrated, clean linked checkout retired through Git. |
| -phase-4-qa | 113,923 files, 6 databases | Verified and archived with consistent database copies. Standalone folder retired. |
| -phase-5 | `f2f3955` | Backed up, integrated, clean linked checkout retired through Git. |
| -phase-5-qa | 78,885 files, 7 databases | Verified and archived, including nested rehearsal repositories. Standalone folder retired. |
| -phase-6 | `9431714` | Retained. Running Phase 6 Studio and preview depend on this code on 3600 and 3601. |
| -phase-6-qa | Separate database and candidate storage | Retained. The Phase 6 profile, isolated drafts and listener on 3602 depend on these files. |
| -production | `4900a1c` on master | Retained. Existing owner services on 3400–3402 still use this release and master. Retiring it requires a separate owner handoff. |

The original checkout and linked tips had zero unique commits against master by ancestry and patch comparison. Existing branches retain the historical code, docs and tests. The historical QA folders had no live dependency after the new launchers and profile handling were installed. Existing owner data was already initialized. Neither editing nor publishing requires rerunning an old first-import routine. Transfer any historical material only with owner approval.

## Recovery locations

Paste these paths into the Windows Explorer address bar. Treat the entire archive as private. Keep copies on trusted storage outside any checkout or synced public folder.

- `%LOCALAPPDATA%\GShankarPortfolio\Archive6` contains the pre-change, all-ref `portfolio.bundle`, private `git-local-config`, `original-checkout`, `owner`, and the folders named `portfolio` plus each suffix above. The bundle recorded complete history and passed Git verification. It predates the new Phase 7 commits.
- The source and active profile copies omit regenerable dependencies, Next build caches and linked paths. Active database snapshots were taken with SQLite VACUUM INTO and integrity checked. Object and file copies were checked by hash. Existing backing stores, owner credentials and isolated drafts remain separate. Logs and cache artifacts are not recovery authorities.
- Five inactive QA trees were compared by relative path, count and SHA-256. Each has a `-…-verified.json` manifest at the archive root. Standalone database snapshots use suffix and index. Recovery sidecars created during checks were preserved separately. Use a consistent database snapshot on its own. Never pair it with a WAL from another point in time.
- `%LOCALAPPDATA%\GShankarPortfolio\Review7` holds the new review profile, local test logs, Phase 6 public fixture, migration rehearsal, measurements, package and original inventory. The inventory maps each suffix and database index to its relative path. It contains private paths and stays out of Git.

## Restore without overwriting anything

1. Keep the original and archive untouched. Select a new empty recovery destination inside private portfolio storage. To inspect older source, use the retained refs or verify the bundle with `git bundle verify "$env:LOCALAPPDATA\GShankarPortfolio\Archive6\portfolio.bundle"`. A recovery-only clone in a fresh private destination can be created from this bundle if the original repository is lost. Do not push from that clone. Review local configuration manually.
2. Restore an individual historical QA artifact by copying the corresponding archived relative file to a new private location. Preserve directory structure. For a database, restore its matching object library and the consistent snapshot. Never copy an isolated library or database over the owner profile.
3. Prefer Studio’s Backups page for a normal recovery. Verify the chosen backup, restore into a separate copy, then check integrity, revisions, withdrawals, objects and the generated content hash. A restored copy does not inherit production signoffs or authority. Studio checks later withdrawals to prevent resurrection.
4. For a raw recovery, first copy the archive to a fresh private recovery folder with restricted Windows permissions. Check SQLite integrity and media hashes there. Keep the profile offline, use free loopback ports and review mode. Inspect the previous revision history and approved output before considering any promotion. Preserve the current database and key until recovery is explicitly approved.
5. Retire the three remaining folders only after an authorized handoff. Stop the relevant listeners with their own matching launcher, take fresh consistent backups, recheck the exact registered worktrees, branch tips, local files and launchers. Confirm the new master profile can reconcile its last receipt before switching daily operation. Never run a second owner instance on shared data.
