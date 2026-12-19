# SETA Continuity 001 — Acceptance Matrix

- **Document ID:** SETA-CONTINUITY-ACCEPT-001
- **Version:** 0.1.0
- **Status:** Test plan; no test pass is implied

## Evidence rules

Each test record must include test ID, date, operator, commit/configuration identifier, hardware/software target, exact steps, expected result, actual result, logs or hashes, and status. A mock/fixture test must be labelled SIMULATED. A physical test must identify the actual device and network. Do not infer global internet availability from local mesh reachability.

## Acceptance matrix

| ID | Scenario | Expected result | Evidence class |
|---|---|---|---|
| CONT-001 | WAN disconnected before boot | Local Agence endpoint starts and is reachable | Physical integration |
| CONT-002 | WAN removed during session | Local services remain usable; remote adapters fail closed | Physical integration |
| CONT-003 | PMA remote provider unavailable | PMA selects a configured local model or reports unavailable; no silent remote call | Integration |
| CONT-004 | Local model inference | Actual prompt and response recorded with model hash, runtime version and resource use | Physical/runtime |
| CONT-005 | Git offline workflow | Clone supports status, log, branch, commit, diff and local test | Repository integration |
| CONT-006 | GitHub unavailable | No local work is lost; push/PR operations report unavailable | Integration |
| CONT-007 | Intramesh peer messaging | Two authorized nodes exchange a message without WAN | Physical integration |
| CONT-008 | Unauthorized node | Enrollment/access denied and event recorded | Security |
| CONT-009 | Guest network isolation | Guest cannot reach admin, Git, storage or model-management endpoints | Security |
| CONT-010 | All upstreams unavailable | System enters LOCAL-ONLY state; no false internet-connected indicator | Integration |
| CONT-011 | Authorized alternate uplink | Operator-approved alternate route passes connectivity checks | Physical integration |
| CONT-012 | Unknown/open network discovered | No automatic join or credential bypass | Security |
| CONT-013 | Local cache | Approved offline docs can be searched with source/license metadata | Functional |
| CONT-014 | Backup restore | Selected critical dataset restores and integrity checks pass | Recovery |
| CONT-015 | Interrupted sync | Reconciliation preserves conflicting changes and records resolution | Recovery |
| CONT-016 | Power interruption | Graceful shutdown/restart or documented recovery behavior is demonstrated | Physical integration |
| CONT-017 | Secrets inspection | No API keys, passwords, private keys or recovery codes in tracked files/logs | Security |
| CONT-018 | Offline update | Unsigned or hash-mismatched model/software package is rejected | Security |
| CONT-019 | Local DNS unavailable | Documented fallback path to essential local services works | Recovery |
| CONT-020 | Reconnect after partition | Operator reviews divergence before external synchronization | Operational |

## Beta release gates

- CONT-001, 002, 003, 005, 006, 007, 008, 009, 010, 014, 017 and 020 must pass on the declared beta target.
- At least one actual local model inference run must be demonstrated if PMA local inference is included in the beta claim.
- No critical unresolved security issue.
- Backup restore must be observed, not inferred from backup creation.
- All untested physical connectivity claims must be marked BLOCKED or PLANNED.
- Published release notes must state hardware limits, model limits, supported devices, and known gaps.

## Result template

| Field | Value |
|---|---|
| Test ID | |
| Status | PLANNED / SIMULATED / TESTED / VERIFIED / BLOCKED |
| Date and operator | |
| Commit/config hash | |
| Device and OS | |
| Network conditions | |
| Steps | |
| Expected | |
| Actual | |
| Evidence path/hash | |
| Defect or follow-up | |
