# Sprint 008 — SF-001 Root Trust Distribution & Verification 001

**Branch:** `sprint-004/active-execution`  
**Status:** In progress  
**Date:** 2026-12-10

## Objective

Give independent reviewers a portable Trust Authority root-key pin and a clear out-of-band fingerprint comparison procedure, then exercise the pin alongside a real in-memory Trust Authority registry.

## Workstreams

### W1 — Root pin profile
- [x] Define `SF-001-TRUST-ROOT-PIN-001` v1.
- [x] Restrict root public keys to Ed25519.
- [x] Fingerprint DER-encoded SPKI with SHA-256.
- [x] Mark pin timestamp as caller-supplied and untrusted.
- [x] Require a separately obtained expected fingerprint for verification.

### W2 — Integration qualification
- [x] Add an integration fixture using the actual Trust Authority implementation and in-memory append-only store.
- [x] Register and authorize an evidence signer under the fixture root.
- [x] Verify root fingerprint and registry integrity independently in the fixture.
- [ ] Add end-to-end evidence bundle + attestation + Trust Authority + pin integration test.
- [ ] Run all tests in a clean checkout.

### W3 — Reviewer operations
- [x] Document separate-channel fingerprint comparison.
- [x] Document descriptor substitution and root-rotation limitations.
- [ ] Define reviewer identity, dual-control, and independently retained pin-review records.
- [ ] Define root rotation and compromise recovery ceremony.

### W4 — Validation and maturity
- [ ] Run targeted and full Node test suites.
- [ ] Validate all SF-001 schemas.
- [ ] Obtain hosted CI run with actual jobs.
- [ ] Independent cryptographic review.
- [ ] Approve external operational procedure.

## Acceptance gates

1. Only Ed25519 root public keys are accepted.
2. Fingerprint is SHA-256 over DER SPKI.
3. Descriptor fingerprint and independently supplied expected fingerprint both match the public key.
4. Modified public key or expected fingerprint mismatch is rejected.
5. Tests use the real Trust Authority registry implementation, not only mocked callbacks.
6. No private key is exported or persisted by the pin module.
7. Documentation explicitly states that a self-published pin is not trust.
8. No production authority mutation or activation.

Sprint 008 is not complete until end-to-end integration, clean-checkout tests, schema validation, actual hosted CI jobs, independent review, and operational key-distribution controls are evidenced.
