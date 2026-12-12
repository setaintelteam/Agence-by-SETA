# Exact Rational Arithmetic and Unit Registry 001

**Status:** L3 implementation candidate on Sprint 011 branch; hosted CI pending.  
**Posture:** offline, deterministic, no new dependencies or spending.

## Purpose

Extend the existing BigInt integer reference engine into exact fractions and unit-aware conversions. This engine is for arithmetic books, worksheets, task graphs and reproducible research calculations. It must never silently convert exact values to JavaScript Number.

## Rational representation

A rational is represented as two canonical base-10 integer strings:

`{ numerator: "-3", denominator: "4" }`

Invariants:
- denominator is positive and nonzero;
- numerator and denominator are reduced by their greatest common divisor;
- zero is always `0/1`;
- no leading zeroes, plus signs, whitespace, decimal notation, exponent notation or negative zero;
- maximum input magnitude is 1,000 decimal digits; maximum intermediate/result magnitude is 2,000 digits;
- all arithmetic uses BigInt internally.

Operations: create/parse, add, subtract, multiply, divide, compare and canonical display. Division by zero and size overflow fail closed.

No implicit decimal rounding is provided. A later decimal adapter must declare precision, rounding mode and remainder handling.

## Unit registry 1.0.0

Initial exact SI subset:
- length: m, cm, mm, km;
- time: s, min, h;
- mass: kg, g, mg.

Each unit has a dimension and an exact rational scale to its base unit. Conversion is allowed only within one dimension. Unknown units and dimension mismatches are errors.

## Non-goals

- Not a complete SI/UCUM registry.
- No compound units, affine temperature scales, currency, significant-figure policy or uncertainty propagation yet.
- No binary floating point as an authoritative representation.
- No claim of TRINE/TAM wire-format conformance; balanced ternary serialization is a separate contract.
- No biological or clinical validation is implied by exact arithmetic.

## Verification

The unit tests cover canonicalization, negative denominators, zero, arithmetic identities/examples, division by zero, large values, exact unit conversion, incompatible dimensions and immutability. The package validator is wired into Book-OS aggregate validation. Hosted CI evidence is required before marking this engine verified.
