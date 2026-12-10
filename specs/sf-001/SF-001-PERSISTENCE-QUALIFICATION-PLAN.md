# SF-001 Persistence Qualification Plan

**Status:** Qualification requirements (L2); no durable backend is certified.

## Objective

Define the evidence required before SF-001 can be described as durable, recoverable, or production-capable storage.

## Required properties

- **Integrity:** stored values are not silently corrupted.
- **Consistency:** concurrent and sequential operations obey documented consistency semantics.
- **Atomicity:** multi-record operations either commit fully or fail without partial state where promised.
- **Durability:** acknowledged writes survive the defined failure model.
- **Isolation:** concurrent operations do not expose invalid intermediate state beyond the selected isolation contract.
- **Auditability:** critical ledger events have attributable, ordered records.
- **Recoverability:** backup and restore procedures reproduce a valid, verified state.
- **Portability:** export and migration paths are documented.
- **Privacy and retention:** access, retention, deletion, and minimization rules are explicit.

## Qualification test matrix

| ID | Test | Required evidence | Pass condition |
|---|---|---|---|
| SFQ-001 | Write/read round trip | Input and retrieved values, checksums | Exact semantic equality |
| SFQ-002 | Process restart | Before/after records | Acknowledged records remain |
| SFQ-003 | Concurrent writes | Workload and resulting ledger | No lost or duplicate committed records |
| SFQ-004 | Atomic transaction | Injected failure and state snapshot | No partial commit where atomicity promised |
| SFQ-005 | Ordering | Sequence and event timestamps | Ordering invariant holds |
| SFQ-006 | Backup/restore | Backup identifier, restore log, checksums | Restored state validates |
| SFQ-007 | Interrupted write | Fault injection and recovery record | State is valid and outcome is detectable |
| SFQ-008 | Idempotent replay | Replayed request IDs | Duplicate effect prevented |
| SFQ-009 | Access control | Positive and negative access tests | Unauthorized access denied |
| SFQ-010 | Retention/deletion | Policy and deletion verification | Policy applied and auditable |
| SFQ-011 | Export/import | Export artifact and import verification | Data round-trip meets declared fidelity |
| SFQ-012 | Capacity/limits | Load profile and observed behavior | Limits and failure behavior documented |

## Failure model

The qualification report must state which failures are covered: process crash, host restart, network partition, storage service outage, partial write, concurrent writer, operator error, and regional/provider outage where applicable. Do not claim resilience to failures not tested.

## Backend decision record

Before selecting a backend, compare candidate systems on:
- transaction and consistency semantics;
- durability guarantees and documented failure model;
- backup/restore and point-in-time recovery;
- concurrency and throughput requirements;
- retention, export, deletion, and data residency;
- authentication, authorization, encryption, and audit;
- operating cost and portability;
- offline/local development support.

No vendor or product is preselected by this plan.

## Qualification report template

Record backend/version, configuration, test environment, dataset size, workload, fault injection, commands, timestamps, expected result, observed result, pass/fail, limitations, operator, and evidence links.

## Status language

Until all required tests pass against a named backend, use: **“SF-001 persistence design specified; durable backend not yet qualified.”**


## Executable harness

See [SF-001 Qualification Harness 001](../../docs/architecture/SF-001-QUALIFICATION-HARNESS-001.md) for the backend-independent runner contract, base checks, skipped-check semantics, and evidence limits. The runner self-tests do not qualify a durable backend.
