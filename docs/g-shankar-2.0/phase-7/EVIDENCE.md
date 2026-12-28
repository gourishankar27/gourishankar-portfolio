# Evidence and investigation checks

The public snapshot contains 14 reusable records. Studio loads them into its existing measurement model and records references in the dependency graph. Eighteen source documents use measurement references directly. Generated cards and profiles consume the same values through the catalog and evidence data. Public pages show expanded plain text. Unreleased edits stay in private preview until the normal review and approval sequence is complete.

## What the numbers mean

| Study | Measurement IDs | Recorded result and scope |
|---|---|---|
| [Drone report](/public/projects/autonomous-drone-navigation/final-report.pdf) | `drone-landings` | 8/10 within 5 cm under indoor Parrot Mambo conditions. Only the aggregate is available. The browser control example does not replay flights. |
| [Star report](/public/projects/event-based-star-tracking/final-report.pdf) | `latency-base`, `latency-corrected` | Mean batch latency changed from 8.47 to 8.17 ms across 372 batches on one three-second track. Accuracy needs an orientation reference. |
| [Execution validation](https://github.com/gourishankar27/Vision-Guided-Robotic-Manipulation/blob/b033f38f7d9c4807ef5e04135ef766156a2598e1/docs/PHASE3_VALIDATION.md) | `arm-goals`, `flange-error` | 11/11 designated reachable Gazebo goals and maximum terminal flange error of 0.817 mm. The supplied audit reported missing summary, metric and trial files. Keep this as a document-level citation. |
| [Stopping study](https://github.com/gourishankar27/Vision-Guided-Robotic-Manipulation/blob/b033f38f7d9c4807ef5e04135ef766156a2598e1/docs/PHASE45_VALIDATION.md) | `stop-error` | 2.834 mm stopping forecast RMSE over 64 held-out simulated conditions. Separate from the maximum flange error. |
| [Contact study](https://github.com/gourishankar27/Vision-Guided-Robotic-Manipulation/blob/b033f38f7d9c4807ef5e04135ef766156a2598e1/docs/PHASE6A1_VALIDATION.md) | `contact-slip`, `contact-min`, `contact-max` | Original single-face maximum absolute displacement of 0.582 mm. Two-post confirmations covered 18.448–27.801 mm in mirrored fixtures. General planar control remains open. |
| [RFQ evaluation](https://github.com/gourishankar27/ownerpilot/blob/0883e71d33f502ea6d1f9d92c2c36ae6d50903e7/docs/rfq/phase3_2/EVALUATION_RESULTS.md) | `rfq-a`, `rfq-b`, `rfq-d`, `rfq-lines`, `rfq-target` | Five strata of 12 fictional requests. D and B checked all 324 lines. The target was 57 verified requests across the whole set of 60. |

These checks reconcile the portfolio and supplied studies. No hardware was operated, raw logs recovered or external experiment independently replicated. The goalie’s 92% mAP describes detection. No physical interception rate is supported.

| Lines | A verified | B verified | D verified | D lines checked |
|---:|---:|---:|---:|---:|
| 1 | 12/12 | 12/12 | 12/12 | 12/12 |
| 2 | 12/12 | 12/12 | 12/12 | 24/24 |
| 4 | 12/12 | 12/12 | 12/12 | 48/48 |
| 8 | 7/12 | 11/12 | 7/12 | 96/96 |
| 12 | 8/12 | 9/12 | 9/12 | 144/144 |
| All | 51/60 | 56/60 | 52/60 | 324/324 |

The five eight-line and three twelve-line failures exhausted citation correction attempts. The eight-line advantage for B is four requests. Request length alone cannot explain causality. The radio views and no-script table derive from the same fixed counts in `src/lib/rfq.ts`. Studio rejects conflicts between the aggregate, the cited evaluation and the linked measurements. The supplier selection experiment remains a separate example.

## Editorial safeguards

Open Measurements in Studio. Select a record, open the cited source, compare its approved and edited values, and inspect “Uses and review reminders.” Fractions have a numerator, denominator and sample size. A measurement token such as `{{drone-landings}}` can be inserted in Journal Markdown. Keep source, revision, method, sample, rights, evidence classification, limitations and conditions together. Use qualitative evidence for projects without a measurement.

The isolated denominator test changed 10 to 12 and exercised project copy, the catalog, evidence, answers and a synthetic article. Two approved exports including file hashes agreed. Separate tests blocked a missing source, rights, missing reference, stale hardcoded claim and conflicting RFQ totals. Approved content remains unchanged during draft review. A changed measurement invalidates the old release review.

The current isolated snapshot has no missing references or blocking errors. Its 41 advisory flags consist of 14 source-date reminders, 21 library objects without explicit dependencies and 6 library alt-text reminders. Dates have not been guessed. Inspect figures and résumé PDFs manually for embedded wording and verify alternatives in context. Literal matching cannot catch every paraphrase or text inside a binary file. Review dates and file rights again before any later release.
