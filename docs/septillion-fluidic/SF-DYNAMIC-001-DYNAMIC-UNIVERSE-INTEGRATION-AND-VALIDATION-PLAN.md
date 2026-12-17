# SF-DYNAMIC-001 — Dynamic Universe Integration and Validation Plan

**Version:** 0.1.0  
**Status:** Draft for owner review  
**Maturity:** L2 — cross-contract integration plan; no runtime or simulation engine  
**Depends on:** SF-WE-001, SF-STATE-001, SF-EVENT-001, SF-FIELD-001, SF-DATA-001, SF-INT-001

## 1. Purpose

Define how Worlds, Entities, State Snapshots, Events and Fields fit together as one coherent, reconstructable and verifiable dynamic universe.

The purpose is not to prescribe one database, renderer, message broker, solver or deployment. It defines the contracts and validation boundaries needed for future implementations to interoperate through existing Agence architecture.

## 2. Domain model

- **World** defines the context, coordinate conventions, time basis, scale and boundaries.
- **Entity** defines a durable identity and typed relationships.
- **State Snapshot** records a subject's condition at an explicit time or step.
- **Event** records a discrete occurrence, transition or authored action.
- **Field** defines a quantity over a declared domain and representation.
- **Scene** will define a reconstructable visual/audio experience.
- **Creative Asset** will identify versioned media and authored artifacts.

The first five records form the minimum dynamic-domain foundation. Scene and Asset contracts are subsequent milestones.

## 3. Canonical data flow

```text
WORLD MANIFEST
   | defines frame, time, scale and boundaries
   v
ENTITY MANIFESTS
   | identify subjects and relationships
   v
INPUT DATA + MODEL / ALGORITHM CONFIGURATION
   | pinned inputs, assumptions, versions and seed
   v
COMPUTATION RUN (existing Agence contract)
   | produces outputs and evidence
   +-------------------------+
   |                         |
   v                         v
STATE SNAPSHOTS           FIELD DATASETS
   |                         |
   +------------+------------+
                |
                v
          EVENT RECORDS
                |
                v
       SCENE / ASSET LAYER (future)
                |
                v
       RECONSTRUCTION / REVIEW
```

This is a logical flow, not a requirement that every system execute in this exact order. Events may trigger computations; fields may be input conditions; snapshots may be observed independently of a computation run.

## 4. Record relationship rules

1. Every State Snapshot has one primary subject and one primary temporal coordinate.
2. Every Event has declared participants and one primary temporal coordinate.
3. Every Field has a declared domain, quantity semantics and representation.
4. A World provides context but does not own every mutable value.
5. Entity identity is independent of state history.
6. State Snapshots do not silently create Events; Event records explicitly reference before/after states or effects.
7. Event ordering does not prove causality.
8. Field samples may be associated with State Snapshots and Events through typed references.
9. Computation Runs identify the execution that produced computed states/fields/events.
10. Presentation and scene records reference canonical records but cannot overwrite them.

## 5. Time coherence

A dynamic universe may contain physical UTC timestamps, simulation seconds, solver step indices, animation frames and narrative sequence numbers.

A time mapping record or declared conversion must identify:
- Source and target time bases.
- Epoch/origin.
- Conversion equation or mapping method.
- Units and rounding behavior.
- Validity interval.
- Uncertainty or synchronization error.
- Source provenance.

No global clock is assumed. A timeline may synchronize several streams, but synchronization error and drift must be represented.

## 6. Coordinate and scale coherence

Coordinate frame references must resolve to World context or a registered transform. Transform records identify source and target frames, transform version, units, convention, valid domain and provenance.

Scale transitions require an explicit mapping model. Zooming a camera from a planet to a cell is a presentation operation; it is not proof that a continuous physical model spans every intermediate scale.

A cross-scale scientific mapping must document:
- Source and target scale.
- Variables mapped.
- Governing assumptions.
- Resolution and aggregation/disaggregation method.
- Conservation or invariance properties, if applicable.
- Error and uncertainty propagation.
- Empirical or analytical validation.
- Known limits and prohibited extrapolations.

## 7. Reproducible computation envelope

A computation that generates dynamic records should link to the existing Agence Computation Run contract. The run should identify:
- Workload and task identity.
- Engine/runtime and version.
- Model/algorithm and version.
- Input record IDs, revisions and content digests.
- Parameter set and units.
- Random seed or deterministic source.
- Execution mode and resource bounds.
- Output record and asset references.
- Validation/proof evidence.
- Known limitations and failure status.

Do not duplicate the Computation Run schema inside SEPTILLION FLUIDIC. Domain-specific outputs reference it.

## 8. Event/state consistency

For a transition with before/after states:
- The Event identifies the subject and transition.
- The pre-state and post-state references resolve.
- Both snapshots use compatible subject identity and time bases.
- The event time is consistent with the transition interval.
- The state delta is explicit or derivable from pinned snapshots.
- Any inferred causal relation is separately labelled and supported.

If no before/after state is available, the event may still be recorded, but its effect completeness must be declared.

## 9. Field/state consistency

