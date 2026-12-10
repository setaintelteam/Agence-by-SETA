# Sprint 004 — Hour 1: Authorization Boundary Hardening

**Repository:** `setaintelteam/Agence-by-SETA`  
**Branch:** `sprint-003/active-execution`  
**Status:** Code and tests committed; CI execution is blocked by a workflow-registration issue documented separately.

## Changes

The task policy evaluator now rejects:
- Missing, empty, or whitespace-only task identifiers.
- Missing, empty, or whitespace-only task types.
- Missing, empty, or whitespace-only envelope actor principal identifiers, even if the trusted context repeats the same invalid value.
- Whitespace-only authenticated principal identifiers.
- Whitespace-only approver identifiers in live approval records.

Adversarial tests cover each of these cases. The evaluator remains a pure decision function; it does not dispatch or execute tasks.

## Security boundary retained

- Identity and capability context remain trusted host inputs.
- TEST_ONLY remains simulation/test only.
- Live APPROVED still requires a matching trusted approval record, scope, and valid time window.
- No cryptographic approval verification, revocation service, tenant isolation, or execution adapter is claimed.

## Validation status

The previous confirmed successful validation remains run `48453529396` on the earlier commit. New pushes are currently associated by GitHub with deleted workflow record `BuildFailed` (workflow ID `447797433`), which reports `startup_failure` and creates no jobs. The separately registered `Repository validation` workflow (ID `447782318`) is active, but the connector-visible run records do not show it executing for these new commits.

This is not a passing CI result. Before merge, restore normal workflow triggering/registration and require a fresh green run against this branch.

## Operational boundaries

No changes to `main`, branch protection, production deployment, Make activation, GPU provisioning, or paid infrastructure.
