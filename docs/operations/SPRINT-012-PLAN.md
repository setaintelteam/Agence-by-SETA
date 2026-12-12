# Sprint 012 — Vitalistics and Continuity Book Packages

**Opened:** 2026-12-12  
**Base:** main commit e3524a2653d58dad8daf254af88ba53dc61cec5a  
**Posture:** zero new spending; offline deterministic examples; read-only package defaults

## Mission

Turn the new Vitalistics and Continuity arithmetic books from standalone conceptual documents into discoverable, schema-validated Book-OS packages with safe metadata and reproducible worksheet examples.

## Workstreams

### S12-A — Portable book manifests
- [x] Add schema-versioned manifests for VITALISTICS-001 and CONTINUITY-001.
- [x] Declare dependencies, capabilities, content roots and provenance placeholders.
- [x] Keep execution defaults read-only and signatures required for any future execution.
- [ ] Validate manifests against the existing Book Manifest 1.0.0 schema.

### S12-B — Worksheet examples
- [x] Add synthetic cohort proportion worksheet.
- [x] Add essential-function availability worksheet.
- [x] Declare units and limitations in worksheet descriptions.
- [ ] Validate both against existing worksheet schema/runtime.
- [ ] Add expected output fixtures and negative test cases.

### S12-C — Discovery and integration
- [ ] Add a living-books validator to the Book-OS aggregate.
- [ ] Index both manifests and worksheets in the documentation catalogue.
- [ ] Verify dependencies resolve against the arithmetic-book catalogue.
- [ ] Confirm all package references are stable and no personal health data is included.

### S12-D — Trust and evidence
- [ ] Record package digests only after package contents are finalized.
- [ ] Keep SETA VERA provenance pending until an actual ledger write/receipt exists.
- [ ] Do not treat manifest validation as signature authentication or scientific validation.
- [ ] Keep worksheets on the existing Number-based runtime; exact rational integration remains a separate unmerged proposal in PR #29.

## Acceptance criteria

1. Both manifests pass the existing JSON Schema and cross-file consistency checks.
2. Both worksheet examples pass schema and runtime validation.
3. Expected outputs are deterministic and independently checked.
4. The Book-OS aggregate validator runs the new checks.
5. All changes pass hosted CI on the final PR head.
6. No paid services, network actions, production writes or unsupported research claims.

## Stop conditions

Stop if package references are missing, units are ambiguous, arithmetic output is non-finite, a signature is falsely represented as present, or evidence cannot be reproduced.
