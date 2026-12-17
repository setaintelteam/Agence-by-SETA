# SF-INT-001 — Agence Contract Crosswalk and Architecture Review

**Version:** 0.1.0  
**Status:** Draft for owner review  
**Maturity:** L1–L2 (repository inspection and architecture mapping)  
**Review baseline:** Agence-by-SETA `main` at the time of inspection; Phase 1 draft branch `docs/septillion-fluidic-phase-1`

## 1. Purpose

Map SEPTILLION FLUIDIC's proposed records and workflows to existing Agence-by-SETA contracts. The goal is to reuse mature interfaces, identify actual gaps, and prevent parallel registries or task frameworks.

This is a documentation crosswalk, not a claim that every referenced schema is implemented in a running service. A schema file proves that a contract is defined in the repository; it does not prove runtime enforcement.

## 2. Executive findings

### Reuse existing contracts

- **Task intake and authorization:** `schemas/task-envelope/1.0.0.schema.json`
- **Research concept intake:** `schemas/research-concept-note/1.0.0.schema.json`
- **Reproducible computation runs:** `schemas/computation-run/1.0.0.schema.json`
- **Claims, proofs, and evidence:** `schemas/proof-record/1.0.0.schema.json`
- **Canonical SETA work tracking:** `schemas/sf-master-task-registry/1.0.0.schema.json`
- **Architecture and orchestration boundaries:** `docs/architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md`
- **Open platform decisions:** `docs/architecture/DECISION-REGISTER-001.md`
- **Bounded simulation and reproducibility requirements:** `docs/architecture/RESEARCH-SIMULATION-WORKLOADS-001.md`

### Gaps confirmed in the inspected schema inventory

The repository's `schemas/` directory contains no dedicated top-level schema directories for:
- Universe/world manifests.
- General entity and object identity.
- Time-indexed entity state.
- Event and causal-history records.
- Spatial/temporal field data.
- Creative scene and animation manifests.
- Creative asset rights and production provenance.

These are proposed domain contracts. Before creating them, contributors should inspect relevant source, examples, and package code for existing informal representations and migrate or wrap those where appropriate.

### Compatibility issue

The existing SF master task registry has a fixed `workstream` enumeration and does not currently include `SEPTILLION-FLUIDIC` as a value. Do not silently edit the shared registry in this milestone. Record a scoped extension proposal or map tasks to an existing workstream only where its meaning is genuinely accurate.

## 3. Contract crosswalk

| SEPTILLION FLUIDIC need | Existing Agence contract | Recommendation |
|---|---|---|
| Research idea / bounded proposal | Research Concept Note 1.0.0 | Reuse for proposal intake, scope, methods, data policy, ethics, budget and evidence requirements |
| Agent or human task request | Task Envelope 1.0.0 | Reuse task ID, actor, mode, authorization, idempotency, payload and evidence references |
| Mathematical calculation / simulation replay | Computation Run 1.0.0 | Reuse for bounded runs, input/output records, engine/runtime, resource bounds, provenance and limitations |
| Mathematical claim / theorem / empirical result | Proof Record 1.0.0 | Reuse claim status and evidence; do not treat schema validity as proof validity |
| Program task and acceptance tracking | SF Master Task Registry 1.0.0 | Reuse task revisions, dependencies, acceptance criteria, implementation refs, test evidence, review evidence and acceptance receipts |
| Orchestration lifecycle | Agence Reference Architecture 001 | Reuse ingress, policy, validation, planning, dispatch, normalization, evidence ledger and observability boundaries |
| Simulation resource governance | Research Simulation Workloads 001 | Reuse bounded workload, resource ceiling, cancellation, checkpoint, reproducibility and backend-classification requirements |

## 4. Existing contract observations

### 4.1 Task Envelope 1.0.0

The contract already requires a versioned envelope, task identity/type, creation timestamp, actor, execution mode, authorization decision and scope, idempotency key, and payload. It also supports evidence references, requested capabilities, correlation, parent task, and policy version.

**SEPTILLION FLUIDIC use:** Agence tasks for research, schema design, simulation, animation generation, validation, and publication should be expressed as task envelopes. Use `simulation` or `test` mode for new work unless a separately approved live operation is required. A caller-supplied actor field is not proof of identity; Agence identity/policy enforcement remains a separate requirement.

### 4.2 Research Concept Note 1.0.0

The contract includes research mode, included/excluded scope, deliverables, methods, data classes, personal-data declaration, provenance requirement, retention, ethics review, owner, budget status, evidence requirements, and next gate.

**SEPTILLION FLUIDIC use:** Use it for bounded research proposals, including Neptune planetary fluidics, mathematical model investigations, animation/learning research, and synthetic computational studies. The current workstream enumeration may need an approved extension for a dedicated SEPTILLION FLUIDIC category; do not force a misleading classification.

### 4.3 Computation Run 1.0.0

The contract captures workload identity/version/kind, engine/runtime, inputs, expected and actual outputs, resource bounds, evidence, provenance, and limitations. Its workload kinds include worksheet, integer calculation, bounded search, and simulation.

**SEPTILLION FLUIDIC use:** Use this for deterministic mathematical examples, procedural generation runs, and bounded fluid simulations. Record units and parameter conventions in the workload input manifest or a domain-specific schema. A replay match is evidence of reproducibility under recorded conditions, not scientific validation by itself.

### 4.4 Proof Record 1.0.0

The contract distinguishes statuses such as proven, disproven, conjecture, computed, simulated, empirical, conditional, undecidable, and unresolved. It records methods, assumptions, evidence, provenance, and limitations.

