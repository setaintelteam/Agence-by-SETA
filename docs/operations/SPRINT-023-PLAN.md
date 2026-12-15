# Sprint 023 — console.seta API contract and product boundary

**Branch:** `sprint-023/console-api-contract`  
**Base:** `main`  
**Scope:** documentation and API contract only; no runtime behavior changes.

## Objective

Create a source-controlled, implementation-aligned OpenAPI contract for the existing console.seta local API. Make its test-only and ephemeral boundaries explicit so future UI, agent, and integration work cannot mistake local intake for production dispatch.

## Work completed in this block

- Inspected the main-branch console README, HTTP server, Task Envelope and Task Lifecycle contracts.
- Recorded actual routes, request limits, response shapes, status codes, local-only binding, in-memory storage and no-dispatch behavior.
- Added OpenAPI 3.1 JSON and a concise architecture/contract note.
- Preserved the existing implementation and did not add dependencies or change runtime behavior.

## Acceptance

- Every documented route exists in `src/console/server.mjs`.
- The POST contract states the exact accepted modes and TEST_ONLY decision.
- Success responses explicitly state `NOT_DISPATCHED`.
- Errors use the implementation's `{ error: { code, message, details, correlation_id? } }` shape.
- Production, authentication, durable persistence and dispatch capabilities are not implied.

## Verification and limitations

- Source alignment was reviewed against the current main-branch implementation.
- OpenAPI JSON syntax and reference resolution still require automated validation in CI.
- No local test run or hosted CI result is claimed in this work block.
- No runtime code, dependencies, credentials, paid services, external calls, or production actions were changed.

## Next work

1. Add a no-new-dependency OpenAPI syntax/reference validator or select a reviewed validator.
2. Add contract tests comparing representative endpoint responses to the OpenAPI schemas.
3. Expand the product requirements and operator workflows after API contract validation.
4. Keep authentication, durable storage, external dispatch and production deployment as separate gated workstreams.
