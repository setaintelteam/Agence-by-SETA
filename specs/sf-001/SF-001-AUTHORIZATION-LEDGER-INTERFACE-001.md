# SF-001 — Authorization Audit Ledger Interface 001

**Status:** Logical interface proposal (L2). No storage backend is selected, implemented, or qualified.

## Purpose

Define how Agence authorization decisions and idempotency lifecycle events may be recorded in SF-001 without coupling the policy evaluator to a specific database or claiming physical durability.

## Logical operations

| Operation | Input | Required behavior |
|---|---|---|
| append_authorization_event | Versioned authorization audit event | Append-only; reject mutation of an existing event ID; return a persistence receipt only after the backend's documented commit point |
| read_authorization_events | Tenant/namespace, correlation ID, bounded page cursor | Enforce tenant isolation; deterministic order; preserve event identity and schema version |
| claim_idempotency_key | Tenant/namespace, scope tuple, key, request fingerprint | Atomic uniqueness claim; one owner for a matching scope/key |
| complete_idempotency_key | Claim ID, terminal result reference | Transition only from an allowed nonterminal state; preserve prior transitions |
| mark_outcome_unknown | Claim ID, provider evidence reference | Record uncertainty without permitting blind retry |
| reconcile_outcome | Claim ID, reconciliation evidence | Append a new outcome event; never overwrite the original uncertainty record |

These are interface names, not implemented endpoints.

## Required invariants

1. Tenant/namespace is part of every key and query scope.
2. Authorization decision events are append-only; corrections are compensating events.
3. An audit event's execution_authorized field remains false under the current contract.
4. Event IDs are unique within the declared namespace.
5. Idempotency claims are atomic within their uniqueness tuple.
6. Event ordering and cursor pagination are deterministic.
7. A receipt identifies the backend, commit boundary, event ID, schema version, and integrity metadata.
8. A successful append response is not treated as proof of durability until read-after-write, restart, failover, backup, and restore tests pass.
9. Reads must not leak another tenant's event or idempotency result.
10. The policy evaluator remains pure and does not directly write to SF-001.

## Transaction boundary

Before production use, the selected backend must demonstrate whether idempotency claim and audit append can share one transaction. If not, the system needs a documented reconciliation protocol that cannot lose the relationship between the claim and its decision event.

## Integrity and recovery

The selected backend must document its integrity algorithm, key management, ordering guarantees, replication/backup model, retention, deletion policy, and recovery point/objectives. A hash field alone is not tamper evidence unless the trust anchor and verification process are independently protected.

## Qualification gates

- Atomic uniqueness under concurrent claims.
- Append-only behavior and immutable event identity.
- Read-after-write and deterministic pagination.
- Tenant isolation and denied-cross-tenant tests.
- Restart, backup, restore, corruption, and truncation tests.
- Failure injection between claim, provider call, event append, and terminal result.
- Independent review of retention, access control, and integrity key handling.

## Current status

NOT_TESTED. No backend is selected or qualified. Existing audit-event schema and fixture are structural contracts only. The idempotency specification is a requirements baseline only. No durable SF-001 ledger or production audit store is claimed.
