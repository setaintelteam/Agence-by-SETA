# VERA Authentication Challenge Envelope — 001

**Status:** Interface draft; test-only.  
**Purpose:** Define the minimum fields for a fresh challenge and its response without implementing a cryptographic protocol in this document.

## Challenge

A server-generated challenge contains:
- `protocol_version`: fixed supported protocol version.
- `challenge_id`: unique, unpredictable identifier.
- `challenge`: cryptographically random nonce with at least 128 bits of entropy.
- `issued_at` and `expires_at`: UTC timestamps; short validity window.
- `rp_id` and `origin`: exact relying-party binding.
- `account_ref`: opaque internal reference when account is already identified.
- `purpose`: narrowly scoped authentication purpose.
- `allowed_credential_ids`: optional server-side allowlist.

## Response

The client response references the challenge and credential and contains the authenticator assertion required by the selected, reviewed protocol. The server must validate the signature, challenge equality, origin, RP ID, expiry, single-use status, credential status, and required user-verification policy.

## Required invariants

1. Generate nonces with an operating-system CSPRNG through a maintained platform/library API.
2. Store challenge state server-side or use a rigorously reviewed authenticated state design.
3. Consume a challenge exactly once, including on concurrent requests.
4. Bind every challenge to purpose, origin, RP ID, and expiry.
5. Reject unknown protocol versions and downgrade attempts.
6. Do not log challenge secrets, assertion payloads, session tokens, or private data.
7. Do not implement WebAuthn signature parsing or verification from scratch.
8. Use a maintained WebAuthn server library and its conformance guidance for any future implementation.

This envelope is a requirements contract, not a wire-compatible standard and not a production-ready authentication implementation.
