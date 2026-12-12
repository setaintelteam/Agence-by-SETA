# Sprint 008 — Execution Log

**Opened:** 2026-12-12  
**Posture:** zero new spending; offline/test-only; no production execution  
**Status:** Active; CI evidence pending.

## Baseline gaps
- No executable formal proof checker is integrated.
- No computation replay record schema existed at kickoff.
- No canonical replay validation or CI tests existed for computation records.
- Conjecture discovery and verifier integration remain specifications, not running services.

## Committed kickoff deliverables
- [x] `docs/operations/SPRINT-008-PLAN.md` — objectives and acceptance criteria.
- [x] `schemas/computation-run/1.0.0.schema.json` — strict computation replay record schema.
- [x] `examples/computation-run/worksheet-percent-replay-001.json` — explicitly illustrative record; not executed evidence.
- [x] `scripts/validate-computation-runs.mjs` — Ajv strict-mode schema validation and negative cases.
- [x] `tests/computation-run.test.mjs` — automated schema behavior tests.
- [x] `package.json` — new validator included in Book-OS aggregate validation.
- [x] `docs/README.md` — Sprint 008 and computation replay assets indexed.

## Not yet complete
- [ ] Observe successful hosted CI for the new commits.
- [ ] Implement actual replay execution against a pinned worksheet/runtime revision.
- [ ] Canonicalize and hash replay inputs and outputs.
- [ ] Detect changed inputs, engine versions, worksheet revisions and output mismatches.
- [ ] Add resource-limit enforcement and timeout results to the replay executor.
- [ ] Evaluate maintained proof assistants and select a first adapter after license/security review.
- [ ] Execute a real proof artifact with a pinned verifier.
- [ ] Implement a bounded conjecture queue and counterexample retention.
- [ ] Add model/skill evaluation and review-gated book publication.

## Status discipline

A valid replay schema is not an executed replay. A matching replay is not a formal proof. A formal proof is only valid relative to its declared formal system, axioms, definitions and assumptions. No universal theorem-proving capability is claimed.

## Evidence log

CI run IDs, commit SHA, test totals and outcomes must be added only after the hosted workflow results are retrieved and inspected.
