# Agence Threat Model 001

**Status:** L2 design baseline; not a completed security assessment.
**Scope:** Task intake, identity, authorization, approval, orchestration, provider adapters, persistence, and audit boundaries.
**Security posture:** Deny by default. Simulation/test are not evidence of live authorization.

## 1. Assets to protect

- Identity credentials, signing keys, API tokens, and connector secrets.
- Membership and organization status, personal data, and authorization records.
- Task envelopes, payloads, approvals, idempotency keys, and execution results.
- Provider credentials and downstream resources.
- SF-001 event history, audit evidence, backups, and recovery material.
- Integrity of operation/capability registries, adapter manifests, schemas, and policy versions.

## 2. Trust boundaries

| Boundary | Untrusted input | Required control |
|---|---|---|
| Client → task intake | Caller identity claims, payload, requested mode | Authenticate independently; validate schema; reject caller-supplied trust booleans |
| Identity issuer → Agence | Tokens and claims | Verify signature, issuer, audience, expiry, not-before, key rotation, and revocation status |
| Intake → policy engine | Task type, resource, capability request | Canonical allowlists; policy version pinning; default-deny evaluation |
| Approver → approval service | Approval action and scope | Resolve approver identity; bind approval to exact task digest/resource/scope; expiry and revocation |
| Orchestrator → adapter | Invocation and delegated authority | Narrow scoped capability token; mode enforcement; idempotency and deadline checks |
| Adapter → provider | Provider credentials and request | Least privilege; operation allowlist; output normalization; secret isolation |
| Runtime → SF-001 | Events, state transitions, evidence | Transactional integrity, append-only audit semantics, access control, backup/restore qualification |
| Runtime → logs/telemetry | Errors, traces, payload fragments | Redaction, data minimization, access controls, retention limits |

## 3. Threat register

| ID | Threat | Impact | Required mitigations | Verification evidence |
|---|---|---|---|---|
| T-01 | Forged principal or membership claim | Unauthorized access | Ignore caller assertions; verify issuer-signed identity and authoritative membership | Forged claim is denied |
| T-02 | Wrong issuer/audience or expired credential | Account impersonation | Strict token validation and key trust configuration | Negative issuer/audience/expiry tests |
| T-03 | Approval replay on another task | Unauthorized side effect | Bind approval to canonical task digest, resource, action, expiry, nonce | Modified-payload replay is denied |
| T-04 | Scope substitution after approval | Privilege escalation | Re-evaluate scope at dispatch; immutable approval snapshot | Resource/action substitution test |
| T-05 | Duplicate dispatch after retry/timeout | Duplicate side effect | Durable idempotency key, atomic claim, outcome reconciliation | Concurrent duplicate test |
| T-06 | Confused deputy in adapter | Cross-tenant/resource access | Delegated least-privilege scope; no provider-wide credential bypass | Cross-resource adapter test |
| T-07 | Registry or adapter manifest tampering | Malicious operation mapping | Versioned allowlist, provenance/signature, review, rollback | Tampered manifest rejected |
| T-08 | Secret or personal-data leakage in logs | Credential compromise/privacy harm | Structured allowlisted logs, redaction, access and retention policy | Canary secret absent from logs |
| T-09 | Approval revocation race | Action proceeds after revocation | Recheck approval immediately before side effect; serialize/reconcile dispatch | Revoke-before-dispatch race test |
| T-10 | Resource exhaustion via payload/concurrency | Service outage/cost spike | Payload limits, bounded queues, deadlines, quotas, backpressure | Oversize and concurrency-limit tests |
| T-11 | Malformed or ambiguous provider outcome | Duplicate or untracked action | Normalize accepted/queued/executed/confirmed; reconcile OUTCOME_UNKNOWN | Ambiguous timeout reconciliation |
| T-12 | Persistence loss or rollback | Lost or forged audit history | Qualified durable backend, backups, integrity checks, recovery drills | Restore and consistency report |

## 4. Abuse cases and mandatory decisions

1. A caller sets identity_verified=true, role=admin, or member=true. These fields are not proof and must not affect policy.
2. A caller changes mode=test to mode=live after approval. The policy engine must reject the changed digest/mode.
3. An approval is copied to another task with the same task type. Exact task/action/resource binding must prevent reuse.
4. A provider returns HTTP 200 while downstream execution remains queued. The task state must not be recorded as externally confirmed.
5. A retry follows a network timeout after a possible write. The adapter must reconcile by idempotency key before another write.
6. A connector credential has wider privileges than the task grant. The adapter must enforce the narrower task grant and must not expose broad credentials to caller-controlled payloads.
7. A task requests a huge payload, excessive fan-out, or unbounded retries. Intake and orchestration must enforce explicit limits.

## 5. Security invariants

- Missing, invalid, stale, conflicting, or unverifiable trust evidence fails closed.
- TEST_ONLY and simulation cannot be upgraded to live by payload mutation.
- Approval is necessary only where policy says so and is never sufficient by itself.
- Every live side effect requires current identity, current policy evaluation, exact scope, and adapter mode support.
- A task cannot widen its own capabilities, quotas, resource scope, or deadline.
- Unknown adapter operations and unknown registry entries are rejected.
- Secrets never appear in task envelopes, fixtures, source control, or ordinary logs.
- Ambiguous external outcomes are reconciled before retry.
- No durability or audit immutability claim is made before backend qualification.

## 6. Risk acceptance and residual risk

No risk is accepted by this document. Each residual risk requires an identified owner, impact, likelihood, compensating controls, expiry/review date, and explicit approval. Live execution remains blocked until identity, policy, approval, adapter, and persistence controls are implemented and independently verified.

## 7. Verification backlog

- [ ] Unit tests for forged, expired, wrong-issuer, and wrong-audience identity evidence.
- [ ] Approval digest, scope substitution, expiry, revocation, and replay tests.
- [ ] Idempotency and concurrent dispatch tests.
- [ ] Adapter confused-deputy and operation allowlist tests.
- [ ] Secret-redaction tests across error and trace paths.
- [ ] Payload size, fan-out, rate, and deadline enforcement tests.
- [ ] Persistence integrity, backup, restore, and recovery tests.
- [ ] Independent review of threat coverage and risk disposition.

## 8. Limitations

This is a design-time threat model. It does not prove deployed controls, select an identity provider, certify adapters, qualify SF-001, or authorize production execution.