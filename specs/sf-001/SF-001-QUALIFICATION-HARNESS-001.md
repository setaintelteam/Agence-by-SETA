# SF-001 Qualification Harness 001

**Status:** Harness contract implemented; no backend selected or qualified.
**Maturity:** L3 for report construction and deterministic test-plan representation; persistence backend remains unqualified.

## Purpose

Provide a backend-neutral way to record evidence against the twelve SFQ qualification tests. This harness does not provide storage and does not simulate durability. A future backend adapter must be independently tested against the SF-001 persistence contract and failure model.

## Stable test identifiers

| ID | Required evidence | Pass condition |
|---|---|---|
| SFQ-001 | Write/read values and integrity digest | Exact semantic equality |
| SFQ-002 | Before/after process restart records | Acknowledged records remain readable |
| SFQ-003 | Concurrent writer workload and ledger | No lost or duplicate committed records |
| SFQ-004 | Injected failure and transaction snapshot | No partial commit where promised |
| SFQ-005 | Sequence and event ordering | Declared ordering invariant holds |
| SFQ-006 | Backup ID, restore log, checksums | Restored state validates |
| SFQ-007 | Interrupted write and recovery record | Valid state and detectable outcome |
| SFQ-008 | Replayed request IDs | Duplicate effect prevented |
| SFQ-009 | Positive/negative tenant access tests | Unauthorized access denied |
| SFQ-010 | Retention/deletion evidence | Policy applied and auditable |
| SFQ-011 | Export/import artifacts | Declared fidelity preserved |
| SFQ-012 | Load profile and observed limits | Capacity and failure behavior documented |

## Report requirements

Each report names the backend and version, configuration reference, environment, dataset, start/end timestamps, operator reference, and evidence collection. Each result has a stable SFQ ID, outcome (NOT_RUN, PASS, FAIL, BLOCKED), observed result, evidence reference, and optional notes.

A test marked PASS must include both an observed result and an evidence reference. Missing tests default to NOT_RUN. Any FAIL makes the overall outcome FAIL. The overall outcome is PASS only when all twelve tests pass with evidence. Any missing or blocked result keeps the outcome NOT_TESTED.

## Current implementation

- src/sf001/qualification.mjs defines the twelve test cases and report validation.
- tests/sf-001/qualification.test.mjs verifies stable IDs, incomplete-report handling, evidence requirements, full-pass gating, and failure handling.
- specs/sf-001/SF-001-PERSISTENCE-QUALIFICATION-PLAN.md remains the normative qualification matrix.
- The harness does not connect to a backend and cannot claim read-after-write, process-restart durability, backup/restore, or isolation.

## Backend selection

Backend choice remains OPEN in ADR-003. Candidate evaluation must precede adapter implementation. No Make Data Store, GitHub repository, local process memory, or virtual database concept is treated as production persistence.