# Sprint 007 — SF-001 Signed Evidence Attestation & External Trust Verification 001

**Branch:** `sprint-004/active-execution`  
**Status:** In progress  
**Window:** 2026-12-10 onward

## Objective

Add a distinct Ed25519 attestation envelope over the exact hash and format/version of an SF-001 Evidence Bundle. Verify the signature through the SF-001 Trust Authority with a dedicated purpose authorization, explicit key lifecycle semantics, and clear separation between bundle integrity and signer trust.

## Workstreams

### W1 — Attestation profile
- [x] Define `SF-001-EVIDENCE-ATTESTATION-001` v1.
- [x] Domain-separate signed bytes from other SF-001 signature protocols.
- [x] Bind bundle format, version, and hash.
- [x] Mark issue time as caller-supplied and untrusted.
- [x] Keep signing keys injected at runtime; no key custody claims.

### W2 — Trust Authority integration
- [x] Require dedicated `sf001.evidence.attest` purpose authorization.
- [x] Require active and authorized keys for new attestations.
- [x] Permit retired keys for historical signature verification.
- [x] Reject revoked, unknown, and unauthorized keys.
- [ ] Verify behavior against a real Trust Authority registry integration fixture.

### W3 — Schema and tests
- [x] Add JSON Schema 2020-12 contract.
- [x] Add tests for tampering, bundle mismatch, key status, authorization, and untrusted time.
- [ ] Run tests in clean checkout.
- [ ] Validate schema and test fixtures.

### W4 — Independent verification and operations
- [x] Document root trust, key custody, and revocation boundaries.
- [ ] Define external distribution/pinning of Trust Authority root public key.
- [ ] Define reviewer key-status snapshot and historical revocation policy.
- [ ] Define privacy/redaction/retention controls for signed evidence packages.
- [ ] Add read-only Agence/SREEK OS evidence export and verification command contract.

### W5 — Qualification
- [ ] Run full repository test suite.
- [ ] Repair hosted workflow startup failure and capture real jobs.
- [ ] Independent cryptographic review.
- [ ] Publish evidence matrix and maturity decision.

## Acceptance gates

1. Attestation cannot be created for a bundle whose verifier does not return valid.
2. Signature binds exact bundle format, version, and hash.
3. Purpose is exactly `sf001.evidence.attest`; checkpoint authorization is not reused.
4. Active key must be currently authorized to create or verify.
5. Retired key may verify historical attestation but cannot create new signatures.
6. Revoked and unknown keys are rejected.
7. Malformed envelopes, tampering, and bundle mismatch are rejected.
8. Time is labeled untrusted.
9. Private keys are not serialized or persisted by this module.
10. No source authority or production state is mutated.

## Definition of done

Sprint 007 is not complete until clean-checkout tests, schema validation, hosted CI with actual jobs, real Trust Authority integration fixtures, independent cryptographic review, root-key distribution procedure, and operational privacy/retention controls are evidenced.
