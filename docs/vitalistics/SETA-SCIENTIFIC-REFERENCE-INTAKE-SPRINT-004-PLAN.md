# Sprint 004 — Scientific Reference Intake 001

## Objective
Build an offline/read-only source-intake contract that preserves provenance and blocks unreviewed material from downstream evidence-graph use.

## Work packages
1. Define source families and provenance fields for NCBI, UniProt, Reactome, publications and user-supplied sources.
2. Define review states and license metadata requirements.
3. Add a versioned JSON Schema and empty registry.
4. Implement deterministic validation, duplicate detection and import-eligibility output.
5. Add synthetic-only regression tests and documentation.
6. Wire CLI and CI after confirming repository conventions.

## Acceptance criteria
- Empty registry validates.
- Proposed and in-review records are never importable.
- Reviewed records require explicit acceptance, reviewer and timestamp.
- Rejected and superseded records cannot be treated as accepted.
- Duplicate IDs fail validation.
- No live importer, automatic network retrieval or evidence-graph writes occur.
- Hosted CI passes before verification is claimed.

## Non-goals
No biological claims, clinical guidance, treatment ranking, patient data, peptide design, synthesis protocol or paid service.
