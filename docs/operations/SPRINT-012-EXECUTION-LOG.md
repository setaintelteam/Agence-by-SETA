# Sprint 012 — Execution Log

**Date:** 2026-12-12  
**Status:** Complete for the defined checkpoint-contract scope.  
**No new spending:** Confirmed.

## Delivered

- `schemas/task-checkpoint/1.0.0.schema.json` defines the versioned checkpoint envelope and its payload collections.
- `src/books/task-engine-persistence.mjs` now ties completed records to known graph task IDs and their declared idempotency keys; idempotency entries must use unique graph-declared keys and valid SHA-256 fingerprints.
- `scripts/validate-task-graph.mjs` validates a checkpoint produced by the persistent runner against the schema and checks rejection of an invalid completion status.
- `tests/task-engine-persistence.test.mjs` adds negative tests for mismatched completed-record keys and unknown idempotency keys. Existing digest tampering, graph mismatch, restart recovery and retry tests remain.

## Hosted verification

Checkpoint implementation/schema commit: `11709184501b068664e3032d67f99b79842770d1`

| Workflow | Run ID | Result |
|---|---:|---|
| Agence Book-OS Validation | 49017405973 | PASS |
| Registry and Authorization Tests | 49017405995 | PASS |
| Task Envelope Tests | 49017406055 | PASS |

All three passed on the same commit. Later repository commits triggered separate workflow runs; they are not used as evidence for this checkpoint-scope acceptance record.

## Known limitations

- Checkpoint SHA-256 digests detect payload changes relative to the stored digest but are not authenticated signatures.
- The adapter remains a local single-writer JSON checkpoint with atomic rename; no cross-process lock, replicated storage, database-grade durability, backup protocol, or guaranteed fsync behavior is implemented.
- The task engine remains sequential and bounded. No remote worker or production execution is claimed.
- No genuine npm lockfile exists yet; CI still installs exact-pinned direct Ajv dependencies without locking the full transitive tree.

## Next entry criteria

Generate and review a real npm lockfile in a supported Node/npm environment, adopt `npm ci`, and add injected crash/write/rename failure tests before any multi-process or remote execution work.
