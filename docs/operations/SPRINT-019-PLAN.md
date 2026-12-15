# Sprint 019 — Provider Adapter Conformance and Read-only Integration Foundation

**Sprint ID:** SPRINT-019  
**Opened:** 2026-12-14  
**Planning ceiling:** 40 focused engineering hours; elapsed time is not measured.  
**Posture:** documentation-first, TEST_ONLY, offline, no new spending.  
**Status:** initial implementation slice committed; full sprint remains open.

## Mission
Turn the existing provider adapter contract and JSON Schema into a reusable, testable conformance boundary. Prepare the first read-only reference integration without connecting to a live provider or claiming certification.

## Work allocation
| Workstream | Planned hours | Priority |
|---|---:|---|
| A. Contract and schema audit | 5 | P0 |
| B. Descriptor/invocation/result validation | 8 | P0 |
| C. Capability, mode, operation and deadline preflight | 7 | P0 |
| D. Result reconciliation, replay and idempotency invariants | 6 | P0 |
| E. Synthetic reference descriptor, diagnostics and tests | 6 | P1 |
| F. Documentation, CI, security review and handoff | 8 | P0 |
| **Total** | **40** | |

## Implemented in this initial slice
- Reuse the existing Provider Adapter Contract 1.0.0 JSON Schema.
- Add deterministic descriptor, invocation and normalized-result validation.
- Enforce adapter/version binding, operation allowlist, declared modes, required capabilities, idempotency keys and deadlines.
- Require simulation support and scoped idempotency for write-capable descriptors.
- Enforce result identity/mode binding, timestamp order, success shape and no automatic retry for unknown outcomes.
- Add pure replay classification: reuse a known prior result, reject key conflicts, or require reconciliation for ambiguous outcomes.
- Add recursive exact-value redaction for explicitly supplied secret strings.
- Add versioned reference lookup input/output schemas, synthetic payload fixtures, a read-only reference descriptor, CLI validator, focused tests and CI workflow.

## Remaining work packages
1. Audit all schema branches and add negative schema fixtures for every required field.
2. Extend conformance tests to rate-limit/provider-error normalization, cancellation semantics, duplicate invocation under concurrency and provider-specific reconciliation.
3. Add schema compatibility tests for additive/minor and breaking/major version behavior.
4. Add security review for structured log allowlists, data minimization, secret discovery and provider-reference handling.
5. Run focused tests and hosted CI on the exact final PR head; no pass is claimed before observing results.
6. Design durable, atomic idempotency reservation only after selecting and qualifying a persistence backend.
7. Keep provider certification open until a real read-only adapter is independently reviewed and tested.

## Acceptance criteria
- Strict JSON Schema validation passes for descriptor, invocation and result fixtures.
- All preflight checks fail closed with stable machine-readable codes.
- No provider call occurs during validation and tests.
- Duplicate/ambiguous outcomes cannot be automatically replayed without reconciliation.
- Synthetic fixture is never represented as a configured or live provider.
- Hosted CI passes on the exact final head before L4 status is claimed.

## Explicit non-goals
No production provider credentials, API calls, external writes, live dispatch, paid infrastructure, identity issuer selection, durable database selection or production certification.
