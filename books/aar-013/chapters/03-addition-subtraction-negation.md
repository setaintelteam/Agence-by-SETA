# Chapter 03 — Addition, Subtraction and Negation

**Book:** AAR-013 — Balanced Ternary Mathematics  
**Status:** Draft educational material  
**Prerequisite:** Chapters 01 and 02

## 1. Learning objectives

Develop exact integer addition, subtraction and negation in balanced ternary. Distinguish digit-wise negation from addition, which requires carry propagation.

## 2. Negation

Because the digit set is symmetric around zero, negate a numeral by replacing each 1 with T, each T with 1, and leaving 0 unchanged. For example, the negation of 1T0T is T010. No carry is required: each positional coefficient simply changes sign. Remove redundant leading zeroes when canonicalizing.

## 3. Addition rule

For each column, add the two input digits and incoming carry. The temporary total s is between -3 and +3. Choose output digit d and carry c so that s = d + 3c.

| s | Output digit d | Carry c |
|---:|---:|---:|
| -3 | 0 | -1 |
| -2 | 1 | -1 |
| -1 | T | 0 |
| 0 | 0 | 0 |
| 1 | 1 | 0 |
| 2 | T | 1 |
| 3 | 0 | 1 |

This table covers every possible local total. Propagate the carry one position to the left.

## 4. Worked addition: 1T + 11

The operands represent 2 and 4, so the expected sum is 6. In the units column T + 1 = 0 with no carry. In the threes column 1 + 1 = 2, encoded as T with carry 1. The final carry becomes the leading digit. The result is 1T0, which expands to 9-3 = 6.

## 5. Worked addition: 1T + 1T

The expected value is 2+2 = 4. In the units column T+T = -2, encoded as 1 with carry -1. In the threes column 1+1-1 = 1. The result is 11, which equals 4.

## 6. Subtraction

Subtraction can be implemented as addition of the negated subtrahend: A-B = A+(-B).

1. Negate each digit of B.
2. Add the result to A using the carry table.
3. Canonicalize the result.
4. Verify by converting operands and result to exact integers.

For example, 11 minus 1T equals 1T: the decimal values are 4 minus 2 = 2.

## 7. Implementation guidance

- Process columns from least significant to most significant.
- Treat absent high-order digits as zero.
- Include a nonzero final carry as a new digit.
- Use a sufficiently wide temporary integer for each local total.
- Normalize and remove redundant leading zeroes.
- If a fixed-width type cannot represent the mathematical result, return a documented overflow result or use a wider representation.

The digit table defines arithmetic semantics; it does not prescribe memory layout, instruction set or performance.

## 8. Fixed-width overflow

A signed balanced-ternary word of n trits represents values from -(3^n-1)/2 through +(3^n-1)/2. A mathematical result may exceed this range. Implementations must explicitly choose checked arithmetic, a wider result, arbitrary precision, or a specified modular contract. Do not silently mix these policies: modular arithmetic is not the same contract as unbounded integer arithmetic.

## 9. Starter test vectors

| A | B | Operation | Expected result | Decimal check |
|---|---|---|---|---:|
| 1 | 1 | add | 1T | 2 |
| 1T | 11 | add | 1T0 | 6 |
| 1T | 1T | add | 11 | 4 |
| 11 | 1T | subtract | 1T | 2 |
| 1TT | 1TT | add | 1T11 | 10 |
| 10T | — | negate | T01 | -8 |

These are starter examples; independently verify each before treating the table as normative.

## 10. Exercises

1. Calculate 10T + 11 using the carry table.
2. Calculate 1TT - 11 by negating the subtrahend.
3. Explain why negation is digit-wise but addition is not generally digit-wise.
4. Test every local total from -3 through +3.
5. Test commutativity and associativity over a broad range against an exact-integer oracle.
6. Define and test overflow behavior at both fixed-width boundaries.

## 11. Review checklist

- [ ] All seven local totals have a defined digit and carry.
- [ ] Carries propagate in the correct direction.
- [ ] Negative operands are covered.
- [ ] Negation preserves zero and round-trips correctly.
- [ ] Results are canonicalized.
- [ ] Overflow policy is explicit and tested.
- [ ] Arithmetic is checked against an exact integer oracle.

## Status and provenance

Draft educational reference. Independent review and executable conformance tests remain required before these algorithms become normative TRINE specifications. No security or performance claim is made.
