# SETA Artifact Intelligence 001

**Status:** L1 requirements / L2 preliminary architecture  
**Workstream:** Agence Book-OS / SETA Vitalistics / ARK-001  
**Branch:** feature/artifact-intelligence-001  
**Execution posture:** documentation and offline/test-only; no new spending; no physical sampling or destructive testing authorized.

## Purpose

SETA Artifact Intelligence (SAI-001) is a model-assisted, evidence-first system for examining photographs of physical artifacts and natural materials. It records visible features, tests competing explanations, compares candidate inscription systems when justified, and creates explicitly labeled reconstructions.

It is intended for wood, charred wood, stone, ceramics, fossils, metal, textiles, architectural fragments and other material culture or natural specimens.

## Package contents

- [Architecture and evidence protocol](SAI-ARCH-001.md)
- [Arithmetic and Vitalistics book catalogue](SAI-BOOKS-001.md)
- [Initial image case record](cases/SAI-CASE-0001-burned-wood-photo.md)
- [Artifact observation schema](../../schemas/artifact-intelligence/artifact-observation.schema.json)

## Governing rules

1. Preserve the original image unchanged and retain its provenance.
2. Separate direct observation from interpretation, inference and speculation.
3. Test natural formation, human modification, damage, lighting and imaging artifacts before declaring inscription.
4. A visual resemblance to a glyph is not a reading or translation.
5. Record alternative hypotheses and what evidence would distinguish them.
6. Never fill missing pixels and present them as recovered fact.
7. Label reconstructions as observed, enhanced, interpolated, comparative or hypothetical.
8. Use established cryptography for integrity; arithmetic notation is not a substitute for cryptographic security.
9. A system may return INDETERMINATE or NOT ENOUGH IMAGE QUALITY.
10. No artifact is authenticated, dated or culturally attributed from appearance alone.

## Maturity

This package is a written specification and initial case record (L1-L2). It does not claim a working computer-vision pipeline, trained model, verified translation, archaeological authentication or 3-D reconstruction engine.
