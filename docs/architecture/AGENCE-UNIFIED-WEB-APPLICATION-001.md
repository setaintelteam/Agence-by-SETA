# Agence Unified Web Application Architecture 001

## Purpose

Define one web application in which Agence is the product shell and Console and ATLAS are integrated workspaces.

## Logical layers

1. **Presentation:** responsive web client, accessible components, route handling and visual state.
2. **Application services:** typed client adapters, request lifecycle, validation and normalized errors.
3. **Identity and policy:** provider redirect, server session, role/scope decisions and audit.
4. **Domain services:** Agence task service, Console service catalogue, ATLAS project/repository service, SF-001 registry.
5. **Persistence and infrastructure:** qualified data stores, queues, object storage, monitoring and deployment.

The presentation layer must not connect directly to privileged infrastructure. Domain services enforce authorization on every request.

## Route map

| Route | Workspace |
|---|---|
| `/` | Agence Home |
| `/intelligence` | Agents, skills and workflows |
| `/console` | SETA Console overview |
| `/console/services` | Service catalogue and maturity |
| `/console/tasks` | Task queue and execution evidence |
| `/atlas` | ATLAS overview |
| `/atlas/projects` | Projects and repositories |
| `/atlas/simulations` | Simulations and compute |
| `/sf001` | SF-001 registry |
| `/developer` | API and developer resources |
| `/research` | Research workspaces |
| `/settings` | Profile, identity and preferences |

The static prototype may use client-side view switching. Production routing must use a router with server-side authorization and direct-link handling.

## Data classification

- Public product metadata: may be delivered to the browser.
- User-specific workspace data: authenticated, scoped API only.
- Sensitive identity/session data: server-only; never expose provider secrets.
- Credentials and signing keys: secret manager/HSM or provider-managed; never repository or frontend.
- Synthetic demo data: visibly marked and never mixed silently with production records.

## API conventions

- Prefix: `/api/v1`.
- JSON requests and responses with explicit schema versions.
- Correlation/request ID on every response.
- Stable error envelope: `code`, `message`, `request_id`, optional safe `details`.
- Pagination: cursor-based; bounded page size.
- Idempotency keys for task creation and other retryable writes.
- Optimistic UI must not imply success before server confirmation.
- All times are ISO 8601 UTC; display locale is client preference.

## Initial endpoint candidates (not yet implemented)

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/v1/me` | Authenticated |
| GET | `/api/v1/workspaces` | Authenticated |
| GET | `/api/v1/console/services` | Console read scope |
| GET | `/api/v1/console/tasks` | Console task read scope |
| GET | `/api/v1/atlas/projects` | ATLAS read scope |
| GET | `/api/v1/atlas/repositories` | Repository read scope |
| GET | `/api/v1/agents` | Agent catalogue read scope |
| POST | `/api/v1/tasks` | Explicit task submit scope; test mode initially |
| GET | `/api/v1/tasks/{id}` | Task read scope |

## Non-goals and constraints

This document does not establish that the endpoints exist, that authentication is configured, or that production data is available. The initial web shell is a static prototype. Do not deploy it as a privileged control plane. Do not store passwords or access tokens in browser storage. Do not expose a local development API to the public internet.
