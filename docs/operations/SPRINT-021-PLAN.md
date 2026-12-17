# Sprint 021 — XXXXXL Client Contract Hardening and Offline Safety

**Opened:** 2026-12-16  
**Planned effort:** 80 focused engineering hours  
**Posture:** no new spending; synthetic data, contract-first implementation and private validation.  
**Status:** Started; initial API-error contract, fixtures and tests are being added. Test execution is not yet verified.

## Mission
Continue Sprint 020 by hardening the shared client contract before choosing a cross-platform UI framework. Deliver a reusable, bounded API-error contract and regression tests; formalize offline synchronization and account-switch safety; turn the six-platform plan into a measurable acceptance matrix. Do not represent a client application, API host, identity provider or sync backend as deployed.

## Work allocation — 80 hours

| Workstream | Hours | Exit evidence |
|---|---:|---|
| A — API error schema and fixtures | 12 | Versioned schema, valid/invalid synthetic examples |
| B — Contract regression tests | 12 | Automated positive/negative tests with reproducible output |
| C — Offline state machine | 14 | Transition table, retry/idempotency rules, conflict cases |
| D — Cache privacy and account isolation | 10 | Threat cases, purge/retention requirements, test vectors |
| E — Six-platform acceptance matrix | 10 | Feature/input/accessibility/security matrix |
| F — API compatibility and migration | 8 | Version negotiation and retained-cache migration cases |
| G — CI validation integration | 8 | CI run evidence; no workflow success assumed |
| H — Documentation and handoff | 6 | Indexes, execution log, blockers and next gate |
| **Total** | **80** | |

## Deliverables
1. API Error 1.0.0 JSON Schema and synthetic fixture.
2. Node test suite covering valid, invalid, boundary and secret-leak cases.
3. Offline/sync transition specification, including logout and account-switch behavior.
4. Cache privacy and cross-account isolation test matrix.
5. iOS, iPadOS, macOS, Windows, Linux and Android acceptance matrix.
6. API compatibility and cached-snapshot migration policy.
7. CI validation evidence or a clearly documented blocker.

## Contract rules
- Error codes are stable machine identifiers; user messages are safe, bounded display text.
- Correlation IDs are opaque and must not contain personal data.
- Field errors are bounded; raw provider payloads, stack traces, prompts, credentials and tokens are forbidden.
- Retry hints are advisory only. The client must still apply method safety, idempotency and bounded backoff.
- Authentication and authorization are server decisions. Cached capabilities and local biometric success do not grant server permissions.
- Logout/account switch cancels pending work, prevents cross-account display, and applies an explicit sensitive-cache purge policy.
- Only safe/idempotent reads may be retried automatically. High-impact operations are never replayed from an offline queue.
- Unknown optional fields may be ignored; unknown required contract versions fail safely.

## Acceptance gates
- [ ] API error schema accepts the canonical synthetic fixture.
- [ ] Negative fixtures and boundary tests reject malformed/oversized values.
- [ ] Tests prove secrets and raw diagnostics are not allowed by schema.
- [ ] Offline transition table covers stale, offline, retryable, conflict, rejected and expired states.
- [ ] Account switch/logout has explicit cache and queue behavior.
- [ ] Platform matrix covers touch, keyboard, pointer, screen reader, text scaling, reduced motion, secure storage and file integration.
- [ ] CI output or an explicit runner/toolchain blocker is recorded.
- [ ] No new endpoint, provider, framework, deployment or store capability is claimed without evidence.

## Guardrails
No spending, paid APIs, hosted compute, developer account purchases, production deployments, store submissions, live task dispatch, real member data or privileged side effects. No secrets or personal records in fixtures. No framework choice until the comparison has equivalent evidence across the same read-only slice.

## Carryover from Sprint 020
Sprint 020's initial workspace schema and validator are committed, but their execution remains unverified. This sprint must not silently upgrade them to tested status. Run npm run validate:client-workspace and the full test suite in a supported Node.js 20+ environment when available; capture exact command, environment, exit code and commit.
