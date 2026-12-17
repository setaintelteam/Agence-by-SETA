# SF-FIELD-001 — Field Manifest Contract Specification

**Version:** 0.1.0  
**Status:** Draft for owner review  
**Maturity:** L2 — logical contract specification; no field solver or executable schema  
**Depends on:** SF-DATA-001, SF-WE-001, SF-STATE-001, SF-EVENT-001, SF-SCHEMA-001, SF-RESEARCH-001, SF-INT-001

## 1. Purpose

Define how SEPTILLION FLUIDIC describes quantities distributed over a spatial, temporal, or abstract domain.

Fields are central to the fluidic universe: pressure, temperature, density, velocity, concentration, illumination, force, sound intensity, cellular signals, mathematical scalar functions, and creative shader parameters can all be represented as fields when their domain and interpretation are explicit.

A Field Manifest defines a field's identity, quantity semantics, domain, representation, units, sampling and provenance. It does not itself contain a complete high-resolution grid or solve the governing equations.

## 2. Core principles

1. A field is a quantity over a declared domain, not merely an array of numbers.
2. Quantity kind, unit, dimension, frame and time basis are explicit.
3. Scalar, vector, tensor and categorical fields have distinct typing.
4. Continuous, discrete, sampled, analytic and procedural representations are distinguished.
5. Resolution, interpolation and boundary conditions are explicit.
6. Large arrays and meshes are versioned external payloads.
7. Physical measurements, simulation outputs and artistic shader fields are separate classes.
8. Conservation, stability and physical-law compliance are validation claims requiring evidence, not schema properties.
9. A field definition is separate from its time-varying samples.
10. Cross-scale mappings are declared; validity is not assumed across scales.

## 3. Identity and envelope

Provisional record ID: `sf:field:<stable-id>`  
Provisional schema ID: `urn:seta:schemas:septillion-fluidic:field-manifest:1.0.0`  
Provisional path: `schemas/septillion-fluidic/field-manifest/1.0.0.schema.json`

The shared record envelope applies. `record_type` is fixed to `field`. The field's stable identity does not change when values, samples, or render quality change. Each field dataset/sample collection has its own versioned payload identity.

## 4. Field classes and quantity types

Proposed field classes:

- `physical_observation`
- `physical_model`
- `simulation`
- `biological_model`
- `mathematical`
- `environmental`
- `audio_sensory`
- `visual_presentation`
- `fictional_world`

Proposed value types:
- `scalar`
- `vector`
- `matrix`
- `tensor`
- `categorical`
- `boolean`
- `complex` (only where explicitly supported)
- `distribution`

Quantity examples:
- Scalar: pressure, temperature, density, concentration.
- Vector: velocity, acceleration, force, electric field.
- Tensor: stress, strain, diffusion tensor.
- Categorical: material phase, cell classification, region label.
- Visual-only scalar/vector: shader intensity, color parameter, animation influence.

A field's quantity identifier should come from an approved quantity registry or be explicitly marked custom pending review. A variable label alone does not establish physical dimensions.

## 5. Domain and coordinate system

A field must declare the domain over which it is defined:

- World reference and revision.
- Spatial dimension and coordinate frame, if spatial.
- Temporal basis or static status.
- Domain bounds or explicit unbounded/abstract-domain declaration.
- Boundary conditions, where the model requires them.
- Coordinate transforms, where the field is expressed in a frame different from the World default.

Supported spatial domains may include Cartesian, spherical, cylindrical, geodetic, mesh-based, graph-based, and abstract coordinate systems. Each domain must define the coordinate ordering and units.

For a planetary case study, distinguish body-fixed, inertial, local tangent, and simulation-local frames. Do not treat them as interchangeable.

## 6. Temporal behavior

Field time behavior is one of:

- `static`: invariant by definition within declared scope.
- `sampled_time_series`: discrete time-indexed samples.
- `continuous_model`: defined by a time-dependent function/model.
- `event_driven`: updated only at declared events.
- `procedural`: generated on demand by a pinned algorithm/model.

If time-varying, declare time scale, epoch, sample cadence or update rule, interpolation policy, extrapolation policy and missing-sample behavior.

Interpolation is not neutral: linear, nearest-neighbor, spline, conservative remapping and physical-model interpolation have different semantics. The method and validity domain must be explicit. Extrapolation beyond sampled bounds is prohibited unless separately authorized and labelled.

