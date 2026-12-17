# SETA Science Motion — Documentation Index

**Project ID:** SSM-001  
**Version:** 0.1.0-draft  
**Maturity:** L1 requirements / L2 conceptual architecture  
**Status:** Documentation foundation; no production animation or automated publishing capability is claimed.

SETA Science Motion is the short-form scientific animation and visualization initiative within Agence by SETA. It connects SETA Arithmetic, Vitalistics, cellular computation, fluid mathematics, mathematical/scientific intelligence, and animation production into a traceable research-to-video workflow.

## Mission

Translate well-sourced scientific and mathematical concepts into accurate, accessible, visually compelling vertical animations for YouTube Shorts, Instagram Reels, Facebook Reels, and other approved short-form channels.

The platform is more than a social-media posting tool: each video is a rendered view of a documented research concept, mathematical model, storyboard, and verification record.

## Architecture documents

- [Project charter and scope](PROJECT-CHARTER-001.md)
- [SETA Arithmetic Animation Engine specification](ARITHMETIC-ANIMATION-ENGINE-001.md)
- [Vitalistics and Cellular Computation specification](VITALISTICS-CELLULAR-COMPUTATION-001.md)
- [Fluid Arithmetic and Scientific Visualization specification](FLUID-SCIENTIFIC-VISUALIZATION-001.md)
- [Short-form production and distribution pipeline](SHORT-FORM-PRODUCTION-PIPELINE-001.md)
- [Animation record template](ANIMATION-RECORD-TEMPLATE-001.md)

## Six capability domains

1. Arithmetic Intelligence — number systems, balanced ternary, exact arithmetic, symbolic expressions and logic.
2. Vitalistics Intelligence — living systems, biological organization, physiology, ecology and longevity research literacy.
3. Cellular Computation Intelligence — signaling, regulation, feedback, transport and cellular information processing.
4. Fluid Mathematics Intelligence — flow, pressure, velocity, conservation, vortices and numerical simulation.
5. Mathematical and Scientific Intelligence — geometry, algebra, calculus, statistics, physics, chemistry and astronomy.
6. Animation Intelligence — research-to-storyboard transformation, scene descriptions, motion, narration, rendering and publishing preparation.

## Existing Agence systems to reuse

- `src/arithmetic/balanced-ternary.mjs` and `src/arithmetic/reference-engine.mjs` for existing arithmetic reference functionality.
- `specs/trine/` and `specs/trika/` for language baselines.
- `books/vitalistics/VITALISTICS-001.md` for the existing Vitalistics scope and evidence rules.
- Existing arithmetic worksheet, Book-OS, computation replay, task-envelope, provenance and proof-record contracts where applicable.

Do not duplicate or silently redefine these systems. New integration requirements must be versioned and reviewed.

## Milestone 002 — contracts and prototypes

- [Animation Scene Contract 001](ANIMATION-SCENE-CONTRACT-001.md)
- [Agence Task Integration Contract 001](AGENCE-TASK-INTEGRATION-001.md)
- [First Ten Prototype Specifications](PROTOTYPE-CATALOGUE-001.md)
- [Animation Scene JSON Schema 1.0.0](../../../schemas/animation-scene/1.0.0.schema.json)
- [Balanced-ternary scene example](../../../examples/science-motion/animation-scene-balanced-ternary-001.json)

- [Animation scene semantic validator](../../../src/science-motion/scene-validator.mjs)
- [Scene validation test suite](../../../tests/science-motion/animation-scene.test.mjs)
- [Scene validation command](../../../scripts/validate-science-motion-scenes.mjs)
- [Task integration contract](AGENCE-TASK-INTEGRATION-001.md)
- [First ten prototype briefs](PROTOTYPE-CATALOGUE-001.md)

**Milestone status:** draft contracts and prototype briefs committed to the milestone branch. A schema and semantic validation harness, fixture and tests have been added to the repository. Execution in the repository's Node/AJV environment is still pending; no passing test result is claimed. No renderer, agent handlers, scientific simulation engine or publishing adapter is claimed implemented.

## Core operating principles

- Evidence before spectacle: visuals must not overstate what a source or model establishes.
- Separate observation, established theory, simulation, hypothesis and artistic metaphor.
- Preserve units, dimensions, initial conditions, parameters, uncertainty and provenance.
- Prefer deterministic, bounded and reproducible computation where feasible.
- Keep external model output untrusted until validated.
- No personal health records or private member data in public repository fixtures.
- No production publishing, paid rendering, external side effects or new spending without explicit authorization.
- Documented does not mean implemented; use the repository's L0–L6 maturity scale and attach evidence to maturity claims.

## Initial acceptance criteria

- Every prototype has a unique animation ID and a complete animation record.
- Every scientific claim is linked to a source or clearly labeled as a model assumption or creative interpretation.
- Every computed scene value has a defined representation, unit and reproducible method.
- Every simulation records its model version, parameters, initial conditions and limitations.
- Every output is checked for readability, accessibility, timing, audio and scientific fidelity.
- Publishing is a separate, approval-gated step; rendering a video does not imply publication.

## Status

This documentation establishes the project boundary and interfaces. It does not claim a renderer, autonomous research agent, social-media integration, scientific validation service or production channel is implemented.
