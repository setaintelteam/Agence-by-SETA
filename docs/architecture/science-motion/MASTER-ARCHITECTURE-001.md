# Science Motion Master Architecture 001

**ID:** SSM-ARCH-001  
**Version:** 1.0.0-draft  
**Maturity:** L2 conceptual architecture  
**Status:** Proposed; implementation evidence is tracked separately.

## 1. Purpose

Define the end-to-end architecture for SETA Science Motion: a research-to-animation system that turns traceable scientific and mathematical knowledge into short-form educational media. The system treats every animation as a reproducible publication artifact derived from a research brief, evidence set, model or calculation, storyboard, scene document, review record and approved render.

This document extends, but does not replace, the Project Charter, Animation Scene Contract 001, and Agence Task Integration Contract 001.

## 2. Design principles

1. Evidence precedes presentation.
2. A visual metaphor must never be mistaken for a measured result.
3. Models are explicit, versioned and bounded by declared assumptions.
4. Numeric transformations preserve units, precision and provenance.
5. Every generated artifact is inspectable and reproducible to the degree claimed.
6. Human review remains mandatory for scientific claims and release approval.
7. Components are modular: research, computation, storyboard, scene validation, rendering and distribution are separate stages.
8. Fail closed when evidence, permissions, schema validation or review status is missing.
9. No public publishing or paid external execution is enabled by this architecture.
10. Documentation maturity and implementation maturity are reported separately.

## 3. Logical architecture

| Layer | Responsibility | Principal artifacts |
|---|---|---|
| Intake | Capture question, audience, format and learning objective | Research brief |
| Evidence | Gather primary and authoritative sources; record claims and limitations | Evidence register |
| Domain model | Define scientific system, variables, units, assumptions and uncertainty | Model card |
| Computation | Perform exact arithmetic or bounded numerical work | Worksheet, run record, proof record |
| Interpretation | Translate validated findings into a teaching narrative | Explanation outline |
| Storyboard | Sequence scenes, visual metaphors, captions and narration | Storyboard package |
| Scene contract | Express visual objects, timing and motion declaratively | Animation Scene JSON |
| Validation | Check schema, semantics, references, timings and accessibility metadata | Validation report |
| Rendering | Convert approved scenes and assets into media | Render manifest and preview |
| Review | Check factual fidelity, accessibility, rights and editorial quality | Review record |
| Release preparation | Package platform-specific deliverables and approvals | Release package |

## 4. Artifact lineage

Every output MUST carry an immutable animation identifier and version. The lineage graph is:

ResearchBrief -> EvidenceRegister -> ModelCard -> ComputationRun/ProofRecord -> ExplanationOutline -> Storyboard -> AnimationScene -> ValidationReport -> RenderManifest -> ReviewRecord -> ReleasePackage.

A stage may have multiple inputs and outputs. Revisions create new versions; they do not overwrite the provenance of a previously reviewed artifact. Each edge records the producing task, tool or human actor, timestamp, input hashes where available, and status.

## 5. Integration boundaries

Reuse existing Agence contracts where they fit:
- Task envelope and task graph for bounded orchestration.
- Arithmetic worksheet and balanced-ternary reference engine for exact arithmetic.
- Computation run and proof record for reproducible calculations.
- Provenance references for evidence and source lineage.
- Vitalistics documentation for biological scope and evidence maturity.
- TRINE and TRIKA specifications as language and logic references.

Do not create parallel registries for existing concepts. Any extension must name the existing contract, describe the gap, and define a migration or adapter plan.

## 6. Runtime boundaries

The initial architecture is offline-first and test-oriented. A task must declare its allowed operations, input limits, output limits, timeout, resource ceiling and side-effect policy. Research tasks may retrieve public sources only through explicitly approved connectors. Rendering is a local or test adapter until a renderer is actually implemented and measured.

Prohibited by default: arbitrary code execution from model output, credential access, unbounded agent fan-out, autonomous public posting, personal health-data ingestion, paid APIs, and claims of physical GPU execution.

## 7. Failure and recovery

Each stage returns a typed outcome: accepted, rejected, needs-review, blocked, or failed. Rejected artifacts remain available for audit but cannot progress. Retries must be idempotent where possible. A correction to a source or model creates a new downstream version and triggers impact analysis for all dependent scenes.

## 8. Observability

Record task ID, animation ID, artifact version, stage, start/end time, tool version, model version when applicable, resource use, validation outcomes and error category. Do not log secrets or personal data. Metrics should include stage success rate, review rework rate, render duration, source coverage, accessibility defects and correction latency.

## 9. Architecture decisions still open

- Preferred deterministic rendering library and license.
- Vector animation versus raster/video compositing boundary.
- Audio synthesis and voice rights strategy.
- Asset registry and content-addressed storage design.
- Numerical simulation libraries and validation benchmarks.
- Whether scene schema needs a separate asset manifest and camera model.
- Platform-specific safe-area and caption presets.

These decisions require comparison records and must not be silently assumed.

## 10. Acceptance criteria

The architecture is accepted when each stage has a named owner, input/output contract, validation gate, failure state and traceability rule; existing Agence systems are reused or explicit gaps are documented; and no unsupported runtime capability is represented as implemented.
