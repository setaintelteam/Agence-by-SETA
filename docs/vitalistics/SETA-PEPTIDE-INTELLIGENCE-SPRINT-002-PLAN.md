# SETA Peptide Intelligence — Sprint 002 Plan

- Sprint: 002
- Workstream: SETA Peptide Intelligence / Vitalistics
- Parent pull request: #17
- Status: in progress
- Mode: offline, repository-only, no new spending

## Objective

Establish a verifiable evidence-provenance contract for peptide sequence records before adding public reference data or downstream biological models.

## Deliverables

1. Versioned JSON Schema requiring source classification, source identifier, license, evidence class, and sequence digest.
2. Additional public-database provenance requirements: database, accession, organism, source URL, and retrieval timestamp.
3. Runtime validation that declared sequence length and SHA-256 digest match the canonical sequence.
4. Empty read-only reference registry with manual-review-only admission policy.
5. Registry validation for malformed records, duplicate record IDs, and duplicate sequence hashes.
6. Ajv validation command integrated into the repository aggregate.
7. Automated tests and an implementation log.
8. Hosted CI verification on the final sprint head.

## Acceptance criteria

- Synthetic fixtures are explicitly labeled and cannot masquerade as reference observations.
- Public reference records are rejected when accession or retrieval provenance is absent.
- Sequence length and digest mismatches are rejected.
- Duplicate record IDs and duplicate sequence hashes are rejected.
- Registry begins empty; no fabricated accession or biological sequence is added.
- CI installs declared dependencies before validation and test execution.
- No clinical, biological efficacy, or therapeutic claims are generated.

## Out of scope

- Automated live database import.
- Peptide candidate optimization or therapeutic ranking.
- Structure prediction, docking, wet-lab synthesis, or experimental protocols.
- Patient data, clinical trial recommendations, or treatment decisions.