## 7. Representation and discretization

A Field Manifest should select a representation:

| Representation | Description | Required metadata |
|---|---|---|
| `analytic` | Formula or declared function | Expression language, parameters, domain, units, version |
| `regular_grid` | Structured grid | Dimensions, axes, spacing, origin, memory ordering |
| `unstructured_mesh` | Mesh cells/nodes | Mesh format, topology, coordinate frame, connectivity |
| `particle_samples` | Values at particle/sample positions | Sample identity, positions, sampling semantics |
| `point_cloud` | Discrete spatial samples | Coordinate frame, point schema, density/coverage |
| `graph_field` | Values on graph nodes/edges | Graph identity and topology revision |
| `procedural` | Generated by an algorithm | Algorithm ID/version, parameters, seed and deterministic status |
| `external_dataset` | Existing dataset reference | URI/asset ref, digest, media type, schema and license |

A representation must specify:
- Shape/dimensions and axis order.
- Grid spacing/origin or mesh topology as applicable.
- Data type, endianness and precision for binary payloads.
- Compression and encoding.
- Units and coordinate frame.
- Missing/invalid sample representation.
- Payload digest, byte size and content type.
- Sampling/coverage metadata.

## 8. Units and dimensional analysis

Every dimensional field declares a unit. Dimensionless fields declare that they are dimensionless and explain normalization where needed.

The unit registry should be selected before executable schemas are written. SI-compatible units are preferred for physical quantities, but domain-specific accepted units may be supported with explicit conversion metadata.

Rules:
- Never compare values with different units without conversion.
- Do not mix absolute temperature and temperature difference semantics.
- Distinguish mass density from number density.
- Distinguish pressure from stress even when both have the same SI dimensions.
- Distinguish angular measures from dimensionless ratios where domain semantics require it.
- Record conversion method and source/target units in provenance when conversions matter.

## 9. Uncertainty, validity and quality

A field should declare:
- Uncertainty status and representation.
- Validity domain and valid time range.
- Coverage/completeness.
- Sampling resolution and known aliasing limits.
- Quality flags and exclusion masks.
- Known limitations and assumptions.

Possible uncertainty forms include per-sample standard uncertainty, intervals, covariance, distributions, ensembles or qualitative status. A single global uncertainty number must not be applied to every cell unless the method justifies it.

Quality status must not be confused with evidence class. A measured field may be noisy but observed; a simulation field may be numerically stable but not empirically validated.

## 10. Provenance and computation linkage

A field generated by a computation should reference the existing Computation Run record and pin:
- Engine/runtime and version.
- Model or algorithm version.
- Input field/entity/state revisions.
- Parameter set.
- Random seed and determinism declaration.
- Numerical method and solver configuration where relevant.
- Output artifact digest.
- Validation/proof records and limitations.

A field derived from observation should identify instrument/dataset, calibration where available, acquisition context, processing steps and source license.

A field used only for artistic presentation should be labelled as such and must not be exposed as measured physical data.

## 11. Physical constraints and validation claims

A schema can validate metadata shape. It cannot prove a field obeys physical equations.

Where applicable, a separate validation record should document:
- Conservation checks (mass, momentum, energy, charge, or other relevant conserved quantities).
- Boundary-condition consistency.
- Dimensional consistency.
- Numerical stability and convergence.
- Grid/mesh quality.
- Sensitivity and resolution studies.
- Comparison to analytical solutions, benchmarks or empirical observations.
- Known failure modes and validity limits.

Not every field has a conservation law. The applicable checks depend on the modeled quantity and equations.

## 12. Cross-scale and multi-field coupling

Coupled fields must declare:
- Each field's domain and scale.
- Mapping/interpolation/remapping method.
- Coupling cadence and synchronization.
- Conservation/consistency treatment where relevant.
- Error propagation and uncertainty transfer.
- Whether the mapping is physically derived, empirical, approximated, or purely visual.

A molecular or cellular model cannot be extrapolated to planetary scales merely because a visualization zooms continuously between them. Cross-scale transitions require explicit models and evidence.

## 13. Illustrative synthetic field

