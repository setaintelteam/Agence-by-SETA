# Sprint 006 — 12-Hour Authorization, Runtime Contracts, and Evidence Hardening

Branch: sprint-006/12-hour-hardening  
Baseline: main at 04e5b09bda32f00626f45203151983bbc8cdd43b  
Status: Twelve workstreams defined; implementation slices 01–11 committed; release qualification recorded in Hour 12. No merge or deployment.

## Objective

Expand the previous three-hour sprint into twelve bounded engineering workstreams. Strengthen authorization and evidence contracts, improve deterministic validation, and prepare safe integration boundaries for Agence, TRINE/TRIKA, SF-001, and SREEK OS. Work remains source-controlled and test-first. An ALLOW policy result is not an execution authorization.

## Guardrails

- Keep main untouched; all changes stay on this branch.
- No production dispatch, external side effects, Make scenario activation, credentials, or paid infrastructure.
- Keep simulation, test, and live modes distinct. Live execution remains blocked unless separately designed, authorized, and verified.
- Do not claim tests passed until a runner produces evidence.
- Do not claim GHC, physical GPU, durable SF-001 persistence, or production identity execution.
- Keep each workstream independently reviewable and document unresolved risks.

## Twelve workstreams

| Hour | Workstream | Deliverable | Exit evidence |
|---:|---|---|---|
| 01 | Authorization parser and input boundary | RFC 3339 correction; blank/duplicate identity and capability rejection; adversarial tests | Node test output and reviewed diff |
| 02 | Hosted CI recovery | Isolated branch workflow, immutable action pins, and root-cause evidence for workflow startup failure | A workflow job starts and produces logs; otherwise a documented admin blocker |
| 03 | Grant lifecycle semantics | Explicit expiry, revocation, precedence, and boundary-time test matrix | Deterministic test results |
| 04 | Decision-record contract | Schema/evaluator alignment; stable reason-code mapping; no execution authorization | Schema and contract tests |
| 05 | Principal trust boundary | Issuer and evidence provenance requirements; explicit non-cryptographic limitations | Threat-model update |
| 06 | Operation registry hardening | Registry consistency, capability naming, mode and side-effect policy | Registry validation |
| 07 | Task-envelope integration | Map task envelopes to authorization inputs without trusting caller-supplied authority | Integration tests |
| 08 | Audit evidence contract | Correlation, request digest, decision provenance, replay-safe record shape | Schema tests and examples |
| 09 | Idempotency and replay analysis | Specify request identity, duplicate handling, and replay limitations | Threat-model and test cases |
| 10 | SF-001 ledger boundary | Define append-only decision/audit event interface without selecting a storage backend | Contract and invariant tests |
| 11 | TRINE/TRIKA plus SREEK OS / ATLAS simulation boundary | Specify typed policy values and isolation; prevent simulation claims from implying physical execution | Interface spec and negative tests |
| 12 | Release qualification | Reconcile tests, CI, docs, maturity claims, and review checklist | Reproducible green run or explicit blocker |

## Known blockers

- Hosted GitHub Actions runs have previously been associated with a deleted workflow (BuildFailed) and failed before job creation. This sprint does not assume that problem is fixed.
- The authorization evaluator is a pure function over pre-resolved trust evidence; it does not authenticate principals, verify signatures, fetch revocation state, or dispatch work.
- The SF-001 backend is not selected or qualified.
- Haskell modules are source artifacts until a supported compiler and test run are recorded.

## Completion rule

The sprint is complete only when every workstream has evidence-backed status. Unexecuted or externally blocked tests remain open; documentation alone does not raise implementation maturity.


## End-of-sprint qualification snapshot

- Workstreams 01–11 have source, test, schema, or specification artifacts committed as appropriate.
- Workstream 12 records the release gate and current blockers.
- Static JSON parsing was confirmed for the operation-registry schema, authorization decision-record schema, authorization audit-event schema, and audit-event fixture.
- The authorization evaluator has 34 committed Node test cases; the task-envelope adapter has 7 committed Node test cases. These counts describe source test cases, not executed passes.
- Hosted GitHub Actions still fails before job creation; see Hour 02 and Hour 12.
- The branch was created from main at 04e5b09bda32f00626f45203151983bbc8cdd43b. Main has since advanced independently; the final comparison reports the sprint branch 38 commits ahead and 9 behind main. Do not merge without reconciling that divergence.
