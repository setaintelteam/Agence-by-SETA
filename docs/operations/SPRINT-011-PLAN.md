# Sprint 011 — Exact Rational Arithmetic and Dimensional Units

**Opened:** 2026-12-12  
**Posture:** zero new spending; offline/local; deterministic; test-only  
**Base:** main commit 4ea989c32f320d05bf7c1542cf93235e4e0bea5b

## Mission
Add exact rational arithmetic and a versioned dimensional unit registry to Agence Book OS. Continue to repair and verify CI baseline defects before treating any new runtime as complete.

## Workstreams
### S11-A — Exact rational engine (P0)
- [x] Canonical numerator/denominator string representation.
- [x] Reduced fractions with positive denominator using BigInt.
- [x] Exact add/subtract/multiply/divide/compare operations.
- [x] Reject malformed values, zero denominators and oversized inputs/results.
- [x] Focused deterministic unit tests.
- [ ] Run targeted tests and full aggregate CI.

### S11-B — Dimensional unit registry (P0)
- [x] Versioned SI subset for length, time and mass.
- [x] Exact rational scale factors; same-dimension conversions only.
- [x] Reject unknown units and dimension mismatch.
- [x] Conversion and immutability tests.
- [ ] Independent review of symbols, base scales and vectors.

### S11-C — Book OS integration
- [x] Wire rational tests into Book-OS aggregate validation.
- [ ] Add rational worksheet operation support without breaking legacy schema.
- [ ] Add book examples and replay vectors.
- [ ] Define decimal precision and rounding before adding decimal formatting.

### S11-D — Carryover qualification
- [ ] Verify Sprint 010 checkpoint/recovery implementation in CI and review crash/concurrency limits.
- [ ] Repair Lean pilot's missing lake-manifest.json workflow failure on a dedicated follow-up.
- [ ] Bind exact Lean theorem statement, assumptions and proof artifact digest to claim promotion.
- [ ] Keep model-generated claims as untrusted proposals.

## Acceptance criteria
1. Rational operations are exact and deterministic within declared bounds.
2. Accepted rationals are canonical and reduced.
3. Unit conversions use exact rational scales and reject incompatible dimensions.
4. No arithmetic path silently coerces exact values to Number.
5. Targeted tests and hosted aggregate CI pass on the final branch head.
6. No new paid dependencies, external actions, production writes or unsupported scientific claims.

## Stop conditions
Stop on precision mismatch, unit ambiguity, resource-limit breach, nondeterminism or any need for paid infrastructure. Do not auto-publish generated arithmetic books or scientific interpretations.
