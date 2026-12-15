# Task, Checkpoint, and Audit Integration 001

**Status:** Local TEST_ONLY integration prototype  
**Runtime:** Existing deterministic task graph + local JSON checkpoint + in-memory audit event ledger  
**External dispatch:** Disabled

## Flow

1. Require an explicit test authorization record with `decision=TEST_ONLY`, `mode=test`, and `execution_authorized=false`. Missing, live, or ordinary ALLOW records are rejected before checkpoint access.
2. Load the existing task checkpoint and identify completed task records.
3. Validate and append an `authorization.evaluated` audit event referencing the test decision record.
4. Append `task.created` events for the supplied graph.
5. Reconstruct `task.completed` events for completed checkpoint records without re-executing them.
6. Run the existing deterministic task graph through `runTaskGraphPersistent`.
7. After each task completion is checkpointed, append a schema-validated `task.completed` event.
8. Return the task result and defensive copies of the audit events.

## Contract and controls

- Audit records use schema `schemas/audit-event/1.0.0.schema.json`.
- Event sequence is monotonic within each integration invocation.
- Per-project/task aggregate versions advance independently.
- The audit ledger rejects invalid schema records, digest mismatches, sensitive-key payloads, and duplicate/conflicting IDs.
- The existing checkpoint engine retains its graph digest, checkpoint digest, file-size bound, single-writer, and atomic-rename behavior.
- Test authorization is a caller-supplied synthetic record. This harness does not authenticate its issuer, resolve identity, verify signatures, or invoke the live capability evaluator.
- The task engine executes its existing deterministic worksheet replay only; this is not a general agent execution engine.

## Important durability boundary

The checkpoint file is local single-writer JSON. The audit event ledger is process memory only and is returned to the caller; audit events are not durably appended to the checkpoint file. A process restart reconstructs task completion events from the checkpoint, but does not preserve a historical immutable audit stream. Do not describe this as SF-001 persistence or a tamper-proof audit archive.

## Non-goals

No live authorization, remote worker, agent autonomy, external tool call, network dispatch, distributed transaction, database adapter, cryptographic identity, signed provenance, production exposure, or deployment. Synthetic tests only.
