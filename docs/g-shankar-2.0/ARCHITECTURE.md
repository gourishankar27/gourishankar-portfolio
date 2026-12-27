# Night Sky architecture

## Public rendering

Next.js App Router remains the application boundary. React Server Components render profile content and complete case studies. All project slugs come from src/lib/projects.ts. Missing IDs produce a hard 404. The gallery and resume selection retain server-rendered request state. Client components handle menus, the search dialog, skill filters, a URL-backed gallery, the project media lightbox, scrolled evidence and local demo state. Project content, source numbers and citations remain in src/data. The 2.0 catalog supplies additional presentation text. It never replaces the original section arrays.

The header receives only public article summaries. The deterministic SearchProvider normalizes text and scores explicit aliases in the browser. The prepared answers in src/data/answers.json point to public evidence. No analytics or hosted inference client mounts. Questions remain in component memory and clear on dismissal. A future asynchronous provider would require separate opt-in, server-side quotas and verified citations. Keep retrieval available independently.

The main layout owns the single main landmark, Person, WebSite, local fonts and preference initialization. Per-route metadata, dynamic social images, sitemap and RSS share the canonical root. Review development defaults to noindex. Set PRIVATE_REVIEW=1 before building an isolated private production preview. This directive is crawler guidance. Loopback binding is what restricts the local review. Public builds without that flag emit indexable metadata.

## Figures and interactions

src/labs/catalog.ts relates canonical IDs to a model, accessible instructions, accent, skills, scope and reported findings. scripts/figures.ts renders first frames to public/figures with the same pure functions as the browser. npm run figures refreshes them. The prebuild rejects missing, stale, duplicate or mismatched bindings. src/labs/Lab.tsx provides the code-split React boundary. The figure, numerical reading and evidence are present in HTML without JS. Numeric models and static strings alone generate SVG. Never interpolate Markdown, chat or arbitrary input into those strings.

Playback runs on request, caps redraw rate and cancels on unmount. Reduced motion jumps to a result. The optional R3F depth inspection loads only on explicit selection. It uses a demand frameloop, a 1.5 pixel-ratio ceiling, no damping and a context-loss fallback preserving the independent projected view. Depth inspection changes the observer angle. Yaw and tilt in the main experiment change the camera measurement.

## Article authoring

Keep Markdown outside the checkout while drafting. YAML front matter accepts title, slug, author, summary, status, revision, projectIds, topics, sources, updatedAt and publishedAt. Use quoted ISO timestamps with a timezone. The supplied draft format also accepts null publishedAt. Increment revision for every change. The body supports GFM tables, local image figures, fenced code, dollar math and links to numbered source targets such as [1](#ref-1). Raw HTML is skipped. KaTeX runs without trusted commands. Review accuracy and rights manually.

From the worktree run `npm run articles -- preview "G:\PrivateNotes\article.md"` to render a private sibling HTML file. For a reviewed set use `npm run articles -- snapshot "G:\PrivateNotes"`. Only reviewed Markdown marked published enters src/content/published.json. Check the diff before retaining a new public revision. Topic aliases feed local retrieval. Project IDs drive backlinks. The build emits articles, RSS, sitemap and metadata together. No draft is shipped in this branch. Never put private notes under public or import them into a route.

Add withdrawn slugs to content/withdrawn.json and regenerate the snapshot. An invalid, incomplete, stale or unavailable input fails the export. The previous snapshot remains in place. Public builds reject a snapshot still containing withdrawn content. Future releases must also purge caches for withdrawn URLs, social images and search records.

## Optional publishing database

The migration is local SQL. It grants public reads of published rows whose date has arrived. A private allowlist keyed by the signed-in user UUID gates writes and draft reads. Importers receive allowlisted article fields only. There is no storage bucket, API secret, login or direct database access on the site. In-memory PostgreSQL tests supply isolated auth roles and an auth.uid() stub.

src/content/adapter.ts accepts local Markdown or an injected Supabase query returning data, error and exact count. Use a single reviewed export, select the schema fields, restrict status to published, order deterministically and request an exact count. Pass the adapter to exportSnapshot, then validate and atomically replace the public JSON. The tests supply the response locally. An administrator would enroll the owner separately when a hosted project is authorized. No hosted connector is initialized in this implementation.
