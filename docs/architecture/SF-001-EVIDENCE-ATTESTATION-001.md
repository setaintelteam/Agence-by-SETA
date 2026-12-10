# SF-001 Evidence Attestation 001

**Format:** `SF-001-EVIDENCE-ATTESTATION-001`  
**Version:** 1  
**Algorithm:** Ed25519  
**Status:** Implementation candidate; test execution pending.

## Purpose

Add signer-authenticated evidence of a specific SF-001 Evidence Bundle without changing the bundle's checksum format. The attestation binds the bundle format, version, SHA-256 hash, signer key ID, purpose, and caller-supplied issue time.

## API

```js
const service = createSf001EvidenceAttestationService({
  evidenceBundleService, trustAuthority, signingKey, clock
});
const attestation = await service.attest(bundle);
const result = await service.verify(bundle, attestation);
```

The evidence bundle service must report `{ status: "valid" }`. The Trust Authority must expose `resolveVerificationKey(keyId)` and `isSignerAuthorized(keyId, purpose)`. The signer must be registered, active, and authorized for `sf001.evidence.attest`.

## Signature profile

The signed bytes are UTF-8:

`SF-001-EVIDENCE-ATTESTATION-001\n` followed by canonical JSON of the exact envelope body (all fields except `signature`). Canonical JSON sorts object keys; the fixed profile uses scalar values only. The domain prefix prevents cross-protocol signature reuse.

The envelope includes strict format/version, Ed25519 algorithm, purpose, key ID, bundle format/version/hash, ISO issue time, and `caller_supplied_untrusted_clock`. The signature is canonical Base64.

## Key lifecycle

- Active + currently authorized: may create and verify attestations.
- Retired: may verify historical signatures, but cannot create new attestations or receive new authorization.
- Revoked: rejected, including historical verification under the current Trust Authority policy.
- Unknown or unauthorized: rejected.

The Trust Authority purpose authorization must be explicitly granted for `sf001.evidence.attest`; checkpoint signing authorization does not imply evidence-attestation authorization.

## Trust boundaries and limitations

- Bundle checksum verification and signature verification are distinct checks. This service verifies both before returning valid.
- A valid Ed25519 signature proves possession of the signing key for the signed bytes, not the truth of the report or honesty of its source authorities.
- Trust is only as strong as the separately governed and independently rooted Trust Authority, its root-key distribution, audit integrity, and key custody.
- The private key is injected at runtime; this module does not generate, persist, encrypt, rotate, or custody keys and does not claim HSM protection.
- Issue time is caller-supplied and untrusted; no trusted timestamp service is included.
- Revocation policy deliberately invalidates signatures from revoked keys. Historical verification after revocation would require a separately governed revocation-time and archival policy.
- No transparency log, quorum signing, external witness, or independent source-head proof is created.
- No source authority, ledger, recovery record, or continuity anchor is mutated.

## Schema and tests

- Schema: `schemas/sf-001/evidence-attestation-1.0.0.schema.json`.
- Tests: `tests/persistence/sf001-evidence-attestation.test.mjs` (nine cases authored; execution pending).

## Maturity

Implementation candidate. Clean-checkout tests, schema validation, hosted CI, independent cryptographic review, privacy policy, and external Trust Authority root verification remain required. No production activation is authorized by this module.
A retired key's successful signature check establishes cryptographic validity only. Because the Trust Authority resolver exposes current lifecycle state rather than a historical authorization timeline, it does not by itself prove that the key held this purpose authorization at the time of signing. Reviewers must obtain a separately trusted historical authorization snapshot before making that stronger claim.
