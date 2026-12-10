# SF-001 File-Backed Event Ledger — Qualification Contract v1

## Purpose

Provide a restart-persistent, append-only event journal for local/test orchestration while the production SF-001 storage backend is being designed and qualified.

## Implementation

- Node.js built-in filesystem APIs only; no external database or dependency.
- JSON Lines records with monotonically increasing sequence numbers.
- SHA-256 hash chain over sequence, previous hash, and event payload.
- Atomic directory creation used as a cross-process writer lock.
- Every append flushes and syncs the file handle before returning.
- Idempotency claims are serialized under the same lock as event appends.
- Reads and writes verify the entire chain; corruption and truncated records fail closed.

## Recovery policy

The journal identifies tasks with an assignment event but no terminal result event. Such tasks are marked `manual_review_required`. The implementation does not automatically replay interrupted tasks because the provider may have completed an external operation before the process crashed. Re-dispatch requires a future provider idempotency contract and an explicit recovery decision.

## Limits

This is a durable local-file adapter for single-host test and development. It is not a distributed database, replicated storage, SF-001 production service, tamper-proof audit system, or backup strategy. SHA-256 chaining detects accidental modification and simple corruption; it does not authenticate writers or prevent an administrator from rewriting the entire journal. Lock directories contain an owner record with the process ID and creation time. A lock left behind by a crashed process is not stolen automatically; an operator must verify that process is no longer active before removing the lock directory. If the crash occurs before the owner record is written, the lock has no owner metadata and must be treated as requiring manual investigation.

## Qualification gates

1. Independent ledger instances serialize concurrent idempotency claims.
2. Journal survives adapter recreation and process restart.
3. Hash-chain and sequence verification pass.
4. Truncation or content modification fails closed.
5. Interrupted tasks are visible and never automatically replayed.
6. End-to-end fake-provider run writes four-swarm lifecycle and reconciliation events.
7. CI runner executes all new and existing tests before this adapter is promoted.
