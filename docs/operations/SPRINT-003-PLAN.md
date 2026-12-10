# Sprint 003 — Authorization Integrity and Reproducible Core

**Sprint ID:** SPRINT-003  
**Planning status:** Opened 2026-12-10 (America/New_York)  
**Proposed execution window:** 2026-12-17 through 2027-01-06 (three weeks)  
**Cadence:** Three-week sprint with parallel workstreams and weekly evidence reviews.  
**Status:** Planning and first implementation package started; no sprint completion or release claim.

## Sprint goal

Move the current contract-only authorization foundation toward deterministic, testable integrity checks while advancing reproducible validation, read-only adapter conformance, and SF-001 qualification. This is a larger sprint by scope and duration, not permission to activate integrations or perform live actions.

## Workstreams

### S3-A — Authorization decision integrity (P0)
**Deliverables**
- Deterministic canonical-request serialization and SHA-256 digest verification.
- Semantic decision-record validation for exact request scope, timestamps, expiry, and live-mode denial.
- Negative tests for digest mismatch, scope substitution, expired/future decisions, and malformed inputs.
- Explicit boundary between semantic integrity checks and cryptographic identity/approval verification.

**Acceptance**
- Identical JSON requests produce identical canonical bytes and digests regardless of object key insertion order.
- Any material request change invalidates the digest.
- Operation, resource type, resource ID, and mode must match the record exactly.
- Evaluation and expiry timestamps are valid; expiry is after evaluation and the decision is not expired or future-dated.
- Live mode can never be accepted as an allow.
- No semantic validator claims to verify signatures, issuers, grant authority, or approval authenticity.

### S3-B — Reproducible validation and CI (P0)
**Deliverables**
- Committed lockfile and documented clean-install commands.
- One aggregate validation command covering schemas and Node tests.
- A verified hosted workflow run on the final sprint commit.
- Workflow trigger diagnosis and repair, if the actual active workflow definition permits a safe fix.

**Acceptance**
- Clean install and aggregate validation pass in a documented Node version.
- Hosted CI run URL, SHA, job conclusion, and test summary recorded.
- Startup failures are distinguished from test failures.
- No green status is claimed without an observed completed run.

### S3-C — Read-only adapter conformance (P1)
**Deliverables**
- Deterministic fake read-only adapter implementation.
- Contract tests for descriptor, invocation, normalized result, timeout/error classification, and idempotency declaration.
- No credentials, external API calls, write actions, or provider selection.

**Acceptance**
- Conformance suite rejects unsupported modes, missing capability declarations, secret leakage, and mismatched adapter identity/version.
- All test calls are local fixtures and have no external side effects.

### S3-D — SF-001 persistence qualification harness (P1)
**Deliverables**
- Backend-neutral test protocol and in-memory reference harness.
- Integrity, duplicate-write, ordering, conflict, and recovery test cases.
- Clear evidence template separating simulated/in-memory behavior from durable storage.

**Acceptance**
- Test output identifies the backend under test and its limitations.
- In-memory tests are never represented as durability or production persistence evidence.
- No backend is selected by default.

### S3-E — Architecture and product traceability (P2)
**Deliverables**
- Crosswalk of Agence Core, SETA, SREEK OS, TRINE, TRIKA, SF-001, ATLAS, and FVGPU-001 to repository paths, maturity, dependencies, and next evidence.
- Updated glossary and open decision register.

**Acceptance**
- Existing names and user-defined distinctions are preserved.
- Simulation, virtual allocation, and physical execution remain distinct.
- Unverified components remain labeled unverified.

## Three-week cadence

| Window | Focus | Required evidence |
|---|---|---|
| Week 1 — Dec 17–23 | S3-A semantic validator; S3-B lockfile/aggregate test command | Unit tests, deterministic digest vectors, clean-install result |
| Week 2 — Dec 24–30 | S3-C read-only adapter; S3-D persistence harness | Local conformance suite and backend-neutral test report |
| Week 3 — Dec 31–Jan 6 | S3-E traceability; security review; CI and sprint review | Hosted CI URL/SHA, accepted work, carryovers, risk review |

Dates are targets. Work performed before Dec 17 is recorded as preparation and does not count as formal sprint execution.

## Guardrails

- No production activation, live task dispatch, or external side effects.
- No Make scenario edits or activation without explicit approval and a separate reviewed change plan.
- No new spending, paid-plan changes, rented VPS, or physical-GPU claims.
- No identity/approval trust based on caller-supplied booleans or evidence labels.
- No signature, issuer, revocation, or audit-integrity claim until independently implemented and verified.
- No SF-001 durability claim from in-memory or simulated tests.
- Preserve TRINE/TRIKA contracts; do not silently change language semantics or select a license/toolchain.
- Use Node.js for repository checks; do not introduce Python.
- Report maturity using L0–L6 and cite commit/test evidence.

## Definition of done

- [ ] S3-A semantic validator and negative tests accepted.
- [ ] S3-B clean-install and aggregate test command pass; hosted run evidence linked.
- [ ] S3-C read-only adapter conformance tests pass locally.
- [ ] S3-D persistence qualification harness and evidence template reviewed.
- [ ] S3-E traceability crosswalk reviewed.
- [ ] Threat-model implications and integration gates reviewed.
- [ ] Checklist, execution log, and sprint review updated.
- [ ] Unfinished work explicitly carried forward; no false completion claims.

## Known blockers entering Sprint 003

- Hosted Actions lookup has returned startup failures associated with workflow ID 447797433; this does not prove the active test workflow failed or passed.
- No green hosted run has been verified for the latest registry/authorization work.
- No committed package lock was observed at Sprint 003 planning start.
- Identity issuer, authoritative grant/approval source, revocation, and durable audit backend remain unselected/unverified.
- GHC/Cabal availability and TRINE/SETA-VH compile evidence remain open.

## Related work

- [Sprint 002 plan](SPRINT-002-PLAN.md)
- [Sprint 002 execution log](SPRINT-002-EXECUTION-LOG.md)
- [Documentation checklist](DOCUMENTATION-CHECKLIST.md)
- [Authorization decision record](../governance/AUTHORIZATION-DECISION-RECORD-001.md)
- [Capability evaluation reference](../governance/CAPABILITY-EVALUATION-REFERENCE-001.md)
- [Threat Model 001](../governance/THREAT-MODEL-001.md)
