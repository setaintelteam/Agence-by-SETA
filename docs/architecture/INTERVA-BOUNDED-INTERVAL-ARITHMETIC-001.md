# INTERVA Bounded Decimal Interval Arithmetic 001

**Status:** Reference interval engine implemented on Sprint 021 branch; not merged or production-qualified.

## Model

An interval is a closed pair of DECIMA endpoints `[lower, upper]` with `lower <= upper`. It represents an enclosure of possible values, not a probability distribution or a confidence score.

## Implemented operations

- Ordered interval construction and containment.
- Addition and subtraction using endpoint rules.
- Multiplication using all four endpoint products.
- Division using all four endpoint quotients and outward-directed floor/ceiling rounding at a caller-specified scale.
- Explicit rejection of divisor intervals containing zero.
- Intersection and width.

## Correctness boundary

The interval division operation uses DECIMA's exact integer coefficient arithmetic and directed rounding. The result is an enclosure at the selected decimal scale. This is not a general-purpose interval library for transcendental functions, floating-point rounding modes, units, or arbitrary scientific solvers.

The engine fails if DECIMA scale bounds are exceeded rather than silently dropping precision. Every consumer must preserve the endpoint scale and engine version.

## Files

- `src/arithmetic/interva.mjs`
- `tests/arithmetic/interva.test.mjs`

Run `npm run validate:interva`.

## Non-goals

No probability semantics, statistical confidence intervals, automatic uncertainty estimation, symbolic simplification, or production scientific/clinical conclusions. An interval is only as valid as its input bounds and the assumptions used to construct it.
