# SF-WE-001 — World and Entity Contract Specifications

**Version:** 0.1.0  
**Status:** Draft for owner review  
**Maturity:** L2 — detailed logical contract specification; executable schemas are not included  
**Depends on:** SF-DATA-001, SF-SCHEMA-001, SF-AUDIT-001, SF-RESEARCH-001, SF-INT-001

## 1. Purpose

Specify the first two SEPTILLION FLUIDIC domain contracts:

- **World Manifest:** the bounded context in which entities, fields, events, states, scenes, and assets are interpreted.
- **Entity Manifest:** a durable identity for a thing represented in a world, simulation, story, or abstract mathematical construction.

These contracts must work together without making fictional constructs appear scientifically real or making scientific records depend on animation-specific details. This is a specification only; no JSON Schemas, runtime code, database tables, validators, or deployed services are created here.

## 2. Contract design decisions

1. World and Entity are separate record types with stable identities.
2. Each record has a schema version and an independent record revision.
3. World identity does not encode mutable conditions such as temperature, weather, or current scene.
4. Entity identity does not encode mutable appearance, name, position, health, or role.
5. A World may contain or reference many Entities. An Entity may have representations in multiple Worlds through explicit membership relationships.
6. Current condition belongs in State Snapshot records, not durable identity records.
7. Events describe changes; they do not overwrite historical records.
8. Scientific evidence and creative presentation are separately represented.
9. References are typed and revision-aware where reproducibility requires it.
10. Structural validation and semantic relationship validation remain distinct.

## 3. Shared record envelope

World and Entity records use the shared envelope from SF-DATA-001. Exact field names and validation constraints must be resolved before executable schemas are created.

| Field | Requirement | Semantics |
|---|---|---|
| `schema_id` | Required | Contract identifier, not record ID |
| `schema_version` | Required | Semantic version of the contract |
| `record_id` | Required | Stable, namespaced identity |
| `record_type` | Required | Fixed discriminator: `world` or `entity` |
| `revision` | Required | Positive integer for this record revision |
| `status` | Required | Draft, reviewed, approved, released, deprecated, or superseded |
| `created_at` | Required | RFC 3339 timestamp |
| `updated_at` | Drafts | Last draft modification time |
| `title` | Recommended | Human-readable label |
| `description` | Recommended | Plain-language summary |
| `provenance_refs` | Conditional | Typed source, research, computation, proof, or task references |
| `related_refs` | Optional | Typed links to related records |
| `supersedes_ref` | Optional | Prior record/revision replaced |
| `limitations` | Conditional | Known constraints and caveats |

### 3.1 Identifier distinctions

The provisional schema identifier convention recommended by SF-AUDIT-001 is:

- `urn:seta:schemas:septillion-fluidic:world-manifest:1.0.0`
- `urn:seta:schemas:septillion-fluidic:entity-manifest:1.0.0`

The record-level `schema_id` identifies the contract family. The `record_id` identifies an individual world or entity. They are not interchangeable.

Provisional record ID patterns:

- `sf:world:<stable-id>`
- `sf:entity:<stable-id>`

Use opaque stable IDs. Human-readable slugs may be aliases, not the sole identity mechanism.

### 3.2 Revision semantics

- `schema_version` changes when the contract definition changes.
- `revision` changes when the record content changes.
- A released revision is immutable.
- Corrections create a new revision with a supersession link.
- Consumers pin the schema version and, where needed, the exact record revision or content digest.

## 4. World Manifest v1

### 4.1 Responsibility

A World Manifest describes a bounded context and the conventions needed to interpret records inside it. A world may represent a physical case study, simulated environment, fictional setting, abstract mathematical space, or composite.

A World Manifest is not necessarily a complete simulation state or a 3D scene. It defines context, not every changing value.

### 4.2 World kinds

| Value | Meaning |
|---|---|
| `physical_case_study` | Documented representation of a real physical place or system |
| `simulated_environment` | Computational model with declared assumptions and boundaries |
| `fictional_world` | Invented setting for narrative or creative work |
| `abstract_space` | Mathematical or logical space |
| `composite` | Container connecting multiple typed worlds or domains |

A Neptune educational case study may be a `physical_case_study` with synthetic simulation sub-worlds explicitly identified as such.

### 4.3 Required conceptual fields

