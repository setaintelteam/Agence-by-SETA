# DECIMA Exact Decimal Arithmetic 001

**Status:** Reference arithmetic engine implemented on Sprint 021 branch; not merged or production-qualified.

## Representation

DECIMA represents a value as an arbitrary-precision signed integer coefficient and a decimal scale:

`value = coefficient × 10^(-scale)`

For example, `-12.340` is `{ coefficient: -12340n, scale: 3 }`. The representation never passes through JavaScript Number. Input scale is preserved unless the caller explicitly normalizes.

## Implemented operations

- Strict plain-decimal parsing and formatting; exponent notation and ambiguous leading zeroes are rejected.
- Exact scale-aligned addition and subtraction.
- Exact multiplication when the resulting scale is within the declared limit.
- Division with mandatory target scale and explicit rounding mode: toward-zero, floor, ceiling, half-up and half-even.
- Exact comparison and explicit normalization.
- Limits: 18 fractional digits and 1,000 coefficient digits.

## Precision and money

DECIMA is a numeric primitive, not a complete money type. Currency identity, minor-unit rules, tax rules, accounting policy, and jurisdiction-specific rounding belong in a separate typed money contract. Never infer currency from a decimal value. No binary floating-point conversion is used by this engine.

Multiplication refuses scale loss. Division always requires a target scale and rounding rule. A caller cannot rely on a hidden default precision.

## Files

- `src/arithmetic/decima.mjs`
- `tests/arithmetic/decima.test.mjs`

Run `npm run validate:decima`.

## Limitations

No decimal transcendental functions, currency conversion, tax calculations, ledger posting, locale parsing, or production financial integration. This engine is a deterministic reference implementation; hosted tests and independent review are required before promotion.