```json
{
  "schema_id": "urn:seta:schemas:septillion-fluidic:field-manifest",
  "schema_version": "1.0.0",
  "record_id": "sf:field:synthetic-temperature-grid-001",
  "record_type": "field",
  "revision": 1,
  "status": "draft",
  "title": "Synthetic Temperature Field",
  "field_class": "simulation",
  "world_ref": {
    "record_type": "world",
    "record_id": "sf:world:synthetic-fluid-domain",
    "revision": 1
  },
  "quantity": {
    "quantity_id": "temperature",
    "value_type": "scalar",
    "unit": "K",
    "dimension": "thermodynamic_temperature"
  },
  "domain": {
    "spatial_dimensions": 3,
    "frame_ref": "sf:frame:synthetic-local-001",
    "bounds": [[0, 1], [0, 1], [0, 1]],
    "coordinate_unit": "m"
  },
  "temporal_behavior": {
    "kind": "sampled_time_series",
    "time_unit": "s",
    "epoch": "run-start",
    "interpolation": "linear",
    "extrapolation": "none"
  },
  "representation": {
    "kind": "regular_grid",
    "dimensions": [16, 16, 16],
    "axis_order": ["x", "y", "z"],
    "payload_ref": "sf:asset:synthetic-temperature-grid-001"
  },
  "uncertainty": {"status": "not_assessed"},
  "evidence_class": "EXPERIMENTAL",
  "limitations": [
    "Synthetic fixture; not measured Neptune data.",
    "No physical solver validation is claimed."
  ]
}
```

This illustrates field metadata only. The payload and asset record are not created here; the example is not guaranteed to validate against a future schema.

## 14. Validation and test matrix

Positive fixtures:
- Static dimensionless analytic scalar field.
- SI scalar field with explicit quantity.
- Vector field with coordinate frame.
- Tensor field with declared component order.
- Regular grid with bounded dimensions and payload digest.
- Unstructured mesh field with topology reference.
- Procedural field with pinned algorithm, parameters and seed.
- Time-series field with explicit interpolation and no extrapolation.
- Field with per-sample uncertainty and quality mask.

Negative fixtures:
- Missing World/domain reference.
- Dimensional quantity without unit.
- Vector without frame.
- Missing axis order or dimensions.
- Unsupported unit or quantity identifier.
- Invalid payload digest/media type.
- Negative grid dimensions or excessive payload size.
- Missing time basis for sampled field.
- Extrapolation enabled without declared policy.
- Field marked physical observation but sourced only from synthetic run.
- Unbounded arbitrary expression or untrusted executable payload.

Semantic tests:
- Coordinate frame cannot be resolved.
- Field bounds exceed World domain without declared subdomain.
- Time cadence conflicts with source run.
- Unit dimensions conflict with quantity kind.
- Coupled fields use incompatible grids/timebases without mapping.
- Conservation claim lacks a validation record.
- Cross-scale mapping lacks declared method/uncertainty.
- Visual shader field is misclassified as physical field.

## 15. Security and resource limits

- Bound dimensions, sample counts, payload bytes and nested metadata.
- Treat external datasets and procedural expressions as untrusted.
- Do not execute arbitrary expressions during schema validation.
- Use allowlisted algorithm references and pinned versions for procedural generation.
- Require content digests and approved storage references for large payloads.
- Apply authorization and licensing checks before importing datasets.
- No network fetch is required to validate a manifest's structural shape.

## 16. Acceptance criteria

- [ ] Field classes and quantity types approved.
- [ ] Quantity/unit registry approach approved.
- [ ] Spatial domain and coordinate-frame semantics approved.
- [ ] Temporal behavior and interpolation rules approved.
- [ ] Representation formats and payload bounds approved.
- [ ] Uncertainty, quality and validity semantics approved.
- [ ] Provenance and computation linkage approved.
- [ ] Physical validation claims separated from schema validity.
- [ ] Cross-scale and coupling requirements approved.
- [ ] Positive, negative and semantic fixture matrix approved.
- [ ] No field solver or validated Neptune simulation claimed.

## 17. Next dependency

With World/Entity, State, Event and Field contracts specified, the next design layer can define Scene Manifest and Creative Asset contracts. Those will bind scientific and mathematical records to reconstructable animation, audio, visual presentation and publishing outputs without mixing authored media with canonical world state.
