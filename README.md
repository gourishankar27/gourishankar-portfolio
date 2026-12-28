# G Shankar 2.0 · Night Sky

## Studio launchers · 27 December 2026

| Profile | Windows launcher | Studio / preview / candidate | Publishing |
|---|---|---|---|
| Owner | [Start Owner Studio.cmd](Start%20Owner%20Studio.cmd) | 3400 / 3401 / 3402 | Clean, verified production master only. Requires owner confirmation. |
| Review only · Phase 7 | [Start G Shankar Studio.cmd](Start%20G%20Shankar%20Studio.cmd) | 3700 / 3701 / 3702 | Offline |
| Review only · Phase 8 | [Start Phase 8 Review.cmd](Start%20Phase%208%20Review.cmd) | 3800 / 3801 / 3802 | Offline |

On this feature branch use **Phase 8 Review** and its matching Stop launcher. Leave other running profiles alone. Each profile has a different private key. [Phase 8 local review](docs/g-shankar-2.0/phase-8/ACCEPTANCE.md) · [Candidate](http://localhost:3802) · [Review Studio](http://localhost:3800)

Phase 7 was released at `91ca81d`. Its historic acceptance records below reflect the earlier local review. Phase 8 remains local.

[Visit the portfolio](https://www.gshankar.me/) · [Steer a star tracker](https://www.gshankar.me/projects/event-based-star-tracking#demo) · [Position a robot arm](https://www.gshankar.me/projects/vision-guided-diff-physics#demo) · [Check a supplier quote](https://www.gshankar.me/projects/ownerpilot-ai-operating-copilot#demo)

![Night Sky with the portrait, résumé and project shortcuts](docs/g-shankar-2.0/phase-6/images/home.webp)

Eight interactive case studies connect robotics, computer vision and AI to reports, code and recorded evaluations. Each experiment explains which parts are simulated. Use **Ctrl+K** to search the portfolio on your device.

## Phase 7 local review

Use this checkout for both the public application and Studio. Double-click **Start G Shankar Studio.cmd** to open the offline review. Double-click **Stop G Shankar Studio.cmd** to stop those local listeners. The review key lives in `%LOCALAPPDATA%\GShankarPortfolio\Review7\studio\owner.key`. Keep it outside Git.

[Portfolio](http://localhost:3702) · [Studio](http://localhost:3700) · [Private preview](http://localhost:3701) · [Robotics](http://localhost:3702/work/robotics) · [Applied AI](http://localhost:3702/work/ai) · [OwnerPilot comparison](http://localhost:3702/projects/ownerpilot-ai-operating-copilot?step=compare&size=8#investigation) · [Contact plot](http://localhost:3702/projects/vision-guided-diff-physics?step=plot#contact-story)

[Phase 7 readiness and test matrix](docs/g-shankar-2.0/phase-7/ACCEPTANCE.md) · [Studio guide](docs/g-shankar-2.0/phase-7/STUDIO.md) · [Study verification](docs/g-shankar-2.0/phase-7/EVIDENCE.md) · [Screenshots](docs/g-shankar-2.0/phase-7/GALLERY.md) · [Workspace and recovery](docs/g-shankar-2.0/phase-7/CONSOLIDATION.md)

## Run the portfolio

Use Node.js 24 and npm. The public site runs from local approved records without a Studio login, API credentials or a hosted database.

```powershell
npm.cmd ci
npm.cmd run dev -- --hostname 127.0.0.1 --port 3200
```

Open [the local site](http://127.0.0.1:3200/) or [the contact experiment](http://127.0.0.1:3200/projects/vision-guided-diff-physics#contact-story). Stop this development server with Ctrl+C.

## Stack and checks

Production publishing is disabled on the review branch. The existing owner and Phase 6 services remain separate. The [Phase 6 publishing instructions](docs/g-shankar-2.0/phase-6/PUBLISHING.md) are historical.

- Next.js App Router, React, TypeScript and Tailwind CSS render the portfolio. SVG powers the initial experiments. Three.js and React Three Fiber load for optional depth views.
- G Shankar Studio uses local SQLite and approved-only exports. Keep working revisions, media libraries, signing material and backups outside the checkout.
- Run `npm.cmd run validate`, `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd test` and `npm.cmd run build`. The [review guide](docs/g-shankar-2.0/phase-7/ACCEPTANCE.md) covers browser checks and isolated Studio review.

[Visual comparison](docs/g-shankar-2.0/phase-7/GALLERY.md) · [Architecture](docs/g-shankar-2.0/ARCHITECTURE.md) · [Previous setup and handoffs](docs/g-shankar-2.0/phase-6/PREVIOUS_README.md)
