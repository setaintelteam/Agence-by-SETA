# SAI-BOOKS-001 — Arithmetic and Vitalistics Artifact Book Catalogue

**Status:** L1 catalogue / L2 initial contracts  
**Parent systems:** Agence Book-OS 001, SETA ARK-001, SETA Vitalistics  
**Format target:** human-readable Markdown/PDF-A plus machine-readable manifests, schemas, fixtures and offline indexes.

## Book series

| ID | Book | Scope |
|---|---|---|
| SAI-B00 | Artifact Intelligence Constitution | Evidence classes, ethics, provenance, non-claims |
| SAI-B01 | Matter and Vitalistics Atlas | Wood, fungi, stone, minerals, fossils, ceramics, metals, textiles |
| SAI-B02 | Surface Geometry Arithmetic | Lines, grooves, ridges, angles, spacing, symmetry, scale |
| SAI-B03 | Natural Formation and Damage | Grain, knots, growth, fractures, heat, erosion, corrosion |
| SAI-B04 | Inscription Detection | Mark segmentation, sign inventories, directionality, layout |
| SAI-B05 | Script and Language Comparison | Dated corpora, paleography, sign variants, linguistic constraints |
| SAI-B06 | Image Forensics | Blur, glare, screen photography, compression, perspective, color |
| SAI-B07 | Reconstruction Arithmetic | Masks, transforms, uncertainty, interpolation and provenance |
| SAI-B08 | Three-Dimensional Artifact Models | Multi-view geometry, scale calibration, mesh confidence |
| SAI-B09 | TRINE/TRIKA Evidence Types | Three-valued evidence states, typed boundaries, reference vectors |
| SAI-B10 | Artifact Casebooks | Reproducible case studies and negative examples |
| SAI-B11 | Continuous Discovery Registry | New hypotheses, replication, correction and version history |
| SAI-B12 | Human-Inspired Perception and Visual Cognition | Multi-scale seeing, grouping, attention, memory, expectation and uncertainty |
| SAI-B13 | Vitalistics Perception Arithmetic | Ratios, geometry, contrast, signal/noise, scale and evidence accumulation |
| SAI-B14 | Human-Inspired Learning Systems | Training curricula, feedback, benchmark design and observer comparison |
| SAI-B15 | Artifact Perception Casebook | Natural lookalikes, ambiguous marks, negative examples and reviewed cases |

## Standard chapter contract

Every chapter must contain:
1. question and scope;
2. terms and units;
3. observations that can be measured;
4. equations with defined variables and domains;
5. worked examples;
6. assumptions and known failure modes;
7. evidence sources and dataset licenses;
8. deterministic test vectors;
9. uncertainty and abstention rules;
10. revision history.

## Core measurement examples

For a line segment with endpoints (x1,y1) and (x2,y2):

L_px = sqrt((x2-x1)^2 + (y2-y1)^2)

For orientation:

theta = atan2(y2-y1, x2-x1)

For a repeated spacing sequence d_i, report its mean, spread and sample count, not just a visual claim of regularity. A physical length requires a calibrated scale and perspective correction.

For a candidate sign sequence S and a corpus C, similarity is only a retrieval aid. A match score does not establish reading, date, language or cultural attribution.

## Publication and maturity

A book is not complete when its title or chapter headings exist. Each release must include a manifest, sources, examples, machine-readable tests where applicable, accessibility/readability review, license review, digest, and a change log. Record L1-L6 maturity using the parent repository's evidence convention.


## Related perception engine

The artifact books use the SETA Vitalistics Perception Engine (SVPE-001) as their human-inspired visual reasoning architecture:
- [SVPE-001 programme index](../vitalistics-perception/SVPE-001-README.md)
- [Perception architecture](../vitalistics-perception/SVPE-ARCH-001.md)
- [Perception arithmetic](../vitalistics-perception/SVPE-ARITHMETIC-001.md)
- [Learning and benchmark protocol](../vitalistics-perception/SVPE-LEARNING-001.md)
- [Research references](../vitalistics-perception/SVPE-REFERENCES-001.md)
