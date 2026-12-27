# 2G • Local release rehearsal

## Candidate and costs

Use the working Next.js server build. Keep the public origin unchanged. Expected incremental recurring cost for this local implementation is $0. A future host must preserve server-rendered query selection, existing redirects, the dynamic PNG endpoint, image optimization and document byte identity. No external service, trial, sign-up, credit card, Supabase credential, AI inference or hosted build was used.

**Preferred path subject to eligibility.** Retain the current Next-compatible host if it meets the requirements at no added cost. For a personal non-commercial site, consider Vercel Hobby only after the owner checks eligibility, content rights, terms and actual account usage. The [Vercel terms](https://vercel.com/legal/terms) specify eligible usage and content processing provisions. The [Hobby limits](https://vercel.com/docs/plans/hobby) list 100 GB Fast Data Transfer and one million CDN requests and function invocations in their respective allocations. Other resource limits still apply. Exhaustion can mean waiting for a reset. No eligibility or headroom determination was made for a particular account. Keep private editorial material off the service.

**Static alternative.** [Cloudflare Pages Free](https://developers.cloudflare.com/pages/platform/limits/) lists 500 builds per month, 20,000 files and 25 MiB per individual asset. The 88 public files here total 29,119,851 bytes with a largest asset of 6,757,218 bytes. These figures exclude generated output. [Cloudflare’s Next.js guide](https://developers.cloudflare.com/pages/framework-guides/nextjs/) distinguishes full-stack workflows. A plain static host cannot satisfy all current behaviors as built. Workers would require separate compatibility, cost and runtime verification.

**Rehearsal.** An isolated local build setting output to export compiled but failed during route collection. See export.log. The request-dependent /api/og endpoint requires a server and the /articles/[slug] route had no approved static parameters. Next warned that redirects are unsupported. See [Next static export limitations](https://nextjs.org/docs/app/guides/static-exports#unsupported-features). Pre-generating known OG images, providing compatible old endpoints, defining redirects on the host, prebuilding responsive image variants, managing an empty article index and selecting filters and resumes via client hydration would all need testing. Client-only filtering changes server-rendered deep links. Retain native Next routing and the optimized image loader. Static configuration was removed before the passing server build.

## Reproduction

From the Phase 2 worktree in PowerShell with this worktree’s servers stopped, run the following.

```powershell
$env:NEXT_TELEMETRY_DISABLED='1'
npm.cmd ci
npm.cmd audit
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run start -- --hostname 127.0.0.1 --port 3201
```

In a second console in that same directory run the following.

```powershell
$env:BASE_URL='http://127.0.0.1:3201'
node scripts/validate-portfolio.mjs --base-url $env:BASE_URL
node scripts/validate-profile.mjs --base-url $env:BASE_URL
npm.cmd run test:e2e
```

Use the sibling phase-2-qa folder for measure.mjs, times.mjs, graphics.mjs, screens.mjs, summary.cjs and viewer.mjs. Run each in that directory with the optimized server available. Example command `node measure.mjs home /` starts three independent Lighthouse runs. The QA folder is private and outside the repository. Do not upload the folder or its private subdirectory.

## Pending manual checks

- [ ] Record actual device, OS and browser version. On iOS Safari and Android Chrome inspect the portrait, hero, menus, both resumes, downloads, landscape rotation, zoom and browser history. Use a trusted local testing setup without a public tunnel.
- [ ] At 320–390 px, drag and tap the sphere, flip the arm, use the sliders and close 3D. Verify normal scrolling past every view. Repeat in power-saving mode and with reduced motion enabled.
- [ ] Use NVDA with Firefox or Chromium on Windows. Tab from the skip link, read headings and landmarks, move the CityCar cursor with arrows, toggle with Space and confirm route changes and challenge results are announced. Check the chart alternatives, disclosure state and 200% text zoom. Verify Ctrl+K, Escape, focus return and both resume choices.
- [ ] Ask a new visitor to find a role and resume in one minute. Ask a second visitor to make a detour unaided and explain the two-step change. Record time, missed controls and interpretation. Do not infer this result from automated browser tests.
- [ ] Confirm public access rights for every external research and repository link. Review article copy and figures privately. Check slow interaction samples on low-power physical hardware. No field telemetry has been collected.

## Future release and rollback

Before any authorized release, confirm quota eligibility and terms, domain ownership, certificate, canonical origin and release revision. Confirm the public snapshot excludes drafts. Use the existing lockfile and Node 24 environment, npm ci and npm run build. No required environment variables. NEXT_PUBLIC_SITE_URL optionally overrides https://gshankar.me. Keep PRIVATE_REVIEW=1 for private production previews and unset it for approved public output. Do not connect a hosted database or expose authoring folders. Save the previous immutable production deployment ID and environment settings.

After an authorized release, verify HTTPS, canonical links, robots, sitemap, RSS, dynamic social images, 404 status, redirects, resume selections and downloads, filters, experiment links, media, all challenge states and the public search corpus. Compare actual response performance to the lab results. If a regression occurs, restore the previous deployment through the host’s rollback mechanism, restore its prior environment and content snapshot, purge stale public output and repeat smoke tests. A private-content incident requires revocation and cache invalidation in addition to rollback. No live step was attempted.
