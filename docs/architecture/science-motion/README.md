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

## Milestone 003 — large documentation sprint

- [Master Architecture 001](MASTER-ARCHITECTURE-001.md)
- [Research Evidence and Provenance Standard 001](RESEARCH-EVIDENCE-AND-PROVENANCE-001.md)
- [Scientific Model Cards and Simulation Governance 001](SCIENTIFIC-MODEL-CARDS-AND-SIMULATION-001.md)
- [Domain Methods and Research Map 001](DOMAIN-METHODS-AND-RESEARCH-MAP-001.md)
- [Agence Agent Workflow and Governance 001](AGENT-WORKFLOW-AND-GOVERNANCE-001.md)
- [Storyboard, Scene Composition and Render Pipeline 001](STORYBOARD-AND-RENDER-PIPELINE-001.md)
- [Quality, Accessibility and Release Readiness 001](QUALITY-ACCESSIBILITY-AND-RELEASE-001.md)
- [Content Editorial, Attribution and Rights Standard 001](CONTENT-EDITORIAL-AND-RIGHTS-001.md)
- [Roadmap and Acceptance Framework 001](ROADMAP-AND-ACCEPTANCE-001.md)
- [Sprint 003 plan and execution log](SPRINT-003-PLAN-AND-EXECUTION-LOG.md)

**Sprint status:** nine specification documents plus the sprint log are committed on the dedicated branch. All ten new documents and both documentation indexes were read back successfully; the newly indexed document targets are present. Full Markdown link audit, Node/AJV test execution, renderer execution, scientific domain review and rights review remain pending.

## Milestone 004 — machine-readable contracts

- [Machine-Readable Contracts 001](MACHINE-READABLE-CONTRACTS-001.md)
- [Research brief schema 1.0.0](../../../schemas/science-motion/research-brief/1.0.0.schema.json)
- [Claim register schema 1.0.0](../../../schemas/science-motion/claim-register/1.0.0.schema.json)
- [Scientific model card schema 1.0.0](../../../schemas/science-motion/model-card/1.0.0.schema.json)
- [Simulation run schema 1.0.0](../../../schemas/science-motion/simulation-run/1.0.0.schema.json)
- [Storyboard schema 1.0.0](../../../schemas/science-motion/storyboard/1.0.0.schema.json)
- [Render manifest schema 1.0.0](../../../schemas/science-motion/render-manifest/1.0.0.schema.json)
- [Accessibility review schema 1.0.0](../../../schemas/science-motion/accessibility-review/1.0.0.schema.json)
- [Asset rights register schema 1.0.0](../../../schemas/science-motion/asset-rights-register/1.0.0.schema.json)
- [Schema compilation validator](../../../scripts/validate-science-motion-contracts.mjs)
- [Contract schema tests](../../../tests/science-motion/contracts.test.mjs)

**Sprint status:** eight Draft 2020-12 schemas, eight matching synthetic fixtures, a schema compilation validator, tests, a contract guide and execution log are committed. All schemas and fixtures were read back and JSON-parsed; every fixture includes its schema's required top-level fields. The contract validator is included in `validate:science-motion` and therefore `validate:all`. Node/AJV runtime execution remains pending.

- [Sprint 004 execution log](SPRINT-004-EXECUTION-LOG.md)
- [Eight synthetic machine-readable contract fixtures](../../../examples/science-motion/contracts/)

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
