# Sprint 011 — Exact Rational Arithmetic and Dimensional Units

**Opened:** 2026-12-12  
**Posture:** zero new spending; offline/local; deterministic; test-only  
**Base:** main commit 3d861a13efaf6d9be846c83b91dcd634902c7e27

## Mission

Give Agence arithmetic books a shared exact rational engine and a versioned dimensional unit registry, while repairing the package-manifest defect that currently blocks all main-branch CI.

## Workstreams

### S11-A — Restore baseline CI (P0)
- [x] Identify root cause: package.json ends with literal backslash-n characters, so npm fails with EJSONPARSE before any tests run.
- [x] Repair package.json on this sprint branch and keep it valid JSON.
- [ ] Confirm the three existing workflow suites progress beyond dependency installation.
- [ ] Investigate any subsequent failures; do not weaken tests to obtain green CI.
- [ ] Record exact run IDs and tested commit.

### S11-B — Exact rational engine (P0)
- [x] Define canonical numerator/denominator string representation.
- [x] Implement reduced rationals with positive denominator using BigInt.
- [x] Add exact add/subtract/multiply/divide/compare operations.
- [x] Reject malformed values, zero denominators and oversized inputs/results.
- [x] Add focused deterministic unit tests.
- [ ] Execute targeted tests and full aggregate CI.

### S11-C — Dimensional unit registry (P0)
- [x] Define versioned exact SI subset for length, time and mass.
- [x] Convert only within compatible dimensions using rational scales.
- [x] Reject unknown units and dimension mismatch.
- [x] Add conversion and immutability tests.
- [ ] Review unit symbols, base scales and test vectors independently.

### S11-D — Book OS integration
- [x] Wire rational tests into validate:book-os and validate:all.
- [ ] Add rational worksheet operation support without breaking legacy worksheet schema.
- [ ] Add proof/replay vectors and book examples.
- [ ] Add explicit rounding/decimal policy before any decimal formatting operation.

### S11-E — Carryover qualification
- [ ] Repair Lean pilot's missing lake-manifest.json failure on a dedicated follow-up branch/PR.
- [ ] Bind Lean proof output to exact claim proposition, assumptions and proof artifact digest before any PROVEN promotion.
- [ ] Verify Sprint 010 checkpoint implementation under CI and review single-writer/crash-window limits.
- [ ] Keep model-generated claims as untrusted proposals.

## Acceptance criteria

1. All rational operations are exact and deterministic within declared bounds.
2. All accepted rationals are canonical and reduced.
3. Unit conversions use exact rational scales and reject incompatible dimensions.
4. No arithmetic path silently coerces values to Number.
5. npm install/validation starts successfully from the package manifest.
6. Targeted tests and full hosted CI pass on the final branch head.
7. No new paid dependencies, external actions, production writes or unsupported science claims.

## Stop conditions

Stop on a precision mismatch, unit ambiguity, resource-limit breach, nondeterministic result, package integrity issue or any need for paid infrastructure. Do not auto-publish generated arithmetic books or scientific interpretations.
