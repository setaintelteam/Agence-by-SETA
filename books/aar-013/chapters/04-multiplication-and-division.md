# Chapter 04 — Multiplication and Division

**Book:** AAR-013 — Balanced Ternary Mathematics  
**Status:** Draft educational material  
**Prerequisite:** Chapters 01–03

## 1. Learning objectives

- Multiply balanced-ternary integers using exact positional arithmetic.
- Explain partial products and carry normalization.
- Divide signed integers with an explicitly selected quotient/remainder convention.
- Verify multiplication and division using exact integer identities.

## 2. Multiplication semantics

Balanced ternary changes the representation of an integer, not the definition of multiplication. If A and B are represented by digits a_i and b_j, then:

A × B = sum over k of c_k × 3^k, where c_k = sum of a_i × b_j for all i,j with i+j=k.

Each digit product is in {-1, 0, 1}, but a column coefficient c_k may be outside that set. Therefore raw partial products must be normalized with carries.

## 3. Balanced carry normalization

For any integer column total s, select the unique digit d in {-1, 0, 1} congruent to s modulo 3, then set carry q = (s-d)/3. Emit d and add q to the next column.

A convenient rule uses normalized remainder m in {0,1,2}:

- m = 0: d = 0
- m = 1: d = 1
- m = 2: d = -1

Then q = (s-d)/3. This rule works for negative totals too, provided m is normalized into 0, 1 or 2 before choosing d.

## 4. Worked multiplication

**Example A: 1T × 11**

1T represents 2 and 11 represents 4. Their product is 8, represented as 10T because 9-1 = 8.

**Example B: 1TT × 1T**

1TT represents 5 and 1T represents 2. Their product is 10, represented as 101 because 9+1 = 10.

These examples are useful end-to-end checks, but an implementation should also test individual column normalization and carry propagation.

## 5. Practical multiplication algorithm

A straightforward reference implementation may:

1. Parse both operands into arbitrary-precision signed integers.
2. Multiply those exact integers.
3. Encode the product using the conversion algorithm from Chapter 02.

This is an excellent correctness oracle for an optimized digit-level implementation. A direct implementation may instead form the coefficient array c_k by convolution, then normalize from least significant to most significant using the balanced carry rule.

The reference path and optimized path should return identical canonical numerals for every tested input pair.

## 6. Division contract

Division is ambiguous for signed integers unless the quotient and remainder convention is stated. This book uses **truncation toward zero** as its default integer-division contract:

A = BQ + R, where B is nonzero, |R| < |B|, and R is zero or has the same sign as A.

The quotient Q is the integer result truncated toward zero. The remainder R is the exact residual. A language or library that instead uses floor division must document that difference and must not silently claim conformance to this contract.

Examples:
- 8 divided by 3: Q = 2, R = 2.
- -8 divided by 3: Q = -2, R = -2.
- 8 divided by -3: Q = -2, R = 2.
- -8 divided by -3: Q = 2, R = -2.

In each case A = BQ + R and |R| < |B|.

## 7. Division algorithm and balanced representation

For a clear reference implementation:

1. Decode dividend A and divisor B to exact signed integers.
2. Reject B = 0 with a defined division-by-zero error.
3. Compute Q by truncating the exact rational value A/B toward zero.
4. Compute R = A - BQ.
5. Encode Q and R independently in balanced ternary.
6. Verify A = BQ + R and |R| < |B|.

A future digit-native long-division algorithm may optimize this process, but it must preserve the same quotient/remainder contract and be tested against this reference algorithm.

## 8. Division by zero and exceptional cases

Division by zero is an error, not a numeric result. The implementation must return a defined error state and must not emit a fabricated quotient or remainder. Fixed-width overflow in quotient computation must also be detected. The minimum representable signed value divided by -1 is a common boundary case in fixed-width signed arithmetic; define whether it reports overflow or uses a wider result.

## 9. Starter test vectors

| A | B | Operation | Expected result |
|---:|---:|---|---|
| 1T | 11 | multiply | 10T |
| 1TT | 1T | multiply | 101 |
| 10T | 11 | multiply | 11TT |
| 100 | 11 | divide | Q=1T, R=1 |
| T01 | 11 | divide | Q=T1, R=0 |
| 100 | T1 | divide | Q=TT, R=1 |

The division rows use truncation toward zero. Verify each row by decoding its operands and checking the identity A = BQ + R and the remainder bound. These are starter vectors, not a complete conformance suite.

## 10. Exercises

1. Multiply 11 by 11 and express the product in balanced ternary.
2. Multiply T1 by 10T and verify by decimal decoding.
3. Implement balanced carry normalization for positive and negative column totals.
4. Test all dividend/divisor pairs in a small bounded integer range, excluding zero divisors.
5. Verify the quotient/remainder identity and sign convention for every division test.
6. Specify the division-by-zero and fixed-width overflow behavior for a target runtime.

## 11. Review checklist

- [ ] Partial products use the declared digit values.
- [ ] Carry normalization handles negative totals.
- [ ] Optimized multiplication agrees with an exact-integer oracle.
- [ ] Division by zero returns a defined error.
- [ ] Quotient rounding convention is explicit.
- [ ] Remainder identity, magnitude and sign are tested.
- [ ] Fixed-width exceptional cases are documented.

## Status and provenance

Draft educational reference. A direct digit-level multiplication and division implementation, independent review and executable conformance tests remain outstanding. No performance or security claim is made.
