# Reviewing Phase 8 on Windows

This is a private, offline review. The public-facing candidate contains only the approved portfolio. Review8 has its own SQLite database, login key, preview, release packages, logs and backups. The gallery includes a private article. Keep the entire Review8 folder outside Git and outside any hosting input.

## Start and stop

In the existing portfolio folder, use [Start Phase 8 Review.cmd](../../../Start%20Phase%208%20Review.cmd). It checks for conflicts, starts or reuses the Review8 listeners, resumes the latest available local candidate and opens the editor. Use [Stop Phase 8 Review.cmd](../../../Stop%20Phase%208%20Review.cmd) to stop this profile. Leave Owner and Phase 7 running. Do not restart Owner or use production publishing while the checkout is on the feature branch.

Equivalent commands in PowerShell, run separately as needed.

```powershell
Set-Location -LiteralPath 'G:\Project\AllFeaturedProjects\gourishankar-portfolio'
& '.\Start Phase 8 Review.cmd'
```

```powershell
Set-Location -LiteralPath 'G:\Project\AllFeaturedProjects\gourishankar-portfolio'
& '.\Stop Phase 8 Review.cmd'
```

| Surface | Access |
| --- | --- |
| [Approved-only site](http://localhost:3802/) | Use signed out to see what is eligible for release. |
| [Review Studio](http://localhost:3800/) | Check for **Review only** after unlocking. Production publishing is disabled. |
| [Private preview](http://localhost:3801/) | Use the same browser, profile and hostname as the editor. Refresh after unlocking. Drafts may be visible. |
| Screenshot gallery | Open `%LOCALAPPDATA%\GShankarPortfolio\Review8\gallery\index.html` in File Explorer. The full images open separately. |
| Local evidence | Logs, print samples and raw performance runs are under `%LOCALAPPDATA%\GShankarPortfolio\Review8\qa`. |

Press **Win+R**, enter `notepad "%LOCALAPPDATA%\GShankarPortfolio\Review8\studio\owner.key"`, then paste the existing Review8 key into Studio. Close Notepad without saving. Keep the key local and use **Lock Studio** when done. If the key is missing, verify the launcher and profile folder before attempting recovery. Never reuse a key from another profile.

## A short review

1. On the [homepage](http://localhost:3802/), try **View robotics work**. Locate a contribution, a result, its scope and the Robotics PDF. Open **Inspect the contact failure**. Switch between the original contact and signed plot. Try the same journey through **Ctrl+K**.
2. In [Studio → Journal](http://localhost:3800/#article), select the private robotics draft. Preview the working revision, check the plot, follow the step links and read the limitations. In Projects, **Start article from project** opens an editable outline. The figure list shows distribution status. The Homepage editor controls the three Journal recommendations. No approval is needed for review.
3. From [Applied AI](http://localhost:3802/work/ai), choose **Compare eight-line requests**. Open **Check the numbers**, compare lines against complete requests and look for the matching AI PDF on the role page. The separate CSV permission decision remains outstanding.
4. At [Mission-X kinematics](http://localhost:3802/projects/mission-x-citycar?example=left&mode=manual#kinematics), change only the mode. Try **Diagonal** and use Back, Forward, Reset and the sliders. The share action works for named examples. The existing navigation planner remains separate.
5. Open [Application brief](http://localhost:3800/#brief). Try synthetic requirements, one per line. Compare the proposed citations and gaps, adjust the role and project order, remove a link and inspect the public link list. **Print private brief** includes private notes. Keep any intentional printout private. **Clear brief** or leave the panel to discard the work.
6. Open the [Review queue](http://localhost:3800/#health). Inspect an item, open its editor and return. Uncertain dates can remain unknown. No file needs deleting. In [Releases](http://localhost:3800/#release), refresh the comparison. The five working revisions should be excluded until you make further edits. Check the signed-out site again.

## Recovery without replacing active data

1. Check the Review only label and port 3800. In [Backup & recovery](http://localhost:3800/#backup), choose **Create verified backup**. Use **Verify** on the desired snapshot. Preserve both the current database and the backup.
2. Choose **Restore separate copy**. Studio verifies the inventory, creates a new directory under `Review8\studio\restores`, reapplies withdrawals, removes publication authority, checks the database and emits verified content. Inspect the changed-record list, record and asset counts and output hash. A different backup date can legitimately report changes.
3. Leave the active profile in place. The restored copy is for inspection. Investigate any discrepancy before adopting data. Never point the Owner launcher at a rehearsal directory.
4. For a local candidate problem, stop Review8 and restart its matching launcher. If no validated package is available, prepare an approved-only local candidate in Releases and inspect the comparison. Prior packages must pass current privacy checks, even for rollback. Rebuild with current withdrawals if an old package is refused.
5. If a port belongs to another application, leave that process alone. If an older branch is needed later, stop the Phase 8 listeners first and coordinate the checkout with the other running profiles. This review authorizes no release or reconciliation.
