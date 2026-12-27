# Phase 4 architecture

Studio is a private Windows authoring tool. The [Phase 3 model](../phase-3/PHASE_3_ARCHITECTURE.md) still owns documents, revisions, graph edges, evidence, approvals and withdrawal history. Phase 4 adds SQLite schema 2 in studio/publish/schema.sql and new processes outside earlier worktrees.

```text
3400 authenticated editor ── 3401 preview
            │                  draft scope only
   SQLite + objects
            │ approved projection, public references only
            ▼
 clean upload/ ──── offline install in site/ ──── Next build ──── 3402
       │                                             │
       └──────────── private manifest + digests ──────┘
                             │
                 inspect and sign off
                             │ separate confirmation
                 single publication queue
                  /                     \
      local protected rehearsal        hosted adapter (disabled)
                  \                     /
                  verify identity and content
                             │
                  previous and current jobs
```

The CLI and authenticated browser actions share jobs.ts. A partial unique index serializes active work. Failed checks keep the last verified channel. Studio stores no reusable provider login in the database. Profile, browser session, backups, media, releases, candidate controls and logs stay under the chosen private home. Runtime links never enter the transfer directory. An isolated, allowlisted server build continues to support dynamic metadata, URL queries, image optimization, interactive labs and redirects. The owner can shut down Studio while serving an already started candidate.

See [packaging](PHASE_4B_RELEASE_PACKAGING.md), [targets](DEPLOYMENT_TARGETS.md), [security](DEPLOYMENT_SECURITY.md), [operations](PHASE_4D_STUDIO_PUBLISHING.md) and [verification](PHASE_4E_DEPLOYMENT_VERIFICATION.md).
