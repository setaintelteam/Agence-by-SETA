# SF-DATA-001 — Universal Data Model and Domain Contract Design

**Version:** 0.1.0  
**Status:** Draft for owner review  
**Maturity:** L2 — logical data model; no JSON Schema or runtime implementation is claimed  
**Depends on:** SF-MASTER-001, SF-ARCH-001, SF-RESEARCH-001, SF-INT-001

## 1. Purpose

Define the shared data model for SEPTILLION FLUIDIC so that scientific worlds, planetary systems, mathematical objects, living-system models, characters, scenes, and creative assets can reference one another consistently.

This document is a design specification. It does not create production databases, binary storage, application APIs, or executable validators. Concrete JSON Schemas and fixtures are a later deliverable after review.

## 2. Design principles

1. **Stable identity:** every durable domain object has a stable identifier that does not change when its name or appearance changes.
2. **Typed records:** worlds, entities, states, events, fields, scenes, and assets have distinct responsibilities.
3. **Explicit context:** units, coordinate frames, time basis, scale, and model assumptions are never silently inferred.
4. **Provenance by reference:** records point to source, computation, proof, research, and task records rather than duplicating their lifecycles.
5. **Small manifests, external payloads:** metadata stays readable; large meshes, grids, audio, video, and textures are referenced as versioned artifacts.
6. **Immutable released revisions:** corrections produce a new version and supersession link.
7. **Scientific/creative separation:** measured or simulated world state is separate from artistic presentation overrides.
8. **Cross-scale honesty:** a mapping between scales is explicit; it does not imply one model or set of equations is valid at every scale.
9. **Interoperability:** reuse Agence task, research, computation, proof, authorization, and audit contracts.
10. **Reproducibility:** generated content records inputs, algorithm/model version, parameters, seeds, and outputs.

## 3. Shared record envelope

Every domain record should use a small common metadata convention. This is a design convention, not yet a shared schema.

| Field | Required | Meaning |
|---|---:|---|
| `schema_id` | Yes | Stable identifier for the domain contract |
| `schema_version` | Yes | Semantic version of the contract |
| `record_id` | Yes | Stable identifier for this domain object |
| `record_type` | Yes | Explicit type discriminator |
| `revision` | Yes | Positive revision number |
| `status` | Yes | Lifecycle status appropriate to record type |
| `created_at` | Yes | RFC 3339 timestamp |
| `updated_at` | Drafts only | Timestamp of latest draft update |
| `title` | Recommended | Human-readable name |
| `description` | Recommended | Plain-language summary |
| `provenance_refs` | When applicable | References to source, task, computation, proof, or asset lineage |
| `related_refs` | No | Typed links to related records |
| `supersedes_ref` | No | Previous revision or record replaced by this one |
| `limitations` | When applicable | Known boundaries and caveats |

### 3.1 Identifier convention

Use namespaced, opaque IDs. Preferred human-readable form:

- `sf:world:<stable-id>`
- `sf:entity:<stable-id>`
- `sf:state:<stable-id>`
- `sf:event:<stable-id>`
- `sf:field:<stable-id>`
- `sf:scene:<stable-id>`
- `sf:asset:<stable-id>`

The stable-id may be a UUID or another repository-approved unique identifier. Do not encode mutable attributes such as a character's name, current location, or classification into the ID.

### 3.2 References

A reference must identify both the record and its type. Where immutable revisions matter, include the target revision or content digest. A bare display name is not a reliable reference.

## 4. Domain contract 1 — World Manifest

**Responsibility:** describe a bounded universe, setting, simulation domain, or world-building container and the conventions needed to interpret its contents.

### Required conceptual fields

- Shared record envelope.
- `world_kind`: physical_case_study, simulated_environment, fictional_world, abstract_space, or composite.
- `scale`: declared scale or scale range.
- `spatial_reference`: coordinate system, origin, axis orientation, units, and dimensionality.
- `temporal_reference`: time basis, epoch/origin, time unit, and calendar if applicable.
- `parent_world_ref`: optional containing world.
- `child_world_refs`: optional nested domains.
- `model_refs`: scientific, mathematical, or fictional model references.
- `evidence_class`: required when the world makes claims about the physical world.

### Example (illustrative only)

```json
{
  "schema_id": "sf:world-manifest",
  "schema_version": "0.1.0",
  "record_id": "sf:world:neptune-case-study",
  "record_type": "world",
  "revision": 1,
  "status": "draft",
  "created_at": "2026-12-16T00:00:00Z",
  "title": "Neptune Case Study",
  "world_kind": "physical_case_study",
  "scale": {"kind": "planetary", "unit": "m"},
  "spatial_reference": {
    "dimensions": 3,
    "coordinate_system": "planetocentric",
    "axis_convention": "declared-by-model",
    "length_unit": "m"
  },
  "temporal_reference": {
    "time_unit": "s",
    "epoch": "model-defined"
  },
  "evidence_class": "ESTABLISHED",
  "model_refs": []
}
```

