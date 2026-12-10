# TRINE Three-Trit ALU v1

## Instruction set

The `TRINE-TAU-003` reference ALU now exposes four operations:

| Opcode | Operation | Behavior |
|---|---|---|
| `ADD` | Addition | Three-stage balanced-ternary ripple carry |
| `SUB` | Subtraction | Digit-wise negation of right operand, then addition |
| `NEG` | Negation | Invert each trit sign |
| `CMP` | Comparison | Signed lexicographic compare of width-normalized trit words |

The datapath width is three trits, with signed range `[-13, +13]`.

## Flags

Arithmetic operations return `zero`, `negative`, and `positive` result flags. Comparison returns the relation digit (`-`, `0`, `+`) and matching less/equal/greater flags. Arithmetic results outside the representable range are rejected with `TAM_WORD_OVERFLOW`; they are not silently wrapped.

## API

`executeThreeTritUnit({ operation, left, right })`

`right` defaults to `0` for unary NEG. CMP uses both operands and reports ordering without producing an arithmetic carry.

## Verification scope

Tests cover the full-adder's 27 input combinations, exhaustive three-trit signed comparison pairs, arithmetic examples and flags, and width/overflow errors. This is a software reference ALU, not physical hardware or a gate-level timing model.
