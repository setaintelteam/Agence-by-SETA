# Chapter 02 — Conversion Between Decimal, Binary and Balanced Ternary

**Book:** AAR-013 — Balanced Ternary Mathematics  
**Status:** Draft educational material  
**Prerequisite:** Chapter 01

## 1. Learning objectives

Convert signed integers between decimal, binary and balanced ternary; explain balanced remainders; and verify conversions independently.

## 2. Notation

| Symbol | Value |
|---|---:|
| T | -1 |
| 0 | 0 |
| 1 | +1 |

A numeral d_k...d_1d_0 represents the exact integer sum of d_i multiplied by 3 to the power i, where each digit value is -1, 0 or +1. Canonical notation omits leading zeroes; zero is written as 0.

## 3. Balanced-division algorithm

At each step choose r from {-1, 0, 1} and integer q such that N = 3q + r.

1. Normalize the ordinary remainder m into 0, 1 or 2.
2. If m is 0, choose r = 0 and q = N/3.
3. If m is 1, choose r = 1 and q = (N-1)/3.
4. If m is 2, choose r = -1 and q = (N+1)/3.

Record r, replace N with q, and repeat until q is zero. Reverse the recorded digits because they are discovered least-significant first. The divisions above are exact. For negative inputs, normalize the remainder first; programming languages differ in their division and remainder conventions.

## 4. Worked conversions

**Convert 5:** 5 = 3(2)-1; 2 = 3(1)-1; 1 = 3(0)+1. The discovered digits are T, T, 1; reverse them to obtain 1TT. Check: 9-3-1 = 5.

**Convert 8:** 8 = 3(3)-1; 3 = 3(1)+0; 1 = 3(0)+1. Reverse the discovered digits T, 0, 1 to obtain 10T. Check: 9-1 = 8.

**Convert -8:** negate each digit of 10T to obtain T01. Check: -9+1 = -8.

## 5. Balanced ternary to decimal

Horner evaluation reads digits from left to right and updates v = 3v + d for each digit d. For 1TT, the successive values are 1, 2 and 5. This avoids explicitly constructing powers of three and is useful in parsers.

## 6. Conversion through binary

Binary and balanced ternary are not different integer values; they are different notations for the same values. A reliable conversion path is: parse the source into an exact signed integer, check target range if fixed-width, encode in the target radix, then parse back and compare. Avoid floating-point intermediates because large integers may lose exactness.

## 7. Reference vectors

| Decimal | Balanced ternary | Check |
|---:|---|---|
| -27 | T000 | -27 |
| -8 | T01 | -9+1 |
| -1 | T | -1 |
| 0 | 0 | 0 |
| 1 | 1 | 1 |
| 2 | 1T | 3-1 |
| 4 | 11 | 3+1 |
| 5 | 1TT | 9-3-1 |
| 8 | 10T | 9-1 |
| 27 | 1000 | 27 |

These are starter vectors, not a complete conformance suite.

## 8. Common errors

- Using only remainders 0, 1 and 2 as final digits.
- Failing to adjust the quotient when the normalized remainder is 2.
- Reversing the discovered digits incorrectly.
- Assuming all languages divide negative integers identically.
- Using floating point for exact integer conversion.
- Treating fixed-width overflow as a valid conversion.

## 9. Exercises

1. Convert 6, 7, 10 and 14 to balanced ternary and verify by expansion.
2. Convert T1T, 101 and TT0 to decimal.
3. Explain why remainder -1 is selected when the normalized ordinary remainder is 2.
4. Implement negative-input conversion and document its division convention.
5. Add round-trip tests for every integer from -100 through 100.

## 10. Review checklist

- [ ] Digit mapping is explicit.
- [ ] Negative inputs are tested.
- [ ] Every output round-trips to the original exact integer.
- [ ] Zero and canonical leading-zero behavior are tested.
- [ ] Fixed-width range checks precede narrowing conversions.
- [ ] No floating-point intermediate is used.

## Status and provenance

Draft educational material. Examples are hand-checkable illustrations. Independent mathematical review, implementation conformance tests and SETA VERA signing remain outstanding.
