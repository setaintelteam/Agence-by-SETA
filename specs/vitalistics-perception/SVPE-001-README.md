# SVPE-001 — SETA Vitalistics Perception Engine

**Version:** 0.1.0-draft  
**Maturity:** L2 research architecture  
**Parent:** SETA Artifact Intelligence 001 / Agence Book-OS / SETA Vitalistics  
**Execution posture:** documentation, offline experiments and test-only prototypes; no new spending assumed.

## Mission

Develop an evidence-first visual reasoning system inspired by selected, testable principles of human perception and learning. The system should inspect complex natural and human-made surfaces, identify relevant structures at multiple scales, generate competing explanations, seek additional evidence, learn from labeled examples and communicate uncertainty.

The target is not to claim a complete brain simulation, consciousness, human-equivalent perception or autonomous scientific proof. It is to implement and evaluate computational functions that have analogues in visual neuroscience, cognitive science, psychophysics and machine learning.

## Documents

- [Architecture and perception loop](SVPE-ARCH-001.md)
- [Vitalistics arithmetic and ratio book](SVPE-ARITHMETIC-001.md)
- [Human-inspired learning and evaluation protocol](SVPE-LEARNING-001.md)
- [Research references and evidence notes](SVPE-REFERENCES-001.md)

## Relationship to Artifact Intelligence

SVPE is the perception and reasoning layer. SAI remains the case-management, material analysis, inscription gate, provenance and reconstruction layer. SVPE may propose observations and hypotheses; SAI governs how those claims are recorded and verified.

## Core commitments

1. Start with image quality and broad scene structure before interpreting tiny marks.
2. Analyze coarse-to-fine and whole-to-part, then reconcile local details with global context.
3. Use multiple independent feature families: shape, edges, texture, color, spatial relationships and material context.
4. Separate bottom-up image evidence from top-down expectations and remembered examples.
5. Keep multiple candidate explanations alive; include unknown and abstention.
6. Use active information gathering: request a better angle, scale, lighting or contextual image when it could distinguish hypotheses.
7. Learn from curated, rights-cleared examples with explicit labels and provenance.
8. Test on natural lookalikes, ambiguous examples and out-of-distribution cases, not only clean examples.
9. Distinguish a model's confidence score from calibrated probability and from verified fact.
10. Preserve source images and make every enhancement and reconstruction traceable.

## Deliverables and maturity gates

- L1: research questions, glossary and book outline.
- L2: architecture, equations, data contracts, source register and test plan.
- L3: executable offline prototype with unit tests and reproducible fixtures.
- L4: benchmark evaluation, calibration, ablation studies and error analysis.
- L5: independent replication and domain-expert review for specified use cases.
- L6: maintained release with monitored performance and documented limits.

No maturity level is awarded solely because documentation exists. Production claims require the corresponding evidence.
