# Sprint 034 — Integrated Beta Engineering & CI Qualification

**Tracking:** [Issue #82](https://github.com/setaintelteam/Agence-by-SETA/issues/82)  
**Branch:** `sprint-034/integrated-beta-engineering`  
**Parent:** `sprint-033/beta-release-integration`  
**Product target:** Agence 0.1.0 local beta  
**Budget:** $0 new spending  
**Safety posture:** local-only, synthetic TEST_ONLY, no external dispatch

## Mission
Move from parallel foundations toward one reproducible, integrated Agence beta candidate. Prioritize executable engineering and exact-commit evidence rather than feature-count inflation.

## Current repository baseline
- `package.json` declares Node >=20, `npm test`, `console:dev`, and `validate:all`.
- The aggregate validation script covers package, registries, task envelope, Book-OS, audit events, Console smoke and the Node test suite.
- The Console server exposes local health, static service catalogue, in-memory task listing/detail and TEST_ONLY task-envelope intake. A 201 response means VALIDATED, not executed; external dispatch is disabled.
- The task graph is bounded (maximum 256 tasks), deterministic and single-process.
- Checkpoint persistence is a local single-writer JSON file adapter. It is not a durable multi-process ledger or SF-001 production database.
- Authorization evaluation operates on already-resolved evidence; it does not authenticate principals or verify signatures.
- Many open PRs are stacked or independent. Their code is not automatically present in this candidate branch.

## Work packages

### WP0 — PR ancestry and candidate reconciliation
Inventory open PRs #62–#81, parent branches, exact SHAs, changed paths, required checks, overlapping files and dependency edges. Compare the beta line (#62 → #63 → #65 → #66 → #67 → #71 → #73 → #75 → #77 → #80) with independent feature branches. Produce an inclusion matrix. Do not merge, rebase, force-push or rewrite history in this sprint without a separate approval.

### WP1 — Reproducible CI
Added `.github/workflows/agence-sprint-034-beta.yml`: Node 20/22 matrix, clean `npm ci`, package validation and `npm run validate:all`, read-only permissions, branch/PR/manual triggers, no generated commits. Verify YAML and observe actual run results; do not infer success from workflow creation.

### WP2 — Console end-to-end operator journey
Test clean startup, loopback binding, health, service catalogue, TEST_ONLY submission, task listing/detail, duplicate idempotent replay, idempotency conflict, invalid content type/body, unknown task, method rejection and shutdown. Ensure task state is not represented as dispatched or completed. Add tests only after inspecting the current test harness and API contracts.

### WP3 — Task execution integration
Assess the bounded local DAG and replay executor. If exposed through Console, use an explicit, separate TEST_ONLY simulation endpoint and clear response statuses. Never silently execute a task on POST /v1/tasks. Require task graph bounds, input validation, idempotency, cancellation, dependency failure reporting and deterministic fixtures.

### WP4 — Audit and checkpoint integration
Review Sprint 027–033 audit, recovery, temp-file and ownership work against the candidate ancestry. Include only code with tests and documented guarantees. Preserve single-writer/local file constraints; no claims of distributed locking, automatic ownership takeover, multi-host durability or SF-001 production ledger.

### WP5 — Authorization boundary
Test fail-closed policy evaluation and separate authentication from authorization. Caller-provided TEST_ONLY fields are not production credentials. Production identity, signatures, tenant isolation and live dispatch remain excluded from this local beta.

### WP6 — SETA module integration
Select a narrow supported set of arithmetic, Book-OS, TRINE/TRIKA and registry paths. Connect only existing tested entry points; record build/conformance evidence. Keep unimplemented compilers, scientific research, ATLAS simulations and health research labeled experimental or outside core beta scope.

### WP7 — Security, privacy and supply chain
Review loopback binding, request limits, content types, error redaction, CSP, dependencies, secrets, accidental personal media/data, license and IP notices, and release artifact contents. Do not imply any license prevents copying or substitutes for trademark registration/legal rights.

### WP8 — Beta packaging and operator documentation
Produce clean-install quickstart, supported Node version, local startup/stop, operator walkthrough, sample synthetic task, troubleshooting, data retention/cleanup, known limitations, release notes and rollback notes. Test all instructions from a clean checkout.

### WP9 — Release evidence
Run all CI and end-to-end checks on one exact candidate SHA. Record workflow URLs, runtime versions, test totals, failures and scope. Require owner review of exact SHA and distribution mode before merge, tag, publication or deployment.

## Acceptance gates
- [ ] PR dependency/inclusion map completed.
- [ ] Sprint 034 workflow is syntactically valid and triggers as intended.
- [ ] Node 20 and Node 22 clean install and aggregate validation pass on exact candidate SHA.
- [ ] Console synthetic operator journey passes end-to-end.
- [ ] Acceptance is distinct from execution; no external dispatch.
- [ ] Task graph, audit and checkpoint limits are explicit and tested.
- [ ] Authorization negative tests pass; no production identity claims.
- [ ] Included SETA modules have documented runnable paths.
- [ ] Security/privacy/license/media review recorded.
- [ ] Quickstart and troubleshooting tested from clean checkout.
- [ ] Exact-SHA evidence and owner release decision recorded.

## Constraints
$0 new spend. No deployment, merge, release, tag, force-push, live provider call, external dispatch, remote Console exposure or unattended agent action. Synthetic data only. Preserve existing history. No personal/clinical records. A passing CI run proves only the tested scope at that SHA; it does not establish production readiness.

## Definition of done
One coherent local beta candidate with reproducible clean-install and aggregate CI, a complete synthetic operator journey, explicit safety and durability boundaries, tested operator instructions and an owner-approved release decision.
