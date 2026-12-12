# Agence Arithmetic Verification Contract 001

**Status:** L2 specification; no complete arithmetic runtime is claimed.  
**Priority:** Sprint 004 S4-C.

## Purpose

Specify deterministic arithmetic records and test vectors used by Agence books, TRINE/TRIKA adapters, policy evaluation and evidence validation.

## Arithmetic record

Each record declares:
- operation ID and version;
- input representation and numeric domain;
- operand schema and bounds;
- output representation and rounding/overflow behavior;
- deterministic reference algorithm;
- invariants and preconditions;
- test-vector set and expected outputs;
- implementation identity/version;
- provenance and review status.

## Separation of concerns

Arithmetic is appropriate for exact numeric calculations, counters, quotas, deterministic state transitions, canonical encodings and consistency checks. Arithmetic does not by itself establish identity, authorization, authenticity, confidentiality, availability or tamper resistance.

Cryptographic functions must use established, reviewed algorithms and implementations. Do not invent cryptographic primitives from balanced-ternary notation, obscure encodings or custom mathematical complexity.

## TRINE and TRIKA compatibility

TRINE/TRIKA may define language-level numeric types, balanced-ternary operations and policy semantics. Each supported operation must map to a conventional reference representation and include:
- input/output test vectors;
- boundary and overflow cases;
- negative and zero cases;
- round-trip conversion tests;
- cross-implementation agreement tests;
- explicit undefined/error behavior.

The 27-trit TAM word and fixed-point formats require precise signed range, scale, rounding, overflow and serialization definitions before implementation claims are accepted.

## Determinism rules

- Same versioned inputs and algorithm must yield identical outputs.
- Locale and display formatting must never affect numeric values.
- Floating-point operations must state precision and error bounds; use integer or decimal representations for exact ledger arithmetic.
- Canonical serialization must define ordering, normalization and rejection of ambiguous forms.
- All conversions must be explicit and tested.

## Security and policy use

Arithmetic policy checks are inputs to authorization, not authority on their own. The policy engine must bind the check to authenticated principal identity, exact resource, operation, mode, policy version, expiry and verified approval evidence.

## Acceptance tests

- reference arithmetic vectors pass;
- boundary and overflow behavior is explicit;
- cross-language results agree;
- canonical serialization is stable;
- invalid and ambiguous numeric forms are rejected;
- no custom arithmetic is described as encryption or a signature;
- authorization remains denied when identity or approval evidence is absent.
