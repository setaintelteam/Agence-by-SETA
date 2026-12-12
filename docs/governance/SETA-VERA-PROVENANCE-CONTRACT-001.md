# SETA VERA Provenance and Preservation Contract 001

**Status:** L2 interface proposal; no live SETA VERA ledger integration is claimed.  
**Priority:** Sprint 004 S4-G.

## Purpose

Define the evidence that should accompany each Agence book release so future SETA VERA services can attest to publication history, provenance and preservation without confusing a Git commit with a ledger transaction.

## Release evidence bundle

Each release bundle should include:
- book ID and semantic version;
- canonical package digest and digest algorithm;
- source repository and immutable commit reference;
- build toolchain and dependency lock references;
- signer identity/key identifier and detached signature;
- validation, test and security-review report references;
- release timestamp and prior-version reference;
- package format version and locale/source relationships;
- retention class and preservation copies/locations;
- optional SETA VERA receipt identifier after a real ledger receipt exists.

## Proposed interface

- prepareRelease(packageReference, buildEvidence)
- verifyReleaseBundle(bundle, trustPolicy)
- submitAttestation(bundleDigest, signerIdentity, authorizationContext)
- resolveReceipt(receiptId)
- verifyReceipt(receipt, trustedVerifierSet)
- recordRevocation(targetDigestOrKey, reason, authorityEvidence)
- exportPreservationPackage(releaseReference, formatVersion)
- verifyRestoredPackage(packageBytes, expectedDigest)

These are proposed interface names, not implemented API functions.

## Authority and trust decisions required

Before ledger integration, specify:
1. Who may publish, attest, revoke and correct records?
2. What constitutes SETA VERA authority and independent verification?
3. Is the ledger centralized, federated, replicated or another model?
4. How are signing keys generated, protected, rotated, recovered and revoked?
5. What consensus/attestation threshold applies, if any?
6. How are mistaken, superseded or legally restricted records represented without silently rewriting history?
7. What data must never be placed on an immutable ledger?
8. How are privacy, retention and deletion obligations handled?
9. How are receipts independently verified during offline recovery?

## Preservation package

The export should contain source text, manifest, schemas, dependencies, test vectors, digest list, detached signature, provenance statements, locale mappings and a human-readable index. Avoid storing API secrets, personal records or unnecessary model weights. Include a format specification and independent restore verifier.

Physical ARK media is a separate engineering deliverable. A package file, crystal-chip concept or tablet design is not evidence of durable physical storage until materials, interfaces, environmental tolerances, manufacturing process and read-back qualification are demonstrated.

## Integrity and authenticity

A digest detects content change only when compared with a trusted digest. A signature can authenticate a signer only when the signing key and its authority are trusted. A ledger receipt can provide an auditable attestation only when ledger governance and verifier rules are defined. These claims must remain distinct.

## Acceptance tests

- release bundle has a deterministic package digest;
- signature verification fails on altered content;
- revoked/unknown keys are rejected according to policy;
- receipt verification is independent of the writer;
- offline export and restore preserve bytes and verify digest;
- revocation/correction semantics preserve history;
- no secret or sensitive personal data appears in the public provenance bundle;
- no SETA VERA integration claim is made until an actual receipt is verified.
