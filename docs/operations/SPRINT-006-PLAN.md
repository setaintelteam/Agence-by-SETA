# Sprint 006 — SF-001 Evidence Bundle & Independent Audit Export

**Window:** 2026-12-10 onward  
**Branch:** `sprint-004/active-execution`  
**Status:** In progress

## Objective

Create portable, deterministic evidence packages from the SF-001 Recovery Audit & Continuity Authority. A reviewer should be able to validate package structure, provenance consistency, and content integrity without receiving private keys or needing direct access to the source runtime.

This is an evidence export and verification layer. It does not convert a checksum into a signature, make timestamps trusted, or independently authenticate the underlying source logs.

## Workstreams

### W1 — Canonical evidence bundle
- [x] Define `SF-001-EVIDENCE-BUNDLE-001` format version 1.
- [x] Serialize report content using recursively sorted canonical JSON.
- [x] Bind source formats, auditor format/version, source sequences, and source head hashes.
- [x] Add SHA-256 checksum over all bundle fields except `bundle_hash`.
- [x] Label generated time as caller-supplied and untrusted.
- [x] Verify strict top-level fields, provenance/report consistency, finding statuses, and checksum.
- [ ] Add independent Ed25519 evidence attestation profile and key lifecycle contract (separate future increment).

### W2 — Schema and fixture coverage
- [x] Add JSON Schema 2020-12 bundle contract.
- [x] Add synthetic clean, pending, expired, mismatch, orphan, and anchor-rollback report fixtures.
- [x] Add ten Node test cases.
- [ ] Run tests in a clean checkout.
- [ ] Add schema-validation test to repository CI.

### W3 — Review and export safety
- [x] Keep package limited to audit findings and provenance; no private keys or approval signatures are exported.
- [x] Reject invalid source audit status and malformed findings.
- [ ] Review privacy classification for proposal IDs and key identifiers.
- [ ] Define retention, redaction, and evidence-sharing rules.
- [ ] Specify independent reviewer procedure and trusted-head distribution.

### W4 — Integration and operator workflow
- [ ] Add a read-only export command/API contract for Agence operations.
- [ ] Define how evidence bundles are attached to SF-001 ledger event envelopes.
- [ ] Add import/verification workflow that never mutates source authority state.
- [ ] Define evidence bundle lifecycle for SREEK OS simulated sessions and command gateway audits.

### W5 — Delivery and qualification
- [ ] Run full repository test suite in a clean checkout.
- [ ] Validate schema and all synthetic fixtures in CI.
- [ ] Repair hosted workflow startup failure and capture an actual jobs result.
- [ ] Publish test/CI evidence matrix and security review notes.
- [ ] Decide whether a separate signed attestation layer is justified.

## Initial increment delivered

- `src/persistence/sf001-evidence-bundle.mjs`
- `schemas/sf-001/evidence-bundle-1.0.0.schema.json`
- `tests/persistence/sf001-evidence-bundle.test.mjs`
- `examples/sf-001/evidence-bundle/` synthetic report fixtures and README.
- Dedicated architecture specification and execution log.

## Acceptance gates

1. Identical report evidence and identical clock input produce identical bundle bytes/checksum.
2. Any changed field covered by the checksum is detected.
3. Provenance sequence/head values must equal the embedded report.
4. Unknown top-level fields and unsupported finding statuses are rejected.
5. Invalid source audit reports cannot be exported.
6. The package contains no private signing keys or approver signature material.
7. The timestamp is explicitly labeled untrusted and caller supplied.
8. Verification reports checksum/structure integrity only; it must not claim source authenticity.
9. No production activation or source-authority mutation occurs.

## Definition of done

Sprint 006 requires clean-checkout tests, schema validation, hosted CI with real jobs, documented privacy/retention rules, and an independent reviewer procedure. Committed code and synthetic fixtures alone do not complete the sprint.
