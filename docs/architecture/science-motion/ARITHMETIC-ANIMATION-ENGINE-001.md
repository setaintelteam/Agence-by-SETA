# SETA Arithmetic Animation Engine 001

**Project:** SSM-001 / SETA Science Motion  
**Version:** 0.1.0-draft  
**Maturity:** L2 conceptual specification  
**Depends on:** existing Agence arithmetic reference engines, TRINE/TRIKA baselines and arithmetic verification contract.

## 1. Purpose

Specify how mathematical expressions, exact numeric values, number representations and logical states become validated visual scene data. The engine is a visualization and educational layer over existing arithmetic capabilities; it is not a replacement arithmetic runtime.

## 2. Existing foundations

The repository already contains:
- Balanced-ternary conversion and arithmetic in `src/arithmetic/balanced-ternary.mjs`.
- Exact-integer reference operations and balanced-ternary conversion in `src/arithmetic/reference-engine.mjs`.
- TRINE and TRIKA language baselines under `specs/trine/` and `specs/trika/`.
- Arithmetic verification and worksheet contracts.

The animation engine must call or adapt these existing components through versioned interfaces. It must not fork a second implementation of core arithmetic without a documented reason and cross-implementation tests.

## 3. Representation baseline

SETA's balanced-ternary conceptual digits are:
- `-` = −1
- `0` = 0
- `+` = +1

The existing JavaScript conversion module also uses the lexical alphabet `T`, `0`, `1`; adapters must declare which alphabet they accept and convert explicitly. Never silently mix the two encodings.

TRINE's TAM 27-trit word and any fixed-point or money formats require their own fully specified scale, range, overflow, rounding and serialization contracts before animation output may label them as implemented numeric types.

Kleene K3 logic represents true, false and unknown/indeterminate states according to the selected TRINE/TRIKA contract. Do not assume that a visual neutral color, zero value and unknown truth value are interchangeable.

## 4. Core capabilities

1. Parse and validate a supported expression form.
2. Resolve numeric values through a trusted arithmetic adapter.
3. Produce a conventional reference value for cross-checking.
4. Preserve sign, precision, units, scale and error conditions.
5. Generate a sequence of semantic animation events.
6. Map events to visual primitives: glyph, place-value column, number line, axis, vector, shape, graph or particle.
7. Provide narration and caption cues linked to the same semantic event IDs.
8. Export a deterministic, versioned scene description.
9. Record provenance, computation inputs and output digests for replay where the existing computation replay contract applies.

## 5. Proposed expression pipeline

`Expression → Parse → Type/Unit Check → Arithmetic Adapter → Reference Check → Semantic Events → Scene Graph → Render`

Each stage must fail closed on invalid syntax, unsupported operations, incompatible units, overflow or missing required metadata. Display formatting is downstream from numeric computation and must never change the value.

## 6. Initial visual modes

- **Digit reveal:** show each balanced-ternary trit and its positional weight.
- **Place-value decomposition:** animate the sum of weighted trits.
- **Number line:** show signed values and arithmetic movement.
- **Operation trace:** show validated intermediate steps for addition, subtraction, multiplication or division.
- **Representation comparison:** show decimal and balanced-ternary forms side by side.
- **Logic state:** show true, false and unknown as distinct labeled states.
- **Geometry mapping:** map numeric parameters to dimensions, coordinates or shapes while stating the mapping.
- **Graph trace:** plot a defined function with axes, domain, units and sampling method.

## 7. Scientific and mathematical integrity

- Exact integer operations should remain exact until a display or rendering adapter explicitly converts them.
- Floating-point plots must declare precision and numerical limitations.
- Every axis and physical quantity must include units where applicable.
- A visual metaphor must be labeled as an analogy.
- No equation is presented as a physical law unless the source and domain assumptions are recorded.
- A generated animation cannot be used as evidence that the underlying model is correct.

## 8. Scene event contract (conceptual)

A semantic event should contain:
- `event_id`, `event_type`, `sequence_index`;
- `source_expression_id` and arithmetic operation/version;
- canonical input and output values;
- numeric representation and digit alphabet;
- unit/dimension metadata, if applicable;
- visual target and transformation;
- start/end timing and easing identifier;
- narration/caption references;
- provenance and validation status.

This is a conceptual contract only. A machine-readable JSON Schema will be proposed after the event vocabulary and renderer requirements are reviewed.

## 9. Determinism and replay

Given the same versioned expression, adapter, inputs, scene specification and deterministic renderer settings, the semantic event sequence should be reproducible. If a renderer uses stochastic effects, record the seed and distinguish visual nondeterminism from mathematical output.

## 10. Initial acceptance criteria

1. Round-trip balanced-ternary conversion examples agree with the existing reference implementation.
2. The `T01` and `-0+` alphabets are never confused.
3. Zero, negative values and leading-place behavior are tested.
4. K3 unknown is visibly distinct from numeric zero.
5. Invalid expressions and division by zero produce explicit errors.
6. Units are retained or rejected when incompatible.
7. A scene event trace can be inspected without rendering.
8. Every visualized numeric result can be traced to its input and arithmetic version.

## 11. Open decisions

- Canonical scene graph format and serialization.
- Supported expression grammar and parser boundary.
- Decimal/fixed-point visualization and rounding rules.
- Exact mapping between TRINE type definitions and renderer values.
- Renderer selection and offline-first constraints.
- Accessibility rules for color, motion, captions and reduced-motion variants.

## 12. Status

No animation engine, renderer, parser extension or automated scene generator is claimed implemented by this specification.
