# SF-001 Independent Trust Verification 001

**Format:** `SF-001-INDEPENDENT-TRUST-REPORT-001` v1  
**Status:** Development implementation; qualification and independent review pending.

## Purpose

Allow an independent reviewer to replay a portable SF-001 Trust Authority registry export without trusting the registry service's own `verify()` result. The reviewer supplies a root pin descriptor and a fingerprint obtained independently, then verifies every registry event directly with the pinned Ed25519 root key.

## Verification sequence

1. Validate the root pin and compare its SPKI SHA-256 fingerprint to the separately obtained expected fingerprint.
2. Require the registry event list and replay it in strict one-based sequence order.
3. Validate exact event shapes, event identifiers, lifecycle transitions, previous-hash links, record hashes, and root signatures.
4. Reconstruct signer public keys, lifecycle status, and currently authorized purposes.
5. If a separately retained checkpoint is supplied, compare its sequence/head against the corresponding point in the export.
6. Emit a read-only report containing root identity, registry head, signer state, checkpoint status, and explicit limitations.

## Rollback and completeness

A hash chain alone cannot detect truncation if the attacker removes a valid suffix. The optional checkpoint detects rollback before its pinned sequence when the checkpoint itself is independently retained. It cannot prove that no newer records exist beyond the checkpoint, and it cannot establish that the supplied export is the latest. A checkpoint distributed with the same untrusted export is not independent evidence.

The checkpoint format is intentionally minimal: format, version, sequence, and head hash. Operational custody, signer identity, checkpoint signing, retention, and retrieval are outside this implementation and must be specified before production use.

## Root pinning

The verifier requires both the pin descriptor and an expected fingerprint obtained out-of-band. The pin's own fingerprint field is not sufficient. Root rotation is not automated; a new root requires an independently authenticated transition or a fresh pin ceremony.

## Scope and limits

- Read-only; no Trust Authority writes, key lifecycle changes, or recovery actions.
- No private key material is accepted.
- Registry timestamps are syntactically checked but not trusted.
- A valid chain establishes consistency with the pinned root, not the truthfulness of root-authorized events.
- No quorum, HSM, transparency log, external witness, immutable storage, or distributed consensus is implemented.
- This module does not yet prove historical signer authorization at the precise time of a past attestation; the report exposes current reconstructed authorization state only.

## Qualification

Tests use the actual Trust Authority implementation with generated ephemeral Ed25519 keys and an in-memory append-only store. Test execution, full repository validation, hosted CI, and independent cryptographic review remain separate acceptance gates.
