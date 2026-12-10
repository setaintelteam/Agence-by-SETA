# SF-001 Qualification Harness 001

**Status:** L2 implementation; backend qualification is not complete.  
**Implementation branch:** `sprint-004/active-execution`  
**Purpose:** Execute a repeatable, backend-independent subset of the SF-001 qualification matrix against an explicitly supplied adapter.

## 1. Scope

The harness verifies that an adapter can isolate a run namespace and meet four basic behavioral checks:

- SFQ-001 — write/read semantic round trip.
- SFQ-003 — 32 concurrent distinct writes followed by exact readback.
- SFQ-005 — sequential append/read ordering for 16 events.
- SFQ-008 — duplicate event replay is reported as duplicate and persists one event.

The harness deliberately does not select or instantiate a database, remote storage service, cloud account, or physical infrastructure.

## 2. Adapter interface

The caller supplies an adapter object with:

- `metadata.backend_id` and `metadata.backend_version`;
- `capabilities`, an explicit object of boolean declarations;
- `openQualificationNamespace(runId)`, returning a namespace with:
  - `write(key, value)`;
  - `read(key)`;
  - `appendEvent(event)`, returning `{ disposition: "accepted" | "duplicate" }`;
  - `readEvents()`;
  - `cleanup(prefix)`.

Each run uses a validated 3–80 character identifier and a namespaced key prefix. The adapter is responsible for isolating concurrent qualification runs and ensuring cleanup affects only the supplied prefix.

## 3. Report semantics

The report includes run ID, backend metadata, per-check status, timestamps, evidence, and a summary.

- `passed`: the named operation met the harness assertion.
- `failed`: the operation or assertion failed.
- `skipped`: the required adapter-specific capability/plugin is not implemented.

Overall status is `failed` if any check fails; otherwise it remains `incomplete` while qualification checks are skipped. The harness never labels a report `qualified`.

## 4. Deferred qualification checks

These remain skipped until dedicated adapter plugins and evidence exist:

| ID | Qualification | Required implementation evidence |
|---|---|---|
| SFQ-002 | Process restart | Reopen/restart adapter and verify acknowledged records |
| SFQ-004 | Atomic transaction | Transaction API plus injected-failure rollback evidence |
| SFQ-006 | Backup/restore | Backup artifact, isolated restore, checksum comparison |
| SFQ-007 | Interrupted write | Fault injection and outcome reconciliation |
| SFQ-009 | Access control | Positive and negative principal/resource access tests |
| SFQ-010 | Retention/deletion | Policy execution and deletion verification |
| SFQ-011 | Export/import | Export artifact and semantic round-trip evidence |
| SFQ-012 | Capacity/limits | Declared workload profile and measured limit behavior |

The capability flags are declarations only; setting a flag to true does not cause an unimplemented test to pass. A dedicated plugin must supply the actual test.

## 5. Local harness self-tests

The test suite uses an in-memory fake adapter only to verify the harness itself. The self-tests cover:
- honest `incomplete` status and skipped checks for memory-only storage;
- detection of a corrupted round-trip value;
- rejection of unsafe run identifiers;
- rejection of incomplete adapter metadata;
- detection of duplicate event persistence.

The observed local Node.js 22.16.0 run passed 5/5 harness self-tests. This result does not qualify any persistence backend and is not a hosted CI result.

## 6. Safety and evidence limits

- No external provider or database is contacted by the harness.
- No production data should be used; qualification runs must use disposable namespaces and synthetic data.
- An in-memory adapter passing tests proves only harness behavior, not durability.
- Process/host restart, network partition, storage outage, backup/restore, regional failure, retention, and access control are not established by the four base checks.
- Do not describe SF-001 as durable, recoverable, immutable, or production-ready until a named backend passes its full declared failure model with retained evidence.

## 7. Current status

**SF-001 persistence design specified; durable backend not yet qualified.**


## 8. Local filesystem adapter experiment

A local single-host JSON snapshot adapter is implemented at `src/persistence/adapters/filesystem-json.mjs`. It is intended only for isolated, synthetic qualification data and explicitly reports `local-filesystem-only` durability scope. It serializes writes within one Node.js process and uses temporary-file write, file sync, rename, and best-effort directory sync for snapshot replacement.

Adapter-specific tests are added at `tests/persistence/filesystem-json.test.mjs` for:
- reopening state from a separate Node.js process on the same host;
- concurrent in-process writes and idempotent event replay;
- prevalidated atomic batch updates;
- backup checksum verification and restore;
- ignored abandoned temporary files after an interrupted pre-rename write.

These tests are committed but have not yet been executed in hosted CI. The separate-process test is not a host-restart or power-loss test. The adapter is not selected as SF-001's production backend and does not establish multi-process or multi-host safety, encryption at rest, network partition tolerance, storage-service availability, regional recovery, or production readiness. Backup/restore currently validates a local artifact format, not an independently stored or offsite backup service.


## 9. Harness integration — expanded behavioral checks

The runner is now version 1.1.0 and executes optional checks when the namespace actually implements the required methods. A capability flag alone never causes a check to pass.

The filesystem adapter exposes namespace reopen, batch transaction, backup/restore, and abandoned-temporary-write injection. The integrated runner exercises:
- SFQ-002 — namespace reopen and visibility of an acknowledged value (not a host restart);
- SFQ-004 — batch transaction state transition;
- SFQ-006 — local backup, restore, and value comparison;
- SFQ-007 — recovery of the last committed snapshot after an abandoned pre-rename temporary file.

The integrated adapter test expects eight checks to pass and four to remain skipped (access control, retention, export/import, and capacity). This is an expected test assertion, not an observed test result. The new integration test has been committed but has not yet been executed.

The adapter concurrency metadata was narrowed to `single-namespace-instance-serialized-writes`. Separate adapter instances and multiple processes are not protected by a shared lock and must not be treated as concurrency-qualified.
