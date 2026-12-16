# Agence Agent Orchestration Contract 001

**Status:** Sprint 026 interface proposal; no deployed agent orchestrator is claimed.  
**Version:** 0.1.0-draft

## 1. Separation of responsibilities

- **Human owner:** defines objective, scope, risk tier, budget and approval.
- **Orchestrator:** decomposes work, assigns declared roles, tracks dependencies and enforces budgets.
- **Agent/model adapter:** proposes work products within its declared capability set; model output is untrusted data.
- **Tool gateway:** checks every requested tool against server-side allowlists and policy.
- **Validator:** checks schemas, deterministic tests, provenance and acceptance criteria.
- **Reviewer:** independently challenges results and records findings.
- **Authorization service:** resolves trusted identity and evaluates scoped approval; it is not the model.
- **Execution adapter:** disabled by default; any consequential side effect requires a separate, explicit human authorization.

## 2. Required task envelope

Each orchestration task must carry:
- task ID, parent ID, project ID, owner reference;
- objective, allowed scope, exclusions and risk tier;
- input/evidence references and data classification;
- assigned role and model/provider revision, if applicable;
- allowed tool identifiers and operation scopes;
- budget ceilings (time, attempts, tokens/API cost where measurable);
- deadline and cancellation policy;
- idempotency key and request fingerprint;
- expected output schema and acceptance tests;
- approval requirement, approver reference and expiry;
- status, events, errors, retries, output and provenance references.

Unknown fields, unknown roles, unregistered tools, or missing scope are rejected.

## 3. State model

`PROPOSED → VALIDATED → QUEUED → RUNNING → REVIEW_REQUIRED → ACCEPTED`

Alternative terminal or pause states: `REJECTED`, `FAILED`, `CANCELLED`, `BLOCKED`.

A transition must be validated against the prior state and record an event. Agents cannot self-accept their own output or elevate a task's risk tier or permissions.

## 4. Scheduling and resource bounds

- Every graph has explicit maximum task count and dependency depth.
- Every task has a deadline, maximum attempts, and bounded input/output bytes.
- Retry only allowlisted transient error classes; never retry policy denial, invalid input, integrity mismatch or approval expiry.
- Idempotency binds the same key to the same canonical request fingerprint.
- Cancellation is checked before dispatch, between subtasks, before writes, and before any approval-gated action.
- Resource budgets are reserved before work starts and reconciled afterward; exceeding a hard limit stops scheduling.
- Parallelism is an explicit configured ceiling, not an agent-selected value.
- A worker lease and timeout are required before remote workers are introduced.

## 5. Approval and side-effect policy

- Default risk tier is R0/R1 and default tool posture is read-only.
- R2/R3 tasks require named human approval with exact operation, resource, payload digest, budget and expiry.
- Approval is rechecked immediately before a consequential action.
- Revocation or expiry blocks the action.
- An approval for one payload cannot authorize a modified payload.
- No model can approve itself, grant itself a capability, or alter the policy.
- Sprint 026 implementation remains TEST_ONLY and non-dispatch. All external side effects remain disabled.

## 6. Failure handling

- Retry only bounded transient failures.
- Use explicit terminal errors for validation, policy, integrity, and scope failures.
- Preserve the original failure and correlation ID.
- Cancellation prevents new work; in-flight synchronous work may not be preemptible unless the adapter explicitly supports cancellation.
- Partial results are marked partial and cannot be accepted as complete.
- Recovery resumes only from a validated checkpoint and matching graph digest.
- Dead-letter handling is a future adapter requirement; no remote queue is implied.

## 7. Provenance and audit

Record task/parent IDs, actor/role, model/provider revision, tool ID, policy version, approval reference, request/output digests, timestamps, attempt count, status transition, correlation ID, and evidence references. Never store raw secrets. Hashes alone do not authenticate actors or make a mutable file immutable.

## 8. Current implementation relationship

`src/books/task-engine.mjs` is a bounded deterministic local worksheet DAG, not a general agent orchestrator. It supports up to 256 tasks, stable dependency order, idempotency, a retry allowlist capped at three attempts, and cooperative cancellation between tasks. `src/books/task-engine-persistence.mjs` provides local single-writer checkpoints. Neither component provides model routing, tool authorization, remote workers, parallel execution, tenant isolation, or external dispatch.

The existing multi-agent operating model is in `docs/operations/AGENCE-MULTI-AGENT-OPERATING-MODEL-001.md`. This contract narrows the interface requirements; it does not claim deployed orchestration.
