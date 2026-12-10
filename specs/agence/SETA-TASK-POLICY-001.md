# SETA-TASK-POLICY-001 — Task Authorization Policy

**Status:** Draft policy contract (L2).
**Scope:** Deterministic authorization decision for a validated SETA Task Envelope.
**Security boundary:** This policy evaluator is not an identity provider, approval service, secrets manager, or execution adapter.

## 1. Purpose

Separate structural envelope validation from authorization. A schema-valid request is not necessarily authorized. Caller-supplied fields are claims, not trusted proof of identity or approval.

## 2. Trusted inputs

The policy evaluator receives the envelope plus trusted context supplied by the hosting service:

- Authenticated principal identifier from the identity layer.
- Granted capabilities resolved by the identity/policy layer.
- For live execution, an approval record retrieved from a trusted approval store.
- A trusted evaluation timestamp supplied by the caller/runtime for deterministic testing.

Do not trust actor principal_id, authorization.approver, approved_at, or expires_at as proof. They may be compared with trusted records but do not establish identity or approval.

## 3. Decision rules

1. Reject malformed or missing policy context.
2. The authenticated principal must match the envelope actor.
3. The principal must possess the task-type capability and every explicitly requested capability. A wildcard grant is permitted only when the identity provider explicitly issues it.
4. DENY always denies.
5. TEST_ONLY permits only simulation or test; it never permits live.
6. APPROVED in simulation or test remains non-live and is subject to identity and capability checks.
7. APPROVED in live requires a trusted approval record matching the task ID, task type, and every requested authorization scope.
8. A live approval must have decision APPROVED, a non-empty approver identifier, a valid approval timestamp, a valid expiry timestamp, and satisfy approved_at <= now < expires_at.
9. Missing, expired, mismatched, malformed, or unverifiable approval denies live execution.
10. A policy decision does not itself execute a task or authorize spending beyond the exact approved scope.

## 4. Result contract

Return a deterministic result containing:
- allowed: boolean;
- code: stable machine-readable decision code;
- mode: requested execution mode.

Do not include secret material or unnecessary personal data in decision logs.

## 5. Non-goals and future requirements

This first evaluator does not implement approval issuance, cryptographic signatures, revocation feeds, policy version negotiation, tenant isolation, idempotency storage, or adapter execution. Those require separate components and tests.

Before live deployment, add approval revocation, separation-of-duties policy where required, signed approval provenance, resource-specific scope semantics, audit persistence, and concurrency-safe authorization checks.

## 6. Required tests

- Actor mismatch denies.
- Missing capability denies.
- Explicit DENY denies.
- TEST_ONLY allows simulation/test and denies live.
- APPROVED simulation/test remains non-live.
- Live APPROVED without trusted approval denies.
- Live approval task, type, or scope mismatch denies.
- Approval before its valid-from time denies.
- Expired approval denies.
- Valid, current, matching approval allows the policy decision only.
