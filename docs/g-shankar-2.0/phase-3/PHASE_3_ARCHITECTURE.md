# Studio architecture

## Processes and trust

The Windows launcher starts two loopback Node 24 processes on demand. Studio serves a React and Tailwind workspace on 3300. The read-only browser preview on 3301 renders the current App Router page functions and actual client components. Both use the same owner session store. No service registration, public tunnel, remote authentication or cloud data plane is involved.

The [Next application](../../../src/app/) keeps its seven primary destinations, Journal, articles, experiment URLs and PDF redirects. It has no Studio imports. esbuild compiles private browser entry points in memory. The preview substitutes small adapters for next/image, next/link, navigation, dynamic loading and connection. It injects records through an authenticated JSON response. Browser-side rendering makes compare mode possible without rebundling each edit. Check actual Next SSR, canonical tags, redirects, caching and image optimization using a validated build.

## Data flow

1. [Import](../../../studio/import.ts) reads the reviewed JSON snapshot and three local Markdown originals once. The previous Git version remains byte-protected by the profile validator. [Round-trip assertions](../../../tests/roundtrip.test.ts) compare the new readers directly with original records.
2. [SQLite](DATABASE_SCHEMA.md) owns writable revisions. The private object store uses SHA-256 addresses. One file can have multiple immutable versions. The [graph](../../../studio/graph.ts) indexes references and distinguishes explicit tokens from recommendations for human review.
3. [Projection](../../../studio/project.ts) resolves a draft or approved set. A small typed extension carries public findings, named experiments, article relationships and selected dataset samples. The portfolio reads files through src/approved, src/snapshot, src/data/answers.json and src/content/published.json. A page request never contacts Studio.
4. [Preparation](../../../studio/release.ts) copies the public code into a unique directory, omits the old data fixtures and Studio, writes approved fields and derivatives, and runs Next with a filtered environment. Only verified builds receive a prepared revision pointer. The production site has no new integration.

## Dependencies and licensing

The existing React, Next, Tailwind, Three and R3F stack is retained. SQLite is bundled with Node and its Node API is marked experimental on 24.12. The development additions include esbuild, PostCSS, csv-parse, pdf-lib and Node types under MIT, Lucide under ISC with its bundled icon notices, and sharp under Apache-2.0. Keep bundled third-party notices for libvips, icons, fonts and other binaries. Check package-lock.json and the exact installed licenses before redistributing tooling. Ollama is optional. Model licenses are separate from the runtime. No new model is distributed.

No hosted Supabase changes. The existing tested article ContentSource and SQL policy fixtures remain available for a separately authorized hosted design. They do not perform dual writes.
