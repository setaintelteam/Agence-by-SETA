# SF-001 Cross-Instance Journal Locking and Checkpoint Reconciliation — 001

**Build:** Sprint 008 / Build 009  
**Status:** File-backed reference implementation; not certified for distributed filesystems or production crash recovery.

## Delivered contract
- Journal append and inspection acquire an atomic directory lock at `<journalPath>.lock`.
- Lock ownership is recorded with a random token, process ID, and acquisition timestamp.
- Callers wait up to configurable `lockTimeoutMs`, polling at `lockPollMs`.
- Lock release checks its ownership token.
- Timeout reports available owner metadata and a possible stale lock.
- Stale locks are never automatically removed or stolen; operator inspection is required.
- `inspectLock()` reports lock presence and metadata readability.
- `reconcileRecoveryCheckpoint()` compares a verified journal's event count and head hash with an independently supplied checkpoint.

## Concurrency and crash boundary
The lock depends on atomic directory creation semantics of the underlying filesystem. This is intended for qualified local filesystems only. Network filesystems, container overlay mounts, sync folders, and distributed storage need separate qualification. There is no lease, fencing token, or automatic dead-owner recovery. A crash can leave a lock directory; a later writer fails closed for operator review. This build does not automate lock deletion.

## Checkpoint reconciliation
A verified journal is compared against expected event count and head hash. This detects divergence relative to a trusted checkpoint value but does not authenticate the checkpoint source or provide a signature.

## Remaining qualification gates
- Multi-process child-process stress and kill-during-append tests.
- Platform-specific filesystem and directory-metadata durability qualification.
- Fencing and leases for distributed storage.
- Signed checkpoints and key management.
- TRINE sequence/trit encoding agreement with a concrete SF-001 ledger engine.
- Database-native transaction and replay integration.
