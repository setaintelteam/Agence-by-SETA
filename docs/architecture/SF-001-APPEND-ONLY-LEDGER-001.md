# SF-001 Append-Only Integrity Ledger 001

**Status:** L2 implementation; storage backend and production qualification are not complete.  
**Branch:** `sprint-004/active-execution`  
**Modules:** `src/persistence/sf001-ledger.mjs`, `src/persistence/adapters/sf001-ledger-store.mjs`, `src/persistence/sf001-checkpoint.mjs`

## 1. Purpose

Define a storage-agnostic append-only event ledger for the SF-001 arithmetic database foundation. The module provides deterministic record hashing, sequence continuity, previous-record linkage, event-ID idempotency, verification, and integrity-checked export/import.

This is a ledger core, not a database service, distributed consensus protocol, accounting system, or production persistence selection.

## 2. Store contract

The caller injects a store implementing:

- `readEntries()` — return the ordered ledger entries.
- `appendEntry(entry)` — atomically append exactly one entry or fail without partial insertion.

The ledger serializes operations within one JavaScript instance. The filesystem bridge uses a dedicated log namespace and an atomic adapter-side append that checks sequence and previous hash inside the namespace write queue. Concurrent writers through separate ledger instances sharing the same namespace do not silently overwrite: a stale append is rejected and must be retried by the caller. The guarantee is limited to one namespace adapter instance in one process. Multiple adapter instances, processes, or hosts are not coordinated. A production store requires its own locking/transaction and durability qualification.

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
- Import validates the bundle checksum and complete chain before writing; import requires an empty target ledger. Stores that implement `appendEntries()` receive the validated batch in one atomic write. Generic stores exposing only `appendEntry()` use a sequential fallback, which is validated before writing but is not all-or-nothing if a later storage write fails.

## 5. Filesystem store bridge and independent checkpoints

`createFilesystemSf001LedgerStore()` adapts the filesystem namespace's append-only log operations to the ledger store contract. The adapter persists logs separately from ordinary key/value data and exposes only append/read operations through this bridge. The filesystem adapter itself still supports generic state restore and cleanup; this is not tamper-proof immutability against a privileged local operator.

`createSf001IntegrityCheckpoint()` records `{sequence, head_hash}` through an injected checkpoint store. The checkpoint store must be separately administered and retained from the ledger store. Checkpoint creation first requires a successful full-chain ledger verification. Checkpoint verification also verifies the entire current ledger before comparing the anchored sequence/hash, returning `ledger_invalid` if any current record fails chain verification. After a healthy chain is established, verification detects truncation or replacement that no longer contains the anchored hash at the anchored sequence. The unsigned checkpoint helper cannot prove that two stores are operationally independent or prevent checkpoint-store rollback. `src/persistence/sf001-signed-checkpoint.mjs` adds a separate Ed25519 envelope and `createSf001SignedCheckpointService()` for end-to-end ledger integration. The service verifies the full ledger before signing, persists signed envelopes through the injected checkpoint store, verifies the signature before checking the anchored ledger head, and enforces monotonic sequence movement. The key resolver returns a public key plus lifecycle status: `active` keys may sign and verify; `retired` keys remain valid for historical verification; `revoked` keys are rejected. Rotation is performed by deploying a new signing key while retaining the old public key as retired, then recording the next checkpoint with the new key. Private-key storage, public-key trust, and lifecycle administration remain external responsibilities. A production deployment must qualify an independent checkpoint service, key custody, rotation, revocation, and resolver policy.

## 6. Test coverage added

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

Additional committed integration coverage:
- `tests/persistence/sf001-ledger-store.test.mjs`: namespace reopen, replay idempotency, stale-head rejection under concurrent ledger instances, and log isolation.
- `tests/persistence/sf001-checkpoint.test.mjs`: checkpoint write/verify, truncation detection, monotonic checkpoint enforcement, missing-checkpoint reporting, malformed-checkpoint rejection, and full-chain corruption detection.
- `tests/persistence/sf001-signed-checkpoint.test.mjs`: Ed25519 sign/verify, tamper detection, unknown-key handling, malformed-envelope rejection, canonical Base64 enforcement, key-input validation, end-to-end ledger integration, retired-key verification, key rotation, revoked-key rejection, and refusal to sign a corrupted ledger.

These tests are not yet executed; no pass claim is made.

## 7. Security and evidence limits

- SHA-256 chaining detects accidental or partial modification when a trusted head hash is retained independently.
- This unkeyed hash chain does **not** authenticate the writer or prevent a privileged attacker from rewriting the entire ledger and recomputing every hash.
- Ed25519 signing and verification primitives are implemented for checkpoint envelopes, but key management is not: private-key custody, public-key distribution and lifecycle administration (the code exposes rotation/revocation policy hooks but does not operate a trusted key registry), trusted timestamps, external anchoring, consensus, access control, encryption-at-rest, and multi-writer conflict resolution remain outside this implementation.
- A store adapter must enforce append-only access and atomic append. The ledger module alone cannot enforce storage immutability.
- No power-loss, host-restart, backup, or production durability claim follows from these tests. Atomic batch append is scoped to the single filesystem namespace instance and does not extend to multiple processes or hosts.
- Financial values should use integer minor units or an explicitly specified decimal representation; binary floating-point amounts must not be treated as authoritative money.

## 8. Acceptance boundary

The ledger core is an L2 implementation candidate once its tests execute successfully in a clean checkout. SF-001 remains unqualified until a named store passes the full persistence qualification matrix and security controls are independently reviewed.
