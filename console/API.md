# console.seta API contract 001

This document distinguishes implemented local-development routes from future production routes.

## Implemented local routes

### GET /health

Returns service name, process health, environment boundary, and storage mode. The storage mode is explicitly ephemeral memory.

### GET /v1/services

Returns the static service catalogue. Each entry includes service_id, name, maturity, implementation_state, availability, evidence, and limitations. It does not probe or imply live service health.

### GET /v1/tasks

Returns tasks accepted by this process. Records are lost on restart.

### GET /v1/tasks/{task_id}

Returns one in-memory task record or 404.

### POST /v1/tasks

Accepts a JSON SETA Task Envelope 1.0.0. The existing validator is authoritative for envelope shape and field rules. Additional local policy requires mode simulation or test and authorization decision TEST_ONLY.

Responses:
- 201: newly validated and stored in process memory.
- 200: idempotent replay of the same envelope.
- 400: invalid JSON or invalid envelope.
- 403: mode or authorization decision is not allowed by this development server.
- 409: idempotency key reused with a different request, or task ID collision.
- 413: request body exceeds 64 KiB.
- 415: content type is not application/json.
- 404: unknown task or route.

A 201 response means the envelope reached VALIDATED in local memory. execution_status is NOT_DISPATCHED. No Make webhook or external adapter is invoked.

## Common response shape

Errors use:

    {
      "error": {
        "code": "VALIDATION_FAILED",
        "message": "The task envelope is invalid.",
        "details": [],
        "correlation_id": "optional-correlation-id"
      }
    }

Task records include the submitted envelope, current lifecycle status, sequenced events, received timestamp, execution status, and storage classification.

## Future production API — not implemented

- GET/POST /v1/services — authenticated service registration and controlled lifecycle.
- GET/PATCH /v1/services/{service_id} — authorized metadata and state changes.
- GET /v1/api-clients — API client metadata and scopes.
- POST /v1/tasks — durable task intake through SF-001 and an approved queue.
- GET /v1/tasks/{task_id} — tenant-scoped durable status.
- GET /v1/audit-events — authorized, redacted audit query.
- GET /v1/ledger/events — SF-001 adapter boundary.

Production endpoints require authenticated principals, server-side authorization, tenant isolation, idempotency, durable storage, audit events, rate limits, and release approval. The local development server is not a production substitute.
