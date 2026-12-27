# Decisions and trade-offs

## Branch and stack

The direct request specified feature/g-shankar-2.0. That takes precedence over the example branch name in the package. The verified remote HEAD matched the handoff. The original checkout's branch had no file differences from that merge. Development uses only the sibling worktree. No framework migration is warranted.

Kept App Router, Tailwind 4, strict TypeScript, React Three Fiber, Drei and Three. Updated Next and matching ESLint config from 16.0.10 to 16.5.3 and React/DOM from 19.2.1 to 19.3.1. Re-resolved the lockfile and aligned nested KaTeX packages to the direct 0.19.3 dependency with an npm override. The Markdown math test covers this choice. Revisit the override when upstream packages accept that release. npm ci and audit report zero known findings for this lockfile at review time. This is a dependency scan, not a guarantee about all software behavior.

The server delivers a usable figure before hydration. SVG is appropriate for the planar mechanics, RFQ graph and measurements. The extra star view makes the camera volume visible in depth. No 3D scene runs on Home or Projects. The portrait stays independent of JS. The lighter alternate theme lives in the footer.

## Static hosting investigation

A separate local copy built with output set to export failed collecting /api/og. The first trial also identified /sitemap.xml and /robots.txt as requiring static declarations. Both metadata routes now specify force-static. A dynamic OG handler still needs a request for arbitrary title and subtitle values. The previous Edge runtime warned of deprecation during the updated build, so the handler uses the Next Node runtime. It returns PNGs locally. See the [Next static export limitations](https://nextjs.org/docs/app/guides/static-exports).

| Dependency | Current behavior | Change for a static-only host |
| --- | --- | --- |
| Query parameters | Server-rendered filters and resume selection, hydrated history | Emit all default records, hydrate the query in a client boundary, decide whether losing filtered HTML without JS is acceptable |
| Legacy links | Next redirects and a contact route | Add host redirects including fragments, test 307 and 308 responses |
| Portrait and source figures | Next image variants on request, local SVG stills | Prebuild responsive variants, supply sizes and a compatible loader |
| OG and discovery | Query-generated social images, static robots, feed and sitemap | Generate one preview per document, update metadata, preserve the existing query endpoint via an explicit compatibility rule |
| Articles | Only reviewed slugs in generateStaticParams | Exclude the empty collection from export or provide a tested empty state. Preserve strict 404 status for unknown paths |

Keep the server build for parity. The source public directory has 88 files, 29,118,330 bytes total and a largest file of 6,757,218 bytes. These counts exclude generated Next artifacts. A static hosting decision still needs a complete exported-file inventory.

### Hosting candidates

- [Vercel Hobby](https://vercel.com/docs/plans/hobby) provides a free tier and supports the current request-time architecture. Check personal-use eligibility, account capacity, bandwidth, image optimization and function usage before authorizing it.
- [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) can serve ordinary static files for free. Sending requests through a Worker introduces a separate usage boundary. Consider only after the compatibility work above.
- [Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/) is another static option. Verify build, file-size, file-count and redirect limits against the eventual export.

No account, payment method, deployment, domain setting, service quota or database was touched. Retain the configured apex canonical and the existing www entry point pending a separate authorized host review. A loopback preview needs no public backend. DNS and domain renewal costs are outside the local build.

## Assistant options

| Approach | Computation and cost | Decision |
| --- | --- | --- |
| Deterministic search | Browser memory, curated facts, no inference fee | Active. Limited to approved aliases, evidence and article summaries. Unsupported queries receive a neutral fallback. |
| [WebLLM](https://webllm.mlc.ai/docs/) | Model download and WebGPU on the visitor's device | Optional experiment only after an explicit download choice and a device check. |
| [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) | Hosted inference with a limited free allocation | Future opt-in only with strict quotas and no paid fallback. Requires sending the request to another provider. |
| [Gemini API](https://ai.google.dev/gemini-api/docs/pricing) | Model-specific free availability and external processing | Leave off. Review [audience, privacy and usage terms](https://ai.google.dev/gemini-api/terms) before any public experiment. |
| [Ollama](https://docs.ollama.com/faq) | Local compute, hardware and power for authoring | Optional drafting aid for owner review. Never expose a laptop service to visitors. |

All provider paths are disabled. No keys, payment details, hosted account or ongoing inference service are needed. Network error handling for hosted providers is outside this release. The local index is the source of every answer.

## Content boundaries

The repository contains the authoritative facts. The kit supplied the graphic design, models and short descriptions. The education answer avoids inferring degree conferral. The single IEEE record lacks a verified public paper URL, so the abstract and supplied BibTeX are shown. Project reports are listed separately. No new claims of experimental verification were made.

The article export adapter accepts a query callback and a complete result, with strict schema checking and rollback protection for revisions. Testing covers the SQL policies in an isolated PostgreSQL engine following the [Supabase RLS guide](https://supabase.com/docs/guides/database/postgres/row-level-security). Hosted authentication, owner registration, media storage and live editorial workflow remain out of scope.
