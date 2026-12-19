# ATLAS Workspace Security & Controlled Operations 001

**Status:** requirements and architecture baseline (L2); not an implemented authorization service.
**Version:** 1.0.0
**Parent:** ATLAS Read-only Project Service 001; Identity and Authorization Trust Model 001; Agence Threat Model 001.

## 1. Purpose

Define the trust, authorization, change-control, and audit requirements that must exist before ATLAS supports multi-user project mutation or consequential operations. This specification deliberately preserves the current read-only project API. It does not add write endpoints, user accounts, an identity provider, hosted multi-tenancy, or live execution.

## 2. Current implementation boundary

The current ATLAS project service is a local, process-local reference registry. Its owner field is descriptive metadata, not a verified identity. The service is not a tenant-isolation boundary. Existing browser requests are read-only GET operations. Local persistence and backup/recovery remain single-process/single-writer development capabilities.

Until all release gates in this document are satisfied:
- project creation, editing, transfer, archive, deletion, repository mutation, build, deployment, external dispatch, and agent execution remain unavailable through ATLAS;
- a caller-provided owner, workspace, role, membership, or `identity_verified` field must never be treated as proof;
- test and simulation modes cannot authorize live effects;
- unknown or unverifiable identity, resource, action, policy, or approval evidence is denied.

## 3. Security principals and workspace model

A future principal record is a reference to an identity established by a configured trusted issuer. It is not a free-form display name.

A workspace must have:
- immutable internal workspace ID;
- stable organization/tenant reference where applicable;
- authoritative owner reference;
- membership source and membership freshness;
- lifecycle state (active, suspended, archived);
- policy version;
- created/updated timestamps and provenance.

A project must bind to one canonical workspace ID and an authoritative owner principal reference. Display labels are presentation only. Workspace membership must be checked server-side for every request; hiding UI controls is not authorization.

### Trust rules

1. Authentication proves control of an accepted credential, not membership or permission.
2. Membership is obtained from an authoritative source, not caller payload.
3. A permission is a scoped grant, not a role-name shortcut.
4. A policy decision is made server-side using current identity, membership, resource, action, environment, and risk.
5. Human approval is attributable, scoped, time-bounded, revocable, and necessary only where policy requires it.
6. Every authorization check fails closed when required evidence is missing, stale, malformed, conflicting, or unavailable.

## 4. Permission model

Represent a grant as the tuple:

`(principal, workspace, resource, action, environment, constraints, validity)`

Minimum action vocabulary:
- `workspace.read`
- `project.read`
- `project.create`
- `project.update`
- `project.transfer`
- `project.archive`
- `project.delete`
- `project.export`
- `project.restore`
- `operation.request`
- `operation.approve`
- `operation.execute`

This vocabulary is proposed, not an approved production capability registry. Each action must be mapped to an explicit policy rule before implementation. No wildcard grant is implied. A workspace administrator role, if later introduced, must still be constrained by resource, environment, risk, and explicit deny rules.

### Default policy

- No grant: deny.
- Unknown action/resource: deny.
- Suspended workspace or principal: deny.
- Membership cannot be freshly verified: deny privileged actions.
- Policy service unavailable: deny.
- Expired or revoked grant: deny.
- TEST_ONLY approval: deny live operation.
- Client-side-only authorization: deny.
- A project owner metadata field alone: deny.

## 5. Controlled project change lifecycle

Every future mutation must follow this lifecycle:

1. **Draft** — caller proposes a change; no state mutation.
2. **Canonicalize** — validate schema, normalize identifiers, reject unknown fields, calculate a stable request digest.
3. **Authorize** — verify principal, workspace membership, action, resource, environment, constraints, and current policy version.
4. **Risk classify** — classify impact and reversibility.
5. **Approval required?** — evaluate policy; high-impact actions require a separate authorized approver.
6. **Approve or reject** — approval binds to exact digest, resource, action, workspace, policy version, expiry, and approver.
7. **Revalidate** — immediately before commit, recheck identity/session, membership, policy, approval, resource revision, and request digest.
8. **Commit** — perform one bounded mutation with optimistic revision check and idempotency key.
9. **Audit** — append an attributable event with outcome and correlation ID.
10. **Reconcile** — if outcome is ambiguous, inspect authoritative state before retry; never blindly repeat.

A mutation must not accept a changed payload under an earlier approval. A stale revision must produce a conflict and require a new review. Approval does not bypass authorization.

## 6. Risk tiers and approval policy

