# TRINE/TRIKA Strong Kleene K3 Conformance 001

**Status:** Executable reference semantics and benchmark fixture added; not a complete TRINE or TRIKA implementation.

## Value mapping

The canonical balanced-ternary symbols are used as the three K3 truth values:

| Trit | K3 meaning |
|---|---|
| - | False |
| 0 | Unknown / indeterminate |
| + | True |

Unknown is a first-class value. It must not be silently coerced to false, true, null, an exception, or a missing field.

## Strong Kleene operators

- Negation: NOT(-)=+, NOT(0)=0, NOT(+)=−
- Conjunction: A AND B is the minimum under the order - < 0 < +.
- Disjunction: A OR B is the maximum under the order - < 0 < +.
- Material implication: A IMPLIES B is defined as NOT(A) OR B.

This contract intentionally does not define exclusive-or, default negation, short-circuit evaluation, or side-effect behavior. Those require separate language/runtime decisions.

## Executable reference

- src/arithmetic/kleene-k3.mjs implements the four operators.
- examples/arithmetic-benchmarks/trine-kleene-k3-1.0.0.json contains 30 deterministic cases: three negation cases and all nine input pairs for conjunction, disjunction and material implication.
- src/arithmetic/benchmark-runner.mjs evaluates the K3 cases through the same pinned candidate interface used by integer and balanced-ternary benchmarks.
- tests/arithmetic/benchmark-runner.test.mjs checks all truth-table cases and candidate scoring.

## Required invariants

1. NOT is involutive: NOT(NOT(A)) = A.
2. AND and OR are commutative and associative.
3. AND and OR are idempotent.
4. De Morgan laws hold under Strong Kleene K3.
5. Unknown remains unknown under NOT.
6. No binary-only coercion is permitted in a K3 evaluation path.

## Boundaries

This is a reference operator kernel and conformance suite. It does not provide a parser, type checker, optimizer, compiler, TAM instruction encoding, runtime, TRIKA ownership checker, or secure isolation enforcement. The K3 truth-table fixture measures conformance of submitted answers; it does not establish general mathematical reasoning ability or prove a language implementation is complete.
