# Peptide Intelligence implementation log

## Increment 001 — sequence foundation

- Added dependency-free canonical amino-acid validation and FASTA parsing.
- Added composition, approximate monoisotopic mass, GRAVY, aromatic fraction, and approximate net-charge descriptors.
- Added SHA-256 input provenance and method version.
- Added sequence-record JSON Schema and implementation documentation.
- Added automated tests for valid/invalid input, ambiguous symbols, maximum length, descriptor arithmetic, reproducibility, pH bounds, FASTA parsing, and duplicate identifiers.

### Local validation

The initial isolated module test harness passed 9 tests, 0 failures using Node.js built-in test runner. This was a focused local test of the new module, not a full repository test run and not hosted CI.

## Increment 002 — evidence provenance contract

- Extended the sequence-record schema with sequence SHA-256 and explicit public-source metadata.
- Required database, accession, organism, source URL, and retrieval timestamp for public-database records.
- Added an intentionally empty reference registry with explicit read-only/manual-review governance.
- Added Ajv 2020 validation using dependencies already declared by the repository.
- Added runtime checks for sequence length and SHA-256 consistency.
- Added duplicate record-ID and duplicate-sequence-hash checks to the registry validator.
- Added tests for synthetic fixtures, public-source requirements, malformed records, unknown fields, hashes, and timestamps.

### Validation status

The first hosted provenance run installed dependencies and reached Ajv compilation, then exposed a strict-schema typing issue in the public-source conditional. Explicit object and string types were added. A hosted run for the corrected schema commit is still pending. Schema and runtime checks establish record integrity and contract conformance only; they do not verify accessions, licenses, sequence identity against external databases, or biological claims.

## Open work

- Add a reviewed real reference import with source/license verification.
- Add a CLI/console adapter after the API contract is reviewed.
- Add property-based and independent-reference tests.
- Review residue mass and pKa assumptions with a qualified peptide chemistry reviewer.
- Implement structural/interaction evidence adapters only after benchmark and provenance contracts are established.

### Continuous integration

The dedicated Peptide Intelligence workflow installs declared dependencies and runs the peptide registry validator plus the focused peptide test directory. Hosted run 9 passed the registry validator but the broader repository `npm test` command reported 23 failures in unrelated authorization, developer-agent, and task-envelope suites (181 tests passed). The workflow was narrowed to the peptide-specific suite so this workstream has a meaningful, scoped gate. Hosted run 10 passed the registry validator and focused peptide tests: 18 passed, 0 failed. This is a green CI result for the peptide-specific workflow only, not for the full repository test suite.


## Increment 003 — bounded FASTA input and record count

**Change:** added configurable positive-safe-integer limits to the offline FASTA parser:
- UTF-8 input bytes: default 1,048,576.
- Declared FASTA records: default 1,000.
- Per-record sequence limit remains 500 residues by default.

Inputs over either limit return stable errors before record construction. Added regression cases for byte overflow, record-count overflow, and invalid limits. The parser remains dependency-free and offline.

**Safety boundary:** these checks bound input size and record count; they do not provide a complete CPU/memory sandbox, biological interpretation, or scientific validation. No real biological reference data was added.

**Verification:** no local pre-change or post-change Node test was run in this work block. The connector environment did not expose a project checkout/runtime for executing Node commands. Existing historical CI run 10 (18 peptide-focused tests) predates this change and does not qualify it. Exact-head hosted CI must run before this increment can be marked verified.

**Source commits:** parser/tests changes are on `research/human-canine-vitalistics-ark-online-001`; exact final SHA and workflow result will be added after CI reports.
