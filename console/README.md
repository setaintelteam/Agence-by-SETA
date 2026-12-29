# console.seta — Control Plane Foundation 001

**Maturity:** L4 for the local development API and automated tests; production control plane remains L1–L2.
**Purpose:** Provide one governed administrative interface for discovering SETA services, inspecting their declared maturity, and accepting validated test-only task envelopes.

## What is implemented in this branch

- Local HTTP API using only Node.js built-in modules.
- Read-only service catalogue with explicit maturity and deployment claims.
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

Requires Node.js 20 or later.

    npm test
    npm run console:dev

The development API listens on http://127.0.0.1:8787 by default. Set PORT to change the local port. It refuses to start when NODE_ENV=production.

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



## ISH — Intelligent Systems Hub (contract foundation)

ISH is currently a documentation and artifact-contract workstream. The existing Console runtime has not been modified for ISH. The current delivery defines a proposed module registry, default-deny authorization requirements, artifact envelope schema, and synthetic test fixture. No ISH routes, browser UI, authentication provider, persistent artifact store, game integration, or administrative actions are implemented.

The proposed first Console-facing surface is read-only. Artifact validation is a planned endpoint contract, not an available API. The permission model is a specification and must not be treated as production authorization. Run `npm test` to include the ISH artifact-schema tests once executed in a reproducible environment.

**ISH maturity:** L2 — contract and delivery plan. Runtime implementation: not started. Production readiness: false. External effects: none.
