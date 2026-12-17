# Agence by SETA — Web Application

The `web/` directory contains a static, dependency-free browser application shell.

## Run demo mode

From the repository root:

```sh
python3 -m http.server 8080 --directory web
```

Open `http://localhost:8080`. Demo mode is the default and all sample records are synthetic.

## Explicit API mode

Open `http://localhost:8080/?source=api` only after a reviewed same-origin development reverse proxy is configured to route `/health` and `/v1/*` to the existing loopback Console API.

The browser API adapter:
- uses GET only;
- permits only `/health`, `/v1/services` and `/v1/tasks`;
- uses same-origin credentials;
- bounds timeout and response size;
- validates response shapes;
- displays errors without falling back to synthetic data.

This repository does not supply a reverse proxy. The Console API remains bound to loopback and must not be exposed publicly.

## Tests

```sh
npm run test:web
npm test
```

## Scope

The browser shell integrates a read-only Console view. ATLAS, Intelligence, SF-001, Developer and Research are workspace interfaces and contracts only; they do not imply a connected backend. There is no login, password collection, secret storage, task submission, agent execution, infrastructure control or production deployment.
