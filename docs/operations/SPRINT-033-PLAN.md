# Sprint 033 — Full Beta Release Integration & Consolidation

**Tracking:** [Issue #79](https://github.com/setaintelteam/Agence-by-SETA/issues/79)  
**Branch:** sprint-033/beta-release-integration  
**Candidate parent:** sprint-026/agence-integration-beta-finalization (PR #65; draft and unmerged)  
**Status:** Active — beta consolidation plan and initial readiness baseline  
**Budget:** $0 new spending  
**Execution posture:** local-only / synthetic TEST_ONLY / no external dispatch

## 1. Mission
Deliver the first coherent, usable Agence by SETA beta candidate as soon as responsibly possible. Stop treating every new architecture document or isolated subsystem as a release milestone. Prioritize a single integrated user journey, repeatable installation, operator usability, test evidence, security boundaries, and release packaging.

The first beta is deliberately a bounded local developer/operator preview. It is not a hosted multi-tenant SaaS, production autonomous-agent platform, durable SF-001 ledger, or live external-action system.

## 2. Beta product definition

### Intended beta user
A project owner or developer running Agence locally on a supported Node.js environment, inspecting available SETA modules, submitting synthetic TEST_ONLY tasks, and reviewing validation and lifecycle evidence.

### Beta core jobs
1. Install repository dependencies reproducibly.
2. Start the local Console on loopback.
3. Inspect health and the declared service catalogue.
4. Submit a valid synthetic TEST_ONLY task.
5. Inspect the accepted task and lifecycle/audit evidence.
6. Run deterministic bounded task-graph and arithmetic/Book-OS validation paths included in the beta.
7. Stop and restart the local process and understand which records are ephemeral versus checkpointed.
8. Export or inspect diagnostics without exposing secrets or personal data.

### Explicit non-goals
- Public hosting, remote administration, production identity/MFA, or multi-tenant isolation.
- Live Make, model-provider, email, financial, health-record, or other external dispatch.
- Unattended autonomous agents or unrestricted computer control.
- Claiming local checkpoints are a durable SF-001 service.
- Claiming virtual GPU allocations are physical GPU execution.
- Claiming research concepts, simulations, or documentation are validated scientific outcomes.
- Requiring all SETA research projects to be complete before the bounded Agence beta can ship.

## 3. Critical path and work packages

### WP0 — Baseline, ancestry and PR consolidation
- Record default branch, candidate parent SHA, open PR inventory, branch ancestry, required checks and merge dependencies.
- Compare PRs #62, #63, #65 and later checkpoint PRs for duplicate, conflicting or dependent work.
- Identify which code is on the selected candidate branch versus only present in a parallel PR.
- Do not merge, rebase, force-push, or rewrite history as part of this sprint.
- Deliver a dependency map and one recommended candidate lineage.
**Exit:** every included feature maps to a branch, commit, test and known limitation.

### WP1 — Product scope and acceptance
- Freeze the local beta user, supported environment, core jobs and non-goals.
- Define measurable installation, startup, task-intake, inspect, restart and diagnostic outcomes.
- Assign every feature a maturity label: specified, implemented, tested, integrated, or production-qualified.
- Keep optional research modules visible but distinguish them from beta-critical functionality.
**Exit:** one concise beta scope and acceptance checklist.

### WP2 — Reproducible installation and developer experience
- Verify Node.js engine requirement and exact supported version.
- Verify lockfile and clean npm ci behavior.
- Verify all documented commands and environment variables.
- Check iPad/tablet-friendly setup instructions and provide a low-friction route for users without a local development environment, without claiming the iPad itself is a supported runtime.
- Document common failures and safe recovery.
**Exit:** a new tester can follow the quickstart without undocumented steps.

### WP3 — Console and operator journey
- Verify local startup, loopback binding, production-environment refusal and shutdown behavior.
- Verify health, service catalogue, task list, task detail and TEST_ONLY submission.
- Review UI loading, empty, success, validation-error and server-error states.
- Confirm the UI never labels a task as executed when it is merely accepted/validated.
- Check keyboard/touch usability and accessible labels.
- Confirm no route exposes remote administration.
**Exit:** the complete local synthetic operator journey works and is covered by automated smoke/integration tests.

### WP4 — Task lifecycle and bounded orchestration
- Verify envelope validation, allowed state transitions, idempotency and collision handling.
- Verify task-graph bounds, deterministic ordering, retry allowlist, timeout and cooperative cancellation semantics.
- Verify failure and partial-completion reporting.
- Keep task planning, authorization, execution and result recording as distinct stages.
- Explicitly state that the local DAG engine is not a distributed agent swarm.
**Exit:** deterministic tests cover success, invalid input, duplicate replay, conflict, dependency failure and cancellation.

### WP5 — Audit, provenance and checkpoint recovery
- Integrate task, authorization-reference, checkpoint and audit contracts through a local reference harness.
- Verify duplicate event IDs, identical replay, changed-payload conflict, sequence/version checks, stale expected-version conflict and digest mismatch.
- Verify checkpoint corruption, missing files, temporary-file handling, interrupted writes and recovery instructions.
- Distinguish process-memory state, local checkpoint state and a future durable ledger.
- Do not implement automatic stale-owner takeover or imply distributed locking.
**Exit:** a reproducible local test journey produces inspectable evidence and accurately describes its durability boundary.

### WP6 — Identity, authorization and safety
- Confirm the TEST_ONLY boundary and fail-closed behavior for missing/invalid policy evidence.
- Verify the Console does not trust caller-supplied identity claims as authenticated principals.
- Verify no production/live task mode or external dispatch is reachable.
- Add negative tests for forbidden modes, malformed decisions, missing scopes and mismatched principals.
- Inventory secrets, logs, sample data and accidental personal information.
**Exit:** negative authorization tests pass; production identity gaps remain visible and release scope stays local-only.

### WP7 — Arithmetic, TRINE/TRIKA and Book-OS integration
- Identify exact supported arithmetic and Book-OS paths included in beta.
- Run their existing schema, package and unit validation through aggregate CI.
- Add one documented end-to-end sample per included module.
- Confirm balanced-ternary conversion/reference vectors and task-graph/replay boundaries.
- Do not imply compiler/runtime completeness unless build and conformance evidence exists.
**Exit:** included modules work through a documented, tested entry point; other research stays optional/experimental.

### WP8 — Adapter and provider boundary
- Verify provider adapter contracts and test fixtures.
- Use deterministic mock/synthetic adapters only.
- Confirm timeouts, bounded inputs, normalized errors and idempotency semantics where implemented.
- Keep all external adapters disabled and credentials absent.
- Reconcile old Make mapping as documentation only unless separately approved and tested.
**Exit:** adapter contracts are testable without external calls; no live integration is implied.

### WP9 — Security, privacy, licensing and distribution
- Review threat model, loopback boundary, request-size limits, input validation, headers and error redaction.
- Run available dependency and secret checks.
- Inventory direct/transitive dependency licenses and repository license/IP statements; do not claim a license prevents copying or overrides applicable law.
- Check release files for secrets, personal data and unintended media.
- Decide controlled private preview versus public source release only after maintainer review.
- Document data retention and local cleanup instructions.
**Exit:** no known critical blocker is hidden; distribution decision is explicitly human-approved.

### WP10 — Release packaging and evidence
- Run clean install, focused tests, aggregate validation, Console smoke and end-to-end synthetic journey on exact final candidate SHA.
- Record workflow URLs, environment, test counts, known failures and limitations.
- Produce operator quickstart, beta scope, release notes marked DRAFT until approval, support/troubleshooting notes and rollback instructions.
- Generate checksums for release artifacts only if packaging supports reproducible output.
- Require explicit maintainer approval before merge, tag, release, publication or deployment.
**Exit:** one candidate SHA, complete evidence bundle, documented limitations and human release decision.

## 4. Sequencing
1. First block — baseline and scope: WP0, WP1, WP2.
2. Second block — user journey: WP3, WP4.
3. Third block — trust and recovery: WP5, WP6.
4. Fourth block — module and adapter integration: WP7, WP8.
5. Fifth block — hardening and release: WP9, WP10.

Parallelize documentation review and independent test design, but serialize writes to shared files and avoid parallel changes to the same code paths.

## 5. Required evidence format
Each work item records work package and acceptance criterion; exact branch and commit SHA; files changed; commands/workflows executed; test results and failures; environment/runtime version; side effects (none for this sprint); maturity before/after; remaining limitation and reviewer.

A test pass is scoped to its exact commit and environment. Never carry forward a green status to a different code SHA without confirming whether intervening commits changed executable code or workflow configuration.

## 6. Beta release gates
- [ ] One selected candidate lineage; branch ancestry and PR dependencies reconciled.
- [ ] Scope and non-goals approved.
- [ ] Clean install succeeds from a clean checkout.
- [ ] Console starts locally and remains loopback-only.
- [ ] Synthetic TEST_ONLY journey passes end-to-end.
- [ ] Task lifecycle and audit/checkpoint tests pass.
- [ ] Authorization negative tests pass.
- [ ] Aggregate validation passes on exact candidate SHA.
- [ ] Operator quickstart and troubleshooting guide verified.
- [ ] Security, privacy, dependency and license review recorded.
- [ ] Release artifact contains no secrets or unintended personal media/data.
- [ ] Known limitations and support boundaries are explicit.
- [ ] Maintainer approval and distribution decision recorded.

## 7. Hard constraints
- $0 new spending; no new paid services or infrastructure.
- GitHub remains canonical source of truth.
- Preserve all existing work and history.
- No merge, release, tag, deployment, external write, live dispatch, unattended agent execution or force-push without explicit separate authorization.
- Synthetic/test-only data only.
- Do not expose the local Console to a network.
- Do not call local checkpoint files a durable SF-001 database.
- Do not claim a beta is complete until exact-SHA evidence and human review exist.

## 8. Definition of success
Success is not the number of files or sprints completed. Success is a bounded Agence beta that a tester can install, start, use for a meaningful local task workflow, inspect, validate, and safely stop — with reproducible evidence and no misleading production claims.
