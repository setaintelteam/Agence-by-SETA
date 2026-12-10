# SF-001 Trust Root Pin 001

**Format:** `SF-001-TRUST-ROOT-PIN-001` v1  
**Status:** Development specification and implementation; independent review pending.

## Purpose

Provide a portable description of the SF-001 Trust Authority Ed25519 root public key, including its key identifier and SHA-256 fingerprint over DER-encoded SubjectPublicKeyInfo (SPKI). An independent verifier compares the calculated fingerprint with a value obtained through a separate authenticated channel.

## Contract

- `createSf001TrustRootPin({ authorityKeyId, publicKey, pinnedAt })` creates a descriptor containing the SPKI PEM public key, algorithm, key ID, fingerprint, and an explicitly untrusted caller-supplied pin time.
- `verifySf001TrustRootPin({ pin, expectedFingerprint })` checks the descriptor structure, Ed25519 key type, internal fingerprint consistency, and equality to the independently supplied fingerprint.
- The expected fingerprint must be acquired out-of-band: for example, through a verified in-person exchange, a separately authenticated organizational directory, or a previously trusted offline record.
- The verifier returns the calculated fingerprint to support human comparison and audit recording.

## Trust boundary

A pin file and the public key inside it cannot authenticate themselves. If an attacker can replace both the descriptor and the expected fingerprint source, this mechanism provides no protection. A fingerprint copied from the same untrusted download is not independent.

The pin only establishes the identity of a public key relative to an independently trusted fingerprint. It does not by itself verify Trust Authority audit history, prove root-key custody, establish signer authorization, provide a trusted timestamp, or prove that audit records are complete.

The consuming Trust Authority verifier must be configured to verify every registry signature using the exact public key represented by the successfully pinned descriptor. Root rotation requires a separately authenticated transition or a new independent pin; this version does not define automated root rotation.

## Operational handling

- Distribute the descriptor and expected fingerprint through separate channels.
- Record who performed the comparison, when, and by what procedure in an independently retained review record.
- Protect the expected fingerprint from modification alongside the descriptor.
- Treat `pinned_at` as untrusted metadata, not proof of when the key was pinned.
- Do not publish root private keys. This module accepts public keys only.
- No HSM, key ceremony, transparency log, quorum, immutable archive, or production key management is implemented.

## Qualification

The Node tests cover successful pin comparison, external fingerprint mismatch, modified key material, rejection of non-Ed25519 keys, and integration with a real in-memory Trust Authority registry. They are authored test cases; execution status must be reported separately.