This example is a design illustration, not an authoritative Neptune dataset. Real coordinates, epochs, rotation conventions, and units must be sourced and fully specified.

## 5. Domain contract 2 — Entity Manifest

**Responsibility:** define a durable object that exists within a world or abstract model.

Examples include a planet, moon, atmospheric region, fluid parcel, cell model, mathematical object, fictional character, vehicle, instrument, or environmental feature.

### Required conceptual fields

- Shared record envelope.
- `entity_kind`: controlled type identifier.
- `world_ref`: containing world.
- `parent_entity_ref`: optional hierarchical parent.
- `relationship_refs`: typed links to other entities.
- `properties`: typed values with units and evidence/provenance where relevant.
- `capabilities`: optional declared abilities or supported operations; not inferred from narrative.
- `identity_profile`: optional stable creative identity for characters or authored objects.
- `lifecycle`: created, active, dormant, retired, destroyed, or domain-specific state.

Entity identity is not its current state. A character remains the same entity when position, pose, clothing, or mood changes.

## 6. Domain contract 3 — State Snapshot

**Responsibility:** capture an entity or system's values at a defined instant, interval, or simulation step.

### Required conceptual fields

- Shared record envelope.
- `subject_ref`: entity or system whose state is recorded.
- `time`: timestamp, model time, step index, or interval; define exactly one primary representation.
- `state_kind`: physical, mathematical, biological_model, animation, or other controlled category.
- `variables`: typed variable map or list.
- `coordinate_frame_ref`: required for spatial/vector values.
- `uncertainty`: optional value, range, distribution, or qualitative limitation.
- `source_run_ref`: computation-run reference when generated by a recorded run.

Each variable must define:
- Name and data type.
- Value or payload reference.
- Unit or explicit dimensionless status.
- Coordinate frame if vector/tensor/spatial.
- Precision and missing-value semantics.
- Evidence class or source reference where the variable makes a factual claim.

### Example

```json
{
  "schema_id": "sf:state-snapshot",
  "schema_version": "0.1.0",
  "record_id": "sf:state:demo-0001",
  "record_type": "state",
  "revision": 1,
  "status": "draft",
  "created_at": "2026-12-16T00:00:00Z",
  "subject_ref": {"record_type": "entity", "record_id": "sf:entity:demo-particle"},
  "time": {"kind": "step", "step_index": 12, "time_unit": "s", "elapsed": 0.12},
  "state_kind": "physical_model",
  "variables": [
    {"name": "position", "type": "vector3", "value": [1.0, 2.0, 0.0], "unit": "m", "frame_ref": "sf:frame:demo"},
    {"name": "temperature", "type": "scalar", "value": 285.0, "unit": "K"}
  ],
  "uncertainty": {"status": "not_assessed"}
}
```

The numbers above are synthetic test values, not measurements.

## 7. Domain contract 4 — Event Record

**Responsibility:** record a discrete occurrence or transition involving one or more entities or systems.

### Required conceptual fields

- Shared record envelope.
- `event_kind`: controlled event type.
- `time`: event time or simulation step.
- `participants`: typed entity references and roles.
- `preconditions`: optional references to prior states or conditions.
- `effects`: references to resulting states or explicit state deltas.
- `causal_status`: observed, modelled, authored, inferred, or unknown.
- `source_run_ref`: optional computation run.
- `sequence_ref`: optional event sequence or timeline.

Event records should be append-only after release. Corrections should supersede a record; they should not rewrite history. Distinguish observed causality from a narrative or simulation rule.

## 8. Domain contract 5 — Field Manifest

**Responsibility:** describe a scalar, vector, tensor, categorical, or multi-component value distributed over space and/or time.

Examples: temperature field, pressure field, velocity field, density field, illumination, sound intensity, or a fictional energy field.

### Required conceptual fields

- Shared record envelope.
- `field_kind`: scalar, vector, tensor, categorical, or composite.
- `domain_ref`: world or region where the field is defined.
- `dimensions`: spatial and optional temporal dimensionality.
- `grid_or_mesh`: structured grid, unstructured mesh, particles, analytic function, or other representation.
- `variables`: names, units, dimensions, and value types.
- `sampling`: resolution, spacing, interpolation, and boundary treatment.
- `data_ref`: reference to versioned field payload; avoid embedding large arrays in manifests.
- `time_coverage`: static, snapshot, interval, or time series.
- `uncertainty_and_limits`: model and measurement limitations.

The field contract describes how to interpret data. It does not prescribe a particular renderer, database, file format, or solver.

## 9. Domain contract 6 — Scene Manifest

**Responsibility:** define a reconstructable creative or educational presentation assembled from world/entity/state records and creative instructions.

### Required conceptual fields

- Shared record envelope.
- `world_ref`: source world or scene-specific fictional world.
- `scene_graph`: ordered or hierarchical references to entities and scene nodes.
- `timeline`: duration, frame rate/timebase, tracks, keyframes, and event cues.
- `camera`: camera path and projection settings.
- `lighting`: authored lighting configuration.
- `sound_cues`: references to sound assets and timing.
- `presentation_overrides`: explicit stylization, color, scale, motion, or composition changes.
- `render_profile_ref`: optional renderer/profile.
- `reconstruction_inputs`: model versions, parameters, deterministic seeds, and required assets.

