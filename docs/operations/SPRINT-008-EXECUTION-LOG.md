# Sprint 008 — Execution Log

**Opened:** 2026-12-12  
**Posture:** zero new spending; offline/test-only; no production execution  
**Status:** Active; offline worksheet replay adapter implemented and hosted CI passed for commit `9d78210425397995e5ae4992316e57b7fc9d1f33`.

## Baseline gaps
- No executable formal proof checker is integrated.
- No computation replay record schema existed at kickoff.
- No canonical replay validation or CI tests existed for computation records.
- Conjecture discovery and verifier integration remain specifications, not running services.

## Committed kickoff deliverables
- [x] `docs/operations/SPRINT-008-PLAN.md` — objectives and acceptance criteria.
- [x] `schemas/computation-run/1.0.0.schema.json` — strict computation replay record schema.
- [x] `examples/computation-run/worksheet-percent-replay-001.json` — explicitly illustrative record; not executed evidence.
- [x] `scripts/validate-computation-runs.mjs` — Ajv strict-mode schema validation, actual replay execution and mismatch cases.
- [x] `src/books/computation-replay.mjs` — offline deterministic worksheet replay implementation.
- [x] `tests/computation-replay.test.mjs` — canonicalization, replay match, mismatch, resource limits, input size, provenance and source-digest tests.
- [x] `tests/computation-run.test.mjs` — automated schema behavior tests.
- [x] `package.json` — new validator included in Book-OS aggregate validation.
- [x] `docs/README.md` — Sprint 008 and computation replay assets indexed.

## Not yet complete
- [x] Observe successful hosted CI for commit `ef99f3e38349a100eb7979f2c9d81db7a262ce08`.
- [x] Implement actual replay execution against the existing offline worksheet runtime.
- [x] Canonicalize and hash worksheet source, inputs and outputs with SHA-256.
- [x] Detect expected-versus-actual output mismatch and preserve both values.
- [x] Enforce input-size and expression-step limits; record elapsed-time overrun. Synchronous evaluation cannot be preempted, so this is not a hard wall-clock timeout.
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

**Verified maturity:** computation replay record schema and validator/test integration L4 for the cited commit. The example remains illustrative, while the replay adapter now executes the existing worksheet runtime and emits schema-valid records. Formal verifier and conjecture discovery runtime remain outstanding.


## Replay engine CI evidence — 2026-12-12

Commit: `9d78210425397995e5ae4992316e57b7fc9d1f33`

- [x] Agence Book-OS Validation run 49004947884 — success.
- [x] Registry and Authorization Tests run 49004948129 — success.
- [x] Task Envelope Tests run 49004947906 — success.
- [x] Book-OS log confirms actual deterministic worksheet replay and mismatch recording both passed schema validation.
- [x] Aggregate Node suite: 146 passed, 0 failed.

**Verified maturity:** offline worksheet replay adapter, schema validation and tests L4 for the cited commit. This is limited to the existing declarative worksheet language; it is not a theorem prover and does not prove arbitrary propositions.

## Formal proof pilot kickoff

- [x] Evaluated Lean 4, Rocq Prover and Isabelle at architecture level; selection recorded in `docs/architecture/FORMAL-VERIFIER-SELECTION-001.md`.
- [x] Added Lean 4.36.0 toolchain pin and a dependency-light core arithmetic proof package under `proofs/lean/`.
- [x] Added a GitHub Actions workflow using the official Lean action pinned to commit `ba3fdfe5c4476c925da13bf11a005ddb47e47aee`.
- [x] Configured build, nanoda independent checking, and axiom audit with `sorry` disallowed.
- [ ] Hosted Lean proof workflow must complete successfully before this pilot is marked verified.
- [ ] Audit bundled toolchain notices and confirm the proof adapter's accepted axiom policy.
- [ ] Bind Lean proof artifacts and checker evidence to proof-record status promotion rules.

Lean is the first pilot candidate because its project source is Apache-2.0 and its documentation describes a small core kernel plus independent kernel implementations. The distribution includes third-party components with separate licenses, so redistribution requires a full notice audit. Rocq and Isabelle remain alternatives, not excluded systems.
