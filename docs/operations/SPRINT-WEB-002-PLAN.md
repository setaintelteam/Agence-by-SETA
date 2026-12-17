# Sprint WEB-002 — Agence Platform Expansion

**Status:** Active development  
**Branch:** `feat/agence-platform-expansion-002`  
**Base:** `main` at sprint start  
**Objective:** Turn the Agence web concept into a structured, testable browser application that consumes the existing SETA Console development API through a strict adapter boundary.

## Product boundary

Agence is the browser application and navigation host. Agence Intelligence, SETA Console, ATLAS, SF-001, Developer and Research are workspaces. This sprint does not create separate products or separate authentication silos.

## Existing foundations reused

- Node.js 20+ ESM project and built-in Node test runner.
- Existing `console.seta` local HTTP API.
- Existing task-envelope validator and lifecycle state machine.
- Existing static SETA service catalogue.
- Existing test-only task intake semantics.

The local Console server binds only to loopback, uses ephemeral in-memory task storage, and refuses production mode. This sprint must preserve those boundaries.

## Deliverables

| ID | Deliverable | Acceptance |
|---|---|---|
| W2-01 | Responsive application shell | Navigation, mobile layout, accessible landmarks and keyboard operation |
| W2-02 | Typed-by-contract API client | JSDoc typedefs, normalized errors, bounded requests, no secrets |
| W2-03 | Honest data-source modes | Demo default; API mode explicitly selected; no silent fallback |
| W2-04 | Console integration | Read health, service catalogue and task list from same-origin API |
| W2-05 | ATLAS workspace contract | Project/repository/simulation views marked planned until APIs exist |
| W2-06 | Agent/workflow workspace | Catalogue and task model only; no agent execution |
| W2-07 | Security posture | CSP-compatible static assets, no inline executable script, no password fields or token storage |
| W2-08 | Automated tests | API adapter and shell contract tests run through `npm test` |
| W2-09 | CI | Dedicated workflow runs repository tests on relevant changes |
| W2-10 | Integration runbook | Local run, same-origin reverse proxy requirements, limitations and troubleshooting |

## Application architecture

- `web/index.html`: semantic application shell and accessible navigation.
- `web/styles.css`: responsive design and reduced-motion support.
- `web/app.mjs`: view composition and user interaction.
- `web/api-client.mjs`: one boundary for API requests, timeouts and errors.
- `web/contracts.mjs`: JSDoc type contracts and runtime shape guards.
- `tests/web-platform.test.mjs`: deterministic tests using injected fetch.
- `tests/web-shell.test.mjs`: source-level safety and accessibility guard checks.

## Data modes

**Demo mode** is the default and uses explicitly synthetic data.  
**API mode** is user-selected via `?source=api` and requests same-origin `/health`, `/v1/services` and `/v1/tasks`. A reverse proxy must route those paths to the local Console API in a controlled development environment. No automatic fallback is allowed: a failed API request is shown as disconnected/error, never replaced silently with synthetic data.

The existing local API is not CORS-enabled for arbitrary origins and must remain loopback-only. Do not expose it directly to the public internet. Do not create a public proxy without authentication, authorization, CSRF/origin controls, rate limits and a reviewed threat model.

## API integration boundary

Current Console endpoints:
- `GET /health`
- `GET /v1/services`
- `GET /v1/tasks`
- `GET /v1/tasks/{task_id}`
- `POST /v1/tasks` (test/simulation only; not exposed as a UI action in this sprint)

The API client uses GET only in this sprint. No task submission, command execution, dispatch, agent run, account change or other consequential action is implemented.

## Workspace maturity

| Workspace | Sprint result |
|---|---|
| Agence shell | Implemented browser interface |
| Console | Read-only adapter for existing local API |
| ATLAS | Interface and contracts only; no repository backend |
| Intelligence | Catalogue and workflow concepts only; no agent execution |
| SF-001 | Registry workspace concept only; no durable store |
| Developer | API integration guidance |
| Research & Vitalistics | Documentation workspace only |

## Security requirements

- Browser client is untrusted.
- No passwords, API keys, OAuth tokens or privileged credentials.
- No secrets in source, URL, local storage or session storage.
- API mode uses same-origin paths only.
- No unsafe HTML injection from API data; render values as text.
- Request timeout and bounded response handling.
- CSP-friendly external scripts/styles; no inline event handlers.
- Demo content is labelled synthetic.
- Do not imply that a local development endpoint is production-ready.

## Validation and exit criteria

- [ ] `npm test` passes with all existing and new tests.
- [ ] API client tests cover success, HTTP error, malformed JSON, timeout and invalid payload.
- [ ] Demo mode is default and clearly labelled.
- [ ] API mode does not silently fall back to demo data.
- [ ] Console integration reads existing GET endpoints only.
- [ ] ATLAS and agent actions are visibly marked not connected.
- [ ] iPad Safari and desktop browser review.
- [ ] Keyboard and reduced-motion review.
- [ ] Security review of API routing and content rendering.
- [ ] Draft pull request review before merge.
- [ ] No deployment or production readiness claim without separate approval.

## Explicitly out of scope

Production identity, account provisioning, public deployment, external reverse proxy, persistent SF-001 storage, real ATLAS repository operations, agent execution, Make dispatch, paid services, payments, hardware/GPU provisioning and clinical functions.

## Next sprint

WEB-003 should implement authenticated server-side sessions and a read-only integration gateway only after an identity provider, threat model, deployment boundary and operator approval are selected.
