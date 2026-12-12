# Sprint 012 — Versioned Checkpoint Contracts and Recovery Validation

**Status:** Implemented and hosted-verified for the checkpoint scope.  
**Operating constraints:** no new spending; repository-only; local/test execution only; no production deployment.

## Objective

Make task checkpoints an explicit, versioned data contract and reject recovery records that cannot be tied to the task graph being resumed.

## Scope delivered

1. Define `schemas/task-checkpoint/1.0.0.schema.json` for the envelope, payload digest, graph digest, completed task records, and idempotency tuples.
2. Use a stable URN schema identifier and retain explicit version `1.0.0`.
3. Strengthen checkpoint loading so completed records must be unique, successful, known to the current graph, and carry the graph task's exact idempotency key.
4. Require idempotency entries to use unique keys declared by the current graph, with SHA-256 fingerprints and replay objects.
5. Extend task-graph validation to validate a real persisted checkpoint against the schema and reject a non-matching completion status.
6. Add regression tests for altered completed-record keys and unknown idempotency keys, while retaining separate digest-tampering and graph-mismatch tests.

## Acceptance criteria

- The task-graph validator writes and reads a real checkpoint, validates it against the schema, and verifies a deliberately invalid status is rejected.
- Persistence unit tests cover tampering, graph mismatch, graph-bound record keys, unknown idempotency keys, and bounded retries.
- All three hosted workflows pass on the same checkpoint implementation commit.

## Explicit non-goals

No npm lockfile was fabricated. No claim of full transitive dependency reproducibility, authenticated signatures, multi-process locking, replication, database durability, fsync power-loss guarantees, remote workers, hard timeouts, or production dispatch.

## Follow-on work

Create a genuine `package-lock.json` in a real Node/npm environment, then migrate CI to `npm ci`. Add crash-point and filesystem-failure tests before attempting concurrency or a different persistence backend.
