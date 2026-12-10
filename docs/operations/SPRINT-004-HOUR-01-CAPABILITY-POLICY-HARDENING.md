# Sprint 004 — Hour 1: Capability Policy Hardening

**Branch:** `sprint-004/active-execution`  
**Base:** current `main` head `25eae9f7f56f1a4bbf43b2a4d61cf89f5b27d4e1`  
**Status:** Implementation and adversarial tests committed; CI execution not yet available.

## Findings and changes

The current default branch already contained a capability evaluator at `src/authorization/evaluate-capabilities.mjs`. Rather than porting the older task-policy evaluator from a stale sprint branch, this sprint continues from the current `main` architecture.

Hardening changes:
- Strict RFC 3339 timestamp parsing with calendar validation, including leap-year handling.
- Reject whitespace-only principal identifiers and issuer values.
- Reject whitespace-only operation identifiers.
- Reject empty or whitespace-only resource identifiers.
- Reject unsupported execution modes even if an operation lists them.
- Reject empty, whitespace-only, and duplicate required capabilities.

Added `tests/authorization/evaluate-capabilities.test.mjs` with coverage for:
- Exact-scope allow.
- Blank principal, operation, and resource identifiers.
- Empty/blank and duplicate required capabilities.
- Unsupported execution mode.
- Future grant start and exclusive expiry boundary.
- Impossible and non-RFC3339 timestamps.
- Explicit deny overriding allow.
- Resource-scope mismatch.

The evaluator remains pure over caller-supplied, already-resolved trust evidence. It does not authenticate users, verify signatures, fetch authoritative grants, or execute tasks. Those responsibilities remain with a future trusted host boundary.

## Commits

- Adversarial tests: `af6a5e1`
- Policy hardening: `6663981`
- RFC 3339 regex correction: `4340b66`

## Validation

CI has not executed these tests yet. A regex escaping issue was caught during source review and corrected in commit `4340b66`; do not treat the tests as passed until the workflow runs.
