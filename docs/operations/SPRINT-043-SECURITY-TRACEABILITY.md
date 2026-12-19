# Sprint 043 — Security Requirements Traceability Matrix

**Status:** documentation and verification planning; no authorization control is implemented by this matrix.  
**Parent candidate:** Sprint 042 PR #112, exact parent `01169a2a15acc9675abed04290646f009d5da282`.  
**Sprint branch:** `sprint-043/atlas-workspace-security-operations`.

## Purpose

Make the security specification auditable by linking each future control to its authoritative requirement, a negative test obligation, required evidence, and release consequence. This matrix is a planning artifact. A listed test is not evidence that it exists or passed.

## Traceability

| ID | Requirement | Authoritative source | Required future test/evidence | Current state / release consequence |
|---|---|---|---|---|
| SEC-01 | Trusted issuer; validate signature, issuer, audience, time claims and key rotation/revocation | Workspace Security §3, §11; Identity & Authorization Trust Model | Invalid signature, wrong issuer/audience, expired/not-yet-valid token, key rotation, revoked session | Not implemented; deny privileged access |
| SEC-02 | Membership is authoritative, fresh and checked server-side for every resource | Workspace Security §3–4 | Missing, stale, suspended, conflicting membership; workspace A requesting B resource | Not implemented; no tenant-isolation claim |
| SEC-03 | Permission is scoped to principal/workspace/resource/action/environment/constraints/validity | Workspace Security §4 | Wrong resource/action/environment, expired grant, unknown action, wildcard attempt | Proposed vocabulary only; deny by default |
| SEC-04 | Policy decision is server-side and default-deny | Workspace Security §4; Threat Model | Policy unavailable, unknown decision, explicit deny, forged caller role/owner/identity flags | Not implemented; no write routes |
| SEC-05 | Request is schema-validated, canonicalized and bound to stable digest | Workspace Security §5, §7 | Unknown fields, reordered equivalent input, altered payload, canonicalization edge cases | Specification only; approval cannot authorize a changed request |
| SEC-06 | Approval is attributable, independent where required, scoped, expiring and revocable | Workspace Security §5–7 | Self-approval, expired/revoked approval, wrong resource/action/policy/digest, replay | Not implemented; R2+ remains unavailable |
| SEC-07 | Authorization, membership, policy, approval and resource revision are revalidated immediately before commit | Workspace Security §5 | Revocation/membership change between approval and commit; stale revision | Not implemented; no mutation |
| SEC-08 | Writes use optimistic revision checks and bounded idempotency | Workspace Security §5, §9 | Duplicate same digest, same key/different digest, concurrent update, retry after timeout | No write transaction or cross-process guarantee |
| SEC-09 | Unknown outcomes are reconciled before retry | Workspace Security §5, §9; Runbook recovery | Simulated timeout after commit; lost response; duplicate retry | No external side effects authorized |
| SEC-10 | Audit records are attributable, minimized, redacted and access-controlled | Workspace Security §8, §11 | Secret-canary tests; redaction in errors; unauthorized audit read; retention/restore review | No durable audit implementation; hash/JSON alone is insufficient |
| SEC-11 | Cross-workspace isolation and confused-deputy resistance | Workspace Security §10–11; Threat Model | Principal A cannot enumerate/read/mutate B; adapter cannot exceed caller scope | No multi-tenant exposure |
| SEC-12 | Recovery preserves audit/resource consistency and requires explicit destination confirmation | Workspace Security §9, §11; ATLAS recovery architecture | Restore/backup consistency, destination mismatch, corrupt backup, rollback failure | Separate recovery qualification required |
| SEC-13 | Human review and explicit release decision precede hosted exposure | Workspace Security §11; Runbook | Signed review record, residual-risk acceptance, release authorization record | Not authorized; PR stays draft |

## Evidence protocol

For each implemented control, the future implementation record must contain:

1. Requirement ID and code/test paths.
2. Exact source commit SHA.
3. Exact command or workflow name and run URL.
4. Runtime and platform matrix, including skipped cells.
5. Observed counts and exit conclusion, not an inferred pass.
6. Negative-case evidence and failure behavior.
7. Reviewer and approval reference where required.
8. Remaining limitations and explicit release consequence.

A passing unit test does not establish a complete security control. Hosted CI does not replace independent security review or manual platform acceptance.

## Immediate engineering sequence

1. Preserve the current read-only ATLAS API and confirm its route set with regression tests.
2. Convert the matrix into test fixtures only after an independently reviewed identity/policy interface is selected.
3. Keep authentication, membership, authorization, approval and audit as separate interfaces; do not build a mock caller-controlled identity shortcut.
4. Add tests before any write route. Until the full applicable gates pass, keep mutation capabilities absent.
5. Record iPad/Safari UI acceptance separately from server-side authorization evidence.

## Non-goals and safety

No identity provider, credentials, real user accounts, write API, database, external provider access, task dispatch, deployment, paid service, or production control is introduced. Any later peptide/biomedical simulation work remains computational and non-clinical; this security work provides no biomedical safety or efficacy evidence.
