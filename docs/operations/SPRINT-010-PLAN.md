# Sprint 010 — Persistent Execution and Recovery

**Opened:** 2026-12-12  
**Posture:** no new spending; offline/local; test-only  
**Status:** Implementation candidate committed; hosted CI verification pending.

## Objective

Extend Sprint 009's bounded worksheet DAG with durable local checkpoints, restart recovery and persistent idempotency. Add a strict bounded retry policy without claiming remote-worker resilience.

## Work delivered

- [x] Refactor task graph runner to accept recovered completed records and an idempotency store.
- [x] Checkpoint each successful task before advancing.
- [x] Bind checkpoint to canonical task-graph SHA-256 digest.
- [x] Verify checkpoint envelope digest, schema version, file type and 8 MiB ceiling.
- [x] Atomic same-directory temporary-file replacement; restrictive 0600 file mode.
- [x] Resume completed graphs without re-evaluating completed worksheets.
- [x] Retry only two allowlisted transient adapter error codes, with 1–3 attempts.
- [x] Add persistence, tamper, graph-mismatch and retry tests.
- [x] Add persistence/recovery validation to Book-OS task-graph validation.
- [x] Document operating limits and data-handling constraints.

## Acceptance and evidence

- [ ] Run targeted persistence tests in GitHub Actions.
- [ ] Run full `npm run validate:all` from CI.
- [ ] Record all workflow IDs and exact tested commit.
- [ ] Review checkpoint corruption, crash windows, concurrent writers and filesystem behavior on supported platforms.
- [ ] Add process-level locking or explicitly retain single-writer restriction before any shared use.

## Explicitly out of scope

SQLite/Postgres/cloud databases, distributed workers, queue fairness, tenant isolation, hard timeouts, cryptographic signatures, PUSH/SYNC, production operation, quantum hardware, scientific/clinical validation, and claims of formal proof.
