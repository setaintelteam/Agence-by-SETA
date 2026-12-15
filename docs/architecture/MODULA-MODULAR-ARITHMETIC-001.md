# MODULA Modular Arithmetic and Congruences 001

**Status:** Reference modular-arithmetic engine implemented on Sprint 021 branch; not merged or production-qualified.

## Representation

MODULA operates on arbitrary-precision signed BigInt inputs and a strictly positive modulus. Residues are canonical non-negative representatives in `[0, modulus)`.

## Implemented operations

- Canonical residue normalization.
- Modular addition, subtraction and multiplication.
- Greatest common divisor.
- Exponentiation by squaring for non-negative exponents.
- Extended-Euclidean modular inverse with non-coprime rejection.
- Linear congruence solving `a*x ≡ b (mod m)`, including unsatisfiable systems.

## Correctness and resource policy

Inputs must be BigInt; no implicit JavaScript Number coercion. Moduli must be positive. Exponents must be non-negative. The implementation uses bounded loop structures for Euclidean and exponentiation algorithms; upstream MIR budgets must still constrain operand bit length and total work.

## Files

- `src/math/modula.mjs`
- `tests/math/modula.test.mjs`

Run `npm run validate:modula`.

## Limits

No primality certification, elliptic-curve cryptography, cryptographic key generation, secret handling, or production cryptographic claims. MODULA is a general number-theory arithmetic reference, not a cryptography implementation.
