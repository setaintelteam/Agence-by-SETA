# Exact Rational Arithmetic and Unit Registry 001

**Status:** L3 implementation candidate; hosted CI pending.  
**Posture:** offline, deterministic, no new dependencies or spending.

## Purpose
Extend the existing BigInt integer reference engine into exact fractions and unit-aware conversions for arithmetic books, worksheets, task graphs and reproducible research. Exact values must never be silently coerced to JavaScript Number.

## Rational representation
A rational is `{ numerator: "-3", denominator: "4" }`. The engine normalizes to a positive nonzero denominator, reduces by GCD, and represents zero as 0/1. It rejects leading zeroes, plus signs, whitespace, decimal/exponent notation, negative zero, zero denominators and unknown object fields. Inputs are bounded to 1,000 digits; results to 2,000 digits. BigInt performs all arithmetic.

Operations: create/parse, add, subtract, multiply, divide, compare and canonical display. No implicit decimal rounding is provided. A future decimal adapter must declare precision and rounding mode.

## Unit registry 1.0.0
Exact SI subset: length (m, cm, mm, km), time (s, min, h), mass (kg, g, mg). Every unit has a dimension and exact rational scale to its base unit. Conversion is allowed only within the same dimension.

## Non-goals
Not a complete SI/UCUM registry. No compound units, affine temperature, currency, significant figures, uncertainty propagation or TRINE/TAM wire-format conformance. Exact arithmetic alone does not validate a scientific model or its empirical assumptions.

## Verification
Eight test groups cover canonicalization, invalid input, exact operations, comparison, size bounds, unit conversion, incompatible units and immutability. Hosted CI must pass before maturity is raised.
