# TRINE–SAvGPU Bridge 001 — Numeric Interchange Proposal

**Version:** 0.1.0-draft. **Maturity:** L1 design only; no bridge implementation claimed.

## Objective

Define how the existing balanced-ternary TRINE representation could interoperate with the SAvGPU CPU integer interpreter without silently changing exact values or arithmetic semantics.

## Numeric domains

- **TRINE numeral:** canonical balanced-ternary digit string using `-`, `0`, `+` with a declared most-significant-digit convention.
- **SAvGPU integer:** signed arbitrary-precision BigInt represented as a canonical base-10 string at JSON boundaries.
- **Fixed-point value:** integer coefficient plus explicit decimal/binary scale and unit metadata. Not part of the current ISA.
- **Signal sample:** finite floating-point value with declared physical or abstract unit. Signal arithmetic remains a separate domain from exact integer registers.

## Required conversion contract

A future adapter must provide:
- parse and canonicalize TRINE numeral;
- convert balanced ternary to exact BigInt;
- convert BigInt to canonical balanced ternary;
- round-trip tests for negative, zero and positive values;
- explicit maximum digit/bit quotas;
- rejection of invalid trits and noncanonical leading zeros;
- no floating-point conversion on the exact integer path.

## Arithmetic semantics

Addition, subtraction and multiplication must match exact BigInt results. Division must declare quotient and remainder behavior; the current SAvGPU `DIV_TRUNC` truncates toward zero. Fixed-width TRINE words must state overflow, saturation or wrap behavior explicitly. No implicit overflow policy is permitted.

## Acceptance before implementation

1. Golden conversion vectors agreed with existing TRINE implementation.
2. Exhaustive round-trip tests over a bounded integer interval.
3. Boundary tests at declared word widths.
4. Differential tests against BigInt reference arithmetic.
5. Invalid digit and quota rejection.
6. No regression in existing TRINE tests.

This proposal does not claim that a TRINE compiler, ternary ALU or direct trit-level SAvGPU instruction is implemented.
