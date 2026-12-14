# SETA Cancer Biology Evidence Graph 001

- Version: 1.0.0
- Status: schema and validator foundation implemented
- Parent: SETA Cancer Research Simulation 001
- Mode: offline, read-only, provenance-first

## Purpose

Represent relationships among genes, proteins, pathways, cancer contexts, tissue contexts, and cell states while keeping each assertion traceable to a distinct evidence record. This is a literature and evidence-organization layer, not a causal model or treatment recommender.

## Graph model

- **Entity:** typed biological or disease-context concept, organism, identifiers, and bounded attributes.
- **Relationship:** directed subject–predicate–object statement with one or more evidence references and a plain-language claim.
- **Evidence:** evidence class, source type and identifier, license, model system, limitations, and available publication/assay/context metadata.
- **Provenance:** graph dataset class, review status, and creation time.

Allowed evidence classes remain separate: experimental measurement, curated annotation, computational prediction, mechanistic hypothesis, conflicting/unresolved, and synthetic fixture. A model-system label is required, and experimental measurements additionally require assay and organism context. Public-database evidence requires a source URL and retrieval timestamp.

## Integrity rules

The runtime validator checks:
1. JSON Schema conformance.
2. Unique entity, relationship, and evidence identifiers.
3. Every relationship subject and object refers to an existing entity.
4. Every relationship evidence reference resolves to an existing evidence record.
5. Synthetic-fixture evidence is explicitly marked synthetic and cannot be relabeled as experimental.
6. Empty and populated registry states are internally consistent.

## Initial registry

The initial registry is intentionally empty. No gene, pathway, cancer association, accession, or publication claim has been fabricated. Synthetic examples exist only in tests and are not loaded into the registry.

## Scientific interpretation

An evidence edge records that a source makes or supports a claim; it does not prove causality, therapeutic relevance, or clinical utility. Cell-line, organoid, animal-model, human observational, and human interventional evidence must not be collapsed into one undifferentiated category. Computational predictions and mechanistic hypotheses must never be presented as experimental findings. Conflicting and negative results must be retained rather than filtered away.

## Out of scope

- Patient-level data, identifiable clinical records, or individual risk prediction.
- Therapy ranking, treatment selection, dosing, or intervention recommendations.
- Generated peptide optimization or therapeutic candidate promotion.
- Live database imports or automated scraping.
- Wet-lab protocols, synthesis, or biological experimentation.

## Validation

Run:

`npm run validate:cancer-graph`

Focused tests:

`node --test tests/cancer-evidence-graph/*.test.mjs`

Passing schema and graph-integrity tests do not validate any biological hypothesis. Real reference records require separate source, licensing, identity, and scientific review before admission.
