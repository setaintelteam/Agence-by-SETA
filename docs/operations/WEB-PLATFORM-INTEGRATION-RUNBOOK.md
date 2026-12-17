# Agence Web Platform — Local Integration Runbook

## Prerequisites

- Node.js 20 or later.
- Repository dependencies installed with the repository's normal package manager.
- A local development environment only.

## Start the existing Console API

From the repository root:

```sh
npm run console:dev
```

The service binds to `127.0.0.1:8787` by default. It is an ephemeral local development API and refuses production mode.

## Serve the web application

In a second terminal:

```sh
python3 -m http.server 8080 --directory web
```

Open `http://localhost:8080` for the synthetic demo experience.

## API mode requirements

The browser's API adapter deliberately uses same-origin paths. A controlled development reverse proxy is required to route the web origin's `/health` and `/v1/*` paths to the loopback Console API. This repository does not configure or start such a proxy.

Do not point the browser at a public Console API. Do not change the Console server's loopback binding. Do not add permissive CORS headers as a shortcut.

When a reviewed local reverse proxy is available, open the web application with `?source=api`. API mode uses GET only. If an endpoint fails, the application displays an error; it never silently substitutes demo data.

## API routes used

- `GET /health`
- `GET /v1/services`
- `GET /v1/tasks`

No POST route is exposed by the web client.

## Troubleshooting

- **Demo mode appears:** this is expected without `?source=api`.
- **API mode cannot connect:** verify the controlled same-origin proxy and the loopback Console process.
- **Invalid response:** check that the proxy forwards the Console API JSON response unchanged.
- **No tasks:** the Console API stores task records in memory; a fresh process starts empty.

## Production warning

This runbook does not describe a production deployment. Before any hosted use, implement server-side authentication and authorization, CSRF/origin protections, rate limits, secure session cookies, audit logging, request validation, monitoring, backup/recovery and a reviewed threat model. Keep the existing local Console API private and loopback-only.
