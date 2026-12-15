# AAR-013 — Balanced Ternary Mathematics

**Book ID:** aar-013  
**Version:** 0.1.0  
**Maturity:** L1–L2 outline; Chapters 01–05 are draft material.

## Purpose

Teach balanced ternary from its mathematical foundations through practical representation and verification. This volume is a companion to AAR-001 and a prerequisite reference for AAR-014 (TRINE Language and Arithmetic).

## Contents

1. [Balanced Ternary: Digits, Place Values and Representation](01-balanced-ternary-foundations.md) — draft.
2. [Conversion Between Decimal, Binary and Balanced Ternary](02-conversion-decimal-binary-balanced-ternary.md) — draft.
3. [Addition, Subtraction and Negation](03-addition-subtraction-negation.md) — draft.
4. [Multiplication and Division](04-multiplication-and-division.md) — draft.
5. [Fixed-Width Representation and Range](05-fixed-width-representation-and-range.md) — draft.
6. Parsing, Serialization and Canonical Forms — planned.
7. Algorithms and Implementation Strategies — planned.
8. Reference Vectors and Property-Based Tests — planned.
9. Performance Measurement and Fair Comparisons — planned.
10. Applications, Limitations and Open Questions — planned.

## Verification assets

- [Machine-readable reference vectors and test instructions](../../examples/balanced-ternary/README.md).
- [Exact BigInt reference implementation](../../src/arithmetic/balanced-ternary.mjs).
- [Exhaustive conformance tests](../../tests/balanced-ternary.test.mjs).

## Operating principles

- State the digit alphabet and its numeric mapping explicitly.
- Keep mathematical values separate from textual and machine encodings.
- Show intermediate steps for worked conversions and arithmetic examples.
- Include zero, negative values and representation boundaries in tests.
- Compare implementations using reproducible workloads and declared hardware.
- Do not infer security, speed or energy advantages from the base alone.
- Preserve source versions, assumptions and benchmark methodology.

## Research limitations

Balanced ternary is a well-defined positional number system. Its existence does not imply native hardware support or a performance advantage on a given platform. Those claims require implementation and measurement.

## Provenance

- Evidence class: MATHEMATICAL FOUNDATIONS / DOCUMENTATION.
- External datasets: none bundled.
- Model references: none bundled.
- Signature status: unsigned; read-only inspection only.
- SETA VERA provenance: pending.

## Version history

- 0.1.0 — initial chapter map and first draft chapter.
- 0.1.0 — Chapters 02 and 03 added as draft educational material.
- 0.1.0 — Chapters 04 and 05 added as draft educational material.
