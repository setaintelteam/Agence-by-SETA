# Sprint 009 — Large Build: SF-001 Independent Trust History & Evidence Verification

**Branch:** `sprint-004/active-execution`  
**Status:** In progress  
**Date:** 2026-12-10

## Objective

Build a read-only independent verifier for the Trust Authority registry using a separately pinned Ed25519 root and independently retained history checkpoint. Produce a portable trust report and reconstruct current signer lifecycle/authorization state.

## Workstreams

### W1 — Independent root verification
- [x] Consume Trust Root Pin 001.
- [x] Require externally supplied expected SPKI fingerprint.
- [x] Reject pin mismatch before registry replay.

### W2 — Registry replay
- [x] Validate strict event shapes and event ordering.
- [x] Verify every root Ed25519 signature.
- [x] Recompute record hashes and previous-hash chain.
- [x] Enforce unique event IDs and valid key lifecycle transitions.
- [x] Reconstruct signer status and current purpose authorization.

### W3 — Continuity / rollback
- [x] Add portable sequence/head checkpoint.
- [x] Detect truncation or divergence before a retained checkpoint.
- [ ] Define independent checkpoint custody and authenticated retrieval.
- [ ] Add signed checkpoint envelope and verifier identity record.

### W4 — Evidence integration
- [ ] Verify evidence attestation using reconstructed registry state.
- [ ] Establish historical authorization-at-signing semantics.
- [ ] Produce unified bundle + attestation + trust-history report.

### W5 — Qualification and operations
- [x] Add real Trust Authority integration fixtures.
- [ ] Run targeted tests and full clean-checkout suite.
- [ ] Validate JSON Schemas and fixtures.
- [ ] Obtain hosted workflow run with actual jobs.
- [ ] Independent cryptographic review.
- [ ] Define export redaction, reviewer identity, retention, and root rotation procedures.

## Acceptance gates

1. No registry is trusted until the root pin matches an independent fingerprint.
2. Every registry event is verified, not merely the final head.
3. Sequence, event IDs, lifecycle, hash chain, and root signatures are checked.
4. A retained checkpoint detects rollback before its sequence.
5. Checkpoint provenance and custody remain explicit.
6. Report is read-only and carries limitations.
7. No production keys, registry records, or authority state are changed.

Sprint 009 remains incomplete until evidence-attestation integration, clean-checkout tests, schema validation, hosted CI jobs, independent review, and operational checkpoint controls are evidenced.
