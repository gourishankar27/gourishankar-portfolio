# Phase 4 acceptance

| Package | Status | Evidence |
| --- | --- | --- |
| P4.0 / 0.1 / 0.2 | Completed | [Baseline](PHASE_4_BASELINE.md). Independent SQLite and Git checkpoints, original hashes match. |
| P4A and initial 4B controls | Completed | Read-only audit, classification and package boundaries. 97 baseline tests plus two package tests passed including private markers, hidden provider state and frozen hashes. |
| P4B.4–6 | Completed | Original optimized candidate passed 95 probes, HTTP/profile suites and three browser engines. 169 uploads in inventory, no external transfer. |
| P4C local and P4D | Completed | Owner chose to configure hosting with a different account. No external authorization. Wrote the Windows guide, server-only provider, strict target checks, local simulation, queue, owner UI, verifier, recovery controls and test fixtures. No project created or connected. |
| P4E–F local | Completed | A and B approved in isolated QA with one reversible change. Restore returned to A. The beta rehearsal rejected an extra file and passed after clean retry. All 18 stable production markers matched. Private hosted setup is owner-managed. Public beta stays disabled. |
| P4G | Completed | Reopened a verified encrypted restore and compared all records, objects, job history and release metadata. Verified owner backup. Added beta permission and matching private source gate. Final full run passed 111 tests, lint, typecheck, two audits, build, two HTTP suites and 45 browser cases with six intentional skips. Verified the guide and all 49 gallery images. Left 3400, 3401 and 3402 running. |
