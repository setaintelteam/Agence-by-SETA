# SF-STATE-001 — State Snapshot Contract Specification

**Version:** 0.1.0  
**Status:** Draft for owner review  
**Maturity:** L2 — logical contract specification; no executable schema or runtime implementation  
**Depends on:** SF-DATA-001, SF-WE-001, SF-SCHEMA-001, SF-RESEARCH-001, SF-INT-001

## 1. Purpose and scope

Define a reproducible record for the condition of an Entity or modeled system at a declared point, interval, or simulation step. State records support planetary fluidics, cellular models, mathematical experiments, animation, character motion, robotics, and educational reconstruction.

A State Snapshot is a time-indexed observation or model output. It is not the durable identity of its subject, an event, a field definition, or a complete simulation run.

This document specifies semantics and requirements only. It does not create a JSON Schema, executable validator, storage system, or simulation engine.

## 2. Core principles

1. **Identity is elsewhere:** the subject is referenced by a typed Entity or system reference.
2. **Time is explicit:** every snapshot declares exactly one primary time coordinate or interval.
3. **Units are mandatory for dimensional quantities:** dimensionless values must explicitly declare that status.
4. **Frames are explicit:** vector, tensor, position, orientation, and spatially indexed values declare their coordinate frame.
5. **Uncertainty is first-class:** distinguish unknown, not assessed, not applicable, exact by definition, and quantified uncertainty.
6. **Provenance is traceable:** observations, computations, simulations, and authored animation states are distinguishable.
7. **Immutable release:** released snapshots are immutable; corrections create a new revision.
8. **No silent interpolation:** a snapshot does not imply values between recorded times.
9. **Scientific and presentation state are separated:** animation exaggerations do not overwrite canonical scientific values.
10. **Large data stays external:** grids, trajectories, meshes, and time series may be referenced as versioned payloads.

## 3. Record identity and envelope

Provisional record ID: `sf:state:<stable-id>`  
Provisional schema ID: `urn:seta:schemas:septillion-fluidic:state-snapshot:1.0.0`  
Provisional path: `schemas/septillion-fluidic/state-snapshot/1.0.0.schema.json`

The shared envelope from SF-DATA-001 applies. Required conceptual fields include schema identifier/version, record ID/type, positive revision, status, creation timestamp, subject reference, temporal coordinate, state kind, and variables.

`record_type` is fixed to `state`. The contract's schema version and the record's revision are independent.

## 4. Subject and scope

A State Snapshot must reference one primary subject:

- An Entity Manifest record.
- A declared composite/system entity.
- A separately registered model subject where the existing Agence contracts permit it.

The subject reference includes record type, record ID, and pinned revision or content digest when reproducibility requires it.

Optional scope metadata may identify a subsystem, region, component, or selected degrees of freedom. Scope must not be expressed as an ambiguous display name.

## 5. Temporal coordinate

Exactly one primary temporal representation is required:

| Kind | Required information | Appropriate use |
|---|---|---|
| `instant` | Explicit timestamp and time scale | Observations and event-aligned state |
| `simulation_time` | Run reference, epoch and elapsed value/unit | Numerical simulation |
| `step` | Run reference, integer step index; optional mapped time | Discrete solver or animation update |
| `interval` | Start/end in same declared time basis | Averaged or interval state |
| `frame` | Timeline reference, frame index and frame rate/timebase | Animation state |
| `sequence_index` | Sequence reference and integer index | Abstract/discrete process |

Rules:
- Never compare timestamps with simulation seconds without an explicit conversion.
- A step index alone does not imply a physical duration.
- Frame rate must be rationally representable or otherwise explicitly specified; do not silently assume 24, 30, or 60 fps.
- Intervals must define endpoint inclusion and ordering.
- Time zones, leap seconds, monotonic clocks and calendar systems must follow the selected time standard.
- If a snapshot is timeless by mathematical definition, use a separate static-definition construct rather than inventing a timestamp.

## 6. State kinds

Proposed controlled vocabulary:

- `physical_observation`
- `physical_model`
- `simulation`
- `biological_model`
- `mathematical`
- `animation`
- `robotic_kinematic`
- `fictional_presentation`
- `composite`

