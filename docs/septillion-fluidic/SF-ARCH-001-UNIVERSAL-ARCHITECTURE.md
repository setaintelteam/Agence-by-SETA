# SF-ARCH-001 — SEPTILLION FLUIDIC Universal Architecture

**Version:** 0.1.0  
**Status:** Draft for review  
**Maturity:** L2 (logical architecture; no new runtime claimed)

## 1. Architecture objective

Provide one shared architecture for scientific models, creative worlds, animation, interactive learning, music, and engineering records. The architecture should reuse Agence-by-SETA contracts for tasks, permissions, schemas, provenance, and validation wherever practical.

## 2. Logical layers

1. **Experience layer** — viewer, editor, learning modes, spatial navigation, playback, and publishing interfaces.
2. **Creative composition layer** — world design, characters, scenes, story, camera, lighting, sound, and timeline.
3. **Domain engine layer** — arithmetic, geometry, fluid dynamics, planetary systems, life/ecology models, kinematics, and procedural generation.
4. **Shared data layer** — identifiers, world state, entities, events, assets, relationships, parameters, and versioned manifests.
5. **Research and validation layer** — source records, assumptions, uncertainty, numerical checks, tests, peer review, and reproducibility.
6. **Agence orchestration layer** — task intake, planning, delegated work, tool adapters, authorization, audit, and results.
7. **Storage and delivery layer** — repository source, schemas, asset storage references, build artifacts, releases, and archive/recovery.

These are logical boundaries. They do not imply separate deployed services or infrastructure.

## 3. Program divisions

| Division | Responsibility | Representative outputs |
|---|---|---|
| Arithmetic & Mathematics | Number systems, geometry, logic, numerical representation | Definitions, reference calculations, tests |
| Algorithms & Slygorithms | Algorithm composition, generation, optimization, verification | Algorithm records, benchmarks, proofs or test evidence |
| Universe & Physical Systems | Cosmic, stellar, planetary, and environmental models | Parameterized world models and simulations |
| Planetary Fluidics | Atmospheres, oceans, ice-giant interiors, fluid fields | Fluid state models and visualizations |
| Life & Vitalistics | Chemistry, cells, organisms, ecosystems, continuity models | Evidence-labeled biological models |
| Animation & Narrative | Characters, scenes, movement, stories, cinematography | Reconstructable animation manifests and original media |
| Music & Sound | Composition, sound design, synchronization, accessibility | Original scores, stems, cues, metadata |
| Interactive Experiences | Touch, keyboard, trackpad, spatial navigation, learning | Accessible controls and interactive lessons |
| Artifacts & Engineering | CAD, mechanisms, digital twins, prototypes | Drawings, specifications, test records |
| Agence Integration | Task orchestration, permissions, agent coordination, audit | Versioned tasks, reports, review records |

## 4. Shared object model

The initial shared model should define these record types. Detailed JSON Schemas are deferred until Phase 2 design review.

- **World:** stable identity, world type, coordinate conventions, scale, time basis, parent/child relationships.
- **Entity:** identity, type, properties, provenance, and lifecycle.
- **State:** timestamp or step, state variables, units, coordinate frame, uncertainty, and source.
- **Event:** event type, time/step, participants, preconditions, effects, and causal status.
- **Field:** spatial or temporal distribution such as velocity, temperature, density, color, or scalar potential.
- **Scene:** world reference, scene graph, entities, camera, lighting, timeline, and presentation settings.
- **Character:** original asset identity, rig/profile, appearance, capabilities, animation state, and narrative role.
- **Asset:** file/reference, creator, rights, version, checksum where available, and usage constraints.
- **Research record:** question, evidence class, sources, method, assumptions, uncertainty, results, reviewer, and status.
- **Run record:** software version, input manifest, parameters, environment, outputs, validation, and reproducibility notes.
- **Package:** versioned set of specifications, code, schemas, examples, tests, dependencies, and release notes.

All records should have stable IDs and schema versions. Use repository conventions where a suitable schema already exists; avoid creating competing registries.

## 5. Data flow

A typical reproducible production flow is:

`QUESTION → RESEARCH RECORD → MODEL SPECIFICATION → INPUT MANIFEST → COMPUTATION / GENERATION → VALIDATION → SCENE / LESSON → RELEASE`

