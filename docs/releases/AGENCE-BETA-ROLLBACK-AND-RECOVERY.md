# Agence Beta 0.1.0-beta.1 — Rollback and Recovery Notes

**Scope:** Local developer preview only  
**Status:** Applicable to the loopback-only, TEST_ONLY beta candidate  
**Tracking:** Sprint 025 / [Issue #63](https://github.com/setaintelteam/Agence-by-SETA/issues/63)

## 1. Operational boundary

This beta has no production deployment, remote administration, external dispatch, Make activation, or qualified durable SF-001 storage. The Console binds to `127.0.0.1` and stores accepted task records and idempotency keys in process memory.

There is no production environment to roll back and no durable task database to restore.

## 2. Stop the local Console

1. In the terminal running `npm run console:dev`, press `Ctrl+C`.
2. Confirm the local server process exits and the port is no longer listening.
3. Do not expose the process through a tunnel, reverse proxy, LAN interface, or public endpoint.
4. If the process does not stop normally, identify the exact Node process and stop only that process. Do not terminate unrelated Node processes.

## 3. Data and task-record recovery

- Task records and idempotency keys exist only in the running process.
- Stopping or restarting the process discards those records.
- The current beta has no export/import, backup, restore, or cross-restart recovery guarantee.
- Do not use the local Console for real personal, financial, health, credential, or operational records.
- A task marked `VALIDATED` is not executed and is not evidence of external completion.

## 4. Return to a known source state

- Preserve the exact candidate commit SHA and relevant GitHub Actions run URLs.
- Use a reviewed GitHub revert commit or a new corrective pull request for source rollback.
- Do not force-push shared sprint branches or delete evidence commits.
- Keep Sprint 024 and Sprint 025 pull requests separate; do not merge unrelated stacked branches to recover the beta.
- Re-run the relevant validation workflows against the resulting exact commit before using it again.

## 5. Reinstall from the repository

On a supported Node.js 20+ environment:

```sh
npm ci
npm test
npm run smoke:console
```

Only after these commands succeed should the developer start the local Console:

```sh
npm run console:dev
```

The lockfile was generated in the Sprint 024 GitHub Actions clean-install workflow using Node.js 22, followed by `npm ci --ignore-scripts --no-audit --no-fund` and aggregate validation. Confirm the current candidate's own CI evidence before treating its dependency state as qualified.

## 6. Incident handling

If behavior appears to exceed the declared local/test-only boundary:

1. Stop the local Console.
2. Preserve the candidate SHA, request sample with secrets removed, and workflow/test evidence.
3. Do not retry a potentially side-effecting request.
4. Open a security/bug issue and keep the candidate blocked pending review.

## 7. Explicit limitations

This document is not a production disaster-recovery plan. Production identity, durable SF-001 persistence, backups, restore testing, monitoring, incident response, and external adapter rollback are all out of scope and must be designed and qualified before any production release.
