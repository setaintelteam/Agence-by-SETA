# SETA Numeric Conversion Policy 001

**Status:** Reference policy proposal implemented by the MIR request validator; conversion execution remains engine-specific and is not implemented by this policy document.

## Core rule

A conversion is never inferred from the destination type. Every cross-domain operand must declare its source domain, destination domain, conversion mode and reason. Unlisted domain pairs are rejected.

## Conversion classes

- **exact_only:** the representation relationship is exact by definition. The converter still validates the value and canonical encoding.
- **conditional:** exactness depends on the particular value, scale, range or destination representation. The caller must declare either exact or approximate intent; the conversion engine must prove the selected case.
- **approximation_only:** conversion necessarily enters or leaves an approximate floating-point representation in this initial profile. It must be explicitly marked approximate.
- **unsupported:** no implicit or explicit conversion is accepted until a separately reviewed rule is added.

## Initial pair policy

| Source | Destination | Policy | Notes |
|---|---|---|---|
| integer | balanced_ternary | exact_only | Exact signed integer representation |
| balanced_ternary | integer | exact_only | Canonical trit decoding |
| integer | rational | exact_only | Integer over denominator one |
| decimal | rational | exact_only | Exact coefficient/scale conversion |
| integer | decimal | exact_only | Exact decimal coefficient |
| rational | decimal | conditional | Exact only for finite decimal expansion and adequate scale |
| rational | integer | conditional | Exact only when denominator divides numerator |
| decimal | integer | conditional | Exact only when fractional scale is zero after normalization |
| integer | fixed_point | conditional | Requires declared scale and range |
| decimal | fixed_point | conditional | Requires scale and range validation |
| fixed_point | decimal | conditional | Exact only when scale is retained |
| integer, balanced_ternary, rational, decimal, fixed_point | floating_point | approximation_only | Precision loss must be disclosed |
| floating_point | integer, balanced_ternary, rational, decimal, fixed_point | approximation_only | Exact recovery is not assumed |

Every other pair is unsupported in version 1.0.0. This deliberately excludes automatic tensor flattening, unit stripping, interval-to-scalar collapse, symbolic evaluation and geometry conversions.

## Enforcement responsibilities

The MIR envelope validator checks that the pair is listed and the declared mode matches its policy class. It does not execute conversion or prove a conditional conversion exact. The selected arithmetic engine must:
1. Parse canonical source values.
2. Check destination range, scale, canonical form and precision.
3. Reject an exact request if the particular value cannot be represented exactly.
4. Apply approximation only when explicitly requested and report rounding/error metadata.
5. Preserve source and destination domains, engine revision and conversion evidence in the result.

## Money and science

Money values use decimal or exact minor-unit arithmetic with currency identity and explicit rounding. Never route money through binary floating point by default.

Scientific quantities preserve dimensions, units, tolerances and uncertainty. A conversion cannot discard unit or uncertainty metadata without an explicit domain operation.

## Files and tests

- `schemas/math-operation-request/1.0.0.schema.json`
- `src/arithmetic/math-operation-envelope.mjs`
- `tests/arithmetic/math-operation-envelope.test.mjs`

Run `npm run validate:math-operation-envelope`.
