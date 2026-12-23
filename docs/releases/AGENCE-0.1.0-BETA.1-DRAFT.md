# Agence by SETA 0.1.0-beta.1 — Draft Release Notes

**Status:** Draft only — not released  
**Target date:** 2026-12-15  
**Candidate scope:** Local developer beta for `console.seta`  
**Tracking:** [Sprint 024 / Issue #61](https://github.com/setaintelteam/Agence-by-SETA/issues/61) · [Sprint 025 / Issue #63](https://github.com/setaintelteam/Agence-by-SETA/issues/63)
**Verified code candidate:** `6fcc1b5a4f0d52ee3d025d1e8266d92e3af3aca9`

## What this beta is

A local-only developer preview of the Agence task-intake and service-catalogue foundation. It lets a developer start the Console API, inspect declared service maturity, submit a synthetic TEST_ONLY task envelope, retrieve the accepted record, and verify idempotent replay.

## Included capabilities

- Node.js 20+ local development server with committed npm lockfile and clean `npm ci` installation.
- Loopback-only binding to `127.0.0.1`.
- Browser operator console at `http://127.0.0.1:8787/console`.
- Health endpoint and static SETA service catalogue.
- Canonical Task Envelope validation.
- TEST_ONLY/simulation intake and deterministic RECEIVED → VALIDATED lifecycle.
- In-memory task lookup and idempotency behavior.
- Explicit `NOT_DISPATCHED` status.
- Automated HTTP tests and a dependency-free Console smoke test.

## Important limitations

- Not a hosted product or remotely accessible control plane.
- No production identity provider, MFA, tenant isolation, or production authorization.
- No live execution, external dispatch, Make webhook activation, or external writes.
- No durable SF-001 storage; records are held in process memory and disappear on restart.
- No production agent planner, autonomous swarm, model routing, or tool execution.
- ATLAS, SREEK OS, FVGPU, TRINE compiler and TRIKA runtime are not represented as production services.
- This beta is not security-reviewed for production deployment.

## Quick start

Requires Node.js 20 or later and repository dependencies installed from the committed lockfile.

```sh
npm ci
npm test
npm run smoke:console
npm run console:dev
```

The API listens at `http://127.0.0.1:8787` by default. Keep it on the local machine; do not expose the port publicly.

## Packaging and distribution gate

- A genuine npm lockfile has been generated in GitHub Actions with Node.js 22; clean `npm ci` and aggregate validation passed in run [49501218452](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49501218452) on the Sprint 024 baseline. Sprint 025 must still qualify its exact candidate SHA.
- The GitHub repository metadata currently reports no license, and no root `LICENSE` file is present. Do not publish a redistributable package or grant third-party reuse rights until the repository owner selects and records a license/IP policy.
- [Rollback and recovery notes](AGENCE-BETA-ROLLBACK-AND-RECOVERY.md) describe stopping the local process, ephemeral-data loss, and source rollback. This is not production disaster recovery.

## Verification evidence

- Exact-candidate GitHub Actions run [#49502098892](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49502098892) completed successfully on `6fcc1b5a4f0d52ee3d025d1e8266d92e3af3aca9`.
- Node.js 22 clean-install workflow completed lockfile verification, `npm ci --ignore-scripts --no-audit --no-fund`, and `npm run validate:all`.
- Console smoke test passed for loopback, health, catalogue, TEST_ONLY intake, replay, lookup, and live-mode denial.
- Full Node test suite: 186 passed, 0 failed.

## Release evidence — pending

Do not publish or tag this draft until:
- [ ] the smoke command passes on the exact release candidate;
- [ ] aggregate validation and hosted CI pass on the exact candidate SHA;
- [ ] dependency/license metadata and clean-install limitations are reviewed;
- [ ] the maintainer approves the beta scope and known limitations;
- [ ] the release artifact and rollback/recovery instructions are verified.

## Release decision

**NOT RELEASED.** This document is a preparation artifact. The sprint may produce a controlled preview if a non-critical reproducibility item remains open, but no beta release claim is permitted without exact-SHA test evidence and maintainer approval.
