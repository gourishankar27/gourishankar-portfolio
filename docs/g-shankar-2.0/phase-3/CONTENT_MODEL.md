# Content model and editorial rules

[Exact field types](../../../studio/model.ts) · [Import map](../../../studio/import.ts) · [Export selection](../../../studio/project.ts) · [Quality rules](../../../studio/quality.ts)

Use one record for each independent editing or approval decision. Where this appears identifies direct links and conservative review suggestions. Review the individual target and the assembled page. Editing a source does not silently modify dependent records or PDFs.

| Kind | Authoring and public projection |
| --- | --- |
| profile, home | Personal identity, role, affiliation, public contact links, biography introduction, calls to action, image path, text alternative, separate crop controls, three unique ordered project IDs. Existing long-form copy remains partly in page templates. |
| theme, navigation | Bounded settings, predefined fonts, motion and spacing. Seven primary menu entries use existing route rules. Retain keyboard and reduced-motion behavior. |
| project | Stable URL key, title, year, category, technologies, highlights, media, links, sections with unique anchors, display order and related IDs. Project creation also creates dependent drafts. Use a supported template and review every generated statement. |
| demo, challenge | Same ID as project. Model name binds an implemented algorithm. Starting values, bounds, hints, explanations, difficulty, target, alternative description, documentation and limitations must fit the model. Use Test challenge. Numeric support varies by solver. |
| preset | Named project parameters, guidance choice and description. The public link contains a validated experiment token. Never encode sensitive input. |
| evidence, measurement | Project evidence panels retain existing demonstrations. Independent claims carry definition, value, unit, population, conditions, environment, dataset, source, section, revision, date, limitations, classification, verification and distribution. Only a public subset is projected. Evidence classes distinguish educational and recorded simulations, hardware, evaluation, publications, benchmarks and unverified work. |
| dataset | Named two-column mapping with unit, missing-value policy, increasing timestamp option, chart type and point limit. Check downsampling against the raw data. Release contains selected derivatives only. |
| article | Markdown up to 200,000 characters, byline, summary, sources, topics, project links, related slugs, optional experiment and dataset. One running preset and chart per article plus supported inline links and figures. The renderer accepts a restricted set of blocks. |
| experience, education, achievement, publication | Career and research records with order and supporting materials. Keep GPA, dates, titles, awards and external links traceable to originals. |
| skills, node | Category lists and constellation nodes with aliases, related IDs, project evidence, experience and articles. A valid reciprocal relationship may form a cycle. The checker catches self-links, duplicate labels and missing endpoints. Human review is needed for more complex mistakes. |
| resume | Separate AI and robotics slots. Fixed download paths and filenames. Uploaded originals, version choice and change notes stay private. Only the current approved PDF is projected into each slot. Previously public legacy files are retained. |
| media | Name, category, path, MIME-related format, content hashes, sizes, alt text, caption and distribution. File properties derive from uploads. An approved ordinary media record can be exported even when no use is detected. Review every approved asset individually. |
| knowledge | Prepared answers, aliases and terms, question, citation, supporting links, follow-ups. Approved answers feed local lookup. Missing project coverage gets a case-study link. |
| seo | Route, page and share metadata, indexing and sitemap settings. Canonical site origin and JSON-LD templates stay in reviewed code. |

## Claim reuse

Insert `{{flange-error}}` for a number with unit or `{{flange-error:number}}` when the unit is already present. Keep the surrounding experimental scope and limitations intact. Fields with literal prose or an unlabeled number cannot be inferred reliably. Withdrawing a linked measurement suppresses matching knowledge entries, removes that measurement from the projection and substitutes “withdrawn” in linked text. Review the resulting sentences, independent figures, captions and attachments before preparing again.

The imported 0.817 mm is the maximum terminal flange error for eleven designated reachable simulated goals. It is neither a general workspace guarantee nor a physical accuracy measurement. The original execution record and date need owner confirmation. The existing public case study is the available source. Do not fill unknown fields with estimates.
