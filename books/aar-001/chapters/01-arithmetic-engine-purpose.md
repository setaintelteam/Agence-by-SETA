# Chapter 01 — The Arithmetic Engine: Purpose, Scope and Contract

**Book:** AAR-001 — Universal Arithmetic Engine  
**Chapter version:** 0.1.0-draft  
**Evidence class:** FOUNDATIONAL / DOCUMENTATION  
**Execution status:** Explanatory material only; no privileged operations

## Learning outcomes

After this chapter, a reader should be able to:

1. Explain what an arithmetic engine is responsible for.
2. Distinguish a mathematical value from its stored representation.
3. Identify the inputs, outputs, assumptions and failure conditions of an arithmetic operation.
4. Explain why units, precision, overflow and provenance must be explicit.
5. Describe how reference vectors and independent implementations help verify arithmetic behavior.

## 1. Why define a universal arithmetic engine?

Arithmetic is used throughout computing, science, engineering, finance, simulation and everyday measurement. Yet two systems can receive what appears to be the same input and produce different results because they interpret its representation, precision, units or rounding rules differently.

A universal arithmetic engine is a common specification for how numeric values are represented, interpreted, operated on and checked. It does not mean that every machine must use one processor design or one internal number format. It means that systems agree on explicit contracts when exchanging numeric values and results.

The engine therefore has two related responsibilities:

- **Mathematical responsibility:** define the intended operation and its valid domain.
- **Computational responsibility:** define how the operation is represented, evaluated, checked and reported by a particular implementation.

These responsibilities must not be confused. A program can execute exactly as written while the chosen formula, assumptions or input data are inappropriate. Conversely, a sound mathematical method can be undermined by an implementation that silently overflows or loses precision.

## 2. Value, representation and interpretation

A numeric value is an abstract quantity. A representation is the way a system encodes that quantity.

For example, the integer twenty-seven can be represented in decimal as 27, in binary as 11011, or in balanced ternary as 1000T under the conventional balanced-ternary digit ordering where T represents negative one. These strings are not different quantities; they are different representations.

A data contract must therefore identify:

- the value domain (integer, rational, decimal, real approximation, complex, vector, and so on);
- the encoding or notation;
- the unit or dimension, if applicable;
- the permitted range;
- the precision and rounding policy;
- the version of the convention being used.

A representation must never be treated as self-explanatory when ambiguity could change the result.

## 3. Arithmetic operations as contracts

Every operation should define a contract before implementation.

A minimal operation contract contains:

| Field | Meaning |
|---|---|
| Operation ID | Stable identifier for the operation |
| Version | Version of its semantics |
| Inputs | Names, types, units and constraints |
| Preconditions | Conditions that must be true before execution |
| Operation | Mathematical definition |
| Output | Type, unit and representation |
| Postconditions | Conditions guaranteed by a valid result |
| Errors | Defined failure conditions |
| Evidence | Reference examples and tests |

For addition over integers, the mathematical operation is straightforward:

a + b = c

But a real implementation must still specify whether the result type can represent every possible sum. If it cannot, the engine must return a defined overflow result or use a wider/arbitrary-precision representation. It must not silently wrap unless wrapping arithmetic is explicitly requested and documented.

## 4. Exact and approximate arithmetic

Some numeric domains permit exact representation; others generally require approximation.

Examples:

- Integers can be exact within a representation's supported range.
- Rational numbers can represent fractions exactly when numerator and denominator are retained.
- Decimal arithmetic can be exact for finite decimal inputs when precision and scale are sufficient.
- Floating-point arithmetic approximates many real values and can accumulate rounding error.
- Measured scientific values also carry uncertainty from instruments, sampling and experimental conditions.

A correct engine distinguishes computational rounding from measurement uncertainty. Reporting many decimal places does not make a measurement more accurate.

For every approximate result, record the precision policy and, when relevant, the uncertainty model. For exact results, record the exact domain and range guarantees.

## 5. Units and dimensions

A numeric magnitude without its unit can be dangerously ambiguous. A distance of 12 might mean twelve metres, feet, kilometres or another unit.

Dimensional analysis checks whether quantities can be combined consistently. For example, adding a length to a duration is not a valid physical operation. Dividing a distance by a duration produces a speed dimension.

An arithmetic package should store unit identifiers in a canonical form, define conversion factors, and reject incompatible operations. Conversions should state whether they are exact or approximate and identify any assumptions.

## 6. Failure is a result, not something to hide

The engine should return structured errors for conditions such as:

- malformed numeric input;
- unsupported numeric domain;
- division by zero;
- overflow or underflow;
- invalid unit combination;
- precision policy violation;
- missing required metadata;
- unsupported conversion;
- non-finite or undefined result.

A failed operation must not be replaced by a guessed value. Error records should identify the operation, input references, error category and relevant version without leaking secrets or private data.

## 7. Verification with reference vectors

A reference vector is a documented input and expected output used to test an implementation.

For example:

| Operation | Input | Expected result |
|---|---|---|
| Addition | 19 + 8 | 27 |
| Subtraction | 19 − 8 | 11 |
| Multiplication | 7 × 8 | 56 |
| Integer division | 19 ÷ 4 | quotient 4, remainder 3 |
| Rational division | 19 / 4 | exact rational 19/4 |

Reference vectors should include boundary values, negative values, zero, invalid inputs, unit conversions and precision-sensitive cases. Tests should compare implementations against the same published contract.

Passing a test suite demonstrates conformance to the tested cases; it does not prove that every possible input is correct. Stronger confidence comes from property-based testing, independent reference implementations, formal reasoning where appropriate, and review of the specification itself.

## 8. TRINE and balanced ternary

TRINE is a proposed SETA language and arithmetic environment using balanced-ternary concepts. It belongs in the arithmetic ecosystem as an alternative representation and language-level contract.

This book will compare representations by their actual properties: range, encoding, conversion cost, implementation complexity, error behavior and use-case fit. It will not claim that ternary is universally faster, more accurate or more secure than binary. Those are empirical or design-specific questions.

TRIKA's type, logic and isolation concepts should be documented in the relevant language volumes and referenced here where they affect arithmetic contracts.

## 9. Practical exercise

A system receives the following record:

- magnitude: 1500
- unit: millisecond
- requested conversion: second

Answer:

1. What is the numeric input?
2. What unit is attached to it?
3. What conversion factor is required?
4. What is the output magnitude and unit?
5. Should the conversion be exact under the stated units?
6. What metadata should be retained in the result record?

**Expected reasoning:** one second is one thousand milliseconds. The result is 1.5 second. The conversion is exact as a unit conversion, subject to the numeric representation chosen to store 1.5. A result record should preserve the source value, source unit, target unit, conversion rule/version and output representation.

## 10. Chapter review

- [ ] I can distinguish a numeric value from its encoding.
- [ ] I can identify the fields in an operation contract.
- [ ] I can explain exact versus approximate arithmetic.
- [ ] I can explain why units and dimensions matter.
- [ ] I can identify common arithmetic failure conditions.
- [ ] I can explain what reference vectors verify and what they do not verify.

## References and next chapter

This foundational chapter introduces concepts that will be formalized in the following chapters. Later revisions should attach checked primary references for numeric representation, floating-point behavior, dimensional analysis and formal verification.

**Next:** Chapter 02 — Integers, Naturals and Signed Representations.

**Revision note:** Draft educational chapter. Technical review, reference linking and package-level validation remain required before a stable release.
