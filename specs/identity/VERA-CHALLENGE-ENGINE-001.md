# VERA Challenge Engine — 001

**Status:** Test-only reference implementation.  
**Implementation:** `src/identity/vera-challenge-store.mjs`  
**Tests:** `tests/identity/vera-challenge-store.test.mjs`

## Implemented behavior

- Uses Node.js `crypto.randomBytes(32)` for a 256-bit challenge and `randomUUID()` for the challenge identifier.
- Binds each challenge to a configured HTTPS origin, relying-party ID, purpose, issue time, and expiry.
- Enforces a bounded challenge lifetime.
- Consumes a challenge before response validation so failed attempts cannot retry the same nonce.
- Rejects unknown/replayed, expired, malformed, mismatched challenge, origin, RP ID, and purpose responses.
- Allows an injected clock for deterministic expiry tests.

## Explicit limitations

This is an in-memory, single-process reference engine. Pending challenges disappear on restart and are not coordinated across workers or regions. It does not implement WebAuthn ceremony parsing, authenticator-data validation, signature verification, attestation policy, session issuance, rate limiting, or persistent audit storage. A successful `consume` result means only that the synthetic envelope matched; it is not proof of user identity or possession of a credential.

## Production gates

Before any real authentication use: adopt a maintained WebAuthn server library; implement durable atomic single-use storage; validate exact origin/RP ID and authenticator policy; add rate limits, abuse monitoring, privacy-reviewed audit events, key/credential lifecycle controls, independent security review, and conformance tests. No live provider integration or real credential collection is included in this sprint.
