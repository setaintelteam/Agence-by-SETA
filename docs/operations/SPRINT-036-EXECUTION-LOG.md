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

Implementation revision `336ff07184cdd313e42ff9423f86ecf4e1e5d2fa` passed:
- [x] Node.js 20 clean install, package validation and aggregate `npm run validate:all` — [PR workflow #49958198024](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49958198024).
- [x] Node.js 22 clean install, package validation and aggregate `npm run validate:all` — [PR workflow #49958198024](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49958198024).
- [x] Task Envelope Tests — [PR workflow #49958198039](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49958198039).
- [x] Push-triggered Node.js 20/22 aggregate validation — [workflow #49958177593](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49958177593).

All listed jobs completed successfully. The execution-log update itself is documentation-only and will receive a fresh exact-head workflow run; do not treat the run IDs above as validation of a later SHA.

## Safety boundaries

No production identity, external dispatch, provider calls, durable SF-001, remote Console, deployment, release, or merge. The smoke test uses a synthetic repository fixture and local ephemeral memory only.
