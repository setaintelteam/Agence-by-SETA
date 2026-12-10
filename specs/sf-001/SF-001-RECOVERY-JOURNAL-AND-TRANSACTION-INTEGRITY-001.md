# SF-001 Recovery Journal and Transaction Integrity — 001

**Build:** Sprint 007 / Build 008  
**Status:** File-backed reference journal and deterministic lifecycle reducer; not a database transaction manager or crash-safe production journal.

## Purpose

Provide a verifiable event history for SF-001 transaction and recovery operations. Each event is sequence-numbered and linked to the preceding event by SHA-256. The journal fails closed when its records are truncated, malformed, reordered, or modified.

## API

Implementation: `src/sf-001/recovery-journal.mjs`

- `createRecoveryJournal({ journalPath, clock? })` returns `append`, `inspect`, and the resolved journal path.
- `append({ eventType, operationId, payload? })` serializes appends through one instance, writes a canonical JSONL event, and calls file-handle sync before resolving.
- `inspect()` reads and verifies the complete chain.
- `verifyRecoveryJournalText(text)` verifies sequence, event shape, canonical timestamp, previous hash, event hash, and final newline.
- `deriveRecoveryState(events)` enforces transaction and recovery lifecycle transitions.

Supported event types:
- `transaction.prepared` → `transaction.committed` or `transaction.aborted`
- `recovery.started` → `recovery.completed` or `recovery.failed`

Terminal transaction states cannot be changed. A recovery cannot be completed or failed unless it is running.

## Event format

Each canonical record contains sequence, UTC timestamp, event type, operation ID, JSON payload, previous hash, and hash. The first previous hash is 64 zeroes. The event hash is SHA-256 over canonical JSON of all fields except the hash itself.

## Safety and limits

- Appends are serialized only within a single journal instance. Two processes or two independently created instances can race; this build does not claim cross-process locking.
- SHA-256 chaining detects accidental or unauthorized modification only when the trusted head hash is known. It is not a digital signature, keyed MAC, identity proof, or non-repudiation mechanism.
- A partial final line causes verification and future appends to fail closed. No automatic truncation or repair is attempted.
- File-handle sync is requested, but parent-directory metadata durability and power-loss semantics are not certified.
- The journal does not atomically commit a database write with its journal record. It is not a write-ahead log suitable for database recovery until a storage engine provides a transaction boundary and replay contract.
- Payloads must be JSON-compatible and should not contain secrets or unnecessary personal data.
- This is an append-oriented reference file, not WORM storage. Filesystem permissions and external access controls remain deployment responsibilities.

## Qualification gates

1. Cross-process exclusive locking and stale-lock recovery.
2. Explicit fsync/rename durability design for supported operating systems/filesystems.
3. Database-native transaction integration and idempotent replay semantics.
4. Authenticated event integrity with managed signing keys and rotation.
5. Journal compaction/checkpointing with verifiable continuity.
6. Fault injection across process kill, reboot, disk-full, partial write, and concurrent writers.
7. Independent security review and clean-checkout CI evidence.

## Permitted status statement

“SF-001 includes a file-backed, hash-chained recovery journal reference implementation with lifecycle validation. It is single-instance serialized and is not a production write-ahead log, signed audit ledger, or crash-recovery guarantee.”