| Field | Requirement | Description |
|---|---|---|
| Shared envelope | Required | Identity, type, revision, status and timestamps |
| `world_kind` | Required | Controlled value above |
| `scale` | Required | Scale category, declared range and units where meaningful |
| `spatial_reference` | Required for spatial worlds | Dimensionality, coordinate convention, origin, axes, handedness and units |
| `temporal_reference` | Required | Time basis, epoch/origin and time unit; calendar only when applicable |
| `parent_world_ref` | Optional | Typed reference to containing world |
| `child_world_refs` | Optional | Typed references to nested worlds |
| `model_refs` | Conditional | Physical, mathematical or fictional model references |
| `evidence_class` | Conditional | Evidence status for physical-world claims |
| `boundary_definition` | Required for bounded simulations | Declared spatial/time domain and boundary assumptions |
| `limitations` | Conditional | Validity range, exclusions and known unknowns |

### 4.4 Spatial reference

A spatial reference must declare:

- Dimensionality (1D, 2D, 3D or a named abstract dimensional system).
- Coordinate convention and frame identifier.
- Origin and axis orientation where applicable.
- Handedness where applicable.
- Base units or explicit dimensionless coordinates.
- Any transformation needed to relate this frame to another.

Do not assume all worlds use Cartesian coordinates. Spherical, cylindrical, geodetic, local tangent, graph-based, and abstract coordinate systems may be valid when explicitly declared.

A coordinate transform identifies source frame, target frame, transform definition/version, units and applicable domain.

### 4.5 Temporal reference

A temporal reference must distinguish:

- Physical timestamp (for example, UTC/RFC 3339).
- Simulation time (for example, seconds since a declared simulation epoch).
- Narrative or animation time (for example, frame number and frame rate).
- Abstract/discrete sequence index.

Do not compare two time values without an explicit mapping between their time bases.

### 4.6 Scale representation

Scale is a typed structure, not a free-form string. It may include scale class (cosmic, planetary, geographic, human, organismal, cellular, molecular, atomic, subatomic, abstract, or custom), reference quantity and unit where physically meaningful, minimum/maximum extent, and resolution or discretization where applicable.

Scale labels are organizational metadata, not proof that a model is valid at that scale.

### 4.7 World example (illustrative, not a measurement)

```json
{
  "schema_id": "urn:seta:schemas:septillion-fluidic:world-manifest",
  "schema_version": "1.0.0",
  "record_id": "sf:world:neptune-case-study",
  "record_type": "world",
  "revision": 1,
  "status": "draft",
  "created_at": "2026-12-16T00:00:00Z",
  "title": "Neptune Educational Case Study",
  "world_kind": "physical_case_study",
  "scale": {
    "class": "planetary",
    "reference_unit": "m"
  },
  "spatial_reference": {
    "dimensions": 3,
    "frame_id": "sf:frame:neptune-body-fixed-example",
    "coordinate_system": "spherical",
    "handedness": "right",
    "units": "m",
    "origin_description": "Illustrative origin; exact geodetic model deferred"
  },
  "temporal_reference": {
    "kind": "simulation",
    "epoch": "2026-12-16T00:00:00Z",
    "unit": "s",
    "time_scale": "synthetic_case_study_time"
  },
  "model_refs": [],
  "evidence_class": "ESTABLISHED",
  "limitations": [
    "Educational container only; no validated Neptune interior or atmosphere solver is implied.",
    "Synthetic field data must be separately labelled as synthetic."
  ]
}
```

This example illustrates field intent. It is not guaranteed to validate against a schema. Its spatial origin and frame require scientific refinement before use for real planetary calculations.

## 5. Entity Manifest v1

### 5.1 Responsibility

An Entity Manifest defines a durable identity for a thing referenced by state, event, field, scene, asset, or relationship records.

Entities may include physical objects, modeled systems, organisms, cells, fictional characters, instruments, vehicles, mathematical objects, abstract agents, or visualization proxies. Entity classification must make clear whether the represented thing is physical, modeled, fictional, or abstract.

### 5.2 Entity kinds

| Value | Meaning |
|---|---|
| `physical_object` | Real object represented in a data system |
| `modeled_system` | Physical or computational system represented as one entity |
| `organism` | Biological organism or organism model |
| `cellular_component` | Cell, organelle or biological component |
| `fictional_character` | Original or licensed narrative character |
| `mathematical_object` | Number, structure, function, geometry or abstract object |
| `instrument` | Tool, sensor or measuring instrument |
| `vehicle` | Vehicle or transport construct |
| `visualization_proxy` | Marker or simplified visual stand-in |
| `composite_entity` | Entity composed of other typed entities |

Additional kinds require registry review. Do not use a catch-all value to avoid classification decisions.

