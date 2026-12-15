# Sprint 024 — Execution Log

**Date:** 2026-12-15  
**Branch:** `sprint-024/agence-beta-release`  
**Tracking:** [Issue #61](https://github.com/setaintelteam/Agence-by-SETA/issues/61)  
**Status:** In progress

## Kickoff baseline

- Repository: `setaintelteam/Agence-by-SETA`
- Default branch: `main`
- Base commit at kickoff: `e7c83127edf76a7b3290ea3c387d5ed444e8fb8a`
- Branch created: `sprint-024/agence-beta-release`
- No new spending authorized.

## Confirmed repository facts

1. The local `console.seta` API exists in `src/console/server.mjs`.
2. It binds to `127.0.0.1` through `src/console/start.mjs` and refuses `NODE_ENV=production`.
3. It uses in-memory task and idempotency maps; process restart loses task state.
4. Task intake accepts simulation/test mode and `TEST_ONLY` authorization only.
5. Accepted tasks reach `VALIDATED`; response reports `NOT_DISPATCHED`.
6. Service catalogue is static and explicitly records maturity, evidence, availability, and limitations.
7. Fourteen HTTP tests now cover the local API and operator-console routes in `tests/console/server.test.mjs`.
8. The package requires Node.js >=20 and uses Ajv 8.17.1 plus ajv-formats 3.0.1.
9. A genuine npm v3 lockfile is committed; clean `npm ci` and aggregate validation have passed in hosted CI.
10. Open PR #54 adds an OpenAPI 3.1 contract and static validation; endpoint-response integration tests remain open. It is not merged into this sprint's base branch.

## Initial CI evidence

The repository's recent main-branch workflow records include successful Task Envelope Tests and Registry/Authorization Tests on commit `e7c83127edf76a7b3290ea3c387d5ed444e8fb8a`. These are baseline evidence only; they do not qualify this sprint's future candidate SHA.

- Task Envelope Tests: https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49453715084
- Registry and Authorization Tests: https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49453715010

A recent Book-OS validation run also succeeded on a different commit. It must not be represented as a pass on this sprint's candidate.

## Work performed at kickoff

- Created Sprint 024 issue #61.
- Created isolated branch `sprint-024/agence-beta-release` from `main`.
- Inspected repository root, Console source, Console tests, package scripts, documentation checklist, open pull requests, and recent workflow runs.
- Defined beta.1 as a local-only, TEST_ONLY developer beta; production and autonomous agent execution are excluded.

## Implementation update

- Added a same-origin browser operator console at `/console` with service catalogue, health, in-memory task list, and synthetic TEST_ONLY submission control.
- Added browser security response headers: restrictive same-origin CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and no-referrer policy.
- Added two HTTP tests for the console HTML and client script; total Console HTTP tests: 14.
- Extended the dependency-free smoke test to request the UI and client script.
- Added a branch-scoped clean-install workflow. It generated `package-lock.json` with npm 10 / Node 22, ran `npm ci --ignore-scripts`, ran aggregate validation, and committed the genuine lockfile.
- The lockfile uses lockfileVersion 3 and records the pinned Ajv dependencies; no lockfile contents were hand-authored.
- Updated the existing validation workflows to use `npm ci` rather than floating no-lockfile installs.


- Added `scripts/smoke-console.mjs`, a dependency-free smoke run that starts the API on an ephemeral loopback port and verifies health, service catalogue, TEST_ONLY intake, idempotent replay, task lookup, and live-mode denial.
- Added `npm run smoke:console` and wired it into `npm run validate:all`.
- Updated `console/README.md` with the smoke command and its scope.
- These changes are committed on the sprint branch. GitHub Actions is running against the updated PR head; no pass is claimed until results complete.

## Verification update — 2026-12-15

The operator-console source and test tree at commit `ecb569fbf572c8bc2eca937706ff3ad0f6e7d0e4` passed all three hosted PR workflows:

- [Task Envelope Tests](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49494967526) — success.
- [Registry and Authorization Tests](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49494967521) — success.
- [Book-OS, model, skill and core validation](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49494967628) — success; aggregate `npm run validate:all` executed.

The aggregate job log confirms:
- `console.seta smoke test passed: loopback, health, catalogue, TEST_ONLY intake, replay, lookup, and live-mode denial.`
- The two new Console negative-path tests passed: APPROVED authorization is rejected in test mode, and request bodies above 64 KiB are rejected.
- Full Node test suite: 180 passed, 0 failed.

After that verification, the branch received documentation-only release-note/index/log updates. The Console test file was restored to the exact tested blob; the package manifest, smoke script, and Console source remain the same as the verified tree. No unverified additional test change is retained.

A draft release-note artifact now exists at `docs/releases/AGENCE-0.1.0-BETA.1-DRAFT.md`. It explicitly says NOT RELEASED and lists remaining release gates. A second clean-install run after updating the existing workflows to `npm ci` also passed: https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49501382624.

## Execution ledger

| Work package | Status | Evidence / blocker |
|---|---|---|
| WP0 baseline and scope | IN PROGRESS | Issue #61 and branch created |
| WP1 console safety and negative tests | VERIFIED FOR CURRENT LOCAL BETA SCOPE | 14 Console HTTP tests and 182 total tests passed; TEST_ONLY boundary, body limit, UI routes and security headers tested |
| WP2 quickstart and smoke procedure | VERIFIED | Browser operator console, README quickstart, curl example, and UI-aware smoke script added; hosted smoke execution passed |
| WP3 reproducible validation | VERIFIED | npm v3 lockfile generated by CI; clean `npm ci` and aggregate validation passed on hosted branch workflow |
| WP4 beta packaging and release review | IN PROGRESS | Draft release notes prepared; licensing/dependency review and human release approval remain open |

## Decisions and limitations

- A successful local task intake is not task execution.
- The static service catalogue is not live service discovery.
- The local API is not a hosted UI.
- SF-001 durable persistence is not connected.
- The full multi-agent operating model remains architecture/backlog, not a deployed agent swarm.
- No production or public beta claim is permitted until the acceptance gates pass.

## Next actions

1. Resolve or formally accept the genuine lockfile/clean-install limitation for this preview.
2. Review dependency and licensing metadata before distribution.
3. Complete beta limitations, rollback/recovery, and release checklist review.
4. Obtain maintainer approval for the exact beta scope.
5. Only then decide whether to publish beta.1 or retain a controlled preview.

No cumulative sprint hours are claimed.
