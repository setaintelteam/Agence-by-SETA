# Sprint 004 — Identity and Authorization Contracts

**Status:** Initial interfaces implemented; no identity provider or approval service is configured.

## Identity boundary

`src/identity/boundary.mjs` accepts an opaque credential and delegates cryptographic verification to an injected trusted verifier. The verifier must validate signature, issuer, audience, key rotation, and revocation status. The boundary independently checks required claims, configured issuer/audience, subject/token identifiers, time validity, and revocation result before returning a normalized principal.

This is an interface and test harness, not a credential verifier or identity provider. No credentials are stored or logged.

## Authorization boundary

`src/policy/authorize.mjs` evaluates a request only when supplied a principal and approval marked verified by their respective trusted boundaries. It binds approval to the exact principal, task, action, resource, expiry, revocation state, and requested capability. Only test and simulation modes are accepted.

The approval object is not cryptographically verified by this module. A future trusted approval verifier must establish its provenance and integrity before setting `verified: true`.

## Verification

Run `npm test` with Node.js 20 or later. Tests cover unverified and malformed identity, issuer/audience mismatch, future/expired/revoked credentials, verifier failure, exact approval binding, scope, expiry, revocation, and live-mode rejection.

## Limitations

- No identity provider, key management, token issuance, or revocation service is implemented.
- No approval signing or approval service is implemented.
- The dispatcher now requires an injected identity boundary and approval verifier. It rejects caller-supplied identity IDs as authentication. No cryptographic verifier or approval service is bundled, so integrations must supply and independently validate those trust boundaries.
- No production authentication or authorization claim is made.
