# Sprint 026 — Agence Integration & Beta Finalization

**Status:** Active — architecture baseline and contract work in progress.  
**Branch:** `sprint-026/agence-integration-beta-finalization`  
**Tracking:** [Issue #64](https://github.com/setaintelteam/Agence-by-SETA/issues/64)  
**Parent:** `sprint-025/agence-beta-hardening` at `e1f609ff217ef642e3bfd71d3145a8b47fd524ef`

## Objective

Move Agence from a validated local Console candidate toward an integrated, modular platform. Preserve the existing architecture and establish evidence-backed interfaces before adding runtime coupling.

## Work packages

1. Architecture inventory and source-of-truth map.
2. SF-001 storage contract, adapter boundaries, and recovery qualification.
3. VERA identity-provider boundary and fail-closed authorization.
4. Bounded agent orchestration contract and scheduler controls.
5. Audit/provenance event contract and integrity limits.
6. Local integration harness and contract tests where implementation supports them.
7. Release governance and exact-SHA verification.

## Baseline facts

- Sprint 025 code candidate `6fcc1b5a4f0d52ee3d025d1e8266d92e3af3aca9` passed Node.js 22 clean install and aggregate validation in [run #49502098892](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49502098892): 186 tests passed, 0 failed.
- Parent branch current SHA at Sprint 026 kickoff: `e1f609ff217ef642e3bfd71d3145a8b47fd524ef`; commits after the tested code candidate were documentation-only.
- Sprint 025 PR #63 remains draft/open and unmerged.
- Existing local task checkpoint implementation exists in `src/books/task-engine-persistence.mjs`; it is a single-writer local filesystem checkpoint, not an SF-001 database or distributed ledger.
- Existing identity/authorization contracts and pure policy evaluation exist; there is no selected trusted identity provider or live authorization service.
- Existing task graph supports deterministic bounded local DAG execution, retries (allowlisted transient codes), cooperative cancellation between tasks, and optional local checkpoint persistence. It is not a distributed agent scheduler.

## Acceptance

- [x] Inventory identifies implemented code, specification-only contracts, and missing integration with exact paths.
- [x] SF-001 contract defines versioning, idempotency, consistency, recovery, and adapter conformance without overstating current persistence.
- [x] VERA boundary specifies trusted issuer, principal resolution, scope, expiry, revocation, and default-deny behavior.
- [x] Agent orchestration contract defines capabilities, budgets, timeouts, cancellation, retry, approval and non-dispatch simulation.
- [x] Audit/provenance contract and versioned event schema define event fields, integrity, retention, and evidence references.
- [x] Audit-event schema tests pass; aggregate validation passed on code SHA `e94732e` (196 tests, 0 failures). Further integration tests and final review remain.
- [ ] Recovery, security, IP/license, and release documents match evidence.
- [ ] Human maintainer approves any release; production remains out of scope.

## Hard constraints

- $0 new spending. No new paid services, APIs, hosting, or infrastructure.
- GitHub remains canonical; no Make-dependent runtime.
- Loopback-only, synthetic TEST_ONLY data, and no external dispatch.
- No public exposure, production deployment, external writes, or unattended agent actions.
- No real personal, financial, health, credential, or confidential data in tests.
- No automatic merge, tag, or publication.
- Hashes are integrity checks, not proof of identity or authorship. No unhackable cryptography claims.
- Separate design, prototype, tested, integrated, and production-qualified maturity claims.

## Delivery sequence

1. Map existing code and contracts.
2. Publish storage, identity, orchestration, and audit interface contracts.
3. Add minimal deterministic conformance tests for the contracts.
4. Run aggregate validation on the exact final code SHA.
5. Update release maturity and hand off unresolved production gates.