A field can describe a distributed environment while a State Snapshot describes an individual entity or aggregate. When a state value is sampled from a field, record:
- Field revision and dataset digest.
- Sampling location/frame.
- Interpolation method.
- Sampling time and time mapping.
- Unit conversion.
- Missing/quality mask behavior.
- Uncertainty propagation.

A field value sampled at a point is not automatically identical to the state of an entity at that location; the sampling and physical interpretation must be declared.

## 10. Validation layers

### Layer A — Structural
Validate each record against its JSON Schema: required fields, types, enums, bounds, timestamps, reference shapes and closed-object behavior.

### Layer B — Referential
Resolve record IDs, types, revisions, content digests and permitted relationships. Structural schema validation alone cannot establish referential integrity.

### Layer C — Semantic
Check time compatibility, frame transformations, unit dimensions, entity membership, state/event consistency, field-domain bounds and evidence classification.

### Layer D — Scientific/numerical
Where applicable, check conservation, stability, convergence, dimensional consistency, benchmark comparison, uncertainty and validity domain. This layer requires domain-specific methods and evidence.

### Layer E — Presentation/reconstruction
Check that scenes and assets can be resolved, time mappings are explicit, artistic overrides are separated, and the output can be reconstructed from pinned dependencies.

A record passing Layer A must not be described as scientifically validated or production-ready.

## 11. Error and quarantine model

Recommended result classes:
- `VALID`: passed the requested validation layer.
- `INVALID`: structural or semantic contract violation.
- `INCOMPLETE`: required dependency or evidence missing.
- `INCOMPATIBLE`: referenced versions, units, frames or timebases cannot be reconciled.
- `UNVERIFIED`: not yet checked at the requested layer.
- `QUARANTINED`: withheld from downstream use pending review.

Validation results should include validator/version, contract versions, input digests, timestamp, findings and severity. Never silently coerce incompatible units, missing references or invalid evidence classifications.

## 12. Synthetic vertical-slice acceptance scenario

Create a synthetic fluid-domain test package with:
1. One simulated World and declared local coordinate frame.
2. Two synthetic Entities: one fluid parcel and one boundary marker.
3. One computation-run fixture with pinned inputs, parameters and seed.
4. Two State Snapshots at distinct simulation times.
5. One Event recording a boundary crossing and referencing the snapshots.
6. One Field Manifest describing a small temperature or velocity grid.
7. One field-sampling relation linking a state variable to the field dataset.
8. Provenance references and explicit synthetic-data limitations.

Expected outcomes:
- All individual records pass structural validation.
- All references resolve to correct record types/revisions.
- Time and frame relationships are coherent.
- Units are dimensionally compatible.
- Synthetic outputs are never labelled as physical observations.
- Deliberately corrupted fixtures fail at the appropriate validation layer.
- A reviewer can reconstruct the record graph without a live solver.

No real Neptune solver, production dataset, GPU, paid service, renderer or deployed runtime is required.

## 13. Security, permissions and retention

- Treat all imported record payloads as untrusted.
- Validate sizes, nesting depth, reference counts and external media types.
- Apply Agence authorization scopes to read/write/execute actions.
- Separate public fictional content from private interaction or user telemetry.
- Preserve audit lineage while applying retention and redaction rules.
- Do not execute expressions, scripts or model code during structural validation.
- Use allowlisted algorithms and pinned dependencies for later execution.

## 14. Observability and audit

A future implementation should report:
- Records ingested, accepted, rejected and quarantined.
- Referential and semantic integrity findings.
- Time/frame/unit conversion failures.
- Computation run lineage and output digests.
- Validation-layer status.
- Reconstruction completeness.
- Resource usage and payload size.
- Schema and validator versions.

Metrics must not expose private content. Logs should reference record IDs and findings without unnecessarily duplicating sensitive payloads.

## 15. Implementation sequence

1. Approve shared envelope, references, ID and schema-ID conventions.
2. Implement World and Entity schemas with fixtures.
3. Implement State Snapshot schema and unit/time/frame tests.
4. Implement Event Record schema and sequence/idempotency tests.
5. Implement Field Manifest schema and representation/payload tests.
6. Add referential and semantic validation as separate test modules.
7. Add a synthetic vertical-slice fixture set.
8. Add explicit CI path coverage and run focused validators.
9. Only then consider runtime integration and a minimal demonstrator.

This sequence does not authorize a new database, queue, broker, solver, renderer or paid infrastructure.

## 16. Acceptance criteria

- [ ] Domain record responsibilities and dependencies approved.
- [ ] Canonical data flow and cross-record relationships approved.
- [ ] Time and coordinate coherence requirements approved.
- [ ] Scale mapping requirements approved.
- [ ] Computation Run reuse boundary approved.
- [ ] Validation layers and result classes approved.
- [ ] Synthetic vertical-slice package approved.
- [ ] Security, audit and retention requirements reviewed.
- [ ] No runtime, solver or scientific validation claim made.

## 17. Next milestone

Proceed to SF-SCENE-001 and SF-ASSET-001 design specifications. These define how canonical worlds, states, events and fields become reconstructable animation, audio, interactive educational scenes and published creative assets.
