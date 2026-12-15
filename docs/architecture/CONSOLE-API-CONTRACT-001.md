# console.seta API Contract 001

**Status:** L2 contract for the existing local-development API.  
**OpenAPI source:** [console-v1.openapi.json](../../openapi/console-v1.openapi.json).  
**Implementation:** [server.mjs](../../src/console/server.mjs).  
**Operator guide:** [console README](../../console/README.md).

## Scope and implementation alignment

This contract records the current server behavior; it does not authorize a production service. The local server:

- binds only to `127.0.0.1` and refuses to start when `NODE_ENV=production`;
- uses Node.js built-in HTTP facilities and process-local memory;
- has no authentication provider, remote identity verification, production authorization service, durable persistence, queue, or external dispatcher;
- accepts only `simulation` or `test` task modes with `authorization.decision = TEST_ONLY`;
- validates the existing Task Envelope 1.0.0 before accepting a task;
- stores a newly accepted task at `VALIDATED`, with `execution_status = NOT_DISPATCHED`;
- treats exact idempotent replay as a read of the existing record, not a second execution;
- limits request bodies to 65,536 bytes.

A successful POST is evidence of local validation and in-memory intake only. It is not evidence of queueing, dispatch, completion, or an external side effect.

## Endpoint inventory

| Method | Path | Behavior |
|---|---|---|
| GET | `/` | API links and production-readiness boundary |
| GET | `/health` | Process response plus ephemeral-storage and no-dispatch declarations |
| GET | `/v1/services` | Static repository service catalogue; no live health probe |
| GET | `/v1/tasks` | Process-local accepted task list |
| GET | `/v1/tasks/{task_id}` | Process-local task lookup |
| POST | `/v1/tasks` | Validate and record TEST_ONLY task; never dispatch |

## Error contract

Errors use a stable envelope:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The task envelope is invalid.",
    "details": [],
    "correlation_id": "optional-caller-correlation"
  }
}
```

The `correlation_id` is omitted when unavailable. Known codes include `INVALID_JSON`, `REQUEST_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `VALIDATION_FAILED`, `EXECUTION_MODE_NOT_ENABLED`, `TEST_ONLY_AUTHORIZATION_REQUIRED`, `IDEMPOTENCY_CONFLICT`, `TASK_ID_CONFLICT`, `TASK_NOT_FOUND`, `ROUTE_NOT_FOUND`, `METHOD_NOT_ALLOWED`, and `INTERNAL_ERROR`.

## Contract gaps and next gates

1. **Authentication:** no security scheme is declared because the implementation has no authentication. Do not expose this listener remotely.
2. **Authorization:** the TEST_ONLY field is a request contract check, not proof of an independently authenticated approval.
3. **Pagination:** task listing is unpaginated and process-local; add cursor/limit semantics only with a versioned contract and bounded storage behavior.
4. **Persistence:** records and idempotency mappings disappear on process exit. SF-001 is not connected.
5. **Concurrency:** in-memory maps are single-process state, not a distributed lock or durable idempotency service.
6. **Dispatch/results:** queueing, adapters, execution, cancellation, and result normalization are not implemented by this API.
7. **Operational controls:** rate limits, request timeouts, structured audit, monitoring, and incident handling remain production gates.

Before changing endpoint behavior, update the OpenAPI contract and implementation tests in the same pull request. Before production exposure, complete identity, authorization, persistence, threat-model, isolation, rate-limit, audit, monitoring, and independent security-review gates.
