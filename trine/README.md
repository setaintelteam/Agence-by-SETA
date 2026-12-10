# TRINE Arithmetic Package

This package is the first Haskell reference-kernel slice for TRINE. It is deliberately narrower than a compiler or TAM runtime.

## Implemented source

- Balanced-ternary trits: Minus, Zero, Plus.
- Canonical little-endian balanced-ternary representation.
- Integer conversion, addition, subtraction, multiplication, and negation.
- TAM 27-trit signed word bounds and overflow rejection.
- Dependency-free test suite using only base.

Arithmetic currently uses arbitrary-precision Haskell Integer as a correctness-first reference path. A direct trit-by-trit ALU implementation is a later optimization and must be proven equivalent against these reference functions.

## Build and test

With GHC and Cabal installed:

    cd trine
    cabal test

## Current limitations

- This package has not been compiled in the current environment because GHC/Cabal are not installed.
- No TRINE parser, compiler, instruction set, register machine execution loop, or fix<18,9> monetary implementation is claimed.
- TAM arithmetic is bounded to the signed range of a 27-trit balanced word.
- Overflow is reported as Left; wraparound and saturation are not implemented.

## Reference range

tamMaximum = (3^27 - 1) / 2  
tamMinimum = -tamMaximum

## Licensing

No explicit open-source license has been assigned to this package yet. Do not assume redistribution or reuse rights beyond the repository's current access terms until the owner selects a license.