State kind describes the record's interpretation, not its truth or validation level. Evidence class and provenance remain separate.

## 7. Variable model

Represent variables as typed entries, not arbitrary unstructured maps. Each variable entry should define:

| Attribute | Requirement | Semantics |
|---|---|---|
| `name` | Required | Stable variable key |
| `data_type` | Required | scalar, integer, boolean, string, vector, matrix, tensor, quaternion, categorical, distribution, or payload reference |
| `value` / `payload_ref` | Exactly one | Inline bounded value or external immutable payload |
| `unit` | Required for dimensional values | Unit identifier from approved unit registry |
| `dimensionless` | Required when no unit | Explicit boolean |
| `frame_ref` | Conditional | Required for spatial/vector/tensor values |
| `precision` | Conditional | Declared numeric representation/precision |
| `uncertainty_ref` or `uncertainty` | Conditional | Quantified or qualitative uncertainty |
| `evidence_class` | Conditional | Evidence classification for claims |
| `provenance_refs` | Conditional | Source/run/instrument/derivation lineage |
| `limitations` | Conditional | Interpretation boundaries |

Do not use a variable name as a substitute for a unit. For example, `temperature_celsius` still requires an explicit unit. Do not mix Celsius and kelvin in one series without a declared conversion.

### 7.1 Numeric representation

- Declare integer, decimal, or floating-point semantics.
- State precision and rounding policy when reproducibility depends on them.
- Avoid assuming binary floating-point exactly represents decimal financial values.
- Use bounded values and payload sizes.
- NaN and infinity are not valid JSON numbers; represent missing/undefined values through explicit status fields, not non-standard JSON tokens.
- Do not use null to mean zero, unknown, or not applicable interchangeably.

### 7.2 Vector, matrix and tensor values

Each spatial or directional value must declare:
- Dimension and ordering of components.
- Coordinate frame.
- Unit.
- Basis convention and orientation where relevant.
- Whether values are points, displacements, directions, velocities, forces, or other semantic types.

A vector `[x,y,z]` without frame and semantic type is insufficient for cross-world interpretation.

### 7.3 Orientation

Use an explicitly selected representation such as quaternion, axis-angle, or rotation matrix. Declare component order, handedness, normalization rules, and frame mapping. Euler angles require axis order and units.

## 8. Uncertainty and missingness

Use explicit status semantics:

- `quantified`: numeric uncertainty is supplied with method and interpretation.
- `qualitative`: descriptive uncertainty is supplied.
- `not_assessed`: no uncertainty analysis has been performed.
- `unknown`: value or uncertainty is unknown.
- `not_applicable`: uncertainty does not apply to this variable.
- `exact_by_definition`: exact within a formal definition, not necessarily physically exact.

When quantified, identify the form: standard uncertainty, confidence/credible interval, range, distribution, covariance, or other declared method. Include units and coverage/confidence interpretation where relevant. Do not label an interval a confidence interval unless its statistical meaning is specified.

Missing values must include a reason code such as not_measured, not_computed, unavailable, withheld, not_applicable, or unknown. Do not infer missing data as zero.

## 9. Provenance and evidence

Each state should indicate how it was produced:

- Direct observation or instrument record.
- Imported dataset.
- Derived calculation.
- Numerical simulation.
- Authored animation or fictional presentation.
- Manual entry.
- Composite of multiple sources.

Use existing Agence research, computation-run, proof-record, task-envelope, authorization and audit references where appropriate. Do not duplicate their full lifecycle metadata.

A simulation result is evidence that a particular computation produced an output under declared inputs and assumptions; it is not automatically evidence that the physical world behaves identically.

## 10. Snapshot relationships and sequences

A State Snapshot may link to:
- Previous/next snapshot.
- Source Event Record.
- Parent/aggregate state.
- Component states.
- Source computation run.
- Input dataset and model versions.
- A trajectory or time-series payload.

Sequence links must not create unbounded cycles. If a chain is used, sequence ordering and gap semantics must be explicit. A derived snapshot should identify the inputs and derivation method.

## 11. Scientific versus presentation state

Keep two layers:

