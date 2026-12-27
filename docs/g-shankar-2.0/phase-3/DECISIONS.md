# Decisions and tradeoffs

| Decision | Reason and consequence |
| --- | --- |
| Start at the verified local Phase 2 branch | b78b33b includes the completed work and its review. The prior checkout and Phase 1 and 2 environments stay available. No remote changes. |
| Separate React and Tailwind editor entry plus Node services | Keeps owner UI, authentication, private storage and optional inference outside the public App Router. Selected Next page functions are bundled for private preview. Their browser adapters cannot exactly reproduce Next routing, SSR or image optimization. A real production candidate remains the final rendering check. |
| Local SQLite with immutable typed snapshots and relational indexes | One authoritative writer model, recoverable editorial revisions and no cloud availability requirement. Node's SQLite API is experimental on the tested version. Pin and test runtime upgrades with a separate restore. |
| Preserve original data fixtures | The earlier profile validator compares protected source bytes. A separate approved reader layer and deep-equality tests retain that guarantee. The production candidate omits the historical fixtures. |
| Model facts explicitly where a source exists | Pilot uses the reviewed execution section. Other metrics remain in verified prose or evidence panels until they have independent sources. Editors are responsible for independent PDFs, figure labels, dates and rights. |
| Restrict new experiments to tested templates | The eight Phase 2 models and solver checks remain deterministic. Arbitrary code, unchecked custom physics and claims of physical validation are excluded. |
| Support compact data and media | Downsample two selected numeric columns. Retain originals privately. Avoid silent replacement of large assets, lossy conversions of scientific source data or automatic erasure. |
| Keep AI optional and local | Installed models only on dedicated loopback. Require a human decision and normal editorial approval. Browser retrieval remains independent. |
| Compare public baseline and candidate separately | No public state changes on autosave, approval or successful compilation. Redirect changes, external publishing and remote credentials require separate review. |
| Recover into fresh directories | Includes restoration from a single encrypted copy on a new installation. No automatic overwriting, same-key withdrawal reversal or inferred production rollback. |
| Group local checkpoints by working feature | Phase 3A has two foundation commits, then coherent B through G checkpoints, a cross-cutting verification commit and documentation. Several numbered subpackages share commits because they depend on the same schema, controls and tests. |

See the [matrix](ACCEPTANCE_MATRIX.md) for remaining work. Documentation paths and measurements are tied to the review machine. Local directories, backups, credentials, screenshots, test fixtures and logs are deliberately separate from the public build.
