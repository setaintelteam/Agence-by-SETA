# Identity and Authorization Trust Model 001

**Status:** Requirements baseline (L2); no identity provider or production authorization service is selected or claimed.

## Purpose

Define the evidence required before Agence can trust a principal, evaluate a permission, accept an approval, or authorize an operation with external side effects.

## Trust categories

| Category | Meaning | May authorize live actions? |
|---|---|---|
| Untrusted claim | Caller-provided name, ID, role, boolean, or membership assertion | No |
| Authenticated principal | Credential validated against a configured trusted issuer | Not by itself |
| Verified membership | Membership checked against an authoritative, current source | Only within policy scope |
| Policy decision | Server-side evaluation of identity, membership, capabilities, resource, mode, and risk | Only with all required controls |
| Human approval | Attributable approval from an authorized approver, scoped and unexpired | Only as one required input to policy |

## Principal requirements

A future trusted identity integration must validate:
- issuer and audience against configured allowlists;
- cryptographic signature using trusted keys;
- token expiry and not-before constraints;
- subject/principal identifier and principal type;
- revocation or session invalidation where supported;
- authentication strength and relevant assurance context;
- organization/member status from an authoritative source where required.

Never accept `identity_verified=true`, a role string, or a claimed membership number as proof by itself.

## Authorization decision inputs

A policy evaluation must use trusted, current values for:
- authenticated principal;
- membership/organization status where relevant;
- requested task type and adapter operation;
- target resource and resource owner;
- required capability and granted capability;
- execution mode;
- task risk classification and bounded resource limits;
- approval requirement and approval evidence;
- policy version and evaluation time.

## Scope model

Every grant must be bounded by:
- principal;
- action or capability;
- resource or resource class;
- environment and execution mode;
- validity interval;
- constraints such as quantity, rate, or maximum cost.

A broad role must not silently imply access to every resource or operation.

## Human approval record

Where approval is required, record:
- approval identifier;
- approver principal resolved from a trusted identity source;
- exact task/action/resource scope;
- decision and rationale;
- created and expiry timestamps;
- policy version;
- evidence reference;
- revocation state and revocation actor/time.

Approval must be rechecked immediately before a consequential side effect. Approval is not transferable to a different task payload or resource unless policy explicitly allows it.

## Default-deny behavior

- Missing, stale, malformed, unverifiable, or conflicting identity evidence => deny.
- Unknown task type, adapter, capability, or resource => deny.
- Missing or expired approval when required => deny or require approval.
- Test-only authorization => never live permission.
- Adapter mode mismatch => deny.
- Policy evaluation failure => fail closed.

## Threat scenarios to test

1. Forged principal ID or membership claim.
2. Expired, revoked, wrong-issuer, or wrong-audience credential.
3. Replay of a previously approved request.
4. Scope substitution after approval.
5. Duplicate execution after timeout/retry.
6. Privilege escalation through task-type or adapter mapping.
7. Confused-deputy behavior where an adapter uses broader credentials than the caller's grant.
8. Leakage of secrets or personal data into logs.
9. Race between approval revocation and task dispatch.
10. Malicious or malformed payload attempting resource exhaustion.

## Audit requirements

Record policy version, trusted principal reference, task ID, action, resource, mode, decision, reason code, approval evidence reference, timestamp, and correlation ID. Do not log raw credentials, access tokens, or unnecessary personal data.

## Explicit non-goals

This document does not select an identity provider, create user accounts, verify the user's membership, or grant anyone authority. Those require separate implementation and evidence.


## Sprint 006 implementation boundary

The current JavaScript capability evaluator is a pure policy function over pre-resolved evidence. It checks the supplied principal status, evidence-status marker, issuer allowlist, grant scope, mode, and validity interval. It does not validate a credential, signature, audience, key rotation, revocation endpoint, or membership source.

The fields supplied to this function are trustworthy only if the caller obtained them from an independently authenticated and authoritative trust boundary. A caller-controlled role or boolean such as identity_verified=true is not evidence. Do not expose this evaluator directly as a network endpoint that accepts caller-constructed principal and grant objects. The caller must resolve and normalize evidence before invoking it.

Current implementation status:
- Pure policy evaluation: source exists; tests are committed, hosted execution remains blocked.
- Credential authentication and signature verification: not implemented.
- Authoritative membership and revocation lookup: not implemented.
- Approval signature and exact-request binding: not implemented.
- Execution authorization or dispatch: intentionally absent.
