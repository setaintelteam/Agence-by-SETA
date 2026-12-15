# TRIKA K3 Logic Semantics 001

**Status:** Executable reference semantics on Sprint 021 branch; not yet merged or production-qualified.

## Values

- `FALSE`: proposition is explicitly false in the selected interpretation.
- `UNKNOWN`: available information does not determine true or false.
- `TRUE`: proposition is explicitly true in the selected interpretation.

UNKNOWN is not silently coerced to FALSE, zero, null, or an absent value. It is a logical result, not a statement about a third physical voltage or a universal metaphysical truth.

## Operators

TRIKA v0.1 uses Strong Kleene three-valued logic.

Negation:
| A | NOT A |
|---|---|
| FALSE | TRUE |
| UNKNOWN | UNKNOWN |
| TRUE | FALSE |

Conjunction (AND):
| A AND B | FALSE | UNKNOWN | TRUE |
|---|---:|---:|---:|
| FALSE | FALSE | FALSE | FALSE |
| UNKNOWN | FALSE | UNKNOWN | UNKNOWN |
| TRUE | FALSE | UNKNOWN | TRUE |

Disjunction (OR):
| A OR B | FALSE | UNKNOWN | TRUE |
|---|---:|---:|---:|
| FALSE | FALSE | UNKNOWN | TRUE |
| UNKNOWN | UNKNOWN | UNKNOWN | TRUE |
| TRUE | TRUE | TRUE | TRUE |

Additional definitions:
- `A IMPLIES B := (NOT A) OR B`.
- `A EQUAL B` is UNKNOWN if either operand is UNKNOWN; otherwise it is TRUE exactly when both values match.
- `A XOR B := (A OR B) AND NOT(A AND B)`.

## Authorization boundary

`trikaCanAuthorize(value)` returns true only for TRUE. FALSE and UNKNOWN deny. This is a deliberate security policy, not a general law of three-valued logic. A production authorization decision must additionally bind the proposition to authenticated identity, policy version, resource, action, and an independently enforced capability.

TRIKA expressions do not grant their own capabilities. Model-generated text cannot change the host's permission set.

## Reference implementation

- `src/logic/trika-k3.mjs`
- `tests/logic/trika-k3.test.mjs`

Run `node --test tests/logic/trika-k3.test.mjs`.

## Limits

This module evaluates a small pure logic algebra only. It is not a compiler, proof assistant, policy engine, identity system, or production authorization service. The exact truth tables and operator definitions are versioned so later variants cannot silently change semantics.
