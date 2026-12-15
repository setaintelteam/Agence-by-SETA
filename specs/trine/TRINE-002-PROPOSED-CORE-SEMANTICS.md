# TRINE-002 — Proposed Core Semantic Decisions

**Status:** PROPOSAL FOR REVIEW — not yet normative  
**Depends on:** TRINE-001 and TRINE/TRIKA Shared Conformance Plan 001

This document narrows the open language decisions into a coherent first implementation target. It is a review proposal; implementation must not silently treat it as an approved language standard.

## 1. Canonical balanced-ternary literals

- Source alphabet: `-`, `0`, `+`, with values −1, 0, +1.
- Canonical payloads are most-significant trit first. Source code wraps the payload as `bt"..."` so a trit sequence cannot be confused with an arithmetic operator; e.g. `bt"+-"` denotes 2. The machine-readable conformance vectors store the payload without the source wrapper.
- The sole zero representation is `0`.
- Multi-trit integer literals may not contain leading zero trits.
- Empty literals, whitespace inside a literal, separators, and any other characters are lexical errors unless a later grammar version explicitly introduces them.
- Internal arithmetic representations may be little-endian; source serialization must remain canonical and independent of internal storage order.
- Parsing and formatting must round-trip: formatting a parsed value and reparsing it returns the same value.

## 2. Integer arithmetic and TAM

- Mathematical reference arithmetic uses unbounded signed integers.
- TAM words are exactly 27 trits, interpreted as signed balanced ternary.
- Proposed signed range: `[-3812798742493, 3812798742493]`, calculated as `±(3^27−1)/2`.
- TAM overflow is a typed execution fault; no wrapping, saturation, or silent truncation.
- Addition, subtraction, multiplication and negation are exact before the TAM range check.
- Comparisons are mathematical signed-integer comparisons.
- Conversion from external binary integers is explicit and range-checked.
- Unspecified opcodes and malformed word encodings are rejected.

## 3. Division proposal

For integer operands `a` and nonzero `b`:

- Quotient rounds toward zero.
- Remainder has the sign of `a` or is zero.
- The identity `a = q*b + r` holds and `|r| < |b|`.
- Division by zero produces a typed arithmetic fault.
- The minimum TAM value divided by −1 is handled by the ordinary range rule: if the mathematical result is outside the TAM range, raise overflow.
- No operation may depend on host-language division behavior without a conformance test.

This proposal deliberately chooses truncation-toward-zero semantics to make quotient and remainder behavior explicit across host platforms.

## 4. Kleene K3

- Values are exactly `FALSE`, `UNKNOWN`, and `TRUE`.
- AND, OR and NOT use the full strong Kleene truth tables in the shared conformance plan.
- UNKNOWN is never implicitly coerced to FALSE or TRUE.
- Comparisons involving an unavailable/indeterminate operand produce UNKNOWN where the operator's domain permits an indeterminate result; invalid operand types remain typed errors.
- Evaluation order and short-circuit behavior are not inferred from truth tables. The initial interpreter proposal is left-to-right, with short-circuit rules specified per operator in a later grammar appendix.

## 5. Fixed point `fix<18,9>` proposal

Proposed interpretation: 18 decimal digits of total precision, with 9 fractional decimal digits.

- Scale is exactly `10^9`; the stored coefficient is a signed integer.
- Proposed coefficient range is `[-999999999999999999, 999999999999999999]`.
- Decimal input is parsed from text, not binary floating point.
- Addition, subtraction and comparison operate on scaled integer coefficients.
- Multiplication/division use an explicitly named rounding mode and checked intermediate arithmetic.
- Initial proposal for rounding: round half to even. This requires explicit approval and tie-case vectors before it is normative.
- Overflow is a typed fault; no saturation.
- Negative zero is normalized to zero.
- Canonical serialization uses a sign only for negative values, exactly nine fractional digits, and no grouping separators.
- Currency is a domain annotation, not an implicit property of every fixed-point number; currency code and minor-unit rules belong to a separate money type.

**Important:** decimal fixed-point is a deliberate interoperability proposal. It is not a claim that the underlying machine uses decimal hardware or that balanced ternary itself is base ten.

## 6. Compatibility and acceptance

- Changes to literal grammar, numeric ranges, arithmetic, K3 behavior or fixed-point representation require a language-version change or an explicitly compatible amendment.
- Every normative decision requires positive and negative machine-readable vectors.
- A reference implementation must pass vectors before L3 conformance is claimed.
- Cross-implementation differential testing is required before interoperability claims.
- This proposal does not define a parser, compiler, instruction set, ABI or production runtime.

## 7. Review decisions required

1. Approve or amend the canonical literal rules.
2. Approve the signed 27-trit range and trap-on-overflow behavior.
3. Approve truncation-toward-zero division and remainder semantics.
4. Approve the proposed decimal interpretation of `fix<18,9>`.
5. Approve half-even rounding and canonical serialization.
6. Decide K3 evaluation order and short-circuit semantics.
