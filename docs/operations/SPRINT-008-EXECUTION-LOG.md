# Sprint 008 — Execution Log

**Opened:** 2026-12-12  
**Posture:** zero new spending; offline/test-only; no production execution  
**Status:** Active; initial schema validation and hosted CI passed for the cited commit.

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
- [x] `src/books/computation-replay.mjs` — offline replay adapter committed on `sprint-008-replay-engine`.
- [x] `tests/computation-replay.test.mjs` — match, mismatch, digest stability, invalid input and schema conformance tests committed on the sprint branch.

## Not yet complete
- [x] Observe successful hosted CI for commit `ef99f3e38349a100eb7979f2c9d81db7a262ce08`.
- [x] Implement an offline worksheet replay adapter using the existing pinned worksheet contract/runtime version.
- [x] Canonicalize inputs/outputs and SHA-256 hash worksheet source, inputs and outputs.
- [x] Detect expected-versus-actual output mismatch and preserve both values without silent correction.
- [x] Enforce the existing worksheet runtime's declared expression depth/node bounds (32/256); no wall-clock timeout is claimed.
- [ ] Evaluate maintained proof assistants and select a first adapter after license/security review.
- [ ] Execute a real proof artifact with a pinned verifier.
- [ ] Implement a bounded conjecture queue and counterexample retention.
- [ ] Add model/skill evaluation and review-gated book publication.

## Status discipline

A valid replay schema is not an executed replay. A matching replay is not a formal proof. A formal proof is only valid relative to its declared formal system, axioms, definitions and assumptions. No universal theorem-proving capability is claimed.

## CI diagnosis

- [x] Initial CI runs 49004491297, 49004491376 and 49004491246 failed because Ajv strict mode rejected a union `type` declaration for the output fields.
- [x] Replaced the union type declarations with explicit JSON Schema `anyOf` branches.
- [x] Re-ran hosted CI after the correction and package validation wiring.

## Verified CI evidence — 2026-12-12

Commit: `ef99f3e38349a100eb7979f2c9d81db7a262ce08`

- [x] Agence Book-OS Validation run 49004600916 — success.
- [x] Registry and Authorization Tests run 49004600976 — success.
- [x] Task Envelope Tests run 49004600898 — success.
- [x] Book-OS log confirms proof-record validator passed and computation replay validator passed all seven positive/negative checks.
- [x] Aggregate Node test suite: 139 passed, 0 failed.

**Verified maturity:** computation replay record schema and validator/test integration L4 for the cited commit. The example remains illustrative; no replay execution engine has been implemented. Formal verifier and conjecture discovery runtime remain outstanding.


## Replay adapter implementation review

- [x] Replay uses only declarative worksheet expressions and the existing allowlisted arithmetic runtime; no eval, dynamic code or network access.
- [x] Output comparison uses canonical JSON so object key ordering does not alter equality or digests.
- [x] Input, output and worksheet SHA-256 digests are retained as evidence fields.
- [x] A mismatch is recorded as `REPLAY_MISMATCH` and retains both expected and actual outputs.
- [x] The replay test suite includes a schema-conformance check for emitted records.
- [ ] Hosted CI for the sprint branch / PR #25 remains pending; do not claim the new adapter tests have passed until the PR checks run.
- [ ] Formal theorem prover selection and proof-artifact execution remain open.
