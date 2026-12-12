# Deterministic Replay and Task Graph Runtime 001

**Status:** Initial local implementation; hosted verification pending.  
**Scope:** Offline worksheet replay and bounded, single-process DAG scheduling.

## Replay adapter

Source: src/books/computation-replay.mjs.

- Canonical JSON recursively sorts object keys while preserving array order.
- SHA-256 digests are generated for the worksheet definition, input object and actual output.
- The existing offline worksheet evaluator is invoked; book/model text is never evaluated as code.
- Expected output is compared with the actual normalized output. The expected value is never overwritten.
- The resulting record uses the existing computation-run schema and statuses REPLAYED_MATCH or REPLAY_MISMATCH.
- Expression-node step budgets and input payload byte ceilings are checked before execution.

A matching replay establishes only that this specific bounded computation reproduced the specified output under this engine and worksheet revision. It is not a formal proof or empirical validation.

## Task graph runtime

Source: src/books/task-engine.mjs. Schema: schemas/task-graph/1.0.0.schema.json.

- Maximum 256 tasks per graph.
- Dependencies are validated and topologically ordered with a stable lexical tie-break.
- Missing dependencies, duplicate IDs/edges, self-dependencies and cycles are rejected.
- Inputs can be numeric literals or references to the value output of a direct dependency.
- Idempotency keys bind to a canonical task-content fingerprint. Same key/same content reuses the in-memory result; same key/different content raises IDEMPOTENCY_CONFLICT.
- Cooperative cancellation is checked between tasks and returns completed results plus pending IDs.
- A replay mismatch stops the graph and reports remaining tasks as pending.

## Resource and trust limits

The replay checks expression-node budget and input bytes. The max_seconds field is recorded, but the adapter cannot preempt synchronous execution; it records an elapsed-time overrun after execution. Cancellation cannot interrupt an individual worksheet call.

The idempotency Map is process-local and not durable. It must not be shared across untrusted tenants. There is no persistence, authenticated queue, distributed worker, parallel fan-out, durable checkpoint, retry policy, remote PULL/PUSH/SYNC or production deployment.

SHA-256 provides content identification/integrity checking, not origin authentication. Book packages remain unsigned and read-only. No arbitrary code is executed.

## Verification

- tests/computation-replay.test.mjs covers canonicalization, successful replay, mismatch detection, input size and step limits, provenance and changed worksheet digests.
- tests/task-engine.test.mjs covers dependency ordering, direct dependency input mapping, idempotency, conflicts, cycles, missing dependencies, cancellation and invalid references.
- scripts/validate-computation-runs.mjs executes positive and mismatch replays against the existing schema.
- scripts/validate-task-graph.mjs validates the task graph schema and executes the two-task fixture.

Run npm run validate:computation-runs, npm run validate:task-graph, npm test and npm run validate:all.

## Not implemented

Exact decimal arithmetic, unit/dimension checking, persistent checkpoints, durable idempotency, retry scheduling, remote/distributed compute, quantum hardware, formal theorem proving, autonomous conjecture discovery, biological efficacy prediction, clinical use and peptide dosing/synthesis/administration guidance.
