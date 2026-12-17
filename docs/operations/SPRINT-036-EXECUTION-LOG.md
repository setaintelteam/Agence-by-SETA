# Sprint 036 — Execution Log

**Tracking:** [Issue #94](https://github.com/setaintelteam/Agence-by-SETA/issues/94)  
**Branch:** `sprint-036/console-operator-journey`  
**Parent:** `sprint-035/console-api-hardening`

## Baseline

- Parent PR #86 exact head: `9ba970f4a7a2cfcecc07cd95928a0b996b9ac203`.
- Node.js 20 and 22 clean install, package validation and aggregate validation passed in [workflow #49952518835](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49952518835).
- Task Envelope Tests passed in [workflow #49952518750](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49952518750).

## Changes

- Expanded `scripts/smoke-console.mjs` to verify task-list visibility after intake.
- Verifies identical replay does not create a duplicate task.
- Verifies live-mode denial does not create a task record.
- Verifies unknown task lookup returns 404 / `TASK_NOT_FOUND`.
- Verifies malformed URL encoding returns 400 / `INVALID_TASK_ID_ENCODING`.
- Retains loopback binding, ephemeral port, health, catalogue, TEST_ONLY intake, NOT_DISPATCHED status and finally-based server close assertions.

## Validation

- [ ] Exact Sprint 036 PR head passed Node.js 20 clean install and aggregate validation.
- [ ] Exact Sprint 036 PR head passed Node.js 22 clean install and aggregate validation.
- [ ] Task Envelope Tests passed on exact Sprint 036 PR head.

No Sprint 036 validation is claimed until the workflows pass on the final head SHA.

## Safety boundaries

No production identity, external dispatch, provider calls, durable SF-001, remote Console, deployment, release, or merge. The smoke test uses a synthetic repository fixture and local ephemeral memory only.
