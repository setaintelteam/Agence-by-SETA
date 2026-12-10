# Safe Execution and Maturity Gates

**Status:** Draft policy baseline (L2).

## Maturity gates

| Level | Required evidence | Permitted posture |
|---|---|---|
| L0 | Concept only | Discussion and research |
| L1 | Approved written requirements | Documentation and review |
| L2 | Architecture, contracts, threat assumptions | Design validation and offline tests |
| L3 | Source implementation and code review | Local/sandbox execution |
| L4 | Reproducible automated tests and failure tests | Controlled integration tests |
| L5 | End-to-end integration evidence, authorization and rollback checks | Limited live use with explicit approval |
| L6 | Release record, monitoring, incident process, support owner | Operational service |

A project may have different maturity levels for different subsystems. Never average them into a misleading overall status.

## Execution modes

- **simulation:** models expected behavior; does not claim external side effects.
- **test:** exercises an integration in a test environment or with explicitly safe test data.
- **live:** can cause real external side effects and therefore requires explicit authorization and a verified adapter.

The default for a new adapter is simulation. Do not infer live permission from a successful test.

## Mandatory controls before live execution

1. Authenticated actor and explicit permission check.
2. Human approval when required by policy or consequence.
3. Task-specific input validation and bounded resource limits.
4. Idempotency or duplicate-action protection.
5. Audit event with request, decision, actor, and timestamp.
6. Defined timeout, cancellation, and failure semantics.
7. Evidence that the integration is connected to the intended target.
8. Rollback or compensating-action plan where feasible.
9. Explicit user approval before spending money, activating production workflows, or changing external systems.

## Prohibited status inflation

Do not describe:
- A virtual GPU allocation record as physical GPU provisioning.
- A Make scenario as an implemented external integration unless its adapter and end-to-end behavior are tested.
- A schema as a running service.
- A successful API response as proof of downstream completion.
- A test-only approval as live authorization.
- A configured storage adapter as durable persistence until read/write/recovery tests pass.

## Evidence record

For each verification, record: date/time, commit, environment, test command or action, expected result, observed result, status, and limitations. Redact credentials and personal data.

## Sprint operating constraints

- No new spending or paid-plan changes without separate approval.
- Keep existing Make scenarios inactive unless a specific activation is approved.
- Do not repeatedly retry rate-limited APIs; pause and record the limit.
- Do not create persistent Make Data Stores when capacity is unavailable.
- No rented VPS or claims of physical GPU execution.
