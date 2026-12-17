# Sprint 036 — End-to-End Console Operator Journey

**Tracking:** [Issue #94](https://github.com/setaintelteam/Agence-by-SETA/issues/94)  
**Branch:** `sprint-036/console-operator-journey`  
**Parent:** `sprint-035/console-api-hardening`  
**Status:** Active; smoke-test expansion and exact-SHA CI qualification in progress.

## Mission

Qualify the local Agence beta's synthetic operator journey as one repeatable smoke test. This is an integration-evidence milestone, not a production activation.

## Verified baseline

- Parent PR #86 exact head: `9ba970f4a7a2cfcecc07cd95928a0b996b9ac203`.
- Sprint 035 clean-install and aggregate validation passed on Node.js 20 and 22 in [workflow #49952518835](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49952518835).
- Task Envelope Tests passed on the same exact head in [workflow #49952518750](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49952518750).
- The Console is local-development, loopback-bound, ephemeral-memory, TEST_ONLY intake; accepted tasks remain NOT_DISPATCHED.

## Work packages

1. Verify the Console starts on 127.0.0.1 using an ephemeral port.
2. Exercise health and static service catalogue endpoints.
3. Submit the synthetic TEST_ONLY envelope and verify VALIDATED / NOT_DISPATCHED.
4. Replay the identical idempotent request and verify no duplicate task appears.
5. Inspect the task by ID and through the task-list endpoint.
6. Verify live-mode denial does not create a task.
7. Verify unknown and malformed task IDs return stable 404 and 400 errors.
8. Close the server and preserve clean test-process shutdown.
9. Record exact-SHA Node.js 20/22 CI evidence and remaining limits.

## Acceptance criteria

- One smoke command covers the journey above.
- The task list contains exactly one accepted synthetic task after replay and live-mode denial.
- The smoke test verifies the local loopback binding and closes the server in a finally path.
- `npm run validate:all` passes on Node.js 20 and 22 at the exact PR head.
- No TEST_ONLY / NOT_DISPATCHED boundary is weakened.

## Out of scope

No production identity, real approval authority, external dispatch, provider calls, durable SF-001, multi-host locking, hosted Console, remote binding, deployment, release, tag, merge, force-push, or history rewrite.

## Cost and data constraints

$0 new spend. Synthetic fixtures only. Preserve existing infrastructure and history. Human review remains required for any later release decision.
