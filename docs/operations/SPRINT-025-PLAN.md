# Sprint 025 — Agence Beta Hardening and Release Evidence

**Sprint ID:** AG-BETA-025  
**Date:** 2026-12-15  
**Target:** Evidence-backed local beta candidate  
**Branch:** `sprint-025/agence-beta-hardening`  
**Tracking:** [Issue #63](https://github.com/setaintelteam/Agence-by-SETA/issues/63)  
**Predecessor:** [Sprint 024](SPRINT-024-PLAN.md) / [Draft PR #62](https://github.com/setaintelteam/Agence-by-SETA/pull/62)  
**Status:** Active; no release approval.

## 1. Mission

Continue from Sprint 024 without expanding the product surface unnecessarily. Qualify the local browser operator workflow, verify the latest changes on their exact commit, resolve or precisely bound clean-install reproducibility, and complete the evidence package for a controlled beta decision.

## 2. Baseline

- Repository: `setaintelteam/Agence-by-SETA`
- Starting branch: `sprint-024/agence-beta-release`
- Starting SHA: `4145e7b1299e267544ebb78b8445b70ed92145a4`
- New branch is based on that exact SHA.
- Sprint 024 remains a draft PR; no merge is authorized by this sprint.
- Local console UI exists at `console/index.html` and `console/app.js`.
- The current Sprint 024 head adds UI/security tests. The latest green hosted workflows observed at kickoff ran on `6e91e3e819c042113a25641666c6b195c380d448`, before the latest head `4145e7b...`; those results do not qualify the newer head.
- The branch tree contains no `package-lock.json`.

## 3. Beta boundary

Included: Node.js 20+ local setup; loopback-only browser console and HTTP API; static service catalogue; synthetic TEST_ONLY task intake; validation and in-memory task lookup; explicit NOT_DISPATCHED behavior; automated tests and developer documentation.

Excluded: remote/hosted console; production identity, MFA, tenant isolation, or authorization; durable SF-001 persistence; external dispatch/writes; Make runtime activation; paid services; production model routing; autonomous agent swarms; production ATLAS, SREEK OS, TRINE compiler, or TRIKA runtime.

## 4. Work packages

### WP0 — Baseline and change control
- Preserve the exact Sprint 024 starting point.
- Keep Sprint 024 PR #62 separate; do not merge stacked or unrelated PRs.
- Record branch/head SHA and workflow evidence for each candidate.
- Do not call older CI runs evidence for a newer SHA.

### WP1 — Browser operator workflow
- Review HTML and client code for safe DOM rendering, error handling, and same-origin API use.
- Verify health, service catalogue, TEST_ONLY submission, task listing/lookup, idempotency, and live-mode denial.
- Verify security headers, content type, request limits, and unknown-route behavior.
- Keep all test data synthetic and all server binds loopback-only.
- No UI action may dispatch a real task or perform an external write.

### WP2 — Exact-SHA validation
- Run focused Console tests and `npm run validate:all`.
- Confirm the latest UI/security tests execute in hosted CI.
- Record exact candidate SHA and every workflow run URL.
- If workflow configuration or runtime prevents a pass, report the actual blocker.

### WP3 — Clean-install reproducibility
- Confirm the available Node/npm runtime in a real supported environment.
- Generate a lockfile only through genuine npm resolution in that runtime.
- Do not hand-author or fabricate dependency integrity metadata.
- Do not migrate CI to `npm ci` until a genuine lockfile and clean install are verified.
- If runtime access is unavailable, retain the blocker and document the exact requirement for the next operator.

### WP4 — Release governance
- Review dependency and license/IP metadata.
- Review Console security boundary and known limitations.
- Ensure quickstart, smoke test, rollback/recovery notes, release notes, and maturity claims are consistent.
- Prepare a decision matrix distinguishing BLOCKED, PREVIEW, BETA, and PRODUCTION.
- Human maintainer approval is mandatory before a beta tag or published release.

## 5. Acceptance criteria

- [ ] Browser operator workflow and negative-path tests pass on the exact candidate SHA.
- [ ] All relevant hosted workflows pass on that same SHA, or failures are precisely documented.
- [ ] Clean supported install is reproduced with a genuine lockfile, or install qualification remains explicitly BLOCKED.
- [ ] Dependency/license, security, rollback/recovery, and quickstart review is complete.
- [ ] Release notes and maturity statements match verified evidence.
- [ ] Human maintainer decision is recorded before tagging or publishing.

## 6. Evidence format

For each completed item, record:
- commit SHA and source paths;
- exact command, runtime version, and exit status;
- test output or hosted workflow URL;
- reviewer/decision where required.

Never infer a pass from another commit. Planned work is not completed work. A passing local API test does not establish hosted deployment, durable persistence, production authorization, or agent orchestration.

## 7. No-spend and safety rules

$0 new spending. No paid APIs or infrastructure. No secrets in source. No public network binding. No production deployment, live dispatch, external writes, credential issuance, or real personal/health/financial data in fixtures. Preserve existing infrastructure. GitHub remains canonical. No Make-dependent production runtime.

## 8. Exit decision

- **BLOCKED:** critical safety or reproducibility requirement fails.
- **PREVIEW:** safe controlled developer evaluation is possible, with blockers stated.
- **BETA:** all defined acceptance gates pass and a human maintainer approves.
- **PRODUCTION:** explicitly out of scope.
