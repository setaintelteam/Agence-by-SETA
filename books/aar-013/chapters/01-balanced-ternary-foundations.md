# Chapter 01 — Balanced Ternary: Digits, Place Values and Representation

**Book:** AAR-013 — Balanced Ternary Mathematics  
**Chapter version:** 0.1.0-draft  
**Evidence class:** MATHEMATICAL FOUNDATIONS  
**Execution status:** Explanatory material only

## Learning outcomes

After this chapter, the reader should be able to:

1. Define balanced ternary and its digit values.
2. Evaluate a balanced-ternary numeral using powers of three.
3. Explain why a balanced representation can express negative and positive integers symmetrically.
4. Determine the integer range of a fixed number of trits.
5. Convert small positive and negative integers by repeated balanced division.
6. Distinguish a numeral's mathematical value from its text encoding.

## 1. What balanced ternary means

Ternary is a positional number system with base three. Ordinary (unsigned) ternary uses digit values zero, one and two. Balanced ternary instead uses three signed digit values:

| Symbol | Numeric value |
|---|---:|
| T | -1 |
| 0 | 0 |
| 1 | +1 |

The symbol T is a conventional choice for negative one. A system may choose another glyph, but it must declare the mapping. In this book, T always means -1.

A balanced-ternary numeral is evaluated by multiplying each digit value by the corresponding power of three and adding the results.

For digits d_i, where each d_i is in {-1, 0, +1}:

value = Σ(d_i × 3^i)

The rightmost digit has weight 3^0 = 1. Moving left, place weights are 3, 9, 27, 81, and so on.

## 2. Reading balanced-ternary numerals

Examples:

| Numeral | Expansion | Decimal value |
|---|---|---:|
| 1 | 1 | 1 |
| T | -1 | -1 |
| 10 | 3 + 0 | 3 |
| 1T | 3 - 1 | 2 |
| 11 | 3 + 1 | 4 |
| 10T | 9 + 0 - 1 | 8 |
| 100 | 9 | 9 |
| 1000 | 27 | 27 |
| T000 | -27 | -27 |

The numeral 1T is not the decimal number eleven. It is a base-three positional expression whose digits have signed values: 1 × 3 + (-1) × 1 = 2.

## 3. Why the representation is balanced

In ordinary unsigned base three, a digit can contribute zero, one or two times its place weight. Balanced ternary permits a negative contribution at every place.

This gives the representation a natural symmetry: if a numeral represents x, replacing every 1 with T and every T with 1 (leaving zero unchanged) produces a numeral representing -x.

For example:

- 1T represents 2.
- T1 represents -2.

This digitwise sign reversal is a mathematical property of the representation. It does not by itself prove that a physical processor or software implementation will be faster.

## 4. Range of a fixed number of trits

A trit is one balanced-ternary digit. With n trits, the largest positive value is obtained by placing 1 in every position:

1 + 3 + 9 + ... + 3^(n-1) = (3^n - 1) / 2.

The smallest value is the negative of that quantity, obtained by placing T in every position.

Therefore, the complete range for n trits is:

- minimum: -(3^n - 1) / 2
- maximum: +(3^n - 1) / 2

For three trits, the range is -13 through +13 because (27 - 1) / 2 = 13. There are 3^3 = 27 distinct patterns, one for every integer in that range.

This is a fixed-width mathematical range. A software package may instead use arbitrary-precision strings or arrays, in which case the maximum length is an implementation limit rather than a property of the numeral system.

## 5. Converting an integer to balanced ternary

A conversion algorithm repeatedly chooses a balanced remainder from {-1, 0, +1}.

For a current integer n:

1. Choose r from {-1, 0, +1} such that n - r is divisible by 3.
2. Record r as the next least-significant digit.
3. Replace n with (n - r) / 3.
4. Repeat until n becomes zero.
5. Reverse the recorded digits to obtain the numeral.

The remainder is unique because every integer is congruent to exactly one of -1, 0 or +1 modulo three.

### Worked example: convert decimal 8

- 8 is congruent to -1 modulo 3, so record T.
- (8 - (-1)) / 3 = 3.
- 3 is congruent to 0 modulo 3, so record 0.
- (3 - 0) / 3 = 1.
- 1 is congruent to +1 modulo 3, so record 1.
- (1 - 1) / 3 = 0.

The recorded least-significant-first digits are T, 0, 1. Reverse them: 10T.

Check: 1 × 9 + 0 × 3 + (-1) × 1 = 8.

For negative inputs, the same balanced-remainder rule works without a separate sign prefix.

## 6. Uniqueness and canonical form

Every integer has exactly one finite canonical balanced-ternary representation when leading zeroes are omitted. Zero is represented by the single digit 0.

A parser should reject symbols outside the declared alphabet. A canonical serializer should not emit unnecessary leading zeroes. If a transport format permits whitespace or separators, those rules must be explicit and normalization must not change the represented value.

The glyph T is part of this book's notation, not a universal character encoding standard. Interoperable packages should specify Unicode normalization and an unambiguous text encoding, or use an explicitly typed numeric digit array.

## 7. Practical exercise

Convert decimal 5 to balanced ternary and verify the result.

**Answer guide:**

- 5 is congruent to -1 modulo 3: record T; next value is 2.
- 2 is congruent to -1 modulo 3: record T; next value is 1.
- 1 is congruent to +1 modulo 3: record 1; next value is 0.
- Reverse T, T, 1 to obtain 1TT.
- Check: 1 × 9 + (-1) × 3 + (-1) × 1 = 5.

## 8. Chapter review

- [ ] I can state the value represented by T.
- [ ] I can evaluate a numeral using powers of three.
- [ ] I can negate a numeral by swapping 1 and T.
- [ ] I can calculate the range of n trits.
- [ ] I can convert a signed integer using balanced remainders.
- [ ] I can explain why canonical notation and encoding rules matter.

## References and next chapter

The chapter's claims are mathematical identities and can be verified directly from the positional definition. Later editions should include a reviewed bibliography for numeral systems, balanced representations and implementation literature.

**Next:** Chapter 02 — Conversion Between Decimal, Binary and Balanced Ternary.

**Revision note:** Draft educational chapter. Independent technical review and package-level validation remain required before stable release.
