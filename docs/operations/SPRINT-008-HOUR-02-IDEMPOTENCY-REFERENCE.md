# Sprint 008 — SF-001 Idempotency Lifecycle Reference

**Branch:** `sprint-008/sf001-ledger-reference`  
**Component:** `src/sf-001/idempotency-reference.mjs`  
**Maturity:** L3 reference implementation and authored tests; test execution is not implied.

## Delivered lifecycle

The process-memory model implements a scoped key lifecycle:

`unseen → in_progress → completed`

An ambiguous external result transitions to `outcome_unknown`, which must be reconciled to `completed`, `failed_retryable`, or `manual_review`. Only a reconciled `failed_retryable` record may be claimed again. A completed record returns a replay disposition and the prior result; it does not create a new owner.

- Scope is the pair `namespace + idempotencyKey`.
- The same key with a different caller-supplied request fingerprint is rejected as `IDEMPOTENCY_KEY_CONFLICT`.
- Repeated claims while in progress do not create another owner.
- Completion and uncertain-outcome transitions require the current in-process claim ID.
- Result objects are defensively copied.
- No expiry is implemented; unresolved outcomes remain blocked.

## Important boundaries

This is a synchronous, single-process reference model using a JavaScript Map. It does not prove atomicity across processes or machines, durable persistence, secure ownership, restart recovery, or provider-side exactly-once execution. The claim ID is a test-model ownership marker, not a credential.

The model accepts a fingerprint string but does not canonicalize requests or compute/verify hashes. A production caller must use a versioned, independently tested canonicalization scheme covering every material execution and policy input. A fingerprint must not be treated as trusted merely because it is syntactically valid.

A retryable failure is permitted only when evidence establishes that no external side effect occurred. An ambiguous timeout remains `outcome_unknown`; blind retry is deliberately blocked. Reconciliation is an explicit reference operation and is not connected to any provider.

## Tests authored

Twelve Node.js tests cover initial ownership, duplicate in-progress claims, fingerprint conflicts, completed replay, defensive copies, owner checks, uncertain outcomes, reconciliation to completion, safe retry after proven no-effect, manual-review blocking, namespace separation, and absence of automatic expiry. These tests are authored, not reported as passing until executed in a supported environment.

## Production qualification still required

1. Durable atomic claim uniqueness under concurrent requests and multiple workers.
2. Transactional or verifiably consistent writes for claim state and SF-001 audit evidence.
3. Tenant/principal authorization at the storage boundary.
4. Versioned canonicalization and fingerprint test vectors.
5. Provider-specific idempotency and reconciliation behavior.
6. Restart, failover, retention, and backup/restore testing.
7. Reauthorization after policy changes before any retry begins.
8. Failure injection around every transition and external side-effect boundary.

No external dispatch, Make activation, live approval, or physical hardware operation is performed by this reference model.
