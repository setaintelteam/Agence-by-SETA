# Agence Web Platform Architecture 002

## System shape

```
Browser (untrusted)
  |
  | same-origin HTTPS in a future hosted deployment
  v
Agence Web Application
  |-- navigation and workspace views
  |-- API client and response guards
  |-- demo adapter (default)
  |
  v
Authenticated server-side gateway (future; not implemented)
  |-- identity/session validation
  |-- workspace authorization
  |-- request validation and rate limiting
  |-- audit and correlation
  |
  +--> SETA Console API
  +--> ATLAS service (future)
  +--> Agence Intelligence service (future)
  +--> SF-001 persistence adapter (future)
```

The current browser prototype can optionally read the existing loopback development API through a same-origin development reverse proxy. No public gateway is implemented.

## Data source selection

- Default: `demo`; synthetic values are labelled.
- Explicit API mode: query parameter `source=api`.
- API mode accepts only relative same-origin paths beginning with the known endpoint allowlist.
- API errors are surfaced as errors; never silently substitute demo values.
- No local/session storage for credentials or tokens.

## Current Console contract

| Method | Path | Response shape |
|---|---|---|
| GET | `/health` | service, status, environment, storage, production_ready, external_dispatch |
| GET | `/v1/services` | items[], count, source, live_health_probed |
| GET | `/v1/tasks` | items[], count, storage |

The local Console API's `production_ready=false`, `storage=ephemeral-memory` and `external_dispatch=false` are important constraints and must be visible in the UI.

## Future API gateway requirements

Before hosting:
1. Choose identity provider and server-side session model.
2. Implement CSRF protection, strict origin allowlist, secure cookies, session rotation and revocation.
3. Enforce server-side workspace scopes on every request.
4. Add request size limits, rate limits, timeout budgets and audit events.
5. Normalize errors and redact secrets/personal data from logs.
6. Add CSP, HSTS, secure headers and dependency/supply-chain review.
7. Keep internal Console API loopback/private; do not expose it directly.
8. Qualify durable persistence and recovery before task data is operational.
9. Conduct threat modeling and penetration/security review before release.

## Data and trust

API responses are untrusted input. UI uses text nodes/textContent and shape guards. User-controlled strings are never interpreted as HTML. A hidden UI control does not grant or deny authorization; the server must enforce access.

## Maturity

This architecture is L2. The browser implementation is L3 when committed. It reaches L4 only after reproducible automated test evidence. The complete product is not L5/L6 until real integrations, security, deployment, monitoring and recovery are independently verified.
