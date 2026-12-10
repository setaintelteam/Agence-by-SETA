# SETA-TASK-ENVELOPE-001 — Task Envelope v1

**Status:** Draft specification (L2).  
**Purpose:** Define a portable, versioned task record shared by Agence services and downstream automation such as Make.

## Design requirements

- Explicit identity, task type, mode, authorization, idempotency, payload, and evidence references.
- Strict schema validation before dispatch.
- No implicit permission escalation.
- Simulation/test execution is the default for new or unverified integrations.
- A task request is not proof that the task ran or succeeded.
- Results must report actual execution state and evidence separately from requested intent.

## Required fields

| Field | Meaning |
|---|---|
| `envelope_version` | Contract version; initial value `1.0.0`. |
| `task_id` | Caller-generated unique task identifier. |
| `task_type` | Namespaced operation identifier. |
| `created_at` | RFC 3339 timestamp. |
| `actor` | Requesting principal identifier and principal type. |
| `mode` | `simulation`, `test`, or `live`. |
| `authorization` | Explicit decision and scope for this operation. |
| `idempotency_key` | Stable key used to prevent duplicate side effects. |
| `payload` | Task-specific data validated by its own schema. |

## Optional fields

- `deadline_at`: RFC 3339 deadline.
- `correlation_id`: identifier shared across a workflow.
- `parent_task_id`: originating task.
- `policy_version`: policy used to evaluate the request.
- `evidence_refs`: references to approval, test, or source evidence.
- `requested_capabilities`: declared capabilities required by the task.

## Execution state

Use one of: `RECEIVED`, `VALIDATED`, `REJECTED`, `QUEUED`, `RUNNING`, `SUCCEEDED`, `FAILED`, `CANCELLED`, `EXPIRED`, `REQUIRES_APPROVAL`.

A state transition must be recorded with timestamp, actor/system, and reason. A terminal state must not be silently rewritten; corrections are new events.

## Authorization model

- `decision`: `DENY`, `TEST_ONLY`, `APPROVED`.
- `scope`: explicit operation and resource bounds.
- `approver`: required when the policy requires human approval.
- `approved_at` and `expires_at`: required for time-bounded approvals.
- `TEST_ONLY` must not be interpreted as permission for live side effects.
- `APPROVED` requires a non-empty scope, an approver identifier, an approval timestamp, and an expiry timestamp.
- `APPROVED` does not bypass resource, policy, or capability checks.

## Result contract

A result record should include `task_id`, `status`, `started_at`, `completed_at`, `output` or structured error, `evidence_refs`, and `execution_mode`. Report whether an action was simulated or actually executed.

## Validation and dispatch sequence

1. Parse and validate the envelope.
2. Authenticate the actor and resolve its current permissions.
3. Validate task-specific payload against a versioned schema.
4. Evaluate authorization and requested capability scope.
5. Check idempotency before any side effect.
6. Apply mode restrictions; default to simulation/test when integration maturity is below L5.
7. Dispatch only to an explicitly configured adapter.
8. Record result, timestamps, errors, and evidence.
9. Reconcile the reported result with downstream evidence.

## Compatibility

Breaking changes require a new major version. Additive optional fields may use a minor version. Clarifications that do not alter validation behavior may use a patch version.

## Open questions

- Canonical identity issuer and identifier format.
- Canonical evidence URI format and retention policy.
- Task-specific payload schema registry and signing strategy.
- Whether the first implementation uses JSON Schema Draft 2020-12 throughout.

These remain open until decided and tested; this document does not imply implementation.
