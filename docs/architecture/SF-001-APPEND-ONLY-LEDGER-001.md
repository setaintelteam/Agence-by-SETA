# SF-001 Append-Only Integrity Ledger 001

**Status:** L2 implementation; storage backend and production qualification are not complete.  
**Branch:** `sprint-004/active-execution`  
**Module:** `src/persistence/sf001-ledger.mjs`

## 1. Purpose

Define a storage-agnostic append-only event ledger for the SF-001 arithmetic database foundation. The module provides deterministic record hashing, sequence continuity, previous-record linkage, event-ID idempotency, verification, and integrity-checked export/import.

This is a ledger core, not a database service, distributed consensus protocol, accounting system, or production persistence selection.

## 2. Store contract

The caller injects a store implementing:

- `readEntries()` — return the ordered ledger entries.
- `appendEntry(entry)` — atomically append exactly one entry or fail without partial insertion.

The ledger serializes operations within one JavaScript instance. The store must provide atomic append semantics. Multiple ledger instances, processes, or hosts are not coordinated by this module. A production store requires its own locking/transaction and durability qualification.

## 3. Record format

Each record contains:

- `format`, `version`;
- contiguous one-based `sequence`;
- unique `event_id`;
- UTC ISO-8601 `recorded_at`;
- `previous_hash` (64 zeroes for the genesis record);
- JSON-compatible `payload`;
- `hash` (SHA-256 over canonical JSON of all record fields except `hash`).

Object keys are recursively sorted before hashing. Non-finite numbers, undefined values, circular references, non-plain objects, and non-JSON payload values are rejected. Negative zero is normalized to zero.

## 4. Append and replay rules

- A new event ID appends the next sequence and links to the previous hash.
- Replaying an existing event ID with the same canonical payload returns `duplicate` and does not append.
- Reusing an event ID with a different payload fails.
- Verification checks record shape, sequence, unique event IDs, previous-hash linkage, and each SHA-256 digest.
- Export includes all entries, count, head hash, and a bundle checksum.
- Import validates the bundle checksum and complete chain before writing; import requires an empty target ledger.

## 5. Test coverage added

`tests/persistence/sf001-ledger.test.mjs` currently contains eleven test cases covering:

1. Sequential hash-chain creation and head verification.
2. Canonical key-order idempotency.
3. Conflicting event-ID rejection.
4. Concurrent appends serialized within one instance.
5. Rejection of non-JSON payload values.
6. Detection of modified entries.
7. Export and import round-trip.
8. Tampered export rejection before writes.
9. Empty-target import requirement.
10. Rejection of unexpected entry fields.
11. Detection of a duplicate event ID even when the duplicate record is correctly hash-linked.

The tests are committed; execution results must be recorded separately after a real test run.

## 6. Security and evidence limits

- SHA-256 chaining detects accidental or partial modification when a trusted head hash is retained independently.
- This unkeyed hash chain does **not** authenticate the writer or prevent a privileged attacker from rewriting the entire ledger and recomputing every hash.
- No digital signatures, key management, trusted timestamps, external anchoring, consensus, access control, encryption-at-rest, or multi-writer conflict resolution are implemented.
- A store adapter must enforce append-only access and atomic append. The ledger module alone cannot enforce storage immutability.
- No power-loss, host-restart, backup, or production durability claim follows from these tests.
- Financial values should use integer minor units or an explicitly specified decimal representation; binary floating-point amounts must not be treated as authoritative money.

## 7. Acceptance boundary

The ledger core is an L2 implementation candidate once its tests execute successfully in a clean checkout. SF-001 remains unqualified until a named store passes the full persistence qualification matrix and security controls are independently reviewed.
