# Sprint 011 — Execution Log

**Opened:** 2026-12-12  
**Status:** Active; implementation candidate committed; hosted verification pending  
**Branch:** sprint-011-exact-rational-units-current

## Baseline
Main package.json was repaired upstream after a literal escape sequence caused EJSONPARSE before npm could run tests. The previous three workflow failures were package-parse failures; they did not execute repository tests.

The Lean pilot PR #27 separately failed before build because lake-manifest.json was absent. Build, nanoda and axiom audit were skipped. No Lean proof is verified.

## Work completed
- [x] Added BigInt rational arithmetic with canonical, reduced numerator/denominator representation.
- [x] Added exact add, subtract, multiply, divide and compare.
- [x] Added versioned SI subset for length, time and mass.
- [x] Added eight deterministic test groups.
- [x] Added architecture and sprint plan.
- [ ] Confirm package.json integration and all existing validations pass in hosted CI.
- [ ] Review exact scale factors and test vectors independently.
- [ ] Add rational worksheet operation support and replay examples.

## Limitations
Implementation candidate only; hosted CI is pending. Unit registry is not complete SI/UCUM. Decimal rounding, compound units, temperature, currency, uncertainty propagation and TRINE/TAM encoding remain out of scope. No scientific or clinical validity is implied.

## Evidence discipline
Passing arithmetic tests establishes only the tested software behavior. It does not validate biological models, peptide effects, quantum computation or longevity outcomes.

## Baseline CI recovery evidence

The upstream package-manifest repair and preflight validator were verified on main commit 6caaf9256e578f322d929988baae523417bf7205:
- [x] Agence Book-OS Validation run 49010690906 — success; aggregate validation step completed.
- [x] Registry and Authorization Tests run 49010690932 — success.
- [x] Task Envelope Tests run 49010690873 — success.

This confirms the previous EJSONPARSE blocker is repaired on main and that the Sprint 010 aggregate path completed on that tested main commit. It does not verify the new Sprint 011 rational arithmetic files. PR #29 remains a draft and its hosted checks are still pending.