### 5.3 Required conceptual fields

| Field | Requirement | Description |
|---|---|---|
| Shared envelope | Required | Identity, type, revision, status and timestamps |
| `entity_kind` | Required | Controlled type |
| `world_memberships` | Required for world-bound entities | Typed world references and membership role |
| `canonical_properties` | Optional | Stable descriptive properties with units/evidence where applicable |
| `classification_refs` | Optional | Controlled taxonomy references |
| `component_refs` | Optional | Typed references for composite entities |
| `relationship_refs` | Optional | Typed relationship records |
| `identity_aliases` | Optional | Names, labels and former names |
| `representation_refs` | Optional | Model, mesh, sprite, rig, icon or other representation assets |
| `evidence_class` | Conditional | Required for factual claims about physical entities |
| `limitations` | Conditional | Uncertainty and scope |

### 5.4 Identity versus state

Stable identity properties belong in the Entity Manifest. Changing values belong in State Snapshot records.

| Entity Manifest | State Snapshot |
|---|---|
| Character identity and species/classification | Position, pose, expression, energy |
| Probe model and serial identity | Temperature, velocity, operating state |
| Cell model identity and type | Membrane potential, concentration, phase |
| Planet identity and reference system | Current field conditions or modeled state |
| Mathematical object definition | Parameter values for a particular run |

A character's name may change as an alias or display label without changing its record ID. A character's current position must not be written into its durable identity record.

### 5.5 World membership

World membership is a typed relationship, not an unstructured string. A membership should identify:

- World reference.
- Entity reference.
- Role: native, represented, imported, observed, simulated, fictional, or proxy.
- Validity interval or revision context where required.
- Provenance or origin where relevant.

An entity may appear in multiple scenes and have multiple world memberships. Preserve one canonical character identity when the same character appears in multiple educational worlds; declare each context relationship explicitly.

### 5.6 Relationships and composition

Candidate relationship vocabulary:

- contains / contained_by
- part_of / has_part
- attached_to
- orbits
- observes
- represents
- derived_from
- interacts_with
- member_of

Relationships should be typed, directional where appropriate, and revision-aware. Complex relationships with time, strength, uncertainty or evidence should use a dedicated relationship/event record rather than a bare link.

Composite entities must avoid recursive cycles unless a domain explicitly permits and validates them. Component graphs require semantic cycle and integrity checks.

### 5.7 Entity example (fictional character)

```json
{
  "schema_id": "urn:seta:schemas:septillion-fluidic:entity-manifest",
  "schema_version": "1.0.0",
  "record_id": "sf:entity:blue-fluidic-explorer-001",
  "record_type": "entity",
  "revision": 1,
  "status": "draft",
  "created_at": "2026-12-16T00:00:00Z",
  "title": "Blue Fluidic Explorer 001",
  "entity_kind": "fictional_character",
  "world_memberships": [
    {
      "world_ref": {
        "record_type": "world",
        "record_id": "sf:world:neptune-case-study",
        "revision": 1
      },
      "role": "fictional"
    }
  ],
  "canonical_properties": [
    {
      "property_id": "character-design-class",
      "value": "original fluidic explorer",
      "evidence_class": "FICTIONAL"
    }
  ],
  "identity_aliases": [
    "Explorer 001"
  ],
  "representation_refs": [],
  "limitations": [
    "Original fictional character; not a real organism or physical probe."
  ]
}
```

This is an illustrative record shape, not an executable schema fixture or final approved character design.

## 6. Cross-record integrity rules

A future semantic validator must check:

1. Every referenced World exists and has the expected record type.
2. The referenced World revision is available and not silently substituted by a newer revision.
3. Entity membership roles are compatible with the World kind and evidence context.
4. Component references resolve to Entities and do not form prohibited cycles.
5. A spatial State Snapshot uses a coordinate frame defined by, or explicitly transformable into, the relevant World.
6. Entity representation assets resolve to Creative Asset records or approved external artifacts.
7. A factual physical-world claim is not silently attached to a fictional character.
8. A visualization proxy is not mistaken for the physical object it depicts.
9. Superseded records remain traceable for historical reconstruction.
10. Any relation requiring time validity declares its time basis.

JSON Schema validates typed-reference structure. It cannot by itself guarantee referenced records exist, revisions match, or relationship graphs are semantically sound.

## 7. Scientific and creative separation

Relevant claims and properties use the research constitution's evidence classes:

- OBSERVED
- ESTABLISHED
- DERIVED
- HYPOTHESIS
- EXPERIMENTAL
- FICTIONAL
- UNRESOLVED

