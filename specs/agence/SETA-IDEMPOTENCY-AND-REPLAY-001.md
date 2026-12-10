# SETA-IDEMPOTENCY-AND-REPLAY-001 — Idempotency and Replay Contract

**Status:** Draft requirements (L2). No durable idempotency store or dispatch implementation is claimed.

## Purpose

Prevent duplicate task effects, distinguish safe retries from uncertain outcomes, and bind each idempotency key to one canonical request within a declared scope.

## Core rules

1. An idempotency key is an identifier, not an authorization credential or secret.
2. The operation registry defines whether a key is required and its uniqueness scope.
3. A key is bound to a request fingerprint. Reusing the same key with a different fingerprint is a conflict and must be denied.
4. The fingerprint covers all material execution inputs: operation, principal/tenant scope, resource, mode, payload, policy-relevant parameters, and relevant adapter version.
5. Canonicalization must be deterministic, versioned, and independently tested before a fingerprint is trusted. The exact canonicalization algorithm remains an open decision; callers must not improvise one.
6. Claiming a key must be atomic. Concurrent requests with the same scope and key cannot both become the owner of the side effect.
7. A duplicate with the same fingerprint returns the prior terminal result when safe; it does not silently execute again.
8. An ambiguous provider outcome is OUTCOME_UNKNOWN until reconciled. Do not retry an irreversible action merely because the caller timed out.
9. An idempotency claim must not expire while an external side effect is in flight or unresolved.
10. Test and simulation records must not collide with live records; mode is part of the key scope or fingerprint.
11. Revocation and policy changes do not erase history. A retry must re-evaluate current authorization before any not-yet-started side effect.
12. Idempotency state and audit events must share a transactional or otherwise verifiable consistency boundary before production use.

## Suggested lifecycle

| State | Meaning | Allowed next states |
|---|---|---|
| UNSEEN | No key claim exists | CLAIMED |
| CLAIMED | One request atomically owns the key | COMMITTED, FAILED_RETRYABLE, OUTCOME_UNKNOWN |
| COMMITTED | Terminal result is recorded | No transition; corrections are new events |
| FAILED_RETRYABLE | Failure is known to have occurred before side effect | CLAIMED after policy re-evaluation |
| OUTCOME_UNKNOWN | Side effect may have occurred; reconciliation required | COMMITTED, FAILED_RETRYABLE, MANUAL_REVIEW |

A transition must include timestamp, request fingerprint, actor/service identity, and correlation ID. A terminal result is never overwritten in place.

## Duplicate handling

- Same key + same fingerprint + COMMITTED: return the prior result and its evidence reference.
- Same key + same fingerprint + CLAIMED: report in-progress; do not start a second execution.
- Same key + different fingerprint: deny with IDEMPOTENCY_KEY_CONFLICT.
- Same key + OUTCOME_UNKNOWN: reconcile with the provider using its idempotency/query mechanism; do not blindly retry.
- Same key + FAILED_RETRYABLE: retry only after current authorization is re-evaluated and failure-before-effect is proven.

## Scope design

A key scope may be task, principal_task, resource_task, or provider, as defined by the operation registry. The concrete uniqueness tuple must include the namespace/tenant boundary. A provider-scoped key must not allow one tenant to collide with or retrieve another tenant's result.

## Required tests before use

- Concurrent duplicate claims: exactly one owner.
- Same key and same fingerprint: no duplicate side effect.
- Same key and changed payload/resource/mode/adapter version: conflict.
- Expired or revoked authorization before retry: retry denied.
- Timeout after provider acceptance: OUTCOME_UNKNOWN and reconciliation required.
- Claim retention while a side effect is unresolved.
- Tenant boundary isolation.
- Test/live key separation.
- Recovery after process restart and storage failover.

## Relationship to SF-001

SF-001 may eventually persist idempotency claims and decision/audit events, but no backend is selected or qualified. The storage layer must prove atomic uniqueness, transaction or consistency semantics, tenant isolation, append-only history, and restore behavior before this contract can be used for real side effects.

## Non-goals

This specification does not implement dispatch, guarantee exactly-once delivery, or promise that external providers honor idempotency. The practical target is at-most-one locally authorized attempt plus explicit reconciliation of uncertain external outcomes.
