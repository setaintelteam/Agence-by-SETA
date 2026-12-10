# Sprint 010 — SF-001 Transactional Adapter Contract

**Branch:** `sprint-010/sf001-transactional-adapter-contract`  
**Scope:** Define the application/backend boundary for atomically committing an idempotency lifecycle mutation together with its SF-001 audit event.

## Delivered

- A versioned-by-contract JavaScript adapter boundary in `src/sf-001/transactional-idempotency-adapter.mjs`.
- Input consistency checks tying namespace, key digest, request fingerprint, transition, prior/current state, and correlation ID to the audit event.
- A single backend operation, `commitLifecycleTransition`, that receives the idempotency mutation and audit event together.
- Explicit result classes:
  - `committed`: backend supplies a transaction ID and explicitly asserts `atomic: true` and `durable: true`.
  - `rejected`: backend supplies a code and explicitly proves `noSideEffects: true`.
  - `outcome_unknown`: backend supplies the operation ID so a caller can reconcile; callers must not blindly retry.
- Fake-adapter tests for success, pre-commit rejection, ambiguous post-commit response, event mismatch, and invalid guarantee claims.

## Backend obligations

A production adapter must demonstrate that both records are committed in the same transaction boundary. It must also define uniqueness constraints, concurrent claim behavior, isolation level, transaction retry policy, crash recovery, durable commit acknowledgement, backup/restore, tenant authorization, and operational reconciliation.

A backend may return `rejected` only when it can establish that neither record was committed. If a connection drops after the backend may have committed, it must return or surface `outcome_unknown`; reconciliation must query by stable `operationId` or a backend-enforced idempotency key before any retry.

## Important limitation

This module is a contract validator and delegation layer. It cannot make a backend atomic or durable, and it does not contain a production database adapter. The fake adapter in the tests uses an in-memory staged-copy simulation only. Its passing tests would verify the contract behavior, not real database crash safety or multi-process correctness.

## Tests

Seven Node tests are authored. Execution and full repository validation are separate qualification steps; do not report them as passing until actually run.

## Not authorized / not delivered

No production database, provider dispatch, external side effects, live approval, Make scenario activation, paid infrastructure, deployment, or physical compute is introduced. No exactly-once guarantee is claimed.

## Next qualification gate

Implement one concrete backend adapter and run backend-specific concurrent-claim, process-crash, partial-failure, duplicate-event, restore, and reconciliation tests. Only then evaluate its durability and atomicity claims.
