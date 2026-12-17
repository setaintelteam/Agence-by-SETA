# Sprint 038 — Console Safe Projections & Controlled Refresh

**Tracking:** [Issue #93](https://github.com/setaintelteam/Agence-by-SETA/issues/93)  
**Branch:** `sprint-038/console-safe-projections-refresh`  
**Budget:** $0 new spend  
**Mode:** Local development, synthetic/test-only data; no dispatch or deployment.

## Mission

Reduce the information exposed by browser-facing task reads and make API-mode refresh explicit, coherent and recoverable.

## Work packages

1. Introduce one server-owned task projection used by task list and task detail reads.
2. Allowlist only task identity/type/status, received timestamp, execution status, storage and lifecycle event fields. Never serialize the submitted envelope, authorization data or idempotency key through GET task routes.
3. Add sentinel-based regression tests that prove sensitive request values do not appear in either list or detail JSON.
4. Add a manual refresh control for API mode. Refresh health, services, tasks and the first audit page together; retain the previous snapshot if refresh fails and show the API error state.
5. Document the response boundary and remaining limitations.
6. Qualify the exact pull-request head with repository tests and Node.js 20/22 CI.

## Acceptance criteria

- GET /v1/tasks and GET /v1/tasks/{task_id} return the same explicit safe projection.
- Regression tests prove sentinel authorization and idempotency values are absent.
- Task intake, idempotency and NOT_DISPATCHED behavior remain unchanged.
- Refresh is visible only in API mode, keyboard-operable, announces progress through its label, and cannot be double-triggered.
- A failed refresh does not silently replace API data with demo data.
- No claim of durable storage, production identity, live execution or release.

## Review gates

- Automated repository tests and exact-head CI.
- Manual iPad/Safari visual and keyboard-accessibility review remains a separate human review gate.
- No merge, deployment, release, new spending or external dispatch in this sprint.
