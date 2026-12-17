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
| GET | /v1/atlas/projects | Versioned synthetic ATLAS project catalogue; repository references are metadata only |
| GET | /v1/tasks | Safe metadata projection of tasks accepted in this process |
| GET | /v1/tasks/{task_id} | Safe metadata projection of one accepted task |
| POST | /v1/tasks | Validate and record a test-only task in memory |

Browser-facing GET task routes return an explicit allowlisted projection: task ID/type/status, lifecycle events, received time, execution status and storage label. They do not return the submitted envelope, authorization object or idempotency key. The POST intake response is a separate local intake response and should not be treated as a browser read API.

The ATLAS catalogue is versioned at 1.0.0 and is served from a checked-in synthetic project list. Its repository path and ref fields are descriptive metadata; the endpoint does not connect to GitHub, clone repositories, build, deploy or dispatch work. The browser contract rejects entries that claim these capabilities are enabled.\n\nThe Agence web app offers a manual API-mode refresh that reloads health, services, tasks and the first audit page together. A failed refresh leaves the previous snapshot visible and marks the source status as an error; demo data is never substituted for an explicitly requested API connection.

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


## ATLAS repository snapshot

- `GET /v1/atlas/repository-snapshot` returns a versioned, bounded imported metadata snapshot for the Agence-by-SETA repository.
- The response identifies the source commit and tree, includes selected branch and tree metadata, and marks partial listings explicitly.
- The checked-in snapshot is not a live GitHub connection. No file-content route, GitHub credential, write operation, clone, build, deployment or external execution is exposed.
- Query parameters are rejected. The endpoint is read-only and is intended for the ATLAS repository explorer UI.


## ATLAS repository index and text preview

- `GET /v1/atlas/repository-snapshot` returns the v1.1.0 complete imported branch and recursive tree inventory for the recorded source commit. The current imported snapshot contains 127 branch records and 516 tree entries.
- `GET /v1/atlas/file-preview?path=<exact-path>` returns a bounded text preview only for paths in the checked-in preview allowlist: `README.md`, `package.json`, `docs/README.md`, `src/atlas/catalog.mjs` and `web/api-client.mjs`.
- Each preview is limited to 12,000 UTF-8 bytes. Unknown paths return 404; duplicate or additional query parameters return 400.
- These are static imported records, not a live GitHub API connection or arbitrary repository file reader. No credentials, write access, clone, build, deployment or external execution are exposed.
