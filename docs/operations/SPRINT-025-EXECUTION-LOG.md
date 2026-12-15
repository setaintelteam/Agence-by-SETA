# Sprint 025 — Execution Log

**Date:** 2026-12-15  
**Branch:** `sprint-025/agence-beta-hardening`  
**Tracking:** [Issue #63](https://github.com/setaintelteam/Agence-by-SETA/issues/63)  
**Status:** Active; baseline synchronized and two additional Console regression tests committed. Sprint 025 exact-candidate clean-install and aggregate validation passed on `6fcc1b5a4f0d52ee3d025d1e8266d92e3af3aca9` in run [#49502098892](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49502098892). Node.js 22, clean `npm ci`, `npm run validate:all`, Console smoke test, and all 186 Node tests passed. The exact-candidate run is the authoritative verification record.

## Kickoff baseline

- Repository: `setaintelteam/Agence-by-SETA`
- Starting branch: `sprint-024/agence-beta-release`
- Starting SHA: `4145e7b1299e267544ebb78b8445b70ed92145a4`
- Sprint 025 branch created from that exact SHA.
- Sprint 024 draft PR #62 remains open and unmerged.
- Sprint 025 issue #63 created.

## Verified starting facts

1. Repository default branch remains `main`; Sprint 024 is an isolated draft PR.
2. Local operator UI exists at `console/index.html` and `console/app.js`.
3. `console/README.md` documents the local UI and TEST_ONLY workflow.
4. The latest Sprint 024 commit `4145e7b1299e267544ebb78b8445b70ed92145a4` adds 21 lines of UI/security tests to `tests/console/server.test.mjs`.
5. The latest hosted green workflow set observed at kickoff ran on `6e91e3e819c042113a25641666c6b195c380d448`, before the latest branch head. It does not qualify the latest head.
6. At kickoff, the Sprint 024 head `4145e7b...` had no `package-lock.json`. After kickoff, the Sprint 024 clean-install workflow generated a genuine lockfile using Node.js 22, completed `npm ci --ignore-scripts --no-audit --no-fund`, ran aggregate validation, and committed the lockfile as `d4a6b37045b9a6fd32df783041a5170c5afc2a79`. This was verified from workflow run [49501218452](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49501218452).
7. Sprint 024's execution log records a 180/180 aggregate test pass on an earlier source/test tree. That historical result is not a pass claim for Sprint 025's current head.

## Kickoff actions

- Created issue #63: Sprint 025 beta hardening and release evidence.
- Created branch `sprint-025/agence-beta-hardening` from `4145e7b1299e267544ebb78b8445b70ed92145a4`.
- Defined work packages for UI qualification, exact-SHA CI, genuine clean-install evidence, release governance, and human approval.
- Preserved $0 spending, local-only, TEST_ONLY, no external side effects, and no automatic merges.
- Synchronized Sprint 025 with the newer Sprint 024 baseline through merge commit `41d6b6779398045519159ee9816fe8e474151495`, preserving both Sprint 024's verified lockfile and Sprint 025's two kickoff documents.
- Reviewed the operator UI, server, security notes, and existing Console tests. The browser client builds catalogue/task rows with `textContent` and `replaceChildren`, uses same-origin API paths, and does not call an external adapter.
- Added regression tests for duplicate task IDs with distinct idempotency keys and unsupported HTTP methods (`405` plus `Allow: GET, POST`) in `tests/console/server.test.mjs`; commit `296c2863130208bf1f1a3ab0cb6b30a69fd9b4e6`.
- Added a client-side DOM safety regression test requiring `textContent`/`replaceChildren` and rejecting `.innerHTML` assignment; Task Envelope workflow passed on commit `9437d230ae4e715a714b5df011f835a1be85271a` in [run #49501713019](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49501713019).
- Added `docs/releases/AGENCE-BETA-ROLLBACK-AND-RECOVERY.md` and indexed Sprint 025/recovery documents in `docs/README.md`.
- Updated draft beta release notes to use `npm ci`, record the clean-install evidence, and make license/IP review an explicit publication gate. Repository metadata has no declared license and no root `LICENSE` file; redistributable publication remains blocked pending owner decision.
- Updated `.github/workflows/agence-beta-clean-install.yml` to run on Sprint 025 pushes, check out the event branch, and push any newly generated lockfile back to that same branch rather than hard-coding Sprint 024.
- Exact candidate verification completed: [run #49502098892](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49502098892) on `6fcc1b5a4f0d52ee3d025d1e8266d92e3af3aca9`. Node.js 22 setup, lockfile generation check, `npm ci --ignore-scripts --no-audit --no-fund`, and `npm run validate:all` all succeeded. The Console smoke test reported loopback, health, catalogue, TEST_ONLY intake, replay, lookup, and live-mode denial passing. Full Node test suite: 186 passed, 0 failed.

## Work ledger

| Work package | Status | Evidence / blocker |
|---|---|---|
| WP0 baseline and change control | COMPLETE | Issue #63 and branch created from exact SHA |
| WP1 browser operator workflow | VERIFIED FOR LOCAL PREVIEW | UI/server/security review completed; duplicate-ID, 405, safe-DOM, cache, and referrer tests included; Console smoke test passed on exact candidate `6fcc1b5` in run #49502098892 |
| WP2 exact-SHA validation | VERIFIED | `npm run validate:all` passed on exact candidate `6fcc1b5`; 186 tests passed, 0 failed; smoke test passed; run #49502098892 |
| WP3 clean-install reproducibility | VERIFIED ON SPRINT 024 BASELINE; SPRINT 025 RECHECK PENDING | Node.js 22; genuine lockfile generation, clean `npm ci`, and aggregate validation succeeded in run #49501218452 on commit `ecb569fbf572c8bc2eca937706ff3ad0f6e7d0e4`; lockfile committed at `d4a6b37045b9a6fd32df783041a5170c5afc2a79`. Sprint 025 branch-specific workflow is now configured.
| WP4 release governance | PARTIAL / RELEASE BLOCKED | Rollback/recovery guide added and release notes updated. Repository metadata has no declared license and no root `LICENSE` file; redistribution remains blocked pending owner license/IP decision. Human release approval remains outstanding. |

## Next actions

1. Resolve the repository license/IP policy before redistributable packaging.
2. Complete dependency/license and release artifact review.
3. Obtain explicit human maintainer approval for the defined local-only beta scope.
4. Keep all deployment and production gates closed; no production release is authorized by these test results.

The verified artifact is a local-only TEST_ONLY developer preview candidate, not a production release. No deployment, real task execution, external writes, cumulative sprint hours, or public redistribution is claimed.
