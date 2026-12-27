# Host Night Sky privately on your own Vercel account

**You perform these hosting steps.** The connected account was excluded. No project, sign-in, hosting grant, preview or beta was created for you. This is a one-time setup for a new, independent review project. The hosted path still needs its first real verification. You can rehearse everything locally first.

## 1 · Check the account before making changes

Use a separate browser profile. Sign in at [Vercel](https://vercel.com/dashboard) with your intended account. Select your intended personal Hobby team. Record the **username** and **team slug** from Settings. Check [Hobby eligibility](https://vercel.com/docs/plans/hobby), team membership, Usage, remaining deployments/builds, CPU, traffic, image transformations and function allowances. Confirm sharing with this team's members is appropriate. If this team hosts your live site, both projects share quota. Choose a separate eligible account with capacity or stay local if that would risk production. Stop on any upgrade, trial or billing prompt.

Leave the existing portfolio, Git integrations, environment variables, domains and DNS alone. Do not import the repository. Only the isolated project gets changed.

## 2 · Sign in from a separate Windows CLI profile

Use a **new PowerShell window**, keeping it open through step 6. The pinned CLI is already installed on this machine. Do not use a default Vercel session. The variable cleanup affects this shell only. [CLI global options](https://vercel.com/docs/cli/global-options)

```powershell
$StudioHome = Join-Path $env:LOCALAPPDATA 'GShankarStudioPhase4'
$VcEntry = Join-Path $StudioHome 'tools\node_modules\vercel\dist\vc.js'
$VcConfig = Join-Path $StudioHome 'hosting-profile'
$Setup = Join-Path $StudioHome 'inspection'
if (!(Test-Path -LiteralPath $VcEntry)) { throw 'Missing pinned CLI. See PHASE_4C_HOSTING_SETUP.md.' }
New-Item -ItemType Directory -Force -Path $Setup,$VcConfig | Out-Null
Set-Location -LiteralPath $Setup
if (Test-Path .vercel) { throw 'Unexpected linked folder' }
Remove-Item Env:VERCEL_TOKEN,Env:VERCEL_ORG_ID,Env:VERCEL_PROJECT_ID,Env:VERCEL_SCOPE -ErrorAction SilentlyContinue
$env:VERCEL_TELEMETRY_DISABLED = '1'
function Invoke-NightSkyVercel {
    & node $VcEntry @args --global-config $VcConfig
    if ($LASTEXITCODE -ne 0) { throw 'Vercel command failed. Stop and check the selected account.' }
}
Invoke-NightSkyVercel login
```

If a browser opens under a different account, cancel. Use the device authorization link in the correct profile. Never send anyone the code or profile files. Then run the following.

```powershell
$Account = Read-Host 'Intended Vercel username'
$Team = Read-Host 'Intended team slug'
function Get-NightSkyFingerprint([string]$Value) {
    $Algorithm = [Security.Cryptography.SHA256]::Create()
    try { return [BitConverter]::ToString($Algorithm.ComputeHash([Text.Encoding]::UTF8.GetBytes($Value))).Replace('-','').ToLowerInvariant() }
    finally { $Algorithm.Dispose() }
}
if ((Get-NightSkyFingerprint $Account) -eq '7a32b0dd99cd719e028bb89395dd07ffcb5279285f64bc059cf07fa988e2c79d' -or (Get-NightSkyFingerprint $Team) -eq '995e7d5a089c194c6ec0cae938ea362dded89c285f95673896c1944ca3c8884d') { throw 'Excluded account or team. Stop.' }
$Who = Invoke-NightSkyVercel whoami --scope $Team --json | ConvertFrom-Json
$Who.username
$Who.team.slug
$Who.team.id
$Who.plan
if ($Who.username -ne $Account -or $Who.team.slug -ne $Team -or $Who.plan -ne 'hobby' -or $Who.team.id -notmatch '^team_[a-zA-Z0-9]+$') { throw 'Unexpected identity or plan' }
$TeamFingerprint = Get-NightSkyFingerprint $Who.team.id
if ($TeamFingerprint -eq 'aba275666e98e64837c63e8a4093170e1244ea141034e88fb4a01bb04e56d4b8') { throw 'Excluded team. Stop.' }
Invoke-NightSkyVercel billing usage --scope $Team --json
```

Compare those values with the dashboard. **Stop if the excluded account appears.** Never reuse quota figures from a different team. Do not proceed if an identity, limit or plan is uncertain.

## 3 · Create an empty, independent project

The following [project command](https://vercel.com/docs/cli/project) creates a remote resource. Run it once, only after verifying step 2. If the name is taken, choose a new name ending in a short lowercase suffix such as `-r2`. Never adopt a pre-existing project.

```powershell
$Name = 'g-shankar-night-sky-review'
if (!$TeamFingerprint -or $TeamFingerprint -eq 'aba275666e98e64837c63e8a4093170e1244ea141034e88fb4a01bb04e56d4b8' -or !$Who.team.id -or $Who.team.slug -ne $Team -or $Who.username -ne $Account -or $Who.plan -ne 'hobby') { throw 'Stop. Recheck the account.' }
if ((Read-Host "Create only the new empty $Name project in $Team for $Account? Type CREATE") -cne 'CREATE') { throw 'Stopped' }
Invoke-NightSkyVercel project create $Name --scope $Team
```

In the dashboard, open **that new project**. Check the team, empty deployment history, no Git repository, no environment variables or inherited secrets, no integrations, no custom domains and no redirects. Under **Settings → General** copy the project ID beginning `prj_`. Only accept a provider-generated `.vercel.app` hostname.

## 4 · Protect all deployments before sending anything

Open the **new project's Settings → Deployment Protection**. Enable **Vercel Authentication → All Deployments** and save. Reopen settings to confirm it persisted. Avoid changing team defaults. Disable public exceptions, share links and bypasses. Standard Protection can leave production addresses public. [Protection scopes](https://vercel.com/docs/deployment-protection)

Set the initial framework preset to **Other** for one plain HTML page. Keep root and commands at defaults. Do not add Studio, a database, analytics credentials or a custom domain.

## 5 · Upload a harmless placeholder first

[Vercel treats the first deploy as production](https://vercel.com/docs/cli/deploy) on the **new** project. Only a fresh folder with one inert file goes up. Never deploy the Git worktree, Studio home, QA folder or the local candidate folder.

```powershell
$ProjectId = Read-Host 'Project ID of the brand-new empty review project'
if ($ProjectId -notmatch '^prj_[a-zA-Z0-9]{10,64}$') { throw 'Check project ID' }
$Destination = Invoke-NightSkyVercel api "/v9/projects/$($ProjectId)?teamId=$($Who.team.id)" --method GET --raw --scope $Team | ConvertFrom-Json
if ($Destination.id -ne $ProjectId -or $Destination.name -ne $Name -or $Destination.accountId -ne $Who.team.id -or $Destination.link -or $Destination.ssoProtection.deploymentType -ne 'all' -or $Destination.targets.production) { throw 'Wrong project, existing deployment or missing protection' }
$Blank = Join-Path $StudioHome ('placeholder-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $Blank | Out-Null
Set-Content -LiteralPath (Join-Path $Blank 'index.html') -Encoding ascii -Value '<!doctype html><title>Private check</title><p>Private check 01</p>'
Invoke-NightSkyVercel deploy $Blank --project $ProjectId --scope $Team
```

If prompted to create or link another project, cancel. After the placeholder is ready, record the production deployment ID beginning `dpl_` from its details and the stable hostname under Domains. Also record its unique deployment URL.

- In a fresh signed-out browser, open **both** the stable and unique URLs and try `/index.html`, `/release-id.txt` and `/api/og`. Expect a Vercel sign-in challenge or denial on every path. An ordinary public 404 is insufficient. Never use a bypass link.
- In your signed-in owner browser, verify that both homepages say **Private check 01**. If a logged-out visitor sees this text, stop. Correct protection before proceeding.
- Switch only this project's **Settings → Build and Deployment → Framework Preset** to **Next.js**. Use Node 24.x, default install/build/output settings and project root. Leave command overrides empty. Recheck protection, domains, permissions and team capacity.

## 6 · Enable protected review locally only after the checks pass

This is an explicit opt-in. The following file contains identifiers and attestations only. Do not add API tokens, email addresses, keys, passwords or cookies. Leave this file absent to keep hosted publishing disabled.

```powershell
$DomainName = Read-Host 'Stable review hostname only, without https:// or slash'
$PlaceholderId = Read-Host 'Ready placeholder deployment ID'
if ($DomainName -notmatch ('^' + [regex]::Escape($Name) + '(-[a-z0-9-]+)?\.vercel\.app$') -or $PlaceholderId -notmatch '^dpl_[a-zA-Z0-9]+$') { throw 'Check hostname and deployment ID' }
$Grant = Join-Path $StudioHome 'review-grant.json'
if (Test-Path -LiteralPath $Grant) { throw 'Existing grant. Inspect it before changing anything.' }
if ((Read-Host 'Confirmed private probe, eligible personal use, shared quota, previous deployments and team access? Type REVIEW') -cne 'REVIEW') { throw 'Stopped' }
@{
  provider = 'vercel'
  environment = 'review'
  team = $Who.team.id
  account = $Who.username
  scope = $Who.team.slug
  project = $ProjectId
  name = $Name
  host = $DomainName
  placeholder = $PlaceholderId
  permission = 'protected-review'
  protectedProbe = $true
  personalUse = $true
  sharedQuota = $true
  previousReviewed = $true
} | ConvertTo-Json | Set-Content -LiteralPath $Grant -Encoding ascii
```

Keep the entire profile and Studio data on this Windows account. To pause future access, let pending jobs settle, stop Studio and rename the grant to `review-grant.disabled`. Sign out via `Invoke-NightSkyVercel logout` in this profile if needed. This does not remove copies already hosted.

## 7 · Prepare and publish through Studio

1. Double-click **Start G Shankar Studio.cmd** in the Phase 4 folder. Open [Studio](http://localhost:3400). For the local unlock key, use `notepad.exe "$env:LOCALAPPDATA\GShankarStudioPhase4\owner.key"` privately. Never paste this key into Vercel.
2. Edit, preview, check evidence and rights, request review and approve the intended revisions. Use **Releases → Prepare → Protected review**. Leave **Simulate locally** checked for practice. For the real project, clear it and verify the exact hostname. If disabled, investigate the grant.
3. Select **Prepare release**. This builds locally. In **Inspect**, review the changes, PDFs, personal details, removals, scope of measurements and included files. Run **Validate package** and **Check destination**. Stop if either fails. Review permissions for every public asset.
4. Select **Approve package** only for the displayed digest. Confirm **Publish to private review** separately. The upload is an isolated public source tree. Vercel builds it remotely. Avoid simultaneous manual deploys. If the command is interrupted, use History to reconcile the same attempt before any retry.
5. When Chromium opens, sign in to the intended account in that separate window within three minutes. Verify the new **unique deployment URL** and its `/release-id.txt` against Studio. The stable address should still show the protected placeholder. Recheck incognito and authenticated access, routes, direct PDFs and images, mobile, and the existing production site. Stop if any protection or verification fails. Check the provider dashboard immediately for any partial upload.
6. Repeat with a reversible change such as reordering featured projects. Verify B, then use **History → Restore previous version** for A and recheck the selected URL. See [recovery](ROLLBACK_GUIDE.md). Old URLs can still exist. Address any withdrawn data on the host separately.

## 8 · Keep public beta off

There is no public activation step in this guide. Do not switch protection to Standard, promote, use `--prod`, create a beta grant, connect Git or add a domain. The [beta checklist](PHASE_4F_PUBLIC_BETA.md) requires a separate decision after private verification. No hosted result has been verified in this handoff.
