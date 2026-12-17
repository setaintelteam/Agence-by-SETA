# Sprint 035 — Console API Hardening & Operator Journey Verification

**Tracking:** [Issue #85](https://github.com/setaintelteam/Agence-by-SETA/issues/85)  
**Branch:** `sprint-035/console-api-hardening`  
**Parent:** `sprint-034/integrated-beta-engineering`  
**Status:** Active — bounded runtime hardening and regression tests added; CI pending.

## Mission

Move Agence 0.1.0-beta toward a reliable local operator experience by fixing a concrete HTTP error-handling defect, adding regression coverage, and qualifying the exact candidate commit.

## Work packages

1. **Console API hardening:** malformed percent-encoding in a task lookup path must return a stable HTTP 400 response, not fall through to the generic internal-error handler.
2. **Regression coverage:** test malformed encoding and well-formed unknown task IDs independently.
3. **Operator journey preservation:** retain health, service catalogue, TEST_ONLY task intake, idempotent replay, task lookup and live-mode denial behavior.
4. **CI qualification:** run the complete validation suite on Node.js 20 and 22 using the Sprint 034 read-only workflow.
5. **Beta boundary review:** confirm loopback binding, ephemeral storage, no external dispatch, no production identity and no deployment claims.

## Acceptance criteria

- [ ] Malformed task-ID encoding returns HTTP 400 and `INVALID_TASK_ID_ENCODING`.
- [ ] Unknown but well-formed task ID returns HTTP 404 and `TASK_NOT_FOUND`.
- [ ] Existing Console tests and aggregate validation pass.
- [ ] Node.js 20 and 22 checks pass for the exact PR head SHA.
- [ ] No TEST_ONLY or NOT_DISPATCHED safety boundary is weakened.
- [ ] Execution log records commit SHA and observed evidence.

## Explicitly out of scope

No live task execution, provider calls, external dispatch, authentication claims, durable SF-001 persistence, hosted Console, remote binding, deployment, release, merge, tags, force-pushes or history rewriting.

## Cost and data constraints

$0 new spend. Synthetic fixtures only. Existing repository infrastructure only.
