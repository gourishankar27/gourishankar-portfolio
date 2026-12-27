# G Shankar 2.0 · Night Sky review

The Phase 0 audit and Phase 1 local implementation are ready for review. Open [the local development site](http://localhost:3100) or the [visual comparison viewer](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-night-qa/review.html). The comparison file works locally in a browser. [Requirement checklist](CHECKLIST.md) and [test plan](TEST_PLAN.md) provide the detailed mapping.

## Working copy

| Item | Value |
| --- | --- |
| Development branch | feature/g-shankar-2.0 |
| Worktree | G:\Project\AllFeaturedProjects\gourishankar-portfolio-night-sky |
| Verified origin/master base | df50626f1f14838b5418870b0716761266eb2a7a |
| Original worktree | G:\Project\AllFeaturedProjects\gourishankar-portfolio, clean on feature/portfolio-project-modernization at 0aac605 |
| Local evidence | G:\Project\AllFeaturedProjects\gourishankar-portfolio-night-qa |
| Review server | Next dev bound to 127.0.0.1 on 3100, noindex. QA server on 3101 stopped after verification. |
| Release status | Local only. No GitHub write, PR, merge, deployment, hosted data, account or DNS change. |

## What to try

- [Home](http://localhost:3100/) introduces Gourishankar and links to the three requested highlights. [About & Resumes](http://localhost:3100/about#resume) includes both PDF downloads. [Education & Skills](http://localhost:3100/education-skills) links the eight demonstrations to practical skills. [Experience](http://localhost:3100/experience) preserves the full role history.
- [Projects](http://localhost:3100/projects) supports original categories and tag links, search and technology filtering. Open any card to use its demo and scroll through the original evidence. [Achievements](http://localhost:3100/achievements) and [Publications](http://localhost:3100/publications) preserve the recognition, conference record, research and downloadable reports.
- Widen the [star tracker](http://localhost:3100/projects/event-based-star-tracking) frame from 37% to 65%, inspect the sensor view and open the optional depth view. Block the [CityCar](http://localhost:3100/projects/mission-x-citycar) route and drive the detour. Approve offer C in [OwnerPilot](http://localhost:3100/projects/ownerpilot-ai-operating-copilot), then change the quantity.
- The other five labs cover planar manipulation, approved memory, drone landing, goalie interception and synthetic S&P 500 forecasts. [Demonstration guide](PROJECT_DEMONSTRATIONS.md) documents the complete set and numerical examples.
- Press Ctrl+K and ask about ROS 2, the 0.817 mm measurement or a robotics resume. Answers and links come from reviewed local records. The footer includes professional links and a light theme.

## Changes

Phase 0 confirmed a matching base and preserved all prior work. It identified obsolete packages, heavy homepage graphics and a static export incompatibility. The baseline build and existing tests succeeded. See [audit](EXISTING_SITE_AUDIT.md).

Phase 1 replaces the layouts, navigation and eager canvases with native App Router pages and a shared Night Sky design system. Source project records, images, reports and resumes remain byte-identical. Original source fields remain visible alongside short descriptions. The build validates ID bindings and public references, generates crawlable HTML and rejects draft markers. The optional SQL migration and authoring adapter stay outside the public runtime. See [architecture](ARCHITECTURE.md), [routes](ROUTE_INVENTORY.md) and [decisions](DECISIONS.md).

## Verification record

| Check | Outcome |
| --- | --- |
| Reference kit | Passed, including 15 pages, 227 references, eight models, two PDFs and 25 question examples |
| Clean npm install and npm audit | 550 packages installed. Findings fell from 19 on the original lockfile to zero on the reviewed version. |
| ESLint, strict TypeScript, production build | Passed. All eight project paths generated. Prebuild validated 16 answer records and zero public articles. Postbuild checked 254 files. |
| Unit and fixture tests | 44 passed, zero failures. Includes three-way mapping failures, all eight reference regressions, search, Markdown, snapshot validation and local PostgreSQL RLS. |
| Legacy and updated HTTP checks | Both validators passed before and after the redesign. The updated assertions reflect the new UI. 44 project image responses, eight project OG responses, six server-filter scenarios, PDF bytes, links, redirects, chapter anchors, metadata and missing IDs verified. |
| Playwright | 27 passed, 0 failed, 6 skipped. Each engine ran the core desktop, mobile, touch, keyboard, history, download, no-JS, reduced-motion and WebGL-disabled paths. Three extra cases ran on Chromium only, producing six intentional skips across Firefox and WebKit. |
| Accessibility | Chromium axe WCAG A/AA rules on all 15 pages, plus the search dialog and representative light-theme pages, reported zero violations. Focus return, Escape, keyboard controls and representative 200% CSS zoom checks passed. |
| Draft and article proof | Rendered the supplied draft privately. Built a published fixture in a disposable copy with the draft also present as input. Only the fixture generated a page. The review site returns 404 for both private and unknown slugs. |
| Development smoke | All 15 public routes returned 200 on localhost:3100, plus the 18-step detour and noindex metadata. |
| Static trial | Direct export did not pass. Dynamic social images, server query behavior, server redirects and image delivery need explicit replacements. Retained the working Next server. |

## Performance

Lighthouse 13.9.1 with mobile simulation, three cold Chrome profiles per route, optimized server bound to loopback. Values are medians. The initial JS column is the transferred script total reported by Lighthouse.

| Route | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT | Initial JS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original Home | 72 | 94 | 96 | 100 | 0.91 s | 0 | 2099 ms | 642.4 KiB |
| Night Sky Home | 100 | 100 | 100 | 100 | 1.65 s | 0.0011 | 0 ms | 153.1 KiB |
| Projects | 100 | 100 | 100 | 100 | 1.05 s | 0.0016 | 0 ms | 159.3 KiB |
| Star tracking | 100 | 100 | 100 | 100 | 0.90 s | 0.0070 | 0 ms | 173.5 KiB |

The larger hero raised the Home LCP against the baseline and remained within 2.5 s. Home transferred about 76% less script. The star tracker figures precede the last listing and About image-loading adjustment. Its lab code was unchanged. Only the three redesigned routes above were profiled.

Separately, the bundled web-vitals onINP observer measured scripted actions in local Chromium at 390×844 without mobile CPU simulation. One combined QA run measured 232 ms on Home, above the 200 ms target, 16 ms in Projects and 16 ms on star tracking. Three isolated repeats gave Home 8, 40 and 40 ms, Projects 8, 8 and 16 ms, and the tracker 16, 16 and 16 ms. The outlier has no confirmed cause. These small laboratory samples do not establish field p75 or universal compliance.

## Local evidence

Open `G:\Project\AllFeaturedProjects\gourishankar-portfolio-night-qa\review.html` to compare the approved reference, original and redesigned site. The viewer verifies 165 screenshot paths. The final directory includes 105 route/size captures plus six full-page captures and four interaction examples.

- [Home desktop](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-night-qa/final/home-1440.png) and [Home mobile](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-night-qa/final/home-390.png)
- [Projects desktop](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-night-qa/final/projects-1440-full.png) and [Projects mobile](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-night-qa/final/projects-390-full.png)
- [Experience desktop](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-night-qa/final/experience-1440-full.png) and [Experience mobile](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-night-qa/final/experience-390-full.png)
- [Star tracker](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-night-qa/final/event-based-star-tracking-1440.png), [3D](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-night-qa/final/depth.png), [CityCar](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-night-qa/final/detour.png) and [local search](file:///G:/Project/AllFeaturedProjects/gourishankar-portfolio-night-qa/final/search.png)

Raw evidence in that directory includes production.log for clean installation, verifiedbuild.log for the optimized build, verification.log for browser and code checks, measurements.log for screenshots, development smoke and final Home/gallery runs, timing.log for isolated interactions, and before1–3, home1–3, grid1–3 and tracker1–3 JSON reports. Earlier failed iteration logs are retained for diagnosis. The disposable static-trial install remains outside Git.

## Restart on Windows

The preview is already running. From PowerShell, the following restarts only this worktree's loopback preview. The process guard avoids touching an unrelated server using the same port. After a reboot the stop block is unnecessary.

```powershell
Set-Location -LiteralPath 'G:\Project\AllFeaturedProjects\gourishankar-portfolio-night-sky'
$listener = Get-NetTCPConnection -State Listen -LocalPort 3100 -ErrorAction SilentlyContinue
if ($listener) {
  $worker = Get-CimInstance Win32_Process -Filter "ProcessId=$($listener.OwningProcess)"
  $parent = Get-CimInstance Win32_Process -Filter "ProcessId=$($worker.ParentProcessId)"
  if ($worker.Name -ne 'node.exe' -or !$worker.CommandLine.Contains((Get-Location).Path) -or $parent.CommandLine -notmatch 'next.+dev.+3100') { throw 'Port 3100 belongs to another process' }
  Stop-Process -Id $parent.ProcessId
  if (Get-Process -Id $worker.ProcessId -ErrorAction SilentlyContinue) { Stop-Process -Id $worker.ProcessId }
}
$env:NEXT_TELEMETRY_DISABLED = '1'
if (!(Test-Path -LiteralPath '.\node_modules\next')) { npm.cmd ci }
npm.cmd run dev -- --hostname 127.0.0.1 --port 3100
```

## Remaining work and recommendation

Review on a physical phone, run NVDA with a Windows browser and inspect both resume viewers. Review external evidence visibility and the draft before any publication. No field telemetry, production load, guest GitHub access, hosted Supabase environment or billing capacity was tested. The public site remains unchanged.

For Phase 2, prioritize owner review and content sign-off, assistive technology verification, repeat interaction measurements on lower-end hardware, and a hosting parity decision. Keep the zero-cost local search. Treat any GitHub integration, hosting, live telemetry or article release as separate authorization.
