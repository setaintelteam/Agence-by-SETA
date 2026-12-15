# AAR-013 — Balanced Ternary Mathematics

**Book ID:** `aar-013`  
**Version:** 0.1.0  
**Maturity:** L1 package initialization; chapter 01 is a draft.  
**Series:** Arithmetic and Computational Foundations  
**Dependency:** AAR-001 — Universal Arithmetic Engine

## Purpose

A rigorous, implementation-neutral introduction to balanced ternary as a positional number system. The book covers representation, arithmetic, conversion, range, comparison with other bases, implementation considerations and conformance testing.

Balanced ternary uses three digit values: -1, 0 and +1. A common written alphabet is T, 0 and 1, where T denotes negative one. The book will explicitly distinguish mathematical notation from any particular software encoding.

## Scope

- Positional notation and powers of three.
- Balanced digits and uniqueness of representation.
- Positive and negative integer representation.
- Conversion between decimal, binary and balanced ternary.
- Addition, subtraction, multiplication and division.
- Negation and arithmetic symmetry.
- Fixed-width and arbitrary-precision implementation choices.
- Serialization, parsing and validation.
- Test vectors, properties and implementation comparisons.
- Use in TRINE and related SETA arithmetic work.

## Non-goals

- No claim that balanced ternary is universally faster, smaller, more accurate or more secure than binary.
- No assumption that commodity processors natively execute balanced-ternary instructions.
- No cryptographic security claims based on numeral base alone.
- No production arithmetic runtime is included in this documentation package.

## Contents

See [chapter index](chapters/README.md).

## Evidence and validation policy

Distinguish mathematical identities, implementation-specific performance measurements, simulation results and design hypotheses. Performance claims require reproducible benchmarks on identified hardware and software. All examples should include expected outputs and edge cases.

## Trust and provenance

- Default capability: read-only.
- Signature: not yet issued.
- SETA VERA provenance: pending.
- License: not yet assigned.
- Validation: package schema and content checks remain required.
- This package is educational documentation, not an executable arithmetic service.

## Version history

- 0.1.0 — initial package identity, scope and chapter plan.
