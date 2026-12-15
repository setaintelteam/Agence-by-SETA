# Balanced Ternary Reference Verification

This directory contains the versioned, machine-readable starter vectors for AAR-013.

## Files

- `reference-vectors-1.0.0.json` — conversion, addition, subtraction, multiplication, signed division and fixed-width range vectors.
- `../../src/arithmetic/balanced-ternary.mjs` — exact-integer reference implementation using JavaScript BigInt.
- `../../tests/balanced-ternary.test.mjs` — deterministic and exhaustive conformance tests.

## Run

From the repository root with Node.js 20 or later:

```sh
npm run validate:balanced-ternary
```

The same test command is included in `npm run validate:book-os` and therefore in `npm run validate:all`.

## Arithmetic contract

- Digits: `T = -1`, `0 = 0`, `1 = +1`.
- Integer conversion is exact; no floating-point intermediate is used.
- Signed division truncates the quotient toward zero.
- The remainder satisfies `A = BQ + R`, `|R| < |B|`, and is zero or has the dividend's sign.
- Fixed-width n-trit range is `[-(3^n-1)/2, +(3^n-1)/2]`.
- Fixed-width conversion rejects values outside the declared range.

## Test scope

The test suite covers 1,001 conversion round trips, every pair in the -40 through +40 arithmetic grid, signed division over that grid with nonzero divisors, and every representable value for widths one through five trits.

## Limitations

This is a reference implementation and test suite, not an optimized runtime, physical trit encoding, cryptographic primitive, hardware design or performance benchmark. A successful local test run is required before claiming repository-level test validation. The code is unsigned documentation/runtime source and has not received an independent security or mathematical audit.
