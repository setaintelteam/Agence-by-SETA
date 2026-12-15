# TRINE-001 — Balanced-Ternary Programming Language Baseline

**Status:** Preserved design baseline (L1–L2); implementation and conformance tests not yet established by this document.

## Core model

- Language name: **TRINE**.
- Expansion: **Ternary Register Instruction & Numeric Expression**.
- Numeric digits: balanced ternary `-`, `0`, `+`, representing −1, 0, +1.
- Logic: Kleene three-valued logic (K3).
- Machine target: **TAM**, a 27-trit-word register machine.
- Money representation: `fix<18,9>`.

## Required design work

1. Define lexical grammar and canonical literal encoding.
2. Specify arithmetic overflow, division, comparison, and conversion semantics.
3. Specify Kleene K3 truth tables and evaluation order.
4. Define TAM registers, instruction encoding, memory model, and fault behavior.
5. Define `fix<18,9>` rounding, overflow, serialization, and currency precision rules.
6. Publish normative examples and negative tests.
7. Build a reference parser/interpreter and conformance suite before claiming language implementation.

## Compatibility and safety

- Balanced-ternary values must not be silently coerced to binary integers without an explicit conversion.
- Monetary arithmetic must be deterministic and specify rounding behavior.
- Undefined/unknown logic values must remain distinguishable from false and true.
- Compiler or runtime claims require reproducible tests.

## Status boundary

This document preserves the agreed baseline. It does not claim that a compiler, TAM runtime, or production arithmetic engine exists.

## Initial implementation package

A first Haskell reference arithmetic package is available under `/trine`. It includes balanced-ternary integer conversion and arithmetic, a bounded 27-trit TAM word type, overflow rejection, and a Cabal test suite. The package has not yet been compiled because GHC/Cabal are unavailable in the current environment. This is not a TRINE compiler or complete TAM runtime.


## K3 reference implementation update

The shared Strong Kleene K3 reference kernel and 30-case benchmark are specified in TRINE-TRIKA-KLEENE-K3-CONFORMANCE-001.md. This establishes executable operator semantics only; it is not a TRINE compiler or TAM runtime.
