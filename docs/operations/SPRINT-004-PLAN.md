# SETA BUILD SPRINT 004 — Security and Contract Hardening

**Proposed window:** 2026-12-10 through 2026-12-16  
**Status:** In progress — S4-01 through S4-04 contracts committed; Sprint 004 CI workflow registered; hosted test run pending  
**Base:** `sprint-003/native-agence-core-v2`  
**Working branch:** `sprint-004/security-and-contract-hardening`  
**Prerequisite:** Review and resolve Sprint 003 PR #3 before treating this increment as integrated.

## Objective

Harden the native Agence core's trust boundaries and adapter contracts. Convert identity, authorization, approval, and adapter assumptions into versioned interfaces and executable tests without enabling live execution or selecting unverified infrastructure.

## Starting point

Sprint 003 provides an in-memory dispatcher, explicit adapter registry, fail-closed mode/capability evaluation, lifecycle integration, and simulation-only behavior. Sprint 004 now requires injected identity and approval verifiers at dispatch; those trusted implementations are not included. Adapter callbacks remain trusted JavaScript and are not sandboxed; idempotency is process-local; there is no durable event store, queue, identity provider, or production runtime. PR #3 is still a draft and its CI success does not establish production readiness.

## Work packages

### S4-01 — Identity boundary contract
- Define a typed principal/identity-verification interface and trust boundary.
- Specify issuer, subject, audience, expiry, revocation, and provenance fields.
- Treat caller-supplied identity claims as untrusted until verified by an implementation.
- Add tests for missing, malformed, expired, revoked, forged, and mismatched identities.
- Do not select or activate an identity provider in this sprint.

### S4-02 — Authorization and approval semantics
- Define capability and resource/action scope semantics.
- Bind approval to an exact task, action, resource, principal, and expiry.
- Specify revocation and replay handling.
- Add deny-by-default tests for scope substitution, replay, expired approval, and missing authority.
- Keep TEST_ONLY, simulation, and live modes distinct; live remains rejected.

### S4-03 — Adapter contract and fixtures
- [x] Define a versioned adapter descriptor, invocation, result, and error contract.
- [x] Add strict executable validators, versioned JSON Schema, and positive/negative fixtures.
- [x] Require validated descriptors at registration and normalize dispatcher invocations/results.\n- [x] Implement cooperative timeout and caller cancellation with terminal lifecycle outcomes.
- Declare supported modes, required capabilities, payload schema, timeout, cancellation, and idempotency expectations.
- Add valid and invalid fixtures, including unknown adapter, unsupported mode, malformed payload, timeout, cancellation, duplicate request, and handler failure.
- Keep adapters explicitly registered; do not enable write-capable integrations.

### S4-04 — Audit-event contract
- [x] Define structured event fields for actor/principal provenance, task, action, resource, policy decision, approval reference, adapter, result, timestamp, and correlation/idempotency identifiers.
- [x] Specify strict allowlist/redaction rules; reject credentials, tokens, raw payloads, free text, and unnecessary personal data.
- [x] Treat this as an event contract only; no durable or append-only storage is claimed.

### S4-05 — CI and evidence
- Run the full repository test suite from a clean checkout.
- Ensure GitHub Actions validates the same contracts and fixtures.
- Record commit SHA, runtime version, commands, test results, and known limitations.
- Update the maturity/evidence record without overstating integration or deployment status.

## Acceptance criteria

- [ ] Identity interface and trust assumptions are documented and versioned.
- [ ] Identity threat cases have executable tests.
- [ ] Approval is bound to exact task/action/resource scope and has expiry/revocation semantics.
- [ ] Authorization fails closed for missing, invalid, expired, revoked, or out-of-scope authority.
- [ ] Adapter descriptor, invocation, result, and error schemas are versioned.
- [ ] Adapter conformance fixtures cover positive, negative, boundary, timeout, cancellation, duplicate, and failure paths.
- [x] Audit-event schema includes attribution and redaction requirements.
- [ ] Full test suite and hosted CI pass, with evidence recorded.
- [x] Register a dedicated Node.js 20/22 Sprint 004 CI workflow on the default branch and working branch.
- [ ] Live execution remains rejected and no production integration is activated.

## Explicitly out of scope

- Selecting or activating a live identity provider.
- Sandboxing arbitrary adapter code.
- Enabling external side effects or write-capable adapters.
- Production queue, network listener, secrets manager, or deployment.
- Claiming durable SF-001 persistence or cross-process idempotency.
- Retiring or disabling Make scenarios.
- Paid services, rented VPS, or physical GPU execution.

## Dependencies and sequencing

1. Review Sprint 003 PR #3 and resolve any blocking review/CI findings.
2. Implement S4-01 and S4-02 before relying on authorization claims.
3. Implement S4-03 fixtures and conformance tests.
4. Define S4-04 audit events and redaction.
5. Run clean-checkout and hosted CI verification; publish evidence.

## Follow-on candidates

- SF-001 persistence qualification harness and backend-neutral integrity/recovery tests.
- Concurrency-safe idempotency and bounded queue contracts.
- Read-only adapter candidate after credential scopes and permission boundaries are reviewed.
- Domain parity work for SREEK OS, FVGPU-001, TRINE, and TRIKA.

**Definition of done:** The native core has reviewable, testable identity, authorization, adapter, and audit contracts; CI evidence is recorded; and all live execution and production claims remain gated by separate verification.
