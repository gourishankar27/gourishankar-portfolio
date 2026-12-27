# 4G · Backup and operations

A verified local Phase 4 owner backup was created and checked, ID 09ca336a-22fd-40e6-9b6d-12078a65b6de. The rehearsal used an independent encrypted backup and new destination b37ac608-d121-47b0-8be9-f39d1865223c. Compared all 193 records, 86 objects, approved revision, 11 jobs, three release manifests, destination snapshots and retained source package hashes. Zero record differences. Credentials, browser identity, live channel selection, publication approval and enrollment were absent from the restored profile.

## Another PC or drive

1. On the original computer, make a fresh verified backup in **Backup & recovery** after each important change. Export encrypted with a strong, unique passphrase (14 characters minimum). Store the passphrase separately. Copy the UUID.gsbak unchanged to private offline storage and compare Get-FileHash at both ends. The same computer is a single point of failure. The ordinary backup is readable local data.
2. Preserve the Phase 4 Git checkpoint separately and privately. The backup includes database history and immutable manifest metadata. It omits release directories, logs, Node dependencies and hosting profiles. For extra retention keep private, encrypted copies of the last two safe packages and manifests separately. Rebuild if unavailable.
3. On the second device, restore the matching source into a new folder, install Node 24 and run npm.cmd ci. Use a separate PowerShell session in that folder. Do not start with the normal launcher during the exercise.

```powershell
$env:STUDIO_HOME = Join-Path $env:LOCALAPPDATA ('Phase4Recovery-' + [guid]::NewGuid())
$env:STUDIO_PORT = '3420'
$env:PREVIEW_PORT = '3421'
$env:CANDIDATE_PORT = '3422'
New-Item -ItemType Directory -Path (Join-Path $env:STUDIO_HOME 'backups')
```

4. Put only the encrypted UUID.gsbak into that new backups directory. Run npm.cmd run studio, open http://localhost:3420, and use the new owner.key in this profile. Select the encrypted copy and **Rehearse encrypted restore**. Check inventory, revision changes and content hash. Stop with npm.cmd run studio:stop.
5. In the same shell set STUDIO_HOME to the new restores subfolder with the returned UUID. Start Studio again, use its own key, verify projects, articles, evidence, media, withdrawals, manifest targets and history. Reapply newer withdrawals from independent records if the original disk was lost. Old approvals and session material cannot be reused. Rebuild local content, compare with the preserved release and repeat the [hosting checks](PUBLISHING_GUIDE.md) only under owner control. Do not overwrite any operational profile.

The same-device recovery test passed. No second physical device was used. Existing [Phase 3 recovery concepts](../phase-3/BACKUP_AND_RECOVERY.md) still apply with Phase 4 paths and ports.

## Health

**System** shows local database and media, usage estimates, backup and validation dates, package size, job counts, last verified selection and measured quota rows if enrolled. Inspect largest files in Compare. Manual entries require a date and are distinct from provider readings. The default warning is 70% and critical is 90%. Change thresholds in System. Stop at warning, expired data or unknown capacity and review all team apps. Actual service charges added here were $0. See [cost assumptions](ZERO_COST_VERIFICATION.md).
