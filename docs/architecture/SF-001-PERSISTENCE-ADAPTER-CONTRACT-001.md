# SF-001 Persistence Adapter Contract 001

**Status:** Sprint 026 interface proposal  
**Version:** 0.1.0-draft  
**Purpose:** Define a provider-neutral persistence boundary for Agence records.

## 1. Honest starting point

The repository already contains `src/books/task-engine-persistence.mjs`, a local single-writer JSON checkpoint adapter. It supports graph-bound checkpoint integrity checks, bounded file size, atomic rename, and resume. It is not a database, replicated ledger, multi-writer store, backup service, or production SF-001 deployment.

SF-001 in this document is the target storage contract, not a claim that a live SF-001 service exists.

## 2. Required logical records

- `TaskRecord`: task identity, project, task type, status, version, owner reference, execution mode, timestamps.
- `TaskEvent`: event ID, task ID, sequence, event type, actor reference, timestamp, correlation ID, prior-event reference, payload digest, evidence references.
- `IdempotencyRecord`: namespace, key digest, request fingerprint, result reference, created/expiry timestamps.
- `AuthorizationDecision`: decision-record reference, policy version, principal reference, scope, outcome, expiry.
- `EvidenceRecord`: evidence ID, media type, content digest, source reference, capture time, provenance metadata.
- `CheckpointRecord`: graph digest, checkpoint version, completed task references, idempotency state, payload digest.

Avoid storing raw credentials, access tokens, or unnecessary personal/clinical data.

## 3. Adapter interface (logical contract)

A conforming adapter exposes asynchronous operations with explicit result semantics:

- `health()` — report adapter availability and declared durability class; must not imply data correctness.
- `createTask(record)` — create a task under a caller-provided unique ID; conflict if the ID exists.
- `getTask(taskId)` — retrieve one task or an explicit not-found result.
- `listTasks(query)` — bounded, cursor-based listing; no unbounded scans.
- `appendTaskEvent(taskId, event, expectedVersion)` — append an event using optimistic concurrency; reject stale expected versions.
- `putEvidence(record)` / `getEvidence(evidenceId)` — store and retrieve evidence metadata/content references with digest verification.
- `putIdempotency(namespace, key, fingerprint, resultRef)` — atomic create-if-absent; same key/same fingerprint returns prior result, same key/different fingerprint conflicts.
- `saveCheckpoint(checkpoint)` / `loadCheckpoint(graphId)` — persist and validate a versioned graph checkpoint.
- `close()` — release adapter resources.

Every operation returns a typed success or typed error. Adapter exceptions must not be mistaken for successful writes.

## 4. Consistency and concurrency requirements

- Task IDs are unique within a declared tenant/project namespace.
- Event sequence numbers are monotonic per task.
- Event append uses compare-and-swap/expected version; concurrent stale writes fail rather than overwrite.
- Idempotency key reservation and result association must be atomic at the adapter's declared consistency level.
- A task state transition and its corresponding event must be committed atomically where the backend supports transactions. If not, use an explicit recoverable outbox/state machine; never imply atomicity.
- List operations are bounded and return opaque continuation cursors.
- Unknown schema versions fail closed; migrations are explicit, versioned, and reversible where possible.

## 5. Durability classes

Adapters must declare one of:
- `ephemeral`: process memory; lost on restart.
- `local_checkpoint`: single-host filesystem checkpoint; limited local recovery.
- `durable_single_region`: backend-specific committed-write and backup guarantees documented and tested.
- `replicated`: multi-node replication and consistency behavior documented, failure-tested, and independently reviewed.

A class is a claim requiring evidence, not a configuration label. The current Console store is ephemeral. The task-engine checkpoint adapter is local_checkpoint only. No durable_single_region or replicated SF-001 service is currently established by this contract.

## 6. Recovery and migration

A qualified adapter must document:
- backup scope, frequency, encryption, retention, and access control;
- restore procedure and measured recovery-point/recovery-time objectives;
- corruption detection and quarantine behavior;
- schema migration and rollback;
- idempotent replay after interrupted writes;
- disaster recovery owner and periodic restore-test evidence.

No RPO/RTO promise is made by this draft. A backup that has not been restored in a test is not qualified recovery.

## 7. Security and privacy

- Authenticate adapter callers outside model control.
- Enforce tenant/project scope server-side.
- Use least-privilege service identities and short-lived credentials.
- Encrypt transport and sensitive data at rest using reviewed standard mechanisms.
- Never log secrets.
- Bound payload sizes, query sizes, and retention.
- Treat content digests as integrity checks, not proof of author identity.
- Keep test fixtures synthetic and clearly labelled.

## 8. Conformance test matrix

Every adapter implementation must test:
1. create/read round trip;
2. duplicate task ID conflict;
3. unknown task returns typed not-found;
4. event sequence and expected-version conflict;
5. same idempotency key/fingerprint returns original result;
6. same key/different fingerprint conflicts;
7. concurrent idempotency reservation has one winner;
8. payload and evidence digest mismatch is rejected;
9. unsupported schema version is rejected;
10. interrupted write leaves a recoverable state;
11. backup restore reproduces the expected record set;
12. authorization scope cannot cross tenant/project boundary.

## 9. Current implementation mapping

The current task-engine checkpoint adapter is a partial local adapter:
- maps graph checkpoint save/load and resume;
- does not expose task CRUD, event append, evidence CRUD, tenant scope, transactions, backup/restore, or multi-writer semantics;
- uses SHA-256 for payload integrity and atomic rename for replacement;
- lacks fsync-based power-loss guarantees and distributed locking.

Do not connect this adapter to production or label it an SF-001 database. Implement the contract in small adapters and run the same conformance suite against each.
