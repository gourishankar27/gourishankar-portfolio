# G Shankar 2.0 · Night Sky

[Phase 2 handoff](docs/g-shankar-2.0/phase-2/PHASE_2_REVIEW.md) · [Acceptance matrix](docs/g-shankar-2.0/phase-2/PHASE_2_ACCEPTANCE_MATRIX.md) · [Verification and restart](docs/g-shankar-2.0/phase-2/PHASE_2G_RELEASE_READINESS.md)

A local-first engineering portfolio with seven App Router pages, eight interactive project case studies and on-device portfolio search. Requires Node.js and npm. The reviewed Windows environment uses Node 24.12.0. No credentials, hosted database or inference service are needed.

## Phase 2 local preview

```powershell
npm.cmd ci
npm.cmd run dev -- --hostname 127.0.0.1 --port 3200
```

Open [localhost:3200](http://localhost:3200). Use the search icon or Ctrl+K to ask about a project. Select the optional 3D view inside the star tracker to inspect the sensor volume. All demos have a reset control.

## Checks

Run `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test` and `npm.cmd run build`. The build validates project mappings, articles and local references, then scans the output for private draft markers. For HTTP and Playwright testing use the [test plan](docs/g-shankar-2.0/phase-2/PHASE_2G_RELEASE_READINESS.md).

- [Review report](docs/g-shankar-2.0/REVIEW.md)
- [Requirement checklist](docs/g-shankar-2.0/CHECKLIST.md)
- [Architecture and authoring](docs/g-shankar-2.0/ARCHITECTURE.md)
- [Design system](docs/g-shankar-2.0/DESIGN_SYSTEM.md)
- [Routes](docs/g-shankar-2.0/ROUTE_INVENTORY.md)
- [Interactive demonstrations](docs/g-shankar-2.0/PROJECT_DEMONSTRATIONS.md)
- [Technology and hosting decisions](docs/g-shankar-2.0/DECISIONS.md)
- [Development plan](docs/g-shankar-2.0/DEVELOPMENT_PLAN.md) and [progress](docs/g-shankar-2.0/PROGRESS.md)

Historical evidence under docs predates Night Sky. Keep private drafts outside the checkout and review all published data before any future release.
