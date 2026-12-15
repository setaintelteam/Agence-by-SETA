# Agence API, Error and Compatibility Contract 001

**Status:** L2 contract proposal; not a production API implementation.  
**Applies to:** console.seta local API and future Agence service boundaries.

## 1. Contract principles

- Keep local development routes distinct from future authenticated production routes.
- Every externally exchanged object is versioned and validated against a declared schema.
- Unknown fields are rejected where they could affect authority, execution mode, resource scope, or side effects.
- Error responses are stable machine-readable envelopes; diagnostic details must not disclose secrets or private payloads.
- API success describes only the operation actually completed. Intake success is not dispatch, provider acceptance is not execution, and execution is not external confirmation.
- Tenant and principal scope are resolved server-side, never from caller-supplied booleans or unverified role strings.

## 2. Versioning rules

Use explicit major/minor/patch semantics for published contracts:

| Change | Version effect | Rule |
|---|---|---|
| Add optional response field | Minor | Consumers must ignore unknown response fields only where the contract explicitly permits it. |
| Add optional request field with safe default | Minor | Default must preserve prior behavior and cannot grant authority. |
| Add enum value | Major unless consumers are explicitly specified to tolerate unknown values | Security-sensitive enums are closed by default. |
| Change requiredness, meaning, units, ordering, default, or authorization effect | Major | Publish migration notes and negative compatibility tests. |
| Remove or rename field/route | Major | Deprecate first; publish sunset date and replacement. |
| Documentation clarification with no semantic change | Patch | Must not alter observable behavior. |

Every contract release records schema URI, semantic version, supported versions, canonical examples, negative fixtures, changelog, deprecation date, and validation evidence. No implicit coercion across versions.

## 3. Stable error envelope

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The request did not satisfy the declared contract.",
    "details": [],
    "correlation_id": "opaque-reference",
    "retryable": false,
    "contract_version": "1.0.0"
  }
}
```

- `code` is a stable machine identifier.
- `message` is safe for the caller and must not contain credentials or raw private data.
- `details` contains bounded field/path diagnostics, not full submitted payloads.
- `correlation_id` is an opaque tracing reference, not an authorization token.
- `retryable` is advisory; clients must still honor idempotency and retry policy.
- `contract_version` identifies the error envelope version.

## 4. Error taxonomy

| HTTP | Code | Meaning | Default retry |
|---:|---|---|---|
| 400 | INVALID_REQUEST | Malformed JSON or invalid request shape | No |
| 401 | AUTHENTICATION_REQUIRED | No valid authenticated principal | No; obtain valid credentials |
| 403 | POLICY_DENIED | Authenticated caller lacks required authority or mode | No |
| 404 | RESOURCE_NOT_FOUND | Resource absent or intentionally undisclosed | No |
| 409 | IDEMPOTENCY_CONFLICT | Same idempotency key bound to different canonical request | No |
| 409 | STATE_CONFLICT | Requested transition conflicts with current state | Re-read and reconcile |
| 413 | PAYLOAD_TOO_LARGE | Request exceeds declared byte ceiling | No |
| 415 | UNSUPPORTED_MEDIA_TYPE | Unsupported content type | No |
| 422 | SEMANTIC_VALIDATION_FAILED | Shape valid but domain invariants fail | No |
| 429 | RATE_LIMITED | Caller or tenant quota exceeded | Bounded backoff |
| 500 | INTERNAL_ERROR | Unexpected internal failure | Policy-dependent; reconcile first |
| 502/503 | UPSTREAM_UNAVAILABLE | Provider/adapter unavailable | Bounded only when idempotent |
| 504 | OUTCOME_UNKNOWN | Deadline expired after possible side effect | Reconcile before retry |

Do not return 401/403 from the current local development API unless authentication is actually implemented; its documented 400/403/404/409/413/415 behavior remains authoritative for that local slice.

## 5. Route inventory and maturity

| Route | Current local behavior | Future production requirements |
|---|---|---|
| GET /health | Liveness and local storage boundary | Authenticated readiness/health separation; no secret detail |
| GET /v1/services | Static catalogue, not active discovery | Scoped registry access and provenance |
| GET /v1/tasks | Current process memory only | Tenant-scoped durable query, pagination and retention |
| GET /v1/tasks/{task_id} | Current process memory only | Tenant-scoped access and durable lifecycle |
| POST /v1/tasks | TEST_ONLY/simulation intake, in-memory | Authentication, policy, approval, durable intake, queue and audit |
| POST /v1/tasks/{task_id}/cancel | Not implemented | Authorized cancellation request, idempotent transition and result |
| GET /v1/tasks/{task_id}/events | Not implemented | Redacted, ordered, tenant-scoped event retrieval |
| GET /v1/audit-events | Not implemented | Auditor scope, immutable provenance and retention policy |

The route inventory is a target contract, not a claim that the future routes exist.

## 6. Request processing sequence

1. Enforce transport, content-type and byte limits.
2. Parse request and validate the versioned envelope.
3. Authenticate principal using a trusted issuer (future production only).
4. Resolve tenant and resource scope from trusted server-side context.
5. Evaluate policy and approval requirements against a canonical request digest.
6. Validate deadline, quota, idempotency key and task state.
7. Persist intake and audit atomically in a qualified backend (future production only).
8. Dispatch through a declared adapter only after all gates pass.
9. Normalize outcome as accepted, queued, executed, confirmed, rejected, failed, cancelled or unknown.
10. Return only the state actually established, with correlation and evidence references.

## 7. Compatibility and migration gates

- Keep at least one supported prior major version during an announced migration window, where feasible.
- Reject unknown security-sensitive enum values and unknown operations.
- Do not silently reinterpret legacy numeric Make operation, mode, or permission codes.
- Migration requires mapping review, fixture conversion, old/new validator comparison, rollback plan, and explicit owner approval.
- Schema validity does not prove identity, approval, execution, persistence, or provider completion.

## 8. Security tests required before production

- Wrong/missing contract version and unsupported media type.
- Unknown field and unknown operation.
- Oversized payload and deeply nested input.
- Cross-tenant read and task-ID enumeration.
- Replayed idempotency key with identical and changed request digests.
- Expired/revoked approval and resource-scope substitution.
- Provider timeout after possible side effect and OUTCOME_UNKNOWN reconciliation.
- Error redaction with synthetic secret canaries.
- Pagination bounds and rate-limit enforcement.

## 9. Limitations

This contract does not select an identity issuer, database, queue, API gateway, or provider. It does not expand the current Console's loopback-only TEST_ONLY scope or authorize live execution.
