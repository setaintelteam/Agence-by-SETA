# Sprint 009 — SF-001 Audit Event Integration

**Branch:** `sprint-009/sf001-audit-event-integration`  
**Scope:** Define and implement the event projection between the Sprint 008 idempotency lifecycle reference and an append-only audit contract.

## Delivered in this sprint slice

- Versioned JSON Schema for idempotency lifecycle audit events.
- Pure event builder mapping the supported lifecycle transitions to explicit prior/current states.
- Digest-only idempotency-key reference: raw keys are not emitted in audit records.
- Caller-supplied event identity, request fingerprint, correlation ID, timestamp, and evidence references.
- Test fixture and unit tests for transition mapping, input validation, key non-disclosure, and immutable output.

## Deliberate separation

The event builder does not append to SF-001 and does not claim durable storage. It is a pure projection: a caller must validate the resulting object against the schema and submit it to a qualified ledger adapter. This avoids pretending that a state change and audit append are transactionally atomic when the current Map-backed components cannot provide that guarantee.

The key digest and request fingerprint are caller-supplied SHA-256 values. This module does not compute them, prove their correctness, or establish safe canonicalization. Production design must use a versioned canonicalization contract and protect the key-digest derivation against offline guessing of low-entropy keys.

## Tests authored

Ten Node tests cover all seven transition mappings, raw-key non-disclosure, malformed identifiers/digests/timestamps, URL evidence validation, uniqueness, and frozen output. Tests are authored; passing status requires execution.

## Not delivered / qualification gates

- No unified transactional event + idempotency database.
- No append endpoint, dispatch integration, or provider adapter.
- No durable commit receipt or multi-process atomicity.
- No claim of production replay protection or exactly-once effects.
- No live approvals, Make activation, paid infrastructure, or physical compute.

Next qualification work should introduce an adapter contract that can atomically append the lifecycle event and update the idempotency record, or a rigorously tested reconciliation/outbox protocol if the chosen backend cannot transact both.
