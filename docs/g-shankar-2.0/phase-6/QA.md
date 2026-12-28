# Repeat the Phase 6 checks

These commands use the separate Windows review tree. Start a fresh PowerShell session for the checks. Leave the other checkouts and the original Studio alone. Keep backups, private notes and the generated key in the sibling QA directory. No login is needed to browse the candidate.

## Set up the shell

```powershell
Set-Location -LiteralPath 'G:\Project\AllFeaturedProjects\gourishankar-portfolio-phase-6'
if ((git branch --show-current) -ne 'feature/g-shankar-2.0-phase-6') { throw 'Wrong branch' }
$q = (Get-Location).Path + '-qa'
$env:STUDIO_HOME = Join-Path $q 'private'
$env:STUDIO_DRAFTS = Join-Path $q 'empty'
$env:STUDIO_OFFLINE = '1'
$env:STUDIO_PORT = '3600'
$env:PREVIEW_PORT = '3601'
$env:CANDIDATE_PORT = '3602'
$env:NEXT_TELEMETRY_DISABLED = '1'
npm.cmd run validate
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
```

Dependencies are already installed. For a clean rebuild on a different machine, install the locked dependencies with Node 24 and `npm.cmd ci` first. The Playwright browsers must be installed. Never reinstall dependencies while this tree has running services.

## Browser and HTTP tests

The test runner reads `BASE_URL`. With the candidate running, use the following in the configured shell.

```powershell
$env:BASE_URL = 'http://127.0.0.1:3602'
npm.cmd run test:e2e
```

The HTTP script uses **3201** explicitly. From the same worktree in a separate PowerShell window, after the build finishes, run the following.

```powershell
if (Get-NetTCPConnection -LocalPort 3201 -State Listen -ErrorAction SilentlyContinue) { throw 'Port occupied' }
npm.cmd run start -- --hostname 127.0.0.1 --port 3201
```

Run `npm.cmd run test:http` in the configured shell, then use Ctrl+C in the temporary server window. This leaves Studio and its candidate running.

## Synthetic publication and withdrawal

A fresh SQLite profile, checkout and bare Git repository are created outside the tree. The script checks that offline mode and the disposable port are configured. The only Git destination is the new local directory. It tests the synthetic article, a private control, the related project, Journal, Publications, RSS, sitemap, on-device search, a figure, rollback, withdrawal, stale candidate rejection, restoration and social image byte equality. Inspect the final PASS line. Allow time for three production builds.

```powershell
if (Get-NetTCPConnection -LocalPort 3622 -State Listen -ErrorAction SilentlyContinue) { throw 'Port occupied' }
$env:CANDIDATE_PORT = '3622'
try { node --import tsx scripts/rehearse-phase6.ts } finally { $env:CANDIDATE_PORT = '3602' }
```

## Test migration without owner data

The QA directory contains a clean archive of the base SHA under `control`, with its own dependency install. For a new setup only, use the following if this folder is absent.

```powershell
if (!(Test-Path -LiteralPath "$q/control")) {
  New-Item -ItemType Directory -Path "$q/control" | Out-Null
  git archive --format=tar -o "$q/control.tar" a5cc88ed42d21503ca0159d19c3342a84a8c4580
  if ($LASTEXITCODE) { throw 'Git archive failed' }
  tar.exe -xf "$q/control.tar" -C "$q/control"
  if ($LASTEXITCODE) { throw 'Extraction failed' }
  Push-Location -LiteralPath "$q/control"
  try { npm.cmd ci } finally { Pop-Location }
}
```

Run the test below last in the configured shell. It points this shell at a new throwaway profile. Close the shell after testing. Never point the script at owner storage.

```powershell
$control = Join-Path $q 'control'
if (!(Test-Path -LiteralPath "$control/studio/db.ts")) { throw 'Missing Phase 5 fixture' }
$env:STUDIO_HOME = Join-Path $q ("migration-" + [guid]::NewGuid().ToString())
$env:STUDIO_DRAFTS = Join-Path $q 'empty'
$env:STUDIO_OFFLINE = '1'
Push-Location -LiteralPath $control
try {
  node --import tsx -e "const {Store}=require('./studio/db.ts');const db=new Store(process.env.STUDIO_HOME);db.initialize('');console.log('Seed',db.all().length);db.close()"
  if ($LASTEXITCODE) { throw 'Seed failed' }
} finally { Pop-Location }
@'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const {join} = require('node:path')
const {Store} = require('./studio/db.ts')
const {recover} = require('./studio/backup.ts')
const {snapshot} = require('./studio/publish/package.ts')
const {proposePhase6} = require('./studio/phase6.ts')
const db = new Store(process.env.STUDIO_HOME)
try {
  const before = snapshot(db).revision
  const plan = proposePhase6(db)
  assert.deepEqual(plan,{count:17,skipped:0})
  assert.deepEqual(proposePhase6(db,true),plan)
  assert.equal(snapshot(db).revision,before)
  assert.equal(proposePhase6(db).count,0)
  assert.equal(db.all().filter(d=>d.state==='draft').length,17)
  const backups=join(db.dir,'backups')
  const restored=recover(db,join(backups,fs.readdirSync(backups)[0]))
  const copy=new Store(join(db.dir,'restores',restored.id))
  try {
    assert.equal(snapshot(copy).revision,before)
    assert.deepEqual(proposePhase6(copy),plan)
    console.log('Verified',plan,'unchanged approved revision, replay guard, restore')
  } finally { copy.close() }
} finally { db.close() }
'@ | node --import tsx -
```

The preflight compares each current approved revision with a recorded Phase 5 hash. A subsequent edit, existing draft, removal, archive or withdrawal blocks automatic replacement. The proposals stay private until individual review. Following any separately approved integration, reconcile the owner profile, check its current approvals and run a fresh no-change review before allowing ordinary production use. The local exercise grants no production authority.
