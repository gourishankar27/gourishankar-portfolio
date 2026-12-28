# G Shankar 2.0 · Night Sky

[Visit the portfolio](https://www.gshankar.me/) · [Steer a star tracker](https://www.gshankar.me/projects/event-based-star-tracking#demo) · [Position a robot arm](https://www.gshankar.me/projects/vision-guided-diff-physics#demo) · [Check a supplier quote](https://www.gshankar.me/projects/ownerpilot-ai-operating-copilot#demo)

![Night Sky with the portrait, résumé and project shortcuts](docs/g-shankar-2.0/phase-6/images/home.webp)

Eight interactive case studies connect robotics, computer vision and AI to reports, code and recorded evaluations. Each experiment explains which parts are simulated. Use **Ctrl+K** to search the portfolio on your device.

## Run the portfolio

Use Node.js 24 and npm. The public site runs from local approved records without a Studio login, API credentials or a hosted database.

```powershell
npm.cmd ci
npm.cmd run dev -- --hostname 127.0.0.1 --port 3200
```

Open [the local site](http://127.0.0.1:3200/) or [the contact experiment](http://127.0.0.1:3200/projects/vision-guided-diff-physics#contact-story). Stop this development server with Ctrl+C.

## Stack and checks

For the Windows owner workflow, see [Publishing after Phase 6](docs/g-shankar-2.0/phase-6/PUBLISHING.md). The 3600 workspace is an isolated review environment.

- Next.js App Router, React, TypeScript and Tailwind CSS render the portfolio. SVG powers the initial experiments. Three.js and React Three Fiber load for optional depth views.
- G Shankar Studio uses local SQLite and approved-only exports. Keep working revisions, media libraries, signing material and backups outside the checkout.
- Run `npm.cmd run validate`, `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd test` and `npm.cmd run build`. The [review guide](docs/g-shankar-2.0/phase-6/ACCEPTANCE.md) covers browser checks and isolated Studio review.

[Visual comparison](docs/g-shankar-2.0/phase-6/GALLERY.md) · [Architecture](docs/g-shankar-2.0/ARCHITECTURE.md) · [Previous setup and handoffs](docs/g-shankar-2.0/phase-6/PREVIOUS_README.md)