Agence may coordinate each step through explicit tasks. Each task should reference the relevant input and output records, permissions, acceptance criteria, and evidence.

A creative flow may branch from a validated or clearly labeled fictional model. That branch must retain a link to its inspiration and label creative transformations so they are not mistaken for scientific results.

## 6. Cross-scale representation

The universe should support multiple scales without implying that all domains share one physical model:

- Cosmic and planetary scales.
- Geographic and environmental scales.
- Organism, organ, tissue, cellular, and molecular scales.
- Abstract mathematical and computational scales.

Each scale must declare units, coordinate system, resolution, and valid model assumptions. Cross-scale transitions are explicit mappings or visual transitions, not proof that the same equations apply at every scale.

## 7. Animation architecture

Animation should be data-driven and reconstructable:

`WORLD MODEL → SCENE GRAPH → CHARACTER / OBJECT STATE → MOTION → CAMERA → LIGHTING → SOUND → RENDER → REVIEW`

Separate:
- Simulation state from artistic controls.
- Character identity from individual performances.
- Timeline data from rendered video.
- Source assets from derived exports.
- Scientific visualization from stylized or fictional depiction.

Use deterministic seeds and recorded parameters when procedural generation is involved. Record deviations introduced for readability or dramatic effect.

## 8. Interactive learning architecture

The five learning modes share the same underlying records:

1. **Watch:** animated explanation.
2. **Read:** written account and equations.
3. **Explore:** change parameters and inspect state.
4. **Reconstruct:** repeat calculations or runs.
5. **Invent:** create a new model, algorithm, world, or scene.

A lesson should link its explanation, visualization, exercises, and answer checks to a common source record.

## 9. Evidence and provenance interfaces

Every scientific or technical output should expose:
- Evidence class.
- Source references.
- Assumptions and parameter ranges.
- Units and coordinate conventions.
- Model and software versions.
- Uncertainty or known limitations.
- Validation method and result.
- Whether the output is observational, computed, simulated, stylized, or fictional.

## 10. Agence integration

Agence integration should reuse existing repository contracts for task envelopes, task lifecycle, identity/authorization, operation capabilities, skills, and provenance. Do not create a parallel task or agent framework unless a documented gap is found.

Agents receive scoped tasks with:
- Objective and context.
- Permitted tools and data.
- Input record identifiers.
- Required output format.
- Evidence and citation requirements.
- Acceptance tests.
- Human approval gates.

An agent report must distinguish completed work, attempted work, blockers, assumptions, and unverified claims.

## 11. Security and resource boundaries

- Least-privilege access and explicit authorization.
- No credentials or private member data in source control.
- Test/simulation mode by default for new integrations.
- No automatic paid service activation.
- No claim of physical compute, deployment, or manufacturing without direct evidence.
- External publication and consequential actions require human approval.

## 12. Shared data model

The shared domain record model is specified in [SF-DATA-001 — Universal Data Model](SF-DATA-001-UNIVERSAL-DATA-MODEL.md). It defines World, Entity, State, Event, Field, Scene, and Creative Asset contracts, with explicit identity, time, units, coordinates, provenance, and versioning. These remain design-level contracts until separately approved and implemented as schemas.

## 13. Agence contract reuse

Use the existing Agence Task Envelope, Research Concept Note, Computation Run, Proof Record, and SF Master Task Registry contracts wherever they match the required lifecycle. SEPTILLION FLUIDIC should define domain-specific world, entity, state, event, field, scene, and creative-asset manifests only where repository inspection confirms a gap. See [SF-INT-001 — Agence Contract Crosswalk](SF-INT-001-AGENCE-CONTRACT-CROSSWALK.md) for the mapping and unresolved compatibility decisions.

## 14. Initial demonstrator boundary

The first demonstrator should be small enough to validate the architecture:
- One bounded world record.
- One fluid field with declared units and parameters.
- One original animated character or marker object.
- One scene timeline.
- One written explanation and one interactive parameter.
- One reproducible run record and automated checks.

Neptune can provide the scientific case study, but initial visual simplifications must be labeled and must not be presented as a complete physical model.
