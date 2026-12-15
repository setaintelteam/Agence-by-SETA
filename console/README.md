# console.seta — Local Operator Console Beta 001

**Maturity:** L4 for the local development API and automated tests; production control plane remains L1–L2.
**Purpose:** Provide one governed administrative interface for discovering SETA services, inspecting their declared maturity, and accepting validated test-only task envelopes.

## What is implemented in this branch

- Local HTTP API and same-origin browser operator console using only Node.js built-in modules.
- Read-only service catalogue with explicit maturity and deployment claims.
- Browser operator interface at `http://127.0.0.1:8787/console`.
- Health endpoint.
- Task-envelope intake that reuses the repository validator.
- Lifecycle transition from RECEIVED to VALIDATED.
- In-memory idempotency and task lookup for local development.
- Automated HTTP tests.

## What is deliberately not implemented

- Hosted web UI or remote administration.
- Authentication provider, MFA, or production authorization service.
- SF-001 durable persistence.
- Make dispatch or webhook calls.
- Production/live task execution.
- API key issuance or secret storage.
- Domain registration, DNS changes, virtual machine provisioning, or GPU execution.

The local server binds to 127.0.0.1. Its in-memory task records disappear when the process stops. It must not be exposed to a network or treated as a production console.

## Run locally

Requires Node.js 20 or later. From the repository root, run `npm ci` for a clean install from the committed lockfile.

    npm ci
    npm test
    npm run smoke:console
    npm run console:dev

The smoke command starts an ephemeral loopback server, exercises health/catalogue, TEST_ONLY intake, replay, lookup, and live-mode denial, then shuts it down. It uses only Node.js built-ins and synthetic fixture data. The development API listens on http://127.0.0.1:8787 by default. Set PORT to change the local port. It refuses to start when NODE_ENV=production. In a second terminal, inspect it with `curl http://127.0.0.1:8787/health` and `curl http://127.0.0.1:8787/v1/services`. Submit the synthetic TEST_ONLY example with `curl -X POST http://127.0.0.1:8787/v1/tasks -H 'content-type: application/json' --data-binary @examples/task-envelope/test-only-example.json`. The response means local validation and in-memory intake only; it will say `NOT_DISPATCHED`.

## Operator console

Start the server with `npm run console:dev`, then open `http://127.0.0.1:8787/console` in a browser on the same machine. The page displays service-catalogue declarations, local health, in-memory task records, and a button that submits a synthetic TEST_ONLY envelope. The UI is served by the same loopback-only process and uses same-origin API requests. It does not add authentication or remote access; do not expose the port to a network.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | /health | Liveness and implementation boundary |
| GET | /v1/services | Declared SETA service catalogue |
| GET | /v1/tasks | Tasks accepted in this process |
| GET | /v1/tasks/{task_id} | One accepted task |
| POST | /v1/tasks | Validate and record a test-only task in memory |

POST /v1/tasks accepts the existing SETA Task Envelope 1.0.0. Only simulation/test modes with TEST_ONLY authorization are accepted. Live mode and APPROVED execution are not enabled in this local server. A successful response means only that local validation and in-memory intake succeeded; it does not mean a task was dispatched or completed.

## Service maturity vocabulary

- L0: concept only.
- L1: written requirements.
- L2: architecture and contracts.
- L3: source implementation exists.
- L4: reproducible automated tests pass.
- L5: integrated and verified.
- L6: released and operationally supported.

The service catalogue is a declaration, not a runtime discovery system. Each service's evidence and limitations are shown separately.

## Next production milestones

1. Select and integrate an identity provider and server-side role/scope authorization.
2. Implement a qualified SF-001 storage adapter with read-after-write, idempotency, isolation, backup, and recovery tests.
3. Add a versioned adapter registry and Make adapter only after numeric operation/mode/permission mappings are resolved.
4. Add durable task queue, bounded retries, cancellation, and result normalization.
5. Add signed audit events, secret-manager integration, rate limits, monitoring, and incident procedures.
6. Build a client interface against the stable API contract.
7. Complete threat model, security review, integration tests, rollback tests, and explicit release approval.

Do not mark production readiness until all release gates in the security specification have evidence.
