# Phase 2 architecture

The primary route inventory remains [unchanged](../ROUTE_INVENTORY.md). /journal adds a secondary reading destination under Publications. /projects also accepts discipline values robotics, ai, vision, research and software. Each project can receive an optional exp query, interpreted only by the client. No variant enters the sitemap or canonical URL.

## Experiments

- src/labs/catalog.ts owns the canonical project bindings and source scope. questions.ts supplies short gallery prompts and concise contribution introductions.
- challenges.ts defines typed models, evaluators and numeric bounds. encode and restore produce a new, minimal, versioned settings string and verify round trips. No general object decoder runs. City walls use sorted base-36 cell IDs. The section fragment is #demo.
- Session.tsx handles accessible mode buttons, reinitialization, retry, explanatory feedback, URL history and manual copy fallback. Model changes do not write hundreds of history entries. An explicit copy records a snapshot. An experiment on one project cannot silently load on another. Anchor-only navigation keeps the current settings.
- Interactive.tsx binds native ranges and keyboard/touch gestures to models.ts. kinematics.ts and optics.ts provide numerical calculations without a renderer. Readouts adds visible source lines and numerical chart alternatives. Only fixed program strings and computed numeric coordinates enter SVG. Depth.tsx is requested explicitly and renders on demand at a capped pixel ratio. Offscreen or hidden lab playback cancels animation frame scheduling.
- Research.tsx uses ordinary anchors and intersection observations. A separate sticky diagram follows seven stages. It cannot overwrite manual controls. The full research record, diagrams and reports remain available.

## Discovery and evidence

The gallery remains server-rendered for each request. Skill nodes derive their relationships from common project technologies. The header consumes only curated answers and approved article summaries. No service receives queries. Prebuild validates project, challenge and evidence references. The article pipeline only accepts approved snapshots for the public reader. See [writing and evidence](PHASE_2E_ENGINEERING_JOURNAL.md) and [discovery](PHASE_2F_PORTFOLIO_EXPERIENCE.md).

## G Shankar Studio proposal

Keep Studio in a separate private origin or local administrative app. Require owner login and multifactor verification. Server-only sessions must resolve the owner allowlist. Never place an elevated key in a client or in the public app. Keep unreviewed files in a private bucket and store typed media references, original hashes, rights, captions, transcripts, measurement conditions and provenance. Review each reference before copying approved assets to a public snapshot.

The SQL under supabase/migrations remains local. 0001 governs article revisions. 0002 covers projects, skills, many-to-many skill relationships, versioned demos, evidence and media. Reviewer approval, a public parent and an effective publication date gate dependent rows. Future Studio exports should validate the entire graph against the local registry in one transaction. Keep project IDs stable and use optimistic revision checks, draft previews, a signed-off diff, immutable approved snapshots, withdrawal records and cache purge procedures. Do not let the public reader query Studio. The last valid local snapshot must remain sufficient through a database outage. No Studio dashboard or hosted storage was provisioned.
