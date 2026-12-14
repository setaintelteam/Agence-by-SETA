# Agence Console API Contract 001

**Status:** Draft contract (L2); logical API only, not a deployed service.  
**Version:** 1.0.0  
**Execution posture:** local/test/simulation only until identity, approval, audit, and dispatch gates are independently implemented and verified.

## 1. Purpose and scope

Define a stable, transport-neutral contract for submitting, validating, inspecting, cancelling, and retrieving evidence for Agence tasks. This contract describes the boundary between a Console client and an Agence task service. It does not select an HTTP framework, identity provider, database, queue, or deployment target.

The canonical task request is the versioned SETA Task Envelope. The Console API must not create a second, competing task identity or authorization model.

## 2. Core rules

1. Every request and response carries an explicit API version and correlation identifier.
2. Caller-supplied identity, role, membership, approval, and capability fields are untrusted claims until independently verified by a configured authority.
3. Missing, malformed, stale, conflicting, or unverifiable authorization evidence fails closed.
4. New and unverified integrations default to `simulation` or `test`; unknown execution modes are rejected.
5. `TEST_ONLY` never authorizes live side effects. A schema-valid `APPROVED` value is not itself proof of an approval.
6. Idempotency is checked before any side effect. Replays return the prior result or a typed conflict according to the operation contract.
7. State transitions follow SETA-TASK-LIFECYCLE-001. Terminal states are not silently rewritten.
8. A response reports observed execution state, not merely the requested or intended state.

## 3. Common request envelope

Each logical operation uses this outer envelope:

| Field | Type | Requirement |
|---|---|---|
| `api_version` | string | Required; initially `1.0.0` |
| `request_id` | string | Required; unique per request |
| `correlation_id` | string | Required; links related requests |
| `requested_at` | RFC 3339 timestamp | Required |
| `operation` | string | Required; canonical operation identifier |
| `idempotency_key` | string | Required for mutating operations |
| `data` | object | Required; operation-specific payload |

The authenticated principal and policy decision are supplied by trusted server-side middleware or an independently verified authority. A client must not be able to make itself trusted by setting a field in `data`.

## 4. Logical operations

### 4.1 Submit task

**Operation:** `console.task.submit`  
**Intent:** Accept a task request for validation and policy evaluation.

Required data:
- `task_envelope`: complete SETA Task Envelope 1.0.0.
- `client_reference`: optional caller reference, not an authorization credential.

Initial result is `RECEIVED` or a typed rejection. Submission does not imply validation, queueing, execution, or success.

### 4.2 Validate task

**Operation:** `console.task.validate`  
**Intent:** Run schema, policy-input, capability, mode, and resource-bound checks without dispatching the task.

Result includes validation status, structured findings, policy version if available, and evidence references. A successful schema check does not authenticate a principal or verify approval evidence.

### 4.3 Read task status

**Operation:** `console.task.status.read`  
**Intent:** Return the latest observed lifecycle state and event sequence.

The response must distinguish authoritative persisted state from an in-memory/test-only observation. If durable history is unavailable, state that limitation explicitly.

### 4.4 Cancel task

**Operation:** `console.task.cancel`  
**Intent:** Request cooperative cancellation.

Cancellation is a request, not proof that execution stopped. Return the current state, cancellation acceptance, and any pending work. Terminal tasks return their existing terminal state without mutation. Hard preemption is not implied.

### 4.5 Read result

**Operation:** `console.task.result.read`  
**Intent:** Retrieve the normalized result for a task.

The result must identify execution mode, observed status, start/end timestamps where available, output or structured error, and evidence references. Simulated results must be visibly marked as simulated.

### 4.6 Read evidence

**Operation:** `console.task.evidence.read`  
**Intent:** Retrieve references and metadata for task evidence.

Do not expose credentials, tokens, secret values, private member data, or unrelated personal information. Evidence references are not proof until the referenced material and its provenance are verified.

## 5. Common response envelope

| Field | Type | Requirement |
|---|---|---|
| `api_version` | string | Required |
| `request_id` | string | Echoes request identifier |
| `correlation_id` | string | Echoes correlation identifier |
| `responded_at` | RFC 3339 timestamp | Required |
| `outcome` | enum | `accepted`, `rejected`, `pending`, `completed`, `conflict`, `error` |
| `data` | object or null | Operation result |
| `errors` | array | Empty when no errors |
| `evidence_refs` | array | References supporting observed result |

Do not return `completed` when the task is merely accepted or queued.

## 6. Error taxonomy

Use stable machine-readable codes and safe human-readable messages:

