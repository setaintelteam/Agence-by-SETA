# Agence Integer Reference Engine 001

**Status:** L3 source implementation; hosted test evidence tracked in Sprint 005.  
**Scope:** bounded, deterministic, exact integer arithmetic only.

## Interface

`executeIntegerOperation({ operation, operands })` supports:
- `add`
- `subtract`
- `multiply`
- `divide`

Balanced-ternary conversion functions are also provided:
- `toBalancedTernary(decimalString)` — canonical base-10 integer string to `-`, `0`, `+` digits.
- `fromBalancedTernary(word)` — canonical balanced-ternary word back to a base-10 integer string.

Leading zeroes are rejected except for the single zero word. The current converter is a generic balanced-ternary implementation; it does not yet claim conformance to a 27-trit TAM word or TRINE fixed-point serialization.

- `divide`

Operands are canonical base-10 integer strings. Numeric JSON values, decimals, exponent notation, leading zeroes and negative zero are rejected. Maximum operand/result size is 1,000 decimal digits.

Division returns quotient and remainder using truncation toward zero. For example, `-17 / 5` returns quotient `-3` and remainder `-2`.

## Safety and determinism

- Uses JavaScript BigInt, never IEEE-754 floating-point arithmetic.
- No network, filesystem, model, tool or external side effects.
- Rejects unsupported operations, malformed requests, division by zero and excessive input/result sizes.
- Does not implement cryptography, authorize actions, or establish scientific validity.
- Not a quantum simulator and not yet a TRINE/TAM implementation.

## Test coverage

The Node test suite covers large exact integers, arithmetic results, division semantics, malformed input, unsupported operations, division by zero and resource bounds.