### Scientific presentation boundary

A scene can visualize a real or simulated state and also add artistic effects. Store those effects as presentation overrides. Never silently modify source measurements or simulation outputs to make a scene more dramatic.

## 10. Domain contract 7 — Creative Asset Record

**Responsibility:** track source and derived media used in the universe.

### Required conceptual fields

- Shared record envelope.
- `asset_kind`: image, model, texture, animation, audio, video, font, document, or other controlled type.
- `artifact_ref`: storage or repository artifact reference.
- `creator` and `ownership_claim`.
- `rights_status`: original, licensed, public_domain, permission_pending, restricted, or unknown.
- `license_ref` and permitted uses where applicable.
- `source_asset_refs`: lineage of derived work.
- `transformations`: edits, conversions, generation model/version, prompts where retained, and processing steps.
- `integrity`: checksum and media metadata where available.
- `release_constraints`: attribution, territory, expiry, or distribution limits.

Do not treat a generated asset as automatically free of third-party rights or similarity concerns. Record review and unresolved questions.

## 11. Relationship model

Use typed references rather than duplicating nested records.

Examples:
- A World contains Entities.
- An Entity has State Snapshots over time.
- An Event involves Entities and links prior and resulting States.
- A Field is defined over a World or region and may be sampled into State Snapshots.
- A Scene references a World, Entities, Events, Fields, and Creative Assets.
- A Creative Asset may be a source for another derived Asset.
- A Computation Run may produce State, Event, or Field records.
- A Research Concept Note may authorize or describe a research activity; a Proof Record may support a claim about its result.
- A Task Envelope and SF task registry record track the work; they do not become the scientific object itself.

## 12. Time, units, and coordinate conventions

- Use RFC 3339 UTC timestamps for real-world record creation and audit.
- Model time must separately declare epoch/origin, unit, direction, and scale.
- State whether time is continuous, discrete, or event-based.
- Every physical quantity carries a unit or an explicit dimensionless declaration.
- Vector and tensor values carry a coordinate-frame reference.
- Coordinate systems define handedness, axis direction, origin, and transformations.
- Missing, unknown, not applicable, and not measured are distinct conditions.
- Do not compare values from incompatible units or frames without an explicit conversion.

## 13. Evidence and provenance

The domain model references the research and proof systems; it does not replace them.

- Observations point to source records and measurement context.
- Derived values point to inputs, method, and computation run.
- Simulated values point to model version, parameters, run, and limitations.
- Fictional values and characters are marked FICTIONAL.
- Artistic overrides are stored separately from physical model values.
- All claims retain their SF-RESEARCH-001 evidence class.

## 14. Versioning and compatibility

- Schema version uses MAJOR.MINOR.PATCH.
- MAJOR changes may break compatibility.
- MINOR changes add backward-compatible fields or controlled values.
- PATCH corrects documentation or compatible validation details.
- Released records pin the schema version used to validate them.
- A schema migration must include old/new examples, migration rules, and compatibility tests.
- Never mutate a released record in place; create a new revision and link it.

## 15. Security and privacy

- Do not store secrets, access tokens, private credentials, or unnecessary personal data in domain records.
- Access control belongs to Agence identity and policy contracts.
- Sensitive research datasets remain outside public source control and are referenced through authorized storage mechanisms.
- Character records must not accidentally encode real people's sensitive information.
- Public assets require rights review before release.

## 16. Validation requirements before schema implementation

For each proposed schema, create:
1. One minimal valid example.
2. One fully populated example.
3. Negative examples for missing IDs, invalid references, malformed timestamps, invalid units, and incompatible versions.
4. Tests for immutable revision/supersession behavior.
5. Tests that distinguish missing, unknown, and not-applicable values.
6. Cross-reference tests between world, entity, state, event, field, scene, and asset.
7. A compatibility check against Agence contracts and repository conventions.

## 17. Decisions required

- [ ] Approve the shared record envelope or align it with an existing repository envelope.
- [ ] Choose the canonical stable-ID format.
- [ ] Confirm controlled vocabularies for world kinds, entity kinds, event kinds, and evidence classes.
- [ ] Decide whether state variables use a typed list or typed map in the first schema version.
- [ ] Decide the supported coordinate-frame and unit metadata conventions.
- [ ] Choose the artifact-reference contract after inspecting existing repository storage conventions.
- [ ] Approve scene presentation overrides as distinct from scientific state.
- [ ] Confirm the first demonstrator scope: Neptune-inspired bounded fluid field plus a simple original animated entity.

## 18. Exit criteria

Milestone 3 design is complete when the seven contracts have approved boundaries, shared identity and versioning conventions are decided, cross-record relationships are clear, and the first schema implementation tasks have examples and acceptance tests.

**No executable schema, database, renderer, solver, or deployed service is created by this document.**
