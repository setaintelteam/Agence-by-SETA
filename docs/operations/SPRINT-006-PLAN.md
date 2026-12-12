# Sprint 006 — Arithmetic Worksheet and Book Runtime Integration

**Sprint ID:** SPRINT-006  
**Posture:** no new spending; local/test-only; read-only by default  
**Status:** Active; hosted verification pending.

## Objective

Unify the offline arithmetic worksheet evaluator with the twelve-book arithmetic series. Deliver deterministic local worksheet calculations, package discovery, dependency validation, chapter search and policy-gated read-only PULL. Keep external publishing, arbitrary code execution and remote compute disabled.

## Workstreams

### S6-A — Offline worksheet evaluator (P0)
- [x] Define strict declarative worksheet schema.
- [x] Implement bounded deterministic evaluator for allowlisted arithmetic operations.
- [x] Add engagement-rate worksheet example and reference tests.
- [ ] Extend numeric model for exact decimal and unit-aware arithmetic.
- [ ] Add print/export package for human-readable worksheets.

### S6-B — Canonical twelve-book package series (P0)
- [x] Create twelve Book Manifest 1.0.0 files and chapter entrypoints.
- [x] Align catalogue IDs and dependency references with canonical package IDs.
- [x] Validate manifest schema, catalogue parity, dependency references and cycles.
- [ ] Run and capture hosted CI after the latest changes.

### S6-C — Local Book Runtime (P0)
- [x] Implement package discovery and stable-ID loading.
- [x] Enforce root containment for package, manifest and content paths.
- [x] Reject invalid IDs, missing dependencies and dependency cycles.
- [x] Provide deterministic list/get/search operations.
- [x] Implement PULL with explicit policy decision, path containment and byte ceiling.
- [x] Keep packages inert, unsigned and read-only; no chapter code is executed.
- [ ] Add canonical package digest computation and verification.
- [ ] Add signature verification only after trusted key lifecycle and revocation policy exist.

### S6-D — Test and verification (P0)
- [x] Add isolated tests for package loading, path traversal, dependency failures/cycles, search and PULL authorization.
- [x] Add tests against the committed twelve-book series.
- [ ] Observe full npm run validate:all in GitHub Actions.
- [ ] Add property/fuzz tests for malformed manifests, arithmetic expressions and path handling.

### S6-E — Research book readiness (P1)
- [ ] Add source-cited model cards for cellular aging, cancer evolution and peptide/protein computational screening.
- [ ] Add synthetic fixtures with explicit SYNTHETIC labels.
- [ ] Add uncertainty, calibration, dataset-license and external-validation metadata.
- [ ] Keep biological outputs as hypotheses, not efficacy or safety claims.

### S6-F — Arithmetic task execution and interchange (P1)
- [ ] Define typed arithmetic operation registry and task envelope adapter.
- [ ] Add deterministic bounded task DAG execution, idempotency, timeout, cancellation and checkpoint interfaces.
- [ ] Design PUSH as a review queue, never direct publication.
- [ ] Design SYNC conflict reports and immutable package versioning.
- [ ] Defer remote workers, paid compute, model inference and external side effects.

## Acceptance criteria

- All twelve manifests validate and match catalogue identity, title, version, summary and dependencies.
- Registry loads all twelve packages deterministically.
- Missing dependencies, cycles, path traversal and oversized PULLs are rejected.
- PULL denies by default and requires an explicit policy decision.
- Worksheet operations reject unknown operators, invalid inputs, division by zero and resource-excessive expressions.
- Unsigned packages remain read-only and no book text is executed.
- Full aggregate CI passes and records commit/run evidence.

## Stop conditions

Stop if package integrity is uncertain, dependencies are missing, policy evaluation is unavailable, resource limits are exceeded, or an action would publish externally or incur cost. Do not bypass a failed test.
