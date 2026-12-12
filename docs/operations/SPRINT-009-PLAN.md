# Sprint 009 — Deterministic Replay and Bounded Task Graphs

**Opened:** 2026-12-12  
**Posture:** no new spending; offline/test-only; deterministic and bounded  
**Status:** Active; hosted verification pending.

## Mission

Turn Sprint 008's computation-record contract into executable local replay, then coordinate worksheet calculations as a bounded dependency graph. Preserve the difference between reproducible computation, simulation, empirical evidence and formally checked proof.

## Baseline audit

Already present: twelve versioned arithmetic book packages and read-only local registry; bounded offline worksheet evaluator; proof/claim record schema and validator; computation replay record schema and schema-only validator; exact-integer reference engine specification and balanced-ternary conversion implementation.

Missing at kickoff: actual replay execution against a pinned worksheet; canonical input, worksheet and output digests; expected-vs-actual mismatch behavior; task DAG schema and dependency resolution; idempotent task submission and safe cancellation; durable checkpoints and resumable execution; persistent storage, distributed workers and authenticated external PULL/PUSH/SYNC; exact decimal and dimensional arithmetic; independent formal proof checker; bounded conjecture service; research model cards, datasets, uncertainty and independent validation for longevity/cancer/peptide work.

## Workstreams

### S9-A — Deterministic worksheet replay (P0)
- [x] Canonical JSON encoding with stable object-key ordering.
- [x] SHA-256 digests for worksheet, normalized inputs and actual output.
- [x] Execute existing worksheet runtime rather than trusting illustrative records.
- [x] Compare exact canonical output shape to caller-provided expected output.
- [x] Emit REPLAYED_MATCH or REPLAY_MISMATCH; never rewrite expected values.
- [x] Enforce expression step budget and input byte ceiling.
- [x] Include replay tests and schema validation in aggregate CI.
- [ ] Capture hosted CI evidence for the latest implementation commit.

### S9-B — Bounded local task DAG (P0)
- [x] Define strict task-graph schema and two-step example.
- [x] Reject duplicate IDs, missing dependencies, self-dependencies, duplicate edges and cycles.
- [x] Deterministic topological scheduling with stable lexical tie-break.
- [x] Resolve task inputs from direct dependency outputs only.
- [x] Add in-memory idempotency keys with content-fingerprint conflict detection.
- [x] Support cooperative cancellation between tasks and return pending task IDs.
- [ ] Add persistent authenticated idempotency storage and checkpoint/recovery.
- [ ] Add retry policy with bounded attempts and explicit error classes.
- [ ] Add queue quotas, fairness and multi-tenant isolation.

### S9-C — Arithmetic correctness (P1)
- [ ] Introduce exact decimal representation and reference vectors.
- [ ] Add unit/dimension registry and reject invalid conversions.
- [ ] Add overflow/precision policy and negative rounding tests.
- [ ] Differential-test optimized operations against an independent reference implementation.

### S9-D — Research workloads (P1)
- [ ] Define reproducible model cards for cellular aging, cancer evolution and peptide/protein screening.
- [ ] Add licensed/public or synthetic-only dataset manifests and data lineage.
- [ ] Record random seeds, uncertainty, calibration, environment, external validation and limitations.
- [ ] Keep peptide work computational and literature-based; no dosing, synthesis or administration recommendations.
- [ ] Do not label simulated longevity outcomes as human lifespan evidence.

### S9-E — Trust, exchange and execution boundary (P1)
- [ ] Add canonical book package digests and signature/key lifecycle.
- [ ] Implement PUSH as a human-reviewed intake queue.
- [ ] Implement SYNC conflict detection and immutable version history.
- [ ] Authenticate principals outside book content; bind capabilities and quotas.
- [ ] Keep network actions and arbitrary code execution disabled.

### S9-F — Independent proof boundary (P1)
- [ ] Evaluate offline theorem provers/checkers, licenses, kernels and sandbox needs.
- [ ] Select and pin one verifier only after security review.
- [ ] Execute a small formal proof artifact and retain verifier output/digests.
- [ ] Keep model-generated proof proposals untrusted until independently checked.

## Acceptance criteria

1. A versioned worksheet replay computes from actual worksheet code and inputs.
2. Identical canonical inputs produce identical digests and output.
3. Changed worksheet, inputs or expected output are detected.
4. Task DAG rejects invalid dependencies and cycles and executes in stable topological order.
5. Reused idempotency key with changed task content is rejected.
6. Cancellation returns completed results and pending task IDs without claiming all tasks completed.
7. npm run validate:all and hosted CI pass on the latest implementation commit.
8. No new spending, external writes, paid APIs, patient data or unsupported scientific claims.

## Known limitations

- The current replay adapter is synchronous. Its elapsed-time check is observational after execution, not a hard preemptive timeout.
- Idempotency is process-local memory and is lost on restart.
- Cancellation is cooperative between tasks; it cannot interrupt an individual synchronous worksheet calculation.
- There is no durable checkpoint, distributed scheduler, parallel worker pool or remote book transport.
- SHA-256 digests provide integrity identifiers, not authenticity. There is no trusted signature/key lifecycle yet.

## Stop conditions

Stop on non-deterministic replay, hash mismatch, unknown dependencies, resource-limit breach, unsupported unit conversion, provenance gaps, license uncertainty, or any action requiring new spending or external side effects.
