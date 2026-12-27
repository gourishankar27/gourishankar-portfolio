# Protect and recover Studio

## Everyday backup

1. Wait for Saved. In [Backup & recovery](http://localhost:3300/#backup) select Create verified backup. Record its UUID. Use Verify before migration and regularly after copying.
2. The local directory is %LOCALAPPDATA%\GShankarStudio\backups\UUID. The full original owner backup created during migration has ID c701425c-f1da-42db-b18f-e9307a64b159. It contains 193 documents. Take another backup after significant edits or new releases to capture later manifests.
3. To make a portable encrypted copy, enter a unique passphrase of at least 14 characters and choose Export encrypted. Store the passphrase separately. Copy the resulting UUID.gsbak in backups to private separate storage. Preserve its exact filename. A second device has not been provisioned or written to. Copies on the same disk share its failure risk.
4. For regular drills use Restore separate copy or Rehearse encrypted restore. Inspect records, assets, changed keys and contentHash in Operation result. The returned ID identifies a new directory under restores. The active database is never replaced. A failed verification needs a different, known-good backup.

## Recover from another drive

Use a new PowerShell window in the Phase 3 checkout with Node 24.12 and dependencies installed. Keep any intact owner directory untouched. The following commands allocate a new local workspace for recovery. Verify both ports are free. Use another unused pair if occupied.

```powershell
Set-Location -LiteralPath 'G:\Project\AllFeaturedProjects\gourishankar-portfolio-phase-3'
$env:STUDIO_HOME = Join-Path $env:LOCALAPPDATA ('StudioRecovery-' + [guid]::NewGuid())
$env:STUDIO_PORT = '3320'
$env:PREVIEW_PORT = '3321'
New-Item -ItemType Directory -Path (Join-Path $env:STUDIO_HOME 'backups') -Force
```

Copy only a trusted original UUID.gsbak or the entire unencrypted UUID directory into this new backups folder. Never overwrite the good source. For the encrypted path run the following.

```powershell
npm.cmd run studio
notepad.exe (Join-Path $env:STUDIO_HOME 'owner.key')
```

Unlock [the separate Studio](http://localhost:3320/#backup). Use the encrypted copy list, even if Snapshots is empty. Enter the original export passphrase and choose Rehearse encrypted restore. Record the new restore ID. Run `npm.cmd run studio:stop` in this same window. For an unencrypted directory, skip the launch and use these commands instead.

```powershell
$backupId = Read-Host 'Original backup UUID'
npm.cmd run studio:verify -- $backupId
if ($LASTEXITCODE -ne 0) { throw 'Stop and inspect the backup' }
npm.cmd run studio:recover -- $backupId
```

Use the restore ID returned by the recovery operation. Review verified-content, counts, relationships, media and differences. The changed list compares restored keys with the current workspace. Check removed keys separately. To start the restored copy in that shell use the following.

```powershell
$restoreId = [guid](Read-Host 'New restore UUID')
$copy = Join-Path $env:STUDIO_HOME "restores\$restoreId"
if (-not (Test-Path -LiteralPath (Join-Path $copy 'studio.sqlite'))) { throw 'Check the restore ID' }
$env:STUDIO_HOME = $copy
npm.cmd run studio:validate
if ($LASTEXITCODE -ne 0) { throw 'Review validation failures before continuing' }
npm.cmd run studio
notepad.exe (Join-Path $env:STUDIO_HOME 'owner.key')
```

Verify the restored site under the separate ports. Use studio:prepare only after reconciling withdrawals and approvals. Stop the rehearsal with studio:stop before closing the window. A new shell uses the original default path again. To continue working in a verified recovered copy, set STUDIO_HOME to its absolute path before starting every time. Avoid using a default launcher against an obsolete database.

## What is protected

[Backup code](../../../studio/backup.ts) creates a consistent SQLite VACUUM INTO snapshot and copies immutable objects. backup.json records schema version, count and SHA-256 file inventory. Verification checks database integrity, foreign keys, version, row count and every original and web object named by any media revision. Articles, settings, experiment presets, evidence, activity, history and existing release manifests are inside SQLite. Cache folders, builds, dependencies, keys, sessions, migration inputs and external QA files are outside this backup. Keep a separate protected copy of the code and the source archive.

AES-256-GCM uses the Node crypto implementation with a fresh salt, scrypt-derived key and random nonce. The passphrase is never part of the archive. Keep the original folder private. Encryption does not remove plaintext backups, restored files or decrypted imports. Encryption is memory-based and intended for this portfolio's compact library. Plan a streaming solution before scaling up. Unencrypted checksums detect accidental corruption only.

Rehearsal overlays known later withdrawals from the active workspace for records that exist in the restored version. If the original machine is lost, a stale archive cannot know about later withdrawals. Reconcile the deny list with your most recent review notes before any candidate. Re-run validation and inspection. Restoring a previous revision does not authorize publication or erase earlier downloads.

## Verified results

[Tests](../../../tests/backup.test.ts) include wrong passphrase, damaged database, tampered output marker, fresh store with just one encrypted file, and matching export hashes. A separate browser rehearsal decrypted 194 test records and 87 objects. A clean production build from a recovered synthetic database matched the original content inventory and ran on all three engines. No restore was written over actual owner data.
