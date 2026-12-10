# TRINE Three-Trit Arithmetic Unit v1.0

**Unit ID:** TRINE-TAU-003  
**Status:** Native reference implementation  
**Word width:** 3 balanced-ternary trits  
**Digit alphabet:** `-`, `0`, `+` representing -1, 0, +1

## Purpose

TRINE-TAU-003 composes the trit full-adder and word-level ALU into a small instruction-selected arithmetic unit. It is a software reference datapath, not a physical processor or hardware synthesis claim.

## Operations

| Opcode | Operation | Result |
|---|---|---|
| `ADD` | Add left and right operands | Balanced-ternary sum |
| `SUB` | Subtract right from left | Balanced-ternary difference |
| `NEG` | Additive inverse of left operand | Digit-wise sign inversion |
| `CMP` | Signed comparison | `-` less, `0` equal, `+` greater |

The supported opcode list is exported as `THREE_TRIT_ALU_OPERATIONS`. The public entry point is `executeThreeTritUnit({ operation, left, right })`.

## Numeric contract

A signed three-trit word represents integers from -13 through +13:

\[
\frac{3^3-1}{2}=13
\]

Inputs must use canonical balanced-ternary notation and may contain at most three trits. Arithmetic results outside the representable range are rejected with `TAM_WORD_OVERFLOW`; they are never silently wrapped.

Subtraction uses the additive inverse of the right operand (flip each trit's sign) and then the shared ripple-carry adder. Comparison pads canonical operands with leading zero trits and compares from the most-significant position.

## Result flags

Arithmetic operations return `zero`, `negative`, and `positive` flags derived from the canonical result. Comparison additionally returns `less_than`, `equal_to`, and `greater_than`, plus the integer relation (-1, 0, +1).

## Verification plan

The test suite covers:
- all 27 combinations of the one-trit full-adder inputs;
- all 27 × 27 signed three-trit operand pairs for addition and subtraction, including expected overflow rejection;
- all 27 × 27 comparison pairs against signed integer ordering;
- representative negation, flags, invalid operands, and unsupported opcodes.

These are committed test cases. A successful CI execution is still required before describing the implementation as CI-verified.

## Scope boundary

This unit implements ADD, SUB, NEG, and CMP only. Multiplication, division, shifts, register-file integration, instruction decoding, cycle timing, and hardware realization are not part of this increment. It does not allocate or claim physical CPU/GPU resources.
