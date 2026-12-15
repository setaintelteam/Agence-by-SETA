# Sprint 028 — Task / Audit / Checkpoint Integration

**Status:** Integration prototype committed; hosted CI pending  
**Branch:** `sprint-028/task-audit-checkpoint-integration`  
**Base:** `sprint-027/audit-event-runtime-conformance`

## Implemented

- Added `runTaskGraphWithAudit` to connect the existing persistent deterministic task runner with the schema-validated audit ledger.
- Requires explicit synthetic TEST_ONLY authorization and rejects live/ALLOW records.
- Emits authorization, task-created, and task-completed events with monotonic sequence and per-task aggregate versions.
- Reconstructs completed-task audit entries from the checkpoint on resume without re-executing completed tasks.
- Returns audit events as defensive copies and states the process-memory-only audit boundary.
- Added integration tests for default-deny behavior, task completion, checkpoint creation, resume behavior, event schema, and multi-task sequence ordering.
- Added the focused suite to `validate:all`.

## Validation

Hosted read-only PR validation is pending. No passing CI result is claimed for this sprint until the exact implementation commit is tested.

## Limitations and safety

The audit ledger remains in-memory; the checkpoint remains local single-writer JSON. This is not SF-001, durable audit retention, live identity resolution, production authorization, or agent orchestration. Synthetic TEST_ONLY only; no external dispatch, new spending, merge, tag, release, or deployment.
