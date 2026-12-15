# SETA Numeric Conversion Policy 001

**Status:** Reference policy proposal implemented by the MIR request validator; conversion execution remains engine-specific.

## Core rule
A conversion is never inferred from a destination type. Every cross-domain operand declares source domain, destination domain, conversion mode and reason. Unlisted pairs are rejected.

## Conversion classes
- **exact_only:** representation relationship is exact by definition; the converter still validates canonical encoding.
- **conditional:** exactness depends on value, scale, range or destination representation. The caller declares exact or approximate intent; the conversion engine verifies the selected case.
- **approximation_only:** conversion enters or leaves an approximate floating-point representation in this profile; it must be explicitly marked approximate.
- **unsupported:** no conversion is accepted until a reviewed rule is added.

## Initial pair policy

| Source | Destination | Policy |
|---|---|---|
| integer | balanced_ternary | exact_only |
| balanced_ternary | integer | exact_only |
| integer | rational | exact_only |
| decimal | rational | exact_only |
| integer | decimal | exact_only |
| rational | decimal | conditional; finite decimal expansion and adequate scale required for exactness |
| rational | integer | conditional; denominator must divide numerator for exactness |
| decimal | integer | conditional; normalized fractional scale must be zero |
| integer | fixed_point | conditional; declared scale and range required |
| decimal | fixed_point | conditional; declared scale and range required |
| fixed_point | decimal | conditional; scale must be retained |
| exact numeric domains | floating_point | approximation_only |
| floating_point | integer, balanced_ternary, rational, decimal, fixed_point | approximation_only |

All other pairs are unsupported in version 1.0.0. This excludes implicit tensor flattening, unit stripping, interval-to-scalar collapse, symbolic evaluation and geometry conversions.

## Enforcement responsibilities
The MIR validator checks whether the domain pair is listed and the mode matches its policy. It does not execute a conversion or prove a conditional conversion exact. The selected arithmetic engine must parse canonical values, check range/scale, reject unrepresentable exact requests, disclose rounding/error metadata for approximations, and preserve engine revision and conversion evidence.

## Money and science
Money uses decimal or exact minor-unit arithmetic with currency identity and explicit rounding. No default binary-floating money path. Scientific quantities preserve dimensions, units, tolerances and uncertainty; conversions cannot silently discard them.

## Implementation
- Schema: `schemas/math-operation-request/1.0.0.schema.json`
- Validator: `src/arithmetic/math-operation-envelope.mjs`
- Tests: `tests/arithmetic/math-operation-envelope.test.mjs`
- Command: `npm run validate:math-operation-envelope`
