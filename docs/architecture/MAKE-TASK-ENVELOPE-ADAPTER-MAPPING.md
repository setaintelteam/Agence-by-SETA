# Make Adapter Mapping — SETA Task Envelope 1.0.0

**Status:** Design mapping (L2); no Make scenario was changed or activated.

## Verified existing flow

- Task Intake & Safety Orchestrator: `7382557`.
- Universal Task Safety Gate: `7382549`.
- The Task Intake module's stored subscenario selector is `SCN_7382549`.
- A direct scenario read confirmed that selector target is the Universal Task Safety Gate scenario.
- Both scenarios are inactive and have zero incomplete executions.
- The safety gate's output currently reports `NOT_PERSISTED_STORAGE_CAPACITY_UNAVAILABLE`; it does not establish SF-001 durable persistence.

## Existing safety gate inputs

The gate currently consumes numeric/boolean-style inputs:

| Input | Gate behavior |
|---|---|
| `task_id` | Returned as the task identifier. |
| `operation_code` | Must be in the inclusive range 1–9. |
| `execution_mode_code` | Must equal 1. |
| `test_mode_code` | Must equal 1. |
| `physical_gpu_claim_code` | Must equal 0. |
| `requires_approval_code` | If 1, approval must also be granted. |
| `approval_granted_code` | Must equal 1 when approval is required. |
| `identity_verified_code` | Must equal 1. |
| `requester_permission_level` | Must be greater than or equal to required permission level. |
| `required_permission_level` | Numeric policy threshold. |

The gate computes permission margin, operation-code validity, simulation/test-only status, approval satisfaction, identity verification, and final acceptance.

## Candidate envelope relationships

| Task Envelope field | Potential Make field | Status |
|---|---|---|
| `task_id` | `task_id` | Direct mapping. |
| `task_type` | `operation_code` | Not mapped; operation-code registry required. |
| `mode` | `execution_mode_code` / `test_mode_code` | Not mapped; numeric enum registry required. |
| `authorization.decision` | `approval_granted_code` | Not equivalent without policy semantics; do not map directly. |
| `actor.principal_id` | Identity lookup input | Requires identity provider/registry contract. |
| `actor.principal_type` | Identity type | Requires explicit mapping and policy. |
| `authorization.scope` | Permission scope | Requires scope-to-permission resolution. |
| `payload` | `module`, `project`, operation-specific fields | Task-specific schema and allowlist required. |
| `requested_capabilities` | Capability checks | Registry and policy required. |

## Related identity and authorization components inspected

- `7229953` — ATM-002 Agence Identity Registry currently returns `INTAKE_ONLY — NO PERSISTENT REGISTRY CONNECTED`, `NOT_GRANTED`, and `UNVERIFIED — EVIDENCE REVIEW REQUIRED`.
- `7250500` — Identity Registry Gateway passes claims into ATM-002; it does not independently establish verified identity.
- `7325527` — ATLAS Authorization Evidence Evaluator returns `CANDIDATE_ALLOW` or `DENY` from eight caller-supplied predicates. Its output explicitly warns that identity, membership, revocation, and durable audit sources are not verified.

Therefore, these components cannot currently be treated as authoritative sources for `identity_verified_code`, `approval_granted_code`, or live authorization. Caller-supplied assertions must not be promoted into trusted identity or approval evidence.

## Required decisions before patching Make

1. Publish a stable operation registry for numeric codes 1–9.
2. Publish execution-mode numeric values and confirm whether the current gate is simulation-only or test-only.
3. Define how identity verification is obtained and how long it remains valid.
4. Define the numeric permission-level scale and scope-to-level rules.
5. Define approval semantics and the distinction between `TEST_ONLY` and `APPROVED`.
6. Define an allowlisted payload mapping per task type.
7. Define how rejection and errors are returned and audited.

## Safe integration decision

Do not patch the current Make scenarios until these mappings are versioned and reviewed. Do not activate either scenario during this design phase. Preserve the existing simulation/test-only gate and its physical-GPU-claim prohibition.
