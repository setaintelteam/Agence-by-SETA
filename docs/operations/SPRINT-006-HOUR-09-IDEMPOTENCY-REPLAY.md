# Sprint 006 — Hour 09: Idempotency and Replay Safety

Status: Requirements contract committed; implementation intentionally deferred.

## Work completed

- Defined idempotency key scope and request-fingerprint binding.
- Defined conflict behavior when a key is reused with changed material request inputs.
- Defined atomic claim semantics and duplicate behavior for in-progress, committed, retryable, and uncertain outcomes.
- Added an explicit OUTCOME_UNKNOWN state for provider timeouts where a side effect may already have occurred.
- Required current authorization re-evaluation before a retry that has not yet started.
- Required tenant and mode separation and durable recovery/isolation evidence before production use.

## Important limitation

Exactly-once execution cannot be guaranteed by a local key alone. External providers may accept a request before a timeout is observed. Such outcomes require provider reconciliation or manual review, not blind retry.

## Verification

This workstream adds a requirements specification only. No idempotency storage, atomic claim implementation, or provider reconciliation adapter is claimed.