- `INVALID_REQUEST`: malformed outer envelope or invalid field.
- `UNSUPPORTED_API_VERSION`: unsupported contract version.
- `INVALID_TASK_ENVELOPE`: task envelope schema failure.
- `UNAUTHENTICATED`: no trusted principal was established.
- `FORBIDDEN`: policy denied the requested operation.
- `APPROVAL_REQUIRED`: additional attributable approval is required.
- `APPROVAL_EXPIRED`: approval validity window elapsed.
- `SCOPE_MISMATCH`: principal, action, resource, or mode does not match grant scope.
- `MODE_NOT_ALLOWED`: operation is not enabled for requested mode.
- `IDEMPOTENCY_CONFLICT`: same key was reused with a different request digest.
- `TASK_NOT_FOUND`: task is not visible in the caller's authorized scope.
- `INVALID_STATE_TRANSITION`: requested transition is not permitted.
- `CANCELLATION_NOT_SUPPORTED`: adapter cannot honor cancellation.
- `RESOURCE_LIMIT_EXCEEDED`: declared resource bounds were exceeded.
- `EVIDENCE_UNAVAILABLE`: requested evidence cannot currently be resolved.
- `INTERNAL_ERROR`: unexpected failure; do not leak stack traces or secrets.

## 7. Authorization and side-effect boundary

- The Console must resolve identity, grants, resource ownership, mode, and approval from trusted sources.
- Approval must bind to the exact task payload digest, operation, target resource, mode, and expiry.
- Approval and revocation must be rechecked immediately before any consequential side effect.
- Unknown operations, adapters, modes, capabilities, or resources are denied.
- A client-visible API response must never be treated as a bearer authorization token.
- The initial implementation target is read-only inspection and no-side-effect validation/simulation.
- Live writes remain disabled until the identity, approval, durable audit, replay protection, adapter verification, and L5 maturity gates are satisfied.

## 8. Idempotency and lifecycle

For mutating operations, store the idempotency key with a canonical request digest and observed result. Reuse with the same digest returns the prior result; reuse with a different digest returns `IDEMPOTENCY_CONFLICT`. The current local checkpoint adapter is single-writer and test-only; this contract does not claim shared or durable idempotency.

Lifecycle transitions must follow SETA-TASK-LIFECYCLE-001. A cancel request against a terminal task does not rewrite history. Retrying after a terminal failure creates a new task ID linked by parent/correlation references.

## 9. Security and privacy requirements

- Never log raw credentials, access tokens, secrets, or full sensitive payloads.
- Enforce resource-level authorization for status, result, and evidence reads; task IDs are not access credentials.
- Bound request size, task count, execution time, memory, and queue depth using configured limits. Do not invent defaults where no reviewed policy exists.
- Validate path and evidence references before dereferencing.
- Return generic errors that do not disclose whether an unauthorized resource exists.
- Keep personal health records and private member data outside public source fixtures and repository logs.

## 10. Required contract tests

1. Missing or malformed API version is rejected.
2. Caller-supplied `identity_verified`, role, or approval booleans do not authenticate the caller.
3. Unknown operation, mode, adapter, capability, or resource fails closed.
4. `TEST_ONLY` cannot pass a live-mode request.
5. Approval expiry, revocation, or resource substitution denies the request.
6. Repeated identical idempotency key/digest does not duplicate a side effect.
7. Reused key with a different digest returns `IDEMPOTENCY_CONFLICT`.
8. A queued or accepted task is never reported as completed.
9. Terminal lifecycle states cannot be rewritten by cancellation.
10. Result/evidence reads enforce resource scope and redact secrets.
11. Validation and simulation paths produce no external side effects.
12. API version incompatibility is explicit and deterministic.

## 11. Maturity and non-goals

This document is an L2 requirements contract. It does not implement a server, authenticate a user, issue grants, verify approval signatures, persist a durable event log, provide a queue, execute a provider adapter, or authorize live actions. Implementation and test evidence must be recorded separately before any maturity increase.

## 12. Related contracts

- [Agence reference architecture](AGENCE-REFERENCE-ARCHITECTURE-001.md)
- [Identity and authorization trust model](../governance/IDENTITY-AUTHORIZATION-TRUST-MODEL-001.md)
- [Operation and capability registry](../governance/OPERATION-AND-CAPABILITY-REGISTRY-001.md)
- [Authorization decision record](../governance/AUTHORIZATION-DECISION-RECORD-001.md)
- [Task Envelope specification](../../specs/agence/SETA-TASK-ENVELOPE-001.md)
- [Task Lifecycle specification](../../specs/agence/SETA-TASK-LIFECYCLE-001.md)
