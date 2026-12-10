# Sprint 007 — Execution Log

**Branch:** `sprint-004/active-execution`  
**Status:** Initial implementation increment committed; validation pending  
**Date:** 2026-12-10

## Delivered

- `src/persistence/sf001-evidence-attestation.mjs`
- `schemas/sf-001/evidence-attestation-1.0.0.schema.json`
- `tests/persistence/sf001-evidence-attestation.test.mjs`
- `docs/architecture/SF-001-EVIDENCE-ATTESTATION-001.md`
- `docs/operations/SPRINT-007-PLAN.md`

## Implemented

- Domain-separated Ed25519 signature profile.
- Signature binding to evidence bundle format, version, and checksum.
- Dedicated Trust Authority purpose `sf001.evidence.attest`.
- Active/authorized signer requirement for new attestations.
- Retired-key historical verification and revoked/unknown/unauthorized rejection.
- Strict envelope shape, canonical Base64, ISO timestamp validation, and untrusted-time marker.
- Governed service verifies bundle checksum before signing and before reporting a valid attestation.

## Test inventory

Nine Node test cases are authored. They have not yet been executed in a clean checkout. Schema validation has not been run. No hosted CI pass is claimed.

## Known limitations

- Trust Authority root public-key pinning/distribution remains external.
- Runtime private key injection only; no HSM, encrypted key store, rotation automation, or custody guarantees.
- Revoked keys invalidate historical verification under current Trust Authority behavior.
- Caller-supplied time is untrusted.
- No transparency log, quorum signing, external witness, or proof of source-report truth.
- No live Agence/SREEK OS integration and no production state mutation.

## Next qualification tasks

1. Exercise the service against a real Trust Authority registry fixture, not only mocked trust callbacks.
2. Run Node tests and schema validation from a clean checkout.
3. Obtain an actual hosted workflow run with jobs.
4. Define external root-key pinning, historical revocation, privacy, and retention procedures.
5. Conduct independent cryptographic review.

Sprint 007 remains in progress.
A retired key's successful signature check establishes cryptographic validity only. Because the Trust Authority resolver exposes current lifecycle state rather than a historical authorization timeline, it does not by itself prove that the key held this purpose authorization at the time of signing. Reviewers must obtain a separately trusted historical authorization snapshot before making that stronger claim.