**Canonical/model state**
- Physical units, scientific values, mathematical variables, uncertainty, model assumptions and provenance.

**Presentation state**
- Screen coordinates, artistic scale, color, visual exaggeration, camera-relative pose, interpolation style, squash-and-stretch and cinematic timing.

Presentation state references the canonical state it depicts. It must not silently modify it. If a teaching visualization exaggerates Neptune's size or a character's speed, the override is recorded as an artistic choice.

## 12. Illustrative synthetic example

```json
{
  "schema_id": "urn:seta:schemas:septillion-fluidic:state-snapshot",
  "schema_version": "1.0.0",
  "record_id": "sf:state:synthetic-fluid-parcel-0001",
  "record_type": "state",
  "revision": 1,
  "status": "draft",
  "created_at": "2026-12-16T00:00:00Z",
  "subject_ref": {
    "record_type": "entity",
    "record_id": "sf:entity:synthetic-fluid-parcel-0001",
    "revision": 1
  },
  "time": {
    "kind": "simulation_time",
    "run_ref": "sf:run:synthetic-neptune-demo-001",
    "epoch": "run-start",
    "elapsed": 0.25,
    "unit": "s"
  },
  "state_kind": "simulation",
  "variables": [
    {
      "name": "position",
      "data_type": "vector",
      "value": [1.0, 2.0, 3.0],
      "unit": "m",
      "frame_ref": "sf:frame:synthetic-local-001",
      "semantic_type": "position"
    },
    {
      "name": "temperature",
      "data_type": "scalar",
      "value": 280.0,
      "unit": "K",
      "evidence_class": "EXPERIMENTAL",
      "limitations": ["Synthetic fixture value; not a Neptune measurement."]
    }
  ],
  "uncertainty": {
    "status": "not_assessed"
  },
  "provenance_refs": [
    {"record_type": "computation_run", "record_id": "sf:run:synthetic-neptune-demo-001"}
  ]
}
```

All values and identifiers in this example are illustrative synthetic fixtures. The example is not guaranteed to validate against a schema that has not yet been implemented.

## 13. Validation and test matrix

Positive fixtures:
- Minimal state with scalar dimensionless value.
- State with explicit physical units.
- State with vector and frame.
- Simulation-time and step-index states.
- Interval aggregate with endpoint semantics.
- External payload reference with digest and size bounds.
- State with quantified uncertainty and provenance.

Negative fixtures:
- Missing subject reference.
- Missing primary time coordinate.
- Conflicting multiple primary time kinds.
- Dimensional value with no unit.
- Vector without frame.
- Unsupported unit or data type.
- NaN/infinity encoded as invalid JSON number.
- Invalid interval ordering.
- Missing run reference for run-relative simulation time.
- Unbounded payload or variable array.
- Unlabelled synthetic value presented as observation.

Semantic tests:
- Subject revision cannot be resolved.
- Coordinate frame does not belong to or map into World.
- Time basis mismatch across adjacent snapshots.
- State falsely claimed as direct observation when provenance indicates simulation.
- Presentation override modifies canonical value.
- Uncertainty interval has inconsistent units or invalid bounds.

## 14. Implementation and acceptance gates

Before schema implementation:
- Approve the shared envelope and reference shape.
- Approve time-kind vocabulary and run/time semantics.
- Approve unit registry strategy and dimensional-value rules.
- Approve uncertainty and missingness vocabulary.
- Approve vector/tensor frame rules.
- Approve separation of canonical and presentation state.

Acceptance checklist:
- [ ] Subject identity and revision semantics approved.
- [ ] Time representation and conversion rules approved.
- [ ] Variable typing, units and precision approved.
- [ ] Coordinate frame requirements approved.
- [ ] Uncertainty and missing-value semantics approved.
- [ ] Provenance and evidence classifications approved.
- [ ] Positive, negative and semantic fixtures approved.
- [ ] Synthetic examples explicitly labelled.
- [ ] No runtime or scientific validation claim made.

## 15. Next dependency

State Snapshot depends on World and Entity references and becomes an input to Event, Field, Scene and animation systems. The next implementation milestone should create the World and Entity schemas first, then State Snapshot schema and fixtures under the repository's approved schema conventions.
