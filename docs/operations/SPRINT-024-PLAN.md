# Sprint 024 — Agence Beta Qualification and Release

**Sprint ID:** AG-BETA-024  
**Date:** 2026-12-15  
**Target:** Same-day local developer beta candidate  
**Branch:** `sprint-024/agence-beta-release`  
**Tracking:** [Issue #61](https://github.com/setaintelteam/Agence-by-SETA/issues/61)  
**Status:** Active; release is not yet approved.

## 1. Mission

Turn the existing Agence repository foundation into a reproducible, clearly bounded developer beta candidate today. The deliverable is a local-only Agence/console.seta beta that developers can install, start, inspect, and exercise using synthetic TEST_ONLY task envelopes.

This is not a claim that the full autonomous Agence platform, multi-agent swarm, hosted console, or production control plane is complete.

## 2. Beta product definition

### Included
- Node.js 20+ local developer setup.
- Local `console.seta` HTTP API and same-origin browser operator console bound to loopback only.
- Service catalogue with explicit maturity, evidence, and limitations.
- TEST_ONLY/simulation task intake using the canonical Task Envelope validator.
- Deterministic lifecycle transition to VALIDATED.
- In-process task lookup and idempotency behavior.
- Explicit NOT_DISPATCHED result; no external tool invocation.
- Automated tests, validation commands, browser operator console, quickstart, smoke test, lockfile-based clean install, release notes, and known-limitations register.

### Excluded from beta.1
- Public/hosted console or remote administration.
- Production identity, MFA, tenant isolation, or production authorization.
- Live execution, external dispatch, Make activation, purchasing, messaging, or other external side effects.
- Qualified durable SF-001 backend; in-memory state is lost on process exit.
- Production model routing, autonomous multi-agent execution, or claims of deployed agent swarms.
- Production ATLAS, SREEK OS, FVGPU, TRINE compiler, or TRIKA runtime.
- Paid services, API usage, new infrastructure, and new spending.

## 3. Work packages

### WP0 — Baseline and change control
- Preserve current `main`; work on this isolated branch.
- Inventory active PRs and do not merge unrelated stacked work as a shortcut.
- Record exact base/head SHAs and test evidence.

### WP1 — Console behavior and safety
- Review request parsing, body limits, content type, route handling, and response headers.
- Verify loopback-only startup and production-mode refusal.
- Verify TEST_ONLY/simulation allow rules and live/APPROVED denial.
- Verify task ID conflicts, idempotency replay/conflict, malformed JSON, invalid envelopes, and oversized payload handling.
- Ensure no route performs dispatch or external writes.

### WP2 — Developer experience
- Publish one short install/start/use/stop guide.
- Provide a synthetic task-envelope example and copy/paste curl examples.
- Provide a smoke-test script or deterministic documented smoke sequence.
- State that process memory is ephemeral and tasks disappear after restart.

### WP3 — Reproducibility and validation
- Run focused Console tests and the aggregate `npm run validate:all`.
- Generate a genuine lockfile only in a supported Node/npm environment; do not fabricate one.
- Verify clean installation using the committed `npm ci` lockfile.
- Run GitHub Actions on the exact final candidate SHA.
- Record every failure and blocker; do not infer success from a different commit.

### WP4 — Beta package and release gate
- Prepare `0.1.0-beta.1` release notes and a release checklist.
- Confirm repository license/IP status and dependency metadata before public distribution.
- Require human maintainer review before tagging or publishing.
- If a required gate remains open, publish a clearly labelled beta candidate/preview rather than claiming a qualified release.

## 4. Same-day execution schedule (ET)

| Window | Focus | Exit evidence |
|---|---|---|
| 03:00–04:00 | Baseline, scope, risk review | Branch, issue, inventory |
| 04:00–06:00 | Console/API negative-path tests | Focused test evidence |
| 06:00–08:00 | Quickstart and smoke procedure | Reproducible developer path |
| 08:00–10:00 | Aggregate validation and CI | Exact-SHA workflow results |
| 10:00–11:00 | Release notes, limitations, review | Candidate package and decision |

Schedule is a target, not a claim that work ran unattended or that all gates will pass.

## 5. Beta acceptance criteria

- [x] Local server starts on Node.js 20+ and binds only to 127.0.0.1.
- [x] Browser operator console and client script are served from the same origin with restrictive browser security headers.
- [x] Genuine npm lockfile is committed; clean `npm ci` passes.
- [ ] Production-mode startup is refused.
- [ ] Health and service-catalogue responses are accurate.
- [ ] Valid TEST_ONLY task can be accepted and retrieved.
- [ ] Live mode and non-TEST_ONLY authorization are denied.
- [ ] Idempotent replay returns the original record; conflicting reuse is rejected.
- [ ] Invalid JSON, invalid envelopes, unsupported content type, oversized bodies, and unknown routes are tested.
- [ ] No external dispatch or writes occur.
- [x] Quickstart and smoke procedure work from a clean supported environment.
- [ ] Aggregate validation and hosted CI pass on the exact candidate SHA, or blockers are explicitly documented.
- [ ] Release notes and known limitations are reviewed.
- [ ] Human release decision is recorded.

## 6. Required evidence

Every completed item must cite one or more of:
- source path and commit SHA;
- exact command and exit status;
- test output or hosted workflow URL;
- reviewer and review decision;
- release/tag identifier, if published.

Use maturity levels L0–L6. Do not label the full Agence platform L4/L5 merely because the local Console API has tests.

## 7. Release decision vocabulary

- **BLOCKED:** a critical safety or reproducibility requirement failed.
- **PREVIEW:** usable for controlled developer evaluation, with known blockers.
- **BETA:** the defined beta scope passes all acceptance gates and has maintainer approval.
- **PRODUCTION:** explicitly out of scope for this sprint.

## 8. No-spend and safety rules

$0 new spending. No secrets in source control. No public network binding. No production deployment. No live task execution. No real personal, health, or financial data in fixtures. Synthetic examples only.

## 9. Deferred work

Production identity and authorization, durable SF-001 storage, signed audit receipts, tenant isolation, adapter certification, external provider integration, real agent orchestration, remote UI, monitoring, backup/restore qualification, and formal security review remain separate milestones.
