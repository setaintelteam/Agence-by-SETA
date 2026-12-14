# SETA Peptide Intelligence — Sprint 002 Execution Log

## Completed implementation

- [x] Extend peptide record schema with source provenance and sequence digest.
- [x] Require database, accession, organism, source URL, and retrieval time for public records.
- [x] Add runtime length and SHA-256 consistency validation.
- [x] Add empty read-only reference registry.
- [x] Add duplicate record-ID and duplicate-sequence-hash checks.
- [x] Add focused provenance tests.
- [x] Add `npm run validate:peptide` and include it in `validate:all`.
- [x] Index the new documentation and implementation files.
- [x] Update the dedicated workflow to install dependencies before running checks.

## CI findings

- Hosted run 6 installed dependencies successfully but failed during Ajv schema compilation because the conditional schema omitted explicit object types under strict mode.
- Added explicit object and string types to the public-source conditional. The next hosted run exposed one remaining missing object type in the conditional `then` branch; that was corrected in a follow-up schema commit.
- The registry validator passed on hosted run 9. The broader repository `npm test` step reported 23 failures in other suites (authorization decision semantics, developer-agent role schema, and task-envelope schema), with 181 tests passing. Those failures are outside the peptide workstream and were not changed in this sprint. The workflow was scoped to the peptide test directory plus the peptide registry validator. Hosted run 10 then passed dependency installation, registry validation, and all 18 peptide tests with zero failures. Sprint 002 acceptance criteria for this scoped package are met; the full repository test suite remains a separate follow-up.

## Scientific and governance limits

The registry remains empty. Schema validation does not prove that an accession exists, verify source licensing, authenticate source URLs, or establish biological activity. No external reference data has been imported. The work is a software data-integrity foundation only.
