# SF-001 Synthetic Persistence Qualification Protocol 001

**Status:** L2 test protocol; no backend selected or certified.  
**Data policy:** synthetic records only.

## 1. Qualification run identity

Each run records:
- backend name/version and configuration fingerprint;
- client/runtime/OS versions;
- test suite revision and commit SHA;
- dataset generator version and random seed;
- dataset record count and byte size;
- workload concurrency and operation mix;
- fault model and injected failure points;
- start/end timestamps with timezone;
- command, raw output, result summary and evidence references;
- operator/reviewer and known limitations.

Never publish credentials, connection strings or private records in the report.

## 2. Synthetic record model

A record contains:
- synthetic_record_id;
- tenant_id from a synthetic namespace;
- logical_sequence;
- event_type;
- schema_version;
- canonical_payload_digest;
- created_at;
- idempotency_key;
- prior_event_digest (optional chain field);
- fixture_marker=true.

The fixture marker is mandatory. Do not load member, health, financial or other personal records into qualification runs.

## 3. Deterministic dataset

The baseline dataset includes:
- 100 synthetic task events across 5 synthetic tenants;
- 20 task lifecycles with RECEIVED, VALIDATED, QUEUED, DISPATCHED and terminal/unknown outcomes;
- 10 idempotent replay pairs;
- 5 intentionally conflicting idempotency-key pairs;
- ordered event sequences with deliberate gaps and duplicate candidates;
- 4 deliberately malformed records for negative validation.

The test harness must separate valid expected data from negative fixtures; malformed rows are not silently repaired.

## 4. Qualification cases

| ID | Setup | Operation | Expected result |
|---|---|---|---|
| SFQ-001 | Valid synthetic record | Write then read | Canonical semantic equality and digest match |
| SFQ-002 | Acknowledged write | Restart client/process and read | Record remains under declared failure model |
| SFQ-003 | Multiple writers | Concurrent unique writes | No lost or duplicate committed sequence |
| SFQ-004 | Transaction | Inject failure between writes | All-or-nothing where transaction promised |
| SFQ-005 | Ordered event stream | Read by sequence | No missing, duplicated or reordered committed events |
| SFQ-006 | Snapshot | Backup and restore | Restored digest/count and invariants match |
| SFQ-007 | Interrupted write | Crash at documented fault points | Valid state; ambiguous commit is detectable |
| SFQ-008 | Replay | Submit same idempotency key/digest | One logical effect, stable prior result |
| SFQ-009 | Access control | Cross-tenant and unauthorized read/write | Denied without information leakage |
| SFQ-010 | Retention | Apply synthetic expiry/deletion policy | Required retention behavior and audit evidence |
| SFQ-011 | Portability | Export then import | Declared fidelity and canonical digest checks pass |
| SFQ-012 | Limits | Exceed size/concurrency quotas | Bounded rejection/throttle; no uncontrolled growth |

## 5. Pass/fail rules

A test passes only when observed output matches its explicit expected result and raw evidence is preserved. A skipped, unsupported, inconclusive or unexecuted case is not a pass. If a backend cannot expose a required guarantee, mark the case NOT_SUPPORTED and document the resulting qualification limitation; do not weaken the test silently.

Qualification status is per backend, version, configuration and declared failure model. Changing any of these requires a new or extended run.

## 6. Report template

| Field | Value |
|---|---|
| Backend/version/configuration | |
| Environment and runtime | |
| Commit and suite revision | |
| Dataset seed/count/size | |
| Concurrency and workload | |
| Fault model | |
| Test ID and expected result | |
| Observed result and evidence | |
| PASS / FAIL / NOT_SUPPORTED / NOT_RUN | |
| Limitation and remediation | |
| Operator and independent reviewer | |

## 7. Boundaries

A synthetic fixture and protocol do not prove durability. Local JSON files, virtual arithmetic storage, repository files and Make Data Stores are not certified SF-001 backends. No database vendor is selected by this protocol.
