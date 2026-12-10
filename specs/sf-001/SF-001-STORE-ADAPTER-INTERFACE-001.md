# SF-001 Store Adapter Interface 001

**Status:** Draft interface contract (L2).
**Implementation status:** No storage backend is selected or qualified by this document.
**Purpose:** Define a backend-neutral boundary for SF-001 ledger persistence.

## 1. Design boundary

SF-001 is the logical ledger/database contract. A store adapter is the replaceable persistence implementation behind that contract. A virtual resource or logical database name does not prove physical capacity, durability, replication, or hardware allocation.

The first implementation must target a test-only namespace and must not silently become a production store.

## 2. Canonical ledger event

Each event must contain:
- event_id: globally unique within the documented namespace;
- ledger_id: explicit ledger partition;
- tenant_or_namespace: mandatory isolation key;
- sequence: monotonically increasing within a ledger partition;
- event_type and schema_version;
- occurred_at and recorded_at timestamps;
- actor_ref and source_task_id;
- idempotency_key;
- payload: validated event-specific object;
- payload_hash and hash_algorithm;
- previous_event_hash;
- event_hash.

Canonical serialization rules must be versioned before hashing. Hashes detect unintended mutation; they do not authenticate the writer unless paired with a separately managed signature/key scheme.

## 3. Minimum adapter operations

A conforming adapter interface must define:

- appendEvent(event, expectedSequence): atomic append with sequence check and idempotency handling;
- getEvent(tenant, ledger, eventId): isolated point read;
- listEvents(tenant, ledger, cursor, limit): stable ordered pagination;
- getHead(tenant, ledger): current sequence and event hash;
- verifyLedger(tenant, ledger, fromSequence, toSequence): integrity verification;
- writeSnapshot(snapshot, expectedHead): snapshot bound to a verified ledger head;
- readSnapshot(tenant, ledger, snapshotId): isolated snapshot read;
- createBackup(scope): produce a verifiable backup manifest;
- restoreBackup(backupId, targetNamespace): restore only into an explicitly selected target;
- health(): report adapter identity, version, readiness, and limitations.

Every operation must return a typed result or stable error. No adapter may claim success before the underlying operation has completed according to its declared consistency contract.

## 4. Atomicity and idempotency

- Event append, sequence advancement, and idempotency registration must be atomic for a ledger partition.
- Repeating the same idempotency key with the same canonical request must return the original event/result.
- Reusing the same key with different content must return an idempotency conflict.
- Concurrent appends with a stale expected sequence must fail with a retryable sequence conflict; callers must re-read the head before retrying.
- A retry must never create a duplicate event.

## 5. Ordering and consistency

The minimum ordering guarantee is a single, gap-detectable sequence per ledger partition. Do not imply a global total order across independent ledgers.

The selected backend must document read-after-write behavior, concurrent writer semantics, transaction boundaries, pagination stability, and behavior during partial outages.

## 6. Isolation and security

Every read, write, backup, restore, and integrity-check operation must include an explicit tenant/namespace boundary. Missing namespace is a hard failure.

Authorization must be enforced above and, where supported, within the storage adapter. Do not accept tenant identifiers as proof of authorization.

Secrets and encryption keys must remain outside source control and outside event payloads. Encryption-at-rest and key rotation requirements must be evaluated for the selected backend.

## 7. Qualification gate

A backend cannot be marked qualified until the test matrix in tests/sf-001/PERSISTENCE-QUALIFICATION-CASES.md passes for the declared scope, including backup/restore and isolation tests.

Allowed outcomes: NOT_TESTED, PASS_LIMITED, PASS, FAIL. PASS_LIMITED must list omitted guarantees. PASS requires reproducible evidence for the full declared qualification scope.

## 8. Explicit non-claims

This contract does not establish:
- a currently running SF-001 database;
- durable or replicated storage;
- unlimited or reserved capacity;
- physical or virtual hardware allocation;
- a successful backup or recovery;
- production readiness.

A selected backend, adapter implementation, and independently recorded test evidence are still required.
