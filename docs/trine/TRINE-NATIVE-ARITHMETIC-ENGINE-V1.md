# TRINE Native Arithmetic Engine v1

## Scope

This increment implements a dependency-free JavaScript reference arithmetic engine for the existing TRINE baseline: balanced ternary digits `-`, `0`, `+`; signed 27-trit TAM word; and integer arithmetic operations. It is a reference kernel, not a TRINE compiler or TAM runtime.

## Numeric representation

- A trit has values -1, 0, +1 and is rendered as `-`, `0`, `+`.
- Encoded strings are most-significant trit first.
- Zero is exactly `0`; multi-trit values may not have a leading zero.
- BigInt is used internally to avoid JavaScript Number precision loss.
- The signed 27-trit range is `[-(3^27-1)/2, +(3^27-1)/2]`.

## Operations

- `ADD`, `SUB`, `MUL`, `DIV`, `NEG`.
- Division truncates toward zero, matching BigInt's defined integer division semantics.
- Division by zero returns an explicit `DIVISION_BY_ZERO` error.
- Any result outside the signed TAM word range returns `TAM_WORD_OVERFLOW`.
- Overflow policy is reject; wraparound and saturation are intentionally not implemented.

## API

`decodeBalancedTernary(string) -> BigInt`  
`encodeBalancedTernary(BigInt) -> string`  
`executeArithmetic({ operation, left, right }) -> result`

Operands may be BigInts or canonical balanced-ternary strings. The result contains the integer as a decimal string and the canonical balanced-ternary encoding.

## Verification

Run `npm test` under Node.js 20+. Tests cover round trips over a signed range, canonical encoding, TAM boundaries, overflow, division rounding, divide-by-zero, and operation dispatch.

## Explicit non-claims

- This does not compile or execute TRINE source code.
- This is not the Haskell implementation and does not validate GHC/Cabal compilation.
- No TRINE parser, instruction decoder, register machine, memory bus, MMU, ALU circuit, or `fix<18,9>` monetary type is implemented here.
- The current engine uses arbitrary-precision integer operations followed by TAM bounds checks; it is not a gate-level or trit-by-trit hardware simulator.
