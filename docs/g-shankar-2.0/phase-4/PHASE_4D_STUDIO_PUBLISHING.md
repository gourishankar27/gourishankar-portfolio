# 4D · Publication Manager and Windows commands

Use [Studio](http://localhost:3400/#release) for routine work. Save draft → preview → review → approve content → prepare release → compare → validate → check destination → approve package → confirm publish → verify. Simulate locally is the default. Startup, content approval and autosave never deploy. Real enrollment is owner-managed in [the hosting guide](PUBLISHING_GUIDE.md).

The latest job shows progress. Cancel while preparing or validating, before handoff. The operation can finish its current build step first. A job stores its request and provider attempt ID. For interrupted uploads, resolve authentication and use **Reconcile** on that job. This checks the original metadata without repeating transfer. Use **Verify** once there is a deployment receipt. Check the provider dashboard before retrying an uncertain attempt. If evidence is ambiguous leave it pending. Prepare a fresh package only after confirming which attempt exists. A failed local validation can be retried after correcting the issue. Use **History** to inspect, copy, open or restore a verified selection. Open on phone only appears for hosted receipts.

## Windows

Double-click Start G Shankar Studio.cmd in the Phase 4 folder or use PowerShell. The launcher uses the separate default profile. Use a fresh shell without custom STUDIO_HOME or port overrides. Node 24.12 was tested. First install on another machine with npm.cmd ci. A prepared candidate must already exist to reopen 3402.

```powershell
Set-Location -LiteralPath 'G:\Project\AllFeaturedProjects\gourishankar-portfolio-phase-4'
$env:STUDIO_HOME = "$env:LOCALAPPDATA\GShankarStudioPhase4"
$env:STUDIO_PORT = '3400'
$env:PREVIEW_PORT = '3401'
$env:CANDIDATE_PORT = '3402'
npm.cmd run studio
```

For an orderly stop use `npm.cmd run studio:stop` in that shell. This stops matching local listeners and rehearsals. It does not remove data or change a host. Restart with `npm.cmd run studio`. Check [editor](http://localhost:3400), [preview](http://localhost:3401) and [candidate](http://localhost:3402). Unlock locally with the key described in the guide.

| Operation | npm.cmd run command |
| --- | --- |
| Individual services | studio:studio, studio:preview, studio:candidate |
| Validation, changes and local build | studio:validate, studio:diff, studio:prepare |
| Inspect job IDs, source and destination | studio:history, studio:inspect -- RELEASE_UUID, studio:target -- RELEASE_UUID |
| After Studio sign-off, protected review only | studio:review -- RELEASE_UUID DIGEST --confirm |
| Check receipt | studio:verify-deployment -- JOB_UUID |
| Reselect a safe verified release | studio:restore-release -- JOB_UUID --confirm |
| Private backups | studio:backup, studio:verify -- BACKUP_UUID, studio:recover -- BACKUP_UUID |
| Core regression against 3402 and report from captured images | studio:regression, studio:report |

Replace uppercase arguments with values from the private history. Never put a password or token in a command. Inspection of a real destination, verify and restore may contact the provider. The review command can upload. A zero shell exit alone is insufficient. Check the final job state and release marker.

Regression requires Playwright's three installed browsers. The report script reads the sibling QA directory and writes index.html and Hosting.html. Rerunning it refreshes presentation of existing captures. The editor rehearsal, screenshots, lab runs, access checks and live comparisons are separate. Keep this directory private.