**SEPTILLION FLUIDIC use:** Reuse for formal mathematical claims and research propositions. Keep empirical observations, computed results, simulation outputs, and formal proofs distinct.

### 4.5 SF Master Task Registry 1.0.0

The registry supports revisioned task IDs, dependencies, owners, status, acceptance criteria, implementation references, test evidence, review evidence, and acceptance receipts. It explicitly distinguishes task registration from implementation and acceptance.

**SEPTILLION FLUIDIC use:** Prefer this as the program's task record, subject to an approved workstream extension. Do not create a second SF task registry.

## 5. Proposed new domain contracts

The following are candidate schemas, not approved implementations. Each should be designed only after a concrete use case and minimum required fields are agreed.

| Candidate contract | Minimum responsibility | Must not duplicate |
|---|---|---|
| SF World Manifest | World identity, world type, scale, coordinate/time conventions, parent relationships, model references | Research proposal or task lifecycle |
| SF Entity Manifest | Stable identity, entity type, properties, provenance, lifecycle | General task IDs or asset file storage |
| SF State Snapshot | Time/step, entity reference, typed variables, units, coordinate frame, uncertainty | Computation run execution record |
| SF Event Record | Event identity/type, time, participants, preconditions, effects, causal classification | Append-only Agence task audit events |
| SF Field Manifest | Spatial/temporal field identity, dimensions, units, grid/mesh, sampling and data reference | Large binary scientific data storage |
| SF Scene Manifest | World references, scene graph, timeline, camera, lighting, sound cues, creative overrides | Rendered media file itself |
| SF Creative Asset Record | Asset identity, source/derived status, creator, rights, license, revision, checksums and permitted uses | Existing generic repository/package provenance |

### Design constraints

- Prefer references between records over copying large nested objects.
- Use stable IDs, explicit schema versions, and immutable released revisions.
- Keep scientific state separate from artistic presentation overrides.
- Store large grids, meshes, textures, audio, and video as versioned artifacts; metadata records should point to them.
- Declare units, coordinate frames, time bases, scale, precision, and missing-data semantics.
- Record source, creator, license, and transformation lineage for every derived asset.
- Define migration and compatibility policy before publishing version 1.0.0 schemas.

## 6. Proposed common reference envelope

Domain records may share a small set of metadata conventions, but should not be forced into one oversized universal schema:

- `schema_version`
- stable domain-specific identifier
- `created_at` and `updated_at` where mutable drafts are allowed
- `status` appropriate to the record's lifecycle
- `provenance` or references to provenance evidence
- `source_refs` and `related_refs`
- `limitations` where meaningful

Released records should be immutable by version. Corrections create a new revision with a supersession link.

## 7. Architecture decisions and gaps

| Decision / gap | Current finding | Proposed next action |
|---|---|---|
| Task lifecycle | Existing task envelope and SF registry | Reuse; document mapping from SF divisions to task types/workstreams |
| Research intake | Research concept note exists | Reuse; propose category extension through normal review |
| Computation provenance | Computation Run and Proof Record exist | Reuse; define domain input manifests and evidence linkage |
| World/entity/state/event/field schemas | No dedicated schema found in inspected `schemas/` inventory | Draft minimal schema set after reviewing existing source representations |
| Creative scene and asset records | No dedicated schema found in inspected inventory | Draft scene/asset records with rights and reconstruction requirements |
| Asset/blob storage | Not decided by this crosswalk | Reference existing storage and artifact contracts; do not select a new provider here |
| Runtime and deployment | Existing Agence decision register leaves choices open | Do not select or deploy infrastructure in this milestone |
| SF task workstream | Current enum lacks a dedicated value | Submit a narrow schema-extension proposal with migration/compatibility notes |

## 8. Phase 1 architecture corrections

The Phase 1 architecture should be read with these clarifications:

1. Agence owns task intake, authorization, orchestration, and task audit. SEPTILLION FLUIDIC owns domain-specific world, scene, scientific, and creative records.
2. Research concept notes describe proposed work; proof records describe claims and evidence; computation runs describe reproducible executions. These are related but not interchangeable.
3. The SF Master Task Registry remains the canonical task registry unless an explicit architecture decision supersedes it.
4. Domain-specific manifests should reference Agence records rather than duplicate their lifecycle fields.
5. A creative scene may reference a scientifically grounded world state while storing artistic overrides separately and visibly.
6. No new database, queue, renderer, GPU service, or paid infrastructure is selected by this document.

## 9. Review checklist

- [ ] Confirm the listed existing schemas remain the intended source contracts.
- [ ] Search relevant source and examples for informal world, scene, or asset formats before designing new schemas.
- [ ] Decide whether SEPTILLION FLUIDIC needs a dedicated research-concept workstream value.
- [ ] Decide whether the SF task registry should add a dedicated workstream value and how existing validators/examples migrate.
- [ ] Approve the minimum World, Entity, State, Event, Field, Scene, and Asset contract boundaries.
- [ ] Confirm binary asset storage remains an adapter/reference concern, not embedded in JSON manifests.
- [ ] Add schema examples and positive/negative fixtures before implementation.
- [ ] Run the repository's existing validation suite after any schema changes.

## 10. Exit criteria

This milestone is complete when:
- Existing contracts are explicitly mapped and accepted for reuse.
- Duplicate task, research, computation, and proof registries are ruled out.
- Missing domain contracts are scoped and prioritized.
- Workstream compatibility is resolved or explicitly deferred.
- Phase 2 schema tasks have owners, dependencies, examples, and acceptance tests.

**No production integration, schema implementation, scientific validation, or deployment is claimed by this review.**