| Tier | Examples | Minimum control |
|---|---|---|
| R0 — read | List or inspect a project | Authenticated principal and workspace read grant |
| R1 — reversible metadata | Edit description, tags, display metadata | Scoped update grant, revision check, audit event |
| R2 — ownership/access | Transfer project, change membership or access policy | Fresh membership check, independent approver, exact-scope approval, audit |
| R3 — destructive/recovery | Delete, archive, restore, overwrite | Strong authentication, independent approval, verified backup/recovery plan, explicit confirmation, audit |
| R4 — external side effect | Repository write, build, deploy, provider call, agent dispatch | Separate operation capability, least-privilege adapter, environment gate, approval where required, idempotency, outcome reconciliation; disabled until independently released |

Tier is the maximum required control, not a promise that the action is implemented. Policy may raise a tier. It may not lower the controls required by this baseline without a reviewed decision record.

## 7. Approval record contract

An approval record must include:
- approval ID and schema version;
- approver principal reference from a trusted identity source;
- target workspace and resource IDs;
- exact action and environment;
- canonical request digest;
- policy version and risk tier;
- decision (approved/rejected);
- rationale or reason code;
- creation and expiry timestamps;
- revocation state and actor/time;
- correlation and evidence references.

Approver and requester must be distinct for R2 and above unless an independently reviewed exception explicitly says otherwise. Approvals are single-purpose and non-transferable. Expiry, revocation, changed payload, changed resource revision, or policy change invalidates the approval.

## 8. Audit and provenance

Future audit events should include:
- event ID, schema version, event type, timestamp;
- actor principal reference and authentication context reference;
- workspace, project/resource, and prior/new revision;
- action, decision, reason code, risk tier;
- policy version and approval reference;
- request digest, idempotency key reference, correlation ID;
- outcome state and reconciliation reference.

Do not log passwords, access tokens, private keys, raw session cookies, or unnecessary personal data. Payloads should be minimized; sensitive fields should be redacted before logs. Audit integrity, retention, access control, append-only semantics, and backup must be separately qualified. A JSON file or hash alone does not establish immutability or non-repudiation.

## 9. Concurrency and idempotency

Before enabling writes, the service must define:
- optimistic resource revision checks;
- unique idempotency scope and retention;
- atomic claim/commit behavior;
- conflict and duplicate-request responses;
- timeout and unknown-outcome reconciliation;
- serialization of approval revocation against dispatch;
- backup/restore interactions with audit history.

Current local JSON persistence is not a multi-process transaction engine. Do not claim cross-process safety, tenant isolation, or durable audit semantics.

## 10. Threat and abuse-case acceptance

| Case | Required expected result |
|---|---|
| Caller submits `role=admin` or `identity_verified=true` | Ignore claim; deny without trusted identity and grant |
| Project owner field names caller | No authorization effect |
| User from workspace A requests project in B | Deny; no metadata leakage |
| Membership source is stale/unavailable | Deny privileged request |
| Approval digest differs from submitted payload | Deny |
| Approval expired or revoked | Deny |
| Resource revision changed after review | Conflict; require fresh review |
| Same idempotency key with different digest | Reject conflict |
| Retry after ambiguous write outcome | Reconcile; do not repeat blindly |
| Actor attempts own R2+ approval | Deny unless approved exception exists |
| Secret appears in error payload | Redact; secret-canary test must pass |
| Unknown action or adapter operation | Deny |

## 11. Release gates

No multi-user write API or hosted beta exposure until all applicable gates are evidenced:

- [ ] Trusted issuer selected and independently configured.
- [ ] Token signature, issuer, audience, expiry, not-before, key rotation, revocation/session invalidation tested.
- [ ] Authoritative workspace membership and suspension checks implemented.
- [ ] Server-side scoped policy evaluation and default-deny tests pass.
- [ ] Approval workflow binds exact digest/resource/action/environment and supports expiry/revocation.
- [ ] Independent approver separation enforced for R2+.
- [ ] Write API schema, revision conflicts, idempotency and reconciliation tested.
- [ ] Audit event schema, redaction, access policy, retention and integrity design reviewed.
- [ ] Cross-workspace isolation and confused-deputy tests pass.
- [ ] Persistence, backup/restore, concurrency and recovery are independently qualified.
- [ ] Threat model updated and residual risks explicitly accepted by an authorized human.
- [ ] Manual iPad/Safari Console acceptance completed.
- [ ] Separate release decision authorizes any production exposure.

## 12. Explicit non-goals

This baseline does not create an identity provider, account system, billing system, tenant boundary, authorization middleware, approval UI, write API, signed audit ledger, immutable storage, repository integration, agent execution, deployment service, or production security certification.

**Maturity statement:** requirements are documented. The current ATLAS service remains read-only and process-local. No security control is considered implemented solely because it is specified here.
