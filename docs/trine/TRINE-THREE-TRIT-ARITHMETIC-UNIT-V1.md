# TRINE Three-Trit Arithmetic Unit v1

## Datapath

The `TRINE-TAU-003` reference unit composes the full-adder trit cell into a three-trit ripple-carry datapath.

Supported operations:
- `ADD`: ripple-carry addition.
- `SUB`: trit-wise sign inversion of the right operand followed by balanced-ternary addition. Balanced ternary negation is digit-wise inversion; no binary-style +1 adjustment is added.
- `NEG`: digit-wise trit inversion.

Three-trit signed range: `[-13, +13]`.

All operations reject out-of-range results. Unsupported operations are rejected explicitly. This is a functional reference datapath, not a transistor/gate-level hardware model.

## API

`executeThreeTritUnit({ operation, left, right })`

Operands are canonical balanced-ternary strings. `right` defaults to `0` for NEG. The returned record identifies the unit, operation, result, carry, overflow status, and word width.

## Verification

The test suite enumerates every pair of signed values in the three-trit range for addition and subtraction, checks overflow behavior, and verifies the full-adder truth-table invariant over all 27 input combinations.
