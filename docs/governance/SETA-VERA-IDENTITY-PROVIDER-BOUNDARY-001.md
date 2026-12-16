# SETA VERA Identity Provider Boundary 001

**Status:** Sprint 026 interface proposal; no live SETA VERA identity provider is connected.  
**Version:** 0.1.0-draft

## 1. Purpose

Define the trusted identity boundary between Agence policy evaluation and a future SETA VERA identity authority. VERA is not assumed to be a deployed identity provider, key vault, authentication service, or ledger merely because this contract is named for it.

The existing trust requirements remain in `IDENTITY-AUTHORIZATION-TRUST-MODEL-001.md`. This document defines the adapter seam needed to implement them.

## 2. Provider interface

A future provider adapter may expose:
- `resolveCredential(assertion, expectedAudience)`: validate an assertion against configured issuer/audience and trusted key material; return a normalized principal or typed denial. Raw assertions must not be logged or persisted.
- `getPrincipal(principalRef)`: resolve current principal status, issuer, subject, assurance context, and evidence reference.
- `getMembership(principalRef, organizationRef)`: retrieve current membership from an authoritative source when policy requires it.
- `getGrantSet(principalRef, operationRef, resourceRef, mode)`: return scoped, time-bounded grants and explicit denies from an authoritative source.
- `getRevocationStatus(evidenceRef)`: return current revocation/session status where the issuer supports it.
- `verifyApproval(approvalRef, requestDigest, requiredScope)`: validate approver authority, exact payload digest, scope, expiry, and revocation.
- `health()`: report provider availability without treating availability as trust evidence.

All methods return typed outcomes such as verified, denied, not-found, stale, revoked, unavailable, or malformed. Provider outage is not an implicit allow.

## 3. Principal normalization

Normalized principal evidence must bind:
- issuer;
- stable subject identifier;
- principal type;
- audience;
- issued-at, not-before, and expiry;
- authentication assurance context;
- evidence reference;
- verification time;
- revocation/session state where available.

A display name, user-supplied ID, role label, email address, membership claim, or boolean flag is not proof of identity.

## 4. Policy evaluation sequence

1. Resolve and cryptographically verify the presented credential using a configured trusted issuer and audience.
2. Check expiry, not-before, key status, and revocation/session invalidation.
3. Resolve current principal and organization membership where required.
4. Resolve the requested operation, resource, mode, and required capabilities from the trusted registry.
5. Resolve grants and explicit denies from an authoritative source.
6. Verify human approval against exact request digest, scope, expiry, and revocation when required.
7. Pass only normalized trusted evidence to the pure policy evaluator.
8. Record the decision and policy version.
9. Recheck authorization immediately before any consequential side effect.

Any missing, malformed, stale, conflicting, unavailable, or unverifiable evidence fails closed.

## 5. Key and credential lifecycle

A production design must specify issuer key discovery and pinning policy, rotation overlap, emergency revocation, compromised-key response, token lifetime, audience separation, clock-skew bounds, session invalidation, recovery, and operator accountability.

Private keys must not be stored in repository files, prompts, test fixtures, or application logs. Use established cryptographic protocols and vetted libraries; do not invent a proprietary encryption scheme or claim unhackability.

## 6. Conformance and negative tests

A provider adapter must prove:
- wrong issuer rejected;
- wrong audience rejected;
- invalid signature rejected;
- expired and not-yet-valid credentials rejected;
- revoked key/session rejected;
- stale or unavailable membership denied when membership is required;
- unknown operation/resource denied;
- explicit deny overrides allow;
- expired/revoked grant denied;
- approval payload digest substitution denied;
- provider outage does not fall back to allow;
- secrets and raw assertions are redacted from logs.

Use synthetic keys and identities in tests. Do not create real accounts or accept real credentials as part of Sprint 026.

## 7. Current status and integration gate

The repository currently has a pure evaluator in `src/authorization/evaluate-capabilities.mjs` and semantic decision-record validation in `src/authorization/validate-decision-record.mjs`. These functions operate on already-resolved evidence and do not authenticate a principal, verify signatures, fetch grants, or provide revocation feeds.

The decision-record schema keeps `execution_authorized=false` and forces live mode to deny. No VERA provider adapter, live identity authority, credential vault, production grant service, or side-effect authorization is implemented by this contract.

Integration requires a selected authority, threat model, key custody plan, privacy review, conformance tests, independent security review, and explicit human approval.
