# Agence Audit and Provenance Event Contract 001

**Status:** Sprint 026 interface proposal  
**Version:** 0.1.0-draft  
**Scope:** Cross-component task, authorization, orchestration, and evidence event shape.

## 1. Purpose and integrity boundary

Define a common event record so components can correlate state transitions, policy decisions, agent/tool activity, and evidence references.

An event schema and content hash do not create an immutable ledger. Append-only behavior must be enforced by the storage adapter and repository/service permissions. A hash chain can reveal some edits only if trusted checkpoints or signatures are independently protected. A writer able to rewrite the entire chain can recompute unkeyed hashes.

## 2. Event envelope

Required fields:
- `event_version`: semantic schema version.
- `event_id`: unique event identifier.
- `event_type`: registered, namespaced event type.
- `occurred_at`: UTC timestamp from the producing component; clock trust is separately qualified.
- `recorded_at`: storage receipt timestamp, if available.
- `actor_type`: human, service, agent, model, or system.
- `actor_ref`: non-secret identity reference; never raw credential.
- `project_id`, `task_id`, and optional `parent_task_id`.
- `correlation_id`: cross-component request correlation.
- `sequence`: monotonic per aggregate where storage supports atomic sequencing.
- `aggregate_version`: expected version after the event.
- `policy_version` and optional `authorization_decision_ref`.
- `event_payload`: typed, bounded event-specific fields.
- `evidence_refs`: references to supporting artifacts.
- `payload_digest`: versioned digest of canonical payload bytes.

## 3. Event categories

- `task.created`, `task.validated`, `task.queued`, `task.started`, `task.completed`, `task.failed`, `task.cancelled`
- `authorization.evaluated`, `authorization.denied`, `approval.requested`, `approval.granted`, `approval.revoked`
- `agent.assigned`, `agent.output_proposed`, `agent.reviewed`, `agent.budget_exhausted`
- `tool.requested`, `tool.denied`, `tool.completed`
- `storage.checkpoint_saved`, `storage.restore_started`, `storage.restore_completed`, `storage.integrity_failed`
- `evidence.registered`, `evidence.verified`, `evidence.rejected`

Unknown event types are rejected or quarantined according to the registered schema version; they must not be silently interpreted as trusted events.

## 4. Append and concurrency rules

- Event IDs are unique within the declared namespace.
- Append requires the caller's expected aggregate version.
- Storage atomically checks the expected version, allocates the next sequence, and appends the event.
- Duplicate event ID with identical canonical payload is an idempotent replay; duplicate ID with changed payload is a conflict.
- Event payloads have explicit size and field limits.
- Event records are immutable after acceptance; corrections use a superseding/correction event, not silent mutation.
- If the backend cannot provide atomic sequencing, it must state the weaker guarantee and use a separately qualified serialization mechanism.

## 5. Evidence and privacy

Evidence references must identify artifact ID, version, media type, content digest, source and capture time. A digest establishes content identity only; it does not establish source truth, authorship, or timestamp accuracy.

Never record passwords, access tokens, private keys, session cookies, or raw authentication assertions. Minimize personal data and restrict access to sensitive evidence. Synthetic fixtures are required for Sprint 026.

## 6. Verification and retention

A conforming implementation tests:
1. schema and event-type validation;
2. duplicate ID replay and conflicting payload rejection;
3. expected-version conflict under concurrent append;
4. sequence monotonicity;
5. payload digest mismatch;
6. correction/supersession semantics;
7. retention and export authorization;
8. restore from backup and evidence digest revalidation;
9. secret redaction and payload-size limits;
10. partial-write recovery.

Retention periods, legal holds, deletion rules, backup topology, and independent signing-key custody are deployment-specific decisions. This draft does not prescribe a legal retention period or claim tamper-proof storage.

## 7. Current implementation gap

The repository has task lifecycle events and local checkpoint metadata, but no common cross-component audit event store, independent signing service, or qualified append-only durable ledger. The Console's in-memory task records are not an audit archive.
