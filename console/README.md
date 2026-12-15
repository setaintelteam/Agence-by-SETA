# Agence by SETA — Operator Console Beta

**Maturity:** Hosted read-only preview deployed and browser-smoke-tested. The local Node.js API remains a developer/test surface, not a production control plane.

## Hosted beta preview

- Canonical console: https://agence-by-seta-console.pages.dev
- Verified deployment: https://7e0628a5.agence-by-seta-console.pages.dev
- Cloudflare Pages project: `agence-by-seta-console`
- API: https://agence-beta-api-001.setaintelteam.workers.dev
- Registry storage: existing D1 database `agence-beta-core-001`

The hosted UI reads only `GET /health`, `GET /api/services`, and `GET /api/builds`. The API reads the existing service/build registry tables. Browser access is limited by CORS to HTTPS origins under this Pages project. The hosted console is read-only: no task submission, agent dispatch, external operation, member-data access, credential entry, or production authorization is available.

### Deployment correction and verification

The first direct-upload deployment returned HTTP 404 when opened in a browser. The cause was an incorrect Pages asset manifest: it used unprefixed paths and a hash computed from raw file bytes. The corrected deployment uses slash-prefixed paths and the Cloudflare-compatible SHA-256 hash of the Base64-encoded file content plus its extension, truncated to 32 hexadecimal characters. The corrected deployment is `7e0628a5`.

Browser verification of the canonical and latest versioned URLs confirmed:
- HTML document returns HTTP 200.
- `/app.js` loads successfully.
- `/health`, `/api/services`, and `/api/builds` each return HTTP 200.
- The page renders API health as HEALTHY, 5 service records, and 22 build records.
- No uncaught browser JavaScript errors were observed in the smoke test.

### Deployment workflow status

This is a Cloudflare Pages Direct Upload project, not a Git-connected Pages project. The initial attempt to create it with Git integration did not complete; the successful project was created as Direct Upload. Cloudflare documents that a Direct Upload project cannot later be switched to Git integration. To obtain automatic Git deployments, create a separate Git-integrated Pages project; alternatively, retain this project and automate Direct Upload from a protected CI workflow. No GitHub deployment secret has been added, and future pushes do not automatically publish to this project.

## What is implemented

- Static browser operator console served by Cloudflare Pages.
- Live, read-only status and registry data from the existing Cloudflare Worker and D1 database.
- Service catalogue and registered build records.
- Restricted cross-origin API access for the Pages project.
- Existing local Node.js console and TEST_ONLY task-envelope validation remain available for developer testing.

## What is deliberately not implemented

- Hosted task submission or remote administration.
- Authentication provider, MFA, or production authorization service.
- Live agent execution, dispatch, or external actions.
- SF-001 durable task persistence or task history.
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

## Local operator console

Start the server with `npm run console:dev`, then open `http://127.0.0.1:8787/console` in a browser on the same machine. The local page is a developer preview only. The browser app selects the local `/v1/services` endpoint on localhost; the local API's TEST_ONLY task intake is exercised by the smoke test and API contract, not exposed by the hosted console. Do not expose the local server port to a network.

## Hosted API contract

| Method | Path | Purpose |
|---|---|---|
| GET | /health | API liveness and implementation boundary |
| GET | /api/services | Read-only SETA service catalogue |
| GET | /api/builds | Read-only registered build records |

The hosted API is not the same as the local developer API. The hosted interface intentionally does not call local `/v1/tasks` endpoints or accept task envelopes.

## Local API contract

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

1. Decide whether to keep this Direct Upload project and add a protected GitHub Actions deployment, or create a separate Git-integrated Pages project.
2. Select and integrate an identity provider and server-side role/scope authorization before adding any write-capable console actions.
3. Implement a qualified SF-001 storage adapter with read-after-write, idempotency, isolation, backup, and recovery tests.
4. Add a versioned adapter registry and Make adapter only after numeric operation/mode/permission mappings are resolved.
5. Add durable task queue, bounded retries, cancellation, and result normalization.
6. Add signed audit events, secret-manager integration, rate limits, monitoring, and incident procedures.
7. Complete threat model, security review, integration tests, rollback tests, and explicit release approval.

Do not mark production readiness until all release gates in the security specification have evidence.
