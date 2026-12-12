# Sprint 009 — Execution Log

**Opened:** 2026-12-12  
**Posture:** no new spending; offline/test-only; deterministic and bounded  
**Status:** Active; latest hosted CI pending.

## Baseline gaps confirmed

Sprint 008 had a computation replay schema and validator, but its example was explicitly illustrative. There was no executable replay adapter. No task-graph runtime or dependency scheduler existed. Exact decimal/units, durable checkpoints, retries, distributed workers, formal proof checker and research model cards remain open.

## Implemented in Sprint 009

- [x] src/books/computation-replay.mjs — canonical JSON, SHA-256 digests, worksheet execution, expected/actual comparison and explicit match/mismatch records.
- [x] tests/computation-replay.test.mjs — deterministic digest, replay match, mismatch, resource limits, provenance and worksheet revision tests; validates output against computation-run schema.
- [x] scripts/validate-computation-runs.mjs — now executes actual replay and mismatch fixtures, not schema validation alone.
- [x] schemas/task-graph/1.0.0.schema.json — bounded task graph schema.
- [x] examples/task-graph/engagement-workflow-1.0.0.json — two-step dependency example.
- [x] src/books/task-engine.mjs — bounded sequential DAG execution, stable topological ordering, direct-dependency value passing, in-memory idempotency and cooperative cancellation.
- [x] tests/task-engine.test.mjs — dependency order, idempotency, changed-content conflict, missing dependency, cycles, cancellation and invalid dependency references.
- [x] scripts/validate-task-graph.mjs — schema validation and execution of the committed graph fixture.
- [x] package.json — replay and task-graph validation wired into Book-OS aggregate validation.

## Verification pending

- [ ] Run npm run validate:computation-runs.
- [ ] Run npm run validate:task-graph.
- [ ] Run npm test and npm run validate:all in hosted CI.
- [ ] Record workflow run IDs and exact tested commit.
- [ ] Fix any failures without weakening acceptance tests.

## Known limitations

- max_seconds is observational after synchronous evaluation, not a hard preemptive timeout.
- Idempotency is in-memory only and lost on process restart.
- Cancellation is cooperative between tasks.
- No durable checkpoint/recovery, retry queue, distributed workers, network transport, PUSH/SYNC, package signatures or cryptographic authenticity.
- Exact decimal and unit-aware arithmetic are not yet implemented.
- Research and formal-verifier integrations remain specifications/planning only.

## Remaining backlog

1. Exact decimal and dimensional units.
2. Persistent checkpoints, durable idempotency and bounded retries.
3. Authenticated task queue, tenant isolation and quotas.
4. Canonical book digests and trusted signature/key lifecycle.
5. PUSH review queue and SYNC conflict handling.
6. Independent formal verifier selection and real proof artifact.
7. Evidence-grounded cellular aging, cancer and peptide/protein model cards with synthetic/licensed datasets and uncertainty.

No background process is implied; work continues when the user returns or an explicitly configured automation is active.

## Hosted CI evidence

The following three workflows completed successfully for code commit 69a3c33590806b943deddf94067d42aab5579d29, which includes the replay runtime, task graph runtime, schemas, examples, tests and aggregate validation wiring:

- [x] Agence Book-OS Validation run 49005132352 — success; aggregate validation step succeeded.
- [x] Registry and Authorization Tests run 49005132308 — success.
- [x] Task Envelope Tests run 49005132370 — success.

Earlier implementation checkpoints also passed:
- [x] Replay validator commit 9d78210425397995e5ae4992316e57b7fc9d1f33: Book-OS run 49004947884 — success.
- [x] Task-engine test commit a26a641aaccc13740f54d0647f9203977d1d60a0: Book-OS run 49005047108 — success.

**Verified scope:** local deterministic worksheet replay and bounded in-memory task graph for the committed test fixtures. These CI runs do not qualify durable storage, remote execution, hard preemptive timeouts, clinical validity or formal theorem proving.
