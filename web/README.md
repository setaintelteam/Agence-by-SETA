# Agence by SETA — Web Application

This directory contains the first static, dependency-free interface prototype for the unified Agence web application.

## Run locally

From the repository root, use any static file server, for example:

```sh
python3 -m http.server 8080 --directory web
```

Then open `http://localhost:8080`.

No package installation is required. The prototype is designed to be usable on iPad Safari, desktop and mobile browsers.

## Current scope

- Agence application shell and navigation.
- Home, Intelligence, SETA Console, ATLAS, SF-001, Developer, Research and Settings views.
- Responsive sidebar and workspace navigation.
- Explicit demo labels and synthetic sample metrics.
- No backend, identity provider, persistence, agent execution, shell access or live infrastructure control.

## Safety

The interface is not a production control plane. All displayed status and activity are sample data. Do not enter credentials or secrets. The browser must remain an untrusted client; production identity, authorization, secrets and consequential actions belong on server-side services.

See [the sprint plan](../docs/operations/SPRINT-WEB-001-PLAN.md) and [architecture](../docs/architecture/AGENCE-UNIFIED-WEB-APPLICATION-001.md).
