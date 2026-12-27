# Decisions

- Base the branch on the verified Phase 3 local commit. Keep master and all previous development directories intact.
- Restore into a separate owner profile. Run destructive or synthetic failure scenarios only on a third, disposable QA profile. Never copy login material.
- Preserve Next's server build. The public lock and explicit allowlist avoid deployment of the Studio source, SQLite and private dependencies. Use separate local and remote builds and verify the served deployment after any rebuild.
- Default to loopback. Avoid importing the Git repository, project linking and any automatic production route. Honor the owner's decision to exclude the previously connected Vercel account. No external changes by the assistant.
- Require distinct decisions for approved revisions, the package digest, the upload and any public exposure. Reconcile uncertain uploads before retrying. Never automatically promote or modify the old site.
- Retain audit history through backup recovery, clear active selections and signoffs, and require fresh provider authorization. Prefer a new reviewed correction when restoring is unsafe.
- Keep advanced multi-stream replay outside this release. Manual rights, actual hosted results, cellular testing, NVDA and physical second-device recovery remain open.
