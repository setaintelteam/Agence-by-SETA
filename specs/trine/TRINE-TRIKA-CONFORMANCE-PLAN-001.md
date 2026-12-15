# TRINE / TRIKA Shared Conformance Plan 001

**Status:** L2 language-design and test plan; not compiler or runtime evidence.

## 1. Purpose

Create a common, executable conformance vocabulary for TRINE arithmetic and TRIKA's threefold language semantics. The plan separates language design, reference arithmetic, parser, type checker, interpreter, TAM execution and security isolation. Passing one layer does not certify the others.

## 2. Shared semantic foundation

- Balanced ternary digits are `-`, `0`, `+`, with values −1, 0, +1.
- Three-valued logic is Kleene K3: FALSE, UNKNOWN, TRUE.
- Unknown is not false and must not be silently coerced.
- Conversions between balanced ternary and binary representations are explicit and range-checked.
- Integer arithmetic and fixed-point arithmetic have separate overflow/rounding rules.
- All vectors use canonical text encoding and include expected result plus semantic layer.

## 3. Core arithmetic vectors

| ID | Operation | Input | Expected |
|---|---|---|---|
| TCC-001 | Decode balanced ternary | `0` | 0 |
| TCC-002 | Decode balanced ternary | `+` | 1 |
| TCC-003 | Decode balanced ternary | `-` | -1 |
| TCC-004 | Decode balanced ternary | `+-` | 2 |
| TCC-005 | Decode balanced ternary | `-+` | -2 |
| TCC-006 | Encode integer | 2 | `+-` |
| TCC-007 | Encode integer | -2 | `-+` |
| TCC-008 | Addition | `+` + `+` | `+-` (2) |
| TCC-009 | Subtraction | `+` − `-` | `+-` (2) |
| TCC-010 | Negation | `+-` | `-+` |
| TCC-011 | Canonical encoding | leading zero trit(s) | Normalize or reject per final grammar; decision required |
| TCC-012 | Invalid digit | `x` | Reject lexical input |

## 4. Kleene K3 vectors

| AND | FALSE | UNKNOWN | TRUE |
|---|---|---|---|
| FALSE | FALSE | FALSE | FALSE |
| UNKNOWN | FALSE | UNKNOWN | UNKNOWN |
| TRUE | FALSE | UNKNOWN | TRUE |

| OR | FALSE | UNKNOWN | TRUE |
|---|---|---|---|
| FALSE | FALSE | UNKNOWN | TRUE |
| UNKNOWN | UNKNOWN | UNKNOWN | TRUE |
| TRUE | TRUE | TRUE | TRUE |

NOT: NOT(FALSE)=TRUE; NOT(UNKNOWN)=UNKNOWN; NOT(TRUE)=FALSE. Short-circuit/evaluation-order semantics remain an explicit language decision and must not be inferred from these truth tables.

## 5. TRINE/TAM-specific cases

- TAM word width is exactly 27 trits; define signed range and canonical word encoding before implementation.
- Test minimum, maximum, zero, one-past-boundary and overflow for every arithmetic instruction.
- Specify register naming, instruction encoding, memory addressing, fault behavior and deterministic execution order.
- `fix<18,9>` requires normative scale, rounding mode, tie behavior, overflow, negative zero, serialization and currency precision decisions.
- No monetary or financial result may rely on implicit floating-point conversion.
- Division-by-zero and non-integral division behavior must be explicit.

## 6. TRIKA-specific cases

- **− Totality:** define the domain over which an expression must produce a value or a typed error; do not promise totality for unbounded external effects.
- **0 Purity:** define pure expressions and effectful operations; external effects require explicit capability-mediated calls.
- **+ Isolation:** define module, memory, task and capability boundaries; cross-boundary access fails closed.
- `@pub`, `@int`, `@sec` require normative visibility and access semantics; `@sec` is not a comment or cosmetic marker.
- Ownership, borrowing, aliasing, lifetimes and resource release require static and/or runtime enforcement rules.
- Negative tests must cover unauthorized access, use-after-release, conflicting mutable aliases, lifetime escape, and effect leakage.

## 7. Shared negative tests

- Unknown K3 coerced to false.
- Balanced-ternary value silently parsed as binary integer.
- Overflow wraps without explicit language rule.
- Decimal/fixed-point rounding depends on host floating-point behavior.
- Unspecified instruction or opcode is accepted.
- `@sec` symbol is accessed outside its declared capability boundary.
- Pure function performs I/O or mutates hidden state.
- Borrowed resource outlives owner.
- Error behavior changes across platforms without specification.

## 8. Layered acceptance

| Layer | Evidence required |
|---|---|
| L1 semantics | Normative grammar, definitions and unresolved decisions listed |
| L2 vectors | Versioned machine-readable vectors and expected outputs |
| L3 parser/type checker | Reproducible parser/type-checker tests |
| L4 reference runtime | Full positive/negative conformance suite passes |
| L5 interoperability | Cross-implementation differential tests |
| L6 release | Versioned compiler/runtime, security review, reproducible build and release evidence |

The existing Haskell TRINE arithmetic package is a reference package, not a TRINE compiler. GHC/Cabal build status remains unverified until executed in a supported environment.

## 9. Decisions still required

Canonical literal grammar; leading-zero policy; signed TAM range; instruction set and encoding; division semantics; fixed-point rounding and overflow; K3 evaluation order; TRIKA effect system; visibility enforcement; ownership/lifetime rules; standard library; source compatibility and license.
