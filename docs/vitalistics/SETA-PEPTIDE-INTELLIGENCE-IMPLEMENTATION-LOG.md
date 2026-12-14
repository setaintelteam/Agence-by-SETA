# Peptide Intelligence implementation log

## Increment 001 — sequence foundation

- Added dependency-free canonical amino-acid validation and FASTA parsing.
- Added composition, approximate monoisotopic mass, GRAVY, aromatic fraction, and approximate net-charge descriptors.
- Added SHA-256 input provenance and method version.
- Added sequence-record JSON Schema and implementation documentation.
- Added automated tests for valid/invalid input, ambiguous symbols, maximum length, descriptor arithmetic, reproducibility, pH bounds, FASTA parsing, and duplicate identifiers.

### Local validation

The isolated module test harness passed 9 tests, 0 failures using Node.js built-in test runner. This was a focused local test of the new module, not a full repository test run and not hosted CI.

### Open work

- Integrate JSON Schema validation with the repository's existing Ajv validation convention.
- Add a CLI/console adapter after the API contract is reviewed.
- Add reference-sequence import with explicit source/license metadata.
- Add property-based and independent-reference tests.
- Review residue mass and pKa assumptions with a qualified peptide chemistry reviewer.
- Implement structural evidence and model adapters only after benchmark and provenance contracts are established.

### Continuous integration

- Added the Peptide Intelligence Tests GitHub Actions workflow for the research branch and pull requests targeting main.
- The workflow is enabled. A hosted run for this new workflow has not yet been verified; do not treat it as passing until a run is visible.
