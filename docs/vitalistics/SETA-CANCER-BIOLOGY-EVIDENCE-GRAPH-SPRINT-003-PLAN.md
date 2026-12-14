# SETA Cancer Biology Evidence Graph — Sprint 003 Plan

- Sprint: 003
- Workstream: Cancer Biology Evidence Graph 001
- Parent: SETA Cancer Research Simulation 001
- Branch: `research/human-canine-vitalistics-ark-online-001`
- Mode: repository-only, offline, no new spending

## Objective

Create a provenance-first graph data contract for cancer biology evidence, with integrity validation and synthetic-only tests. Do not populate it with unreviewed biological claims.

## Deliverables

1. Versioned JSON Schema for entities, relationships, evidence, and graph provenance.
2. Explicit evidence classes and model-system context.
3. Runtime validation of schema, duplicate IDs, entity references, and evidence references.
4. Empty initial registry.
5. Focused synthetic tests for valid and invalid graph cases.
6. NPM validation command and isolated GitHub Actions workflow.
7. Documentation and execution log.

## Acceptance criteria

- Synthetic test evidence is explicitly marked and cannot be relabeled as experimental.
- Experimental measurement records require assay and organism context.
- Public database evidence requires source URL and retrieval timestamp.
- Relationship endpoints and evidence references must resolve.
- Duplicate entity, relationship, and evidence identifiers are rejected.
- Empty registry contains no biological claims or fabricated references.
- Focused CI installs declared dependencies and passes the graph validator and graph tests.

## Out of scope

No patient data, clinical advice, therapy ranking, peptide optimization, live import, wet-lab instructions, or claims of causality or efficacy.
