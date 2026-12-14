# SETA Peptide Evidence and Provenance 001

- Version: 0.1.0
- Status: implemented data-contract foundation
- Parent: SETA Peptide Intelligence 001
- Execution: offline validation; no external data retrieval

## Purpose

Keep sequence records traceable and prevent synthetic fixtures, user-provided material, curated reference records, computational predictions, and experimental observations from being silently conflated.

## Record requirements

Every peptide sequence record includes:
- Stable record identifier.
- Canonical sequence, alphabet declaration, and declared length.
- Source type, source identifier, and license.
- Evidence class.
- SHA-256 hash of the canonical sequence.

For public-database records, require database name, accession, organism, source URL, and retrieval timestamp. Preserve isoform where the source provides it. Where available, retain a hash of the retrieved source content so later changes can be detected.

## Evidence classes

- `reference-sequence`: sequence copied from a named public reference record with accession and retrieval provenance.
- `synthetic-fixture`: artificial test data created for software validation; not a biological observation.
- `user-provided-sequence`: supplied by a user; provenance and permission must be confirmed before redistribution.

A sequence record does not itself establish biological activity, target interaction, safety, or clinical relevance. Predictions and hypotheses belong in separate versioned record types and must identify their method, inputs, and limitations.

## Registry policy

The initial registry is intentionally empty. No accession, organism, sequence, or license is invented to make the registry appear populated. Adding a public record requires manual source and rights review. The validator checks record shape and provenance completeness; it does not verify that an accession exists, that a source URL is authentic, or that a license interpretation is legally sufficient.

## Validation

Run:

`npm run validate:peptide`

The validator uses the repository's existing Ajv 2020 and ajv-formats dependencies. Automated tests cover synthetic fixture acceptance, malformed sequences, provenance omissions, public-source requirements, unknown properties, hashes, and timestamps.

## Next gates

1. Add a separately reviewed, real reference record only after confirming source terms and accession details.
2. Add sequence-length consistency validation at runtime.
3. Add registry duplicate-ID and duplicate-content checks.
4. Add source snapshot checksums and a reproducible import manifest.
5. Keep all imports read-only and do not infer experimental function from sequence metadata.