Rules:

- A fictional character may inhabit a physical case-study World for teaching, but its fictional status remains explicit.
- Synthetic simulation values must be labelled synthetic or experimental as appropriate; they must not be represented as measurements.
- Known planetary properties cite research/source records through provenance references.
- Artistic changes such as exaggerated scale, color, speed, or lighting belong in presentation/scene overrides, not canonical scientific values.
- Entity classification does not establish consciousness, life, agency, or physical existence without appropriate evidence and definitions.

## 8. Schema validation requirements

The eventual World Manifest and Entity Manifest JSON Schemas should:

- Declare JSON Schema Draft 2020-12.
- Use the approved repository schema identifier convention.
- Use versioned paths following repository conventions.
- Close objects by default, with explicit extension points only.
- Bound strings, arrays, nested structures and external payload references.
- Use explicit controlled enums for record and entity/world kinds.
- Require record identity, type, revision, status and timestamps.
- Validate typed reference object structure.
- Avoid unconstrained free-form scientific quantities.
- Define unknown, null, missing and not-applicable semantics.
- Avoid network resolution of external references during validation.

Provisional paths:

- `schemas/septillion-fluidic/world-manifest/1.0.0.schema.json`
- `schemas/septillion-fluidic/entity-manifest/1.0.0.schema.json`

These files are not created by this document.

## 9. Required fixture plan

For each schema, prepare:

**Positive fixtures**
- Minimal valid record.
- Fully populated synthetic record.
- Record with optional fields omitted.
- Record with multiple typed references.
- Record with explicit limitations and provenance.

**Negative fixtures**
- Missing record ID.
- Wrong record type discriminator.
- Unsupported schema version.
- Invalid revision.
- Malformed timestamp.
- Unknown world/entity kind.
- Wrong reference type.
- Empty or oversized required values.
- Unknown properties where objects are closed.
- Missing spatial or temporal conventions when required.

**Semantic test cases**
- Missing referenced World.
- Incorrect World revision.
- Entity membership to an incompatible context.
- Component graph cycle.
- Unresolvable coordinate frame.
- Fictional entity accidentally classified as observed physical organism.
- Visualization proxy mistaken for physical source entity.

All fixtures must use synthetic data and must not contain personal or restricted information.

## 10. First vertical-slice demonstrator

Use one synthetic educational scene:

- World: Neptune Educational Case Study.
- Entity A: original fictional fluidic explorer.
- Entity B: visualization proxy for a field-sample marker.
- Membership: explicit fictional/proxy roles.
- Coordinate system: declared synthetic local frame.
- Time basis: simulation seconds from a declared epoch.
- Provenance: source records for factual Neptune context; synthetic fixture label for invented values.
- Scene: deferred to the Scene Manifest milestone.
- State and Field records: deferred to their own contract milestones.

Acceptance does not depend on an actual Neptune solver or renderer.

## 11. Open decisions for review

| Decision | Proposed default | Approval |
|---|---|---|
| Schema identifier | SETA URN convention | Required |
| Record ID format | Namespaced opaque stable IDs | Required |
| Record revision | Positive integer, immutable after release | Required |
| World kinds | Five-value controlled vocabulary above | Required |
| Entity kinds | Initial controlled vocabulary above | Required |
| Entity multi-world membership | Allowed through typed membership records | Required |
| Canonical property model | Typed property entries; stateful values kept separate | Required |
| Coordinate frame references | Explicit typed frame IDs and transforms | Required |
| Relationship graph | Typed relations plus semantic integrity checks | Required |
| Extension points | Closed objects by default | Required |

## 12. Acceptance criteria

- [ ] Shared envelope fields and semantics approved.
- [ ] Schema identifier and record ID distinctions approved.
- [ ] World kinds and required spatial/temporal context approved.
- [ ] Entity kinds and identity/state separation approved.
- [ ] Multi-world membership and typed relationships approved.
- [ ] Evidence and creative-presentation boundaries approved.
- [ ] Positive, negative and semantic fixture matrix approved.
- [ ] Synthetic Neptune demonstrator boundary approved.
- [ ] No claim of implementation or scientific validation made.

## 13. Next milestone

**SF-SCHEMA-002 — World and Entity JSON Schema Implementation**

After owner review, implement the two schemas, synthetic fixtures, Ajv2020 validation tests and explicit CI path coverage. Run focused validation and report actual results. Do not begin State, Event, Field, Scene or Asset schemas until this first vertical slice is reviewed and reproducible.
