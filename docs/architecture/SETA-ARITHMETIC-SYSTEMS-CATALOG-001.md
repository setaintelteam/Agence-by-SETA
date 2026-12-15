# SETA Arithmetic Systems Catalog 001

**Document ID:** SETA-ASC-001  
**Status:** L2 catalog; each engine has an evidence-aware maturity state.  
**Parent:** SETA-MLF-001 and SAIP-001  
**Cost posture:** $0 new spending; offline/reference implementation first.

## 1. Purpose

Inventory the arithmetic domains needed by SETA LLMs, scientific books, simulation software, Console, ATLAS and SF-001. Distinguish exact computation from approximation, logical reasoning and empirical evidence.

## 2. Arithmetic engine portfolio

| Engine ID | Engine | Responsibility | Initial status |
|---|---|---|---|
| AR-INT | Exact integer | Arbitrary-precision signed integer operations | Reference engine in Sprint 019 branch |
| AR-BAL3 | Balanced ternary | Canonical balanced-ternary encode/decode and arithmetic | Reference engine in Sprint 019 branch |
| AR-RAT | Rational | Reduced numerator/denominator exact arithmetic | Prototype on separate Sprint 011 PR #29 |
| AR-DEC | Decimal | Base-10 coefficient/scale and explicit rounding | Tested on Sprint 021 branch; hosted validation evidence recorded in registry |
| AR-FIX | Fixed point | Scaled integer arithmetic and overflow policy | Prototype on separate Sprint 018 PR #43 |
| AR-FLOAT | Floating point | Approximate numerical operations and error policy | Proposed |
| AR-INTV | Interval | Outward-rounded enclosures and bound propagation | Tested on Sprint 021 branch; hosted validation evidence recorded in registry |
| AR-UNIT | Dimensional units | Unit-aware quantities and conversions; current SI subset limited | Prototype on separate Sprint 011 PR #29 |
| AR-VEC | Vector/tensor | Shape-aware array and tensor operations | Tested decimal vector/matrix subset on Sprint 021 branch |
| AR-SYM | Symbolic | Expression trees, simplification and equivalence obligations | Proposed |
| AR-PROB | Probability/statistics | Distributions, estimators, sampling and statistical summaries | Proposed |
| AR-CALC | Calculus/differential | Differentiation, integration and numerical ODE/PDE solvers | Proposed |
| AR-OPT | Optimization | Constraints, objective functions and optimization algorithms | Proposed |
| AR-MOD | Modular/number theory | Modular arithmetic, gcd, congruences and finite domains | Implemented reference; hosted tests pending |
| AR-GEO | Geometry/spatial | Coordinate geometry, transformations and geometric predicates | Proposed |
| AR-PROOF | Proof/verification | Invariants and independently checked formal proofs | Lean pilot on separate Sprint 008 PR #27 |
| AR-CHECK | Independent recalculation | Cross-engine recomputation and discrepancy reporting | Proposed |

## 3. Required arithmetic semantics

Every engine declares accepted types and canonical encodings; exact versus approximate result semantics; precision, scale and rounding; overflow, underflow and divide-by-zero behavior; domain limits and maximum input size; deterministic behavior and random seed policy; error/uncertainty propagation; unit/shape metadata; supported and unsupported operations; serialization/version compatibility; provenance and verification method.

## 4. Precision policy

1. Exact integers for counts, indices, IDs and integer accounting units.
2. Rational arithmetic when exact fractions are required and bounds are acceptable.
3. Decimal arithmetic for money and decimal business rules; currency and minor-unit policy explicit.
4. Fixed point only with declared scale, rounding and overflow rules.
5. Floating point for workloads requiring its performance and ecosystem; disclose approximation and error.
6. Intervals when guaranteed enclosures are required and outward rounding is supported.
7. Never silently convert exact values to floating point.
8. A numeric confidence score is not proof or empirical validation.

## 5. Specialized domain separation

- Financial arithmetic: exact minor units, currency identity, scale and rounding; no binary floating-point money calculations.
- Scientific arithmetic: units, dimensions, tolerances, uncertainty and provenance travel with values.
- ML arithmetic: tensor shapes, dtype, device, precision and deterministic settings are recorded.
- Probability: distinguish probability, frequency, likelihood, estimate and assumption.
- Symbolic math: equivalence is distinct from numeric agreement at one sample point.
- Formal verification: proof scope includes theorem, kernel, axioms and source revision.
- Geometry: coordinate reference systems and units are explicit.
- Optimization: feasibility, objective, constraints, tolerance and convergence are reported separately.

## 6. Cross-engine conformance

The benchmark should cover integer boundaries; balanced-ternary round trips; rational reduction and division-by-zero; decimal rounding; fixed-point scale/overflow; interval containment and monotonicity; unit conversion and dimensional mismatch; tensor shape and matrix cases; symbolic identity and counterexample rejection; probability normalization; calculus error reporting on analytic fixtures; optimization feasibility; modular congruences; geometric invariance; proof-kernel acceptance/rejection; and independent engine disagreement detection.

Synthetic fixtures are test data, not empirical scientific findings.

## 7. Implementation order

Foundation: exact integer, balanced ternary, rational, decimal and dimensional units.  
Reliability: fixed point, interval, floating point and independent verification.  
AI compute: vector/tensor and probability/statistics.  
Mathematical reasoning: symbolic, calculus/differential and optimization.  
Specialized domains: modular/number theory and geometry/spatial.  
Proof: formal verifier adapters and proof-carrying result envelopes.

## 8. Existing repository work to reconcile

These are separate unmerged work lines; do not assume they are present on every branch:
- Sprint 018 TRINE/TRIKA prototype and conformance work: PR #43.
- Sprint 011 rational arithmetic and SI-unit subset: PR #29.
- Sprint 008 Lean formal-proof pilot: PR #27.
- Sprint 019 arithmetic benchmark runner and integer/balanced-ternary reference engine: PR #49.
- Sprint 020 Hugging Face discovery and candidate evaluation intake: PR #50.

Review and merge deliberately; do not duplicate their code or mark it integrated until branch ancestry and merge status confirm it.
