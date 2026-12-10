# TRINE Native JavaScript Reference Kernel — Wave 1

**Status:** L3 source candidate; test evidence pending. This is a JavaScript reference implementation, not the TRINE language compiler or TAM runtime.

## Included modules

- `balanced-ternary.mjs`: canonical balanced-ternary encode/decode, bounded signed 27-trit integer operations, and an arithmetic request interface.
- `alu.mjs`: balanced-ternary full-adder truth table, word addition/subtraction, negation, and comparison.
- `register-file.mjs`: configurable register bank with canonical 27-trit word validation.
- `three-trit-unit.mjs`: three-trit ADD/SUB/NEG/CMP reference unit with comparison and sign flags.
- `index.mjs`: public exports for the reference kernel.

## Arithmetic conventions

Digits are `-`, `0`, and `+`, with values -1, 0, and +1. The TAM word is 27 trits. Signed bounds are `±((3^27 - 1) / 2)`. Overflow is rejected; no wraparound or saturation is performed. Integer division truncates toward zero.

## Verification scope

The tests exercise encode/decode round trips, signed bounds, all 27 full-adder input combinations, word addition/subtraction, three-trit exhaustive comparisons, register bounds, and invalid encodings. Tests are committed but have not been executed in a successful hosted CI run for this branch.

## Explicit non-claims

No TRINE parser, compiler, typed module system, TRIKA compiler, TAM instruction decoder, full TAM execution loop, or physical arithmetic hardware is implemented here. The Haskell package under `trine/` remains a separate workstream and is not replaced by this JavaScript reference kernel.
