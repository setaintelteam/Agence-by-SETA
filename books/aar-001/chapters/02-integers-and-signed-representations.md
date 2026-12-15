# Chapter 02 — Integers, Natural Numbers and Signed Representations

**Book:** AAR-001 — Universal Arithmetic Engine  
**Chapter version:** 0.1.0-draft  
**Evidence class:** FOUNDATIONAL / DOCUMENTATION  
**Execution status:** Explanatory material only

## Learning outcomes

By the end of this chapter, the reader should be able to:

1. Distinguish natural numbers, integers and non-integer numeric domains.
2. Explain signed and unsigned machine representations.
3. Describe positional notation and place value.
4. Explain the difference between mathematical range and storage width.
5. Identify common representation errors at system boundaries.
6. Define test cases for signed arithmetic.

## 1. The integer domain

The natural numbers are commonly used for counting. Conventions differ on whether zero is included, so a specification must state its convention. In this book, use:

- Positive natural numbers: 1, 2, 3, ...
- Nonnegative integers: 0, 1, 2, 3, ...
- Integers: ..., -3, -2, -1, 0, 1, 2, 3, ...

The integers are closed under addition, subtraction and multiplication. They are not closed under division: 1 divided by 2 is not an integer. A system that accepts integer inputs must therefore define whether division returns a quotient and remainder, a rational result, a decimal approximation, or an error.

## 2. Positional notation

In a positional numeral system, a digit's contribution depends on its position and the system's base.

For a base-b representation with digits d_i, the represented value is the sum of each digit multiplied by its corresponding power of b:

value = Σ(d_i × b^i)

In ordinary decimal notation, the base is ten. The numeral 352 means:

3 × 10² + 5 × 10¹ + 2 × 10⁰ = 352.

Binary uses base two and digits zero and one. Balanced ternary uses base three and the digit values negative one, zero and positive one. These are different representations of integer values, not different definitions of integer arithmetic.

## 3. Signed and unsigned ranges

An unsigned n-bit binary integer has 2^n possible bit patterns, conventionally interpreted as values from zero through 2^n − 1.

A common signed representation is two's complement. An n-bit two's-complement integer has a range from −2^(n−1) through 2^(n−1) − 1.

For an 8-bit example:

| Representation | Minimum | Maximum |
|---|---:|---:|
| Unsigned binary | 0 | 255 |
| Signed two's complement | -128 | 127 |

These limits are properties of the representation width and interpretation. They are not limits of the mathematical integers themselves.

## 4. Mathematical operations versus machine operations

Consider an 8-bit signed result for 127 + 1. The mathematical answer is 128, but 128 is outside the representable range of an 8-bit signed two's-complement integer.

A conforming implementation must define what happens. Possible policies include:

- detect and report overflow;
- use a wider type;
- use arbitrary-precision integers;
- use explicitly specified wrapping arithmetic.

No one policy is correct for every application. Silent, undocumented behavior is the problem. The selected policy must be part of the operation contract.

## 5. Negative values and absolute value

The absolute value of an integer x is its nonnegative magnitude. For all integers except the minimum value of a fixed-width two's-complement type, the magnitude can be represented in the same signed type. The minimum value is a special case because its positive counterpart is one greater than the type's maximum.

This is a useful boundary test. Code that assumes every signed value can be safely negated or passed to an absolute-value function may fail at the minimum representable value.

## 6. Division and remainder

Integer division must define its rounding convention, especially for negative operands. Different programming languages have historically differed in how quotient and remainder are defined for negative values.

A portable arithmetic contract should specify a relationship such as:

a = q × b + r

and state the permitted range and sign of r, plus the rule used to select q. Division by zero must be a defined error, never an invented numeric result.

For nonnegative values, 19 divided by 4 gives quotient 4 and remainder 3 because 19 = 4 × 4 + 3.

## 7. Conversion boundaries

When values move between systems, the receiving system must know:

- source base and encoding;
- signed or unsigned interpretation;
- width or arbitrary-precision status;
- byte order when a binary byte sequence is used;
- permitted range;
- overflow and conversion policy.

A string containing digits is not automatically a safe integer. Parsing must reject invalid characters, unsupported signs, unexpected separators and out-of-range values according to a documented grammar.

## 8. Reference test vectors

| Test | Input | Expected behavior |
|---|---|---|
| Zero identity | 0 + 12 | 12 |
| Negative addition | -7 + 2 | -5 |
| Opposite values | 9 + (-9) | 0 |
| Subtraction | 4 - 9 | -5 |
| Multiplication | -6 × 7 | -42 |
| Integer division | 19 ÷ 4 | quotient 4, remainder 3 under the stated nonnegative convention |
| Divide by zero | 9 ÷ 0 | structured error |
| 8-bit signed overflow | 127 + 1 | overflow result or wider exact result, according to declared policy |
| Minimum signed negation | negate -128 in signed 8-bit | overflow or wider result, according to declared policy |

A test suite should include both ordinary values and boundaries. Tests should verify not only the numeric answer but also the result type, status, unit metadata where applicable and error category.

## 9. Practical exercise

A device stores signed values in an 8-bit two's-complement field.

1. What is the largest positive value it can represent?
2. What is the smallest negative value?
3. Is 128 representable?
4. What should the device do when asked to calculate 120 + 20?
5. Why is silently returning a wrapped result risky?

**Answer guide:** the range is -128 through 127. The value 128 is not representable. The sum 140 requires a declared overflow response or a wider result. A wrapped result can be mistaken for a valid measurement or decision input.

## 10. Chapter review

- [ ] I can distinguish natural numbers and integers.
- [ ] I can explain positional notation.
- [ ] I can calculate the range of common fixed-width integer representations.
- [ ] I can distinguish mathematical overflow from a machine representation limit.
- [ ] I can explain why signed minimum values need special tests.
- [ ] I can specify quotient and remainder behavior.

## References and next chapter

A stable edition should cite authoritative language and architecture specifications for two's-complement representation, integer overflow and division semantics. This draft describes common conventions and does not replace a platform-specific specification.

**Next:** Chapter 03 — Rational, Decimal and Fixed-Point Arithmetic.

**Revision note:** Draft educational chapter. Technical review, checked references and package-level validation remain required before stable release.
