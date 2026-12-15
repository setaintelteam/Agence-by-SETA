# Chapter 05 — Fixed-Width Representation and Range

**Book:** AAR-013 — Balanced Ternary Mathematics  
**Status:** Draft educational material  
**Prerequisite:** Chapters 01–04

## 1. Learning objectives

This chapter defines the mathematical range of a fixed-width balanced-ternary integer, explains canonical and padded forms, and identifies the implementation decisions needed for overflow-safe arithmetic.

## 2. The n-trit signed range

A fixed-width word containing n trits has positional weights 1, 3, 9, ..., 3^(n-1). Each position holds -1, 0 or +1.

The maximum positive value is:

1 + 3 + 9 + ... + 3^(n-1) = (3^n - 1)/2.

By symmetry, the minimum value is the negative of that maximum. Therefore the complete signed range is:

-(3^n - 1)/2 through +(3^n - 1)/2, inclusive.

There is no asymmetric extra negative value: every word has a digit-wise negation that is also an n-trit word.

## 3. Example ranges

| Width | Minimum | Maximum | Number of values |
|---:|---:|---:|---:|
| 1 trit | -1 | 1 | 3 |
| 2 trits | -4 | 4 | 9 |
| 3 trits | -13 | 13 | 27 |
| 4 trits | -40 | 40 | 81 |
| 5 trits | -121 | 121 | 243 |

The number of distinct words is 3^n, equal to the number of integers in the inclusive range.

## 4. Canonical numerals and fixed-width words

A canonical numeral omits redundant leading zeroes. A fixed-width word has exactly n positions and may therefore include leading zero trits.

For example, the value 2 has canonical form 1T. In a four-trit field it may be stored as 001T, assuming the format defines left padding with zero trits. The padding changes the width, not the value.

A storage specification must define:
- trit ordering and byte/bit packing, if any;
- the encoding of each trit in physical storage;
- word width and alignment;
- canonical serialization rules;
- treatment of invalid physical encodings; and
- endianness or ordering for multiword values.

The mathematical digit alphabet alone does not specify a physical encoding.

## 5. Overflow policies

An operation over fixed-width operands may produce a mathematical result outside the representable range. An implementation must choose one policy per API or type:

1. **Checked:** return an explicit overflow result and do not present a wrapped value as the exact answer.
2. **Widening:** return a result with enough additional trits to represent the exact value.
3. **Arbitrary precision:** grow the representation as needed.
4. **Modular:** reduce according to a separately specified modulus and residue encoding.

These behaviors are not interchangeable. In particular, modular arithmetic is not an accidental fallback for checked signed arithmetic.

## 6. Boundary examples

For a three-trit signed word, the range is -13 through +13.

- 13 is representable.
- -13 is representable.
- 14 is not representable.
- -14 is not representable.

A checked three-trit addition of 13 and 1 must report overflow. A widening operation may return the exact value 14 using a wider word. A modular operation must follow its explicitly defined modulus and encoding; it must not be described as the exact integer sum.

## 7. Range checking

Before narrowing an exact integer to n trits:

1. Compute or obtain the target minimum and maximum without overflow.
2. Compare the exact value against both bounds.
3. Reject or route to a wider representation if outside the range.
4. Encode only after the range check.
5. Decode the encoded word in tests and confirm equality with the source value.

For very large n, calculate 3^n with arbitrary precision or use a carefully checked integer routine. Do not compute the bound in a type that may overflow before the comparison.

## 8. Multiword and arbitrary-precision design

A multiword representation must define how carries cross word boundaries and how sign extension or widening works. A straightforward reference implementation may store a signed arbitrary-precision integer and encode/decode balanced digits at the boundary. A specialized representation may optimize storage, but must preserve the same numeric range and semantics.

Do not assume that one trit occupies a fixed number of bits in every implementation. A packed representation is an engineering choice that requires its own format specification and compatibility tests.

## 9. Starter tests

For each width n from 1 through at least 5:

- Verify the minimum and maximum encode successfully.
- Verify one below the minimum and one above the maximum are rejected by checked conversion.
- Verify all values in the range encode and decode exactly.
- Verify digit-wise negation maps each value to its negative.
- Verify checked addition at both overflow boundaries.
- Verify widening arithmetic returns the exact mathematical result.
- Verify serialization preserves width and value.

## 10. Exercises

1. Derive the range formula from the sum of positional weights.
2. Explain why there are exactly 3^n words and 3^n integers in the range.
3. List all values representable with two trits.
4. Specify a checked three-trit addition interface.
5. Design tests distinguishing checked, widening and modular arithmetic.
6. Write a format note for trit ordering, packing and invalid encodings without assuming a universal hardware representation.

## 11. Review checklist

- [ ] Width and signed range are explicit.
- [ ] Canonical and padded forms are distinguished.
- [ ] Physical storage encoding is separately specified.
- [ ] Overflow behavior is explicit for each operation.
- [ ] Range checks use safe intermediate arithmetic.
- [ ] Boundary and round-trip tests are present.

## Status and provenance

Draft educational reference. Physical trit encoding, multiword layout and implementation conformance are intentionally left to later specification work. No claim of native processor support or performance advantage is made.
