# Sprint 004 — Execution Log

**Planning date:** 2026-12-12  
**Status:** Open; initial implementation package committed  
**Effort model:** 40 focused hours planned in five blocks. No continuous background worker is implied.

## Baseline audit

- PR #17 is open, draft and unmerged. Latest inspected PR head before Sprint 004 changes: 469c9a57813f68d740ac0b570f610b3dfa0cd45d.
- A03 English content and 12 vectors exist.
- Inspection found a source-formatting defect in the A03 test file: literal escaped newline sequences were present in a JavaScript branch. Sprint 004 repairs the test source; a clean-checkout execution is still required.
- ARK createBookIndex supports in-memory list/pull/find only. The command engine's PUSH response is draft-only. No canonical Markdown file resolver or persistent store was found in the inspected implementation.
- Package scripts include npm test and npm run validate:all; no lockfile was verified in this baseline inspection.
- Hosted CI run for the latest inspected branch head was not found through the commit-run lookup.
- Practical-skills volumes, translation review, source/rights registry and publication workflow remain incomplete.

## Initial implementation

| Deliverable | Path | Status |
|---|---|---|
| A03 exact-rational test repair | tests/arithmetic/fractions-decimals-ratios.test.mjs | Source corrected; clean run pending |
| A04 English book | books/arithmetic/A04-measurement-unit-conversion/en.md | Authored draft |
| A04 conversion vectors | tests/arithmetic/vectors/measurement-conversion-001.json | Added; deterministic examples |
| A04 exact conversion tests | tests/arithmetic/measurement-conversion.test.mjs | Added; execution pending |
| Sprint 004 plan | docs/operations/SPRINT-004-PLAN.md | Added |
| Sprint 004 execution log | docs/operations/SPRINT-004-EXECUTION-LOG.md | Added |

## Verification status

- A temporary Node.js v22.16.0 harness reconstructed from the committed A03/A04/ARK test and module contents completed **32/32 tests** after the unit-factor correction. This is not a clean repository checkout or hosted CI run.
- The first harness run exposed a mile-to-kilometre vector inconsistency caused by expressing the mile factor in kilometres while the unit registry's length base is metres. The registry factor was corrected to 201168/125 metres; the rerun passed 32/32.
- No hosted CI run is associated with the latest Sprint 004 commit; hosted evidence remains open.
- The tests use exact rational arithmetic and deterministic synthetic vectors; they do not establish instrument calibration, measurement accuracy or legal metrology compliance.
- A04's unit factors and source references require independent metrology review before approval.

## Block review and carryover

### Block 1 — arithmetic repair and A04
- [x] Repair A03 test source formatting.
- [x] Author A04 English draft.
- [x] Add A04 exact conversion vectors and test implementation.
- [ ] Execute A03/A04 suites from a clean checkout.
- [ ] Independent metrology and mathematical review.

### Blocks 2–5
Pending. Record only work actually performed and evidence actually observed.

## Integrity boundary

Sprint 004 is not complete. Repository changes are drafts and test assets; no online service, persistent ARK backend, reviewed publication, production release or new paid infrastructure is claimed.


## Iteration 2 — ARK retrieval and practical-skills foundation

| Deliverable | Path | Status |
|---|---|---|
| Bounded read-only Markdown retrieval prototype | src/ark-online/markdown-retrieval.mjs | Implemented locally in repository; execution/security review pending |
| Markdown retrieval path and range tests | tests/ark-online/markdown-retrieval.test.mjs | Authored; execution pending |
| Practical-skills volume template | books/skills/templates/practical-skills-volume-template.md | Drafted |
| Digital file organization pilot | books/skills/digital-file-organization/en.md | Drafted; usability/accessibility review pending |
| Book catalogue and docs index | books/README.md, docs/README.md | Updated |
| Missing-work register and checklist | docs/architecture/SETA-UNIVERSAL-LIBRARY-MISSING-WORK-REGISTER-001.md, docs/operations/DOCUMENTATION-CHECKLIST.md | Updated |

The retrieval prototype resolves a local Markdown path under a configured book root, rejects traversal/absolute paths and resolved symlink escapes, restricts extension to Markdown, and bounds file bytes and returned lines. It is a prototype: no authorization, persistence, race-resistant sandbox guarantee, multi-user isolation or production deployment is claimed.

The A04 US liquid gallon test vector was normalized to a reduced exact rational. Independent metrology review remains required for all conversion definitions and temperature affine semantics.

## Current remaining work

1. Execute committed tests from a clean checkout and capture exact output.
2. Obtain hosted CI evidence on the current PR head; the isolated ARK workflow may not run until its workflow definition is available from the base branch.
3. Integrate book-record metadata with Markdown paths and explicit edition states.
4. Add path-resolution tests for nested files, platform-specific paths, symlink races and resource limits; obtain security review.
5. Build search, edition selection, review queue, approval, export/import and persistence workflows.
6. Add source/rights metadata and qualified reviews for arithmetic and practical-skills volumes.


### Verification iteration — 2026-12-12

- Temporary validation directory: /tmp/seta-sprint004-validation (outside the repository; no repository checkout or working-tree mutation).
- Node.js: v22.16.0.
- Suites exercised: A03 exact rational arithmetic (12 cases), A04 unit conversion/dimension rejection (12 cases), and ARK bounded Markdown retrieval/path controls (10 cases).
- First result: 31 passed, 1 failed. MC-003 revealed that the mile factor used a kilometre base while the registry's other length units used metres.
- Corrective change: the mile factor in the committed A04 vector registry is now 201168/125 metres; the kilometre factor remains 1000 metres.
- Reconstructed rerun: **38 passed, 0 failed**.
- Evidence limitation: the harness was reconstructed from the committed source/test content in a temporary directory. It is useful local evidence, but it does not replace running the repository from a clean checkout or a hosted GitHub Actions run.


## Iteration 3 — ARK book registration

| Deliverable | Path | Status |
|---|---|---|
| A03/A04 catalogue entries | examples/ark-online/book-catalogue-1.0.0.json | Added; public visibility labels are catalogue metadata, not a deployed service |
| A03 draft book record | examples/ark-online/a03-book-record-1.0.0.json | Added; English edition and vector path recorded |
| A04 draft book record | examples/ark-online/a04-book-record-1.0.0.json | Added; English edition and vector path recorded |
| Catalogue-to-Markdown integration tests | tests/ark-online/arithmetic-book-retrieval.test.mjs | Authored; clean-checkout/hosted execution pending |

The integration tests are included in the isolated ARK workflow's tests/ark-online glob. The workflow is still not confirmed on the base branch, so no hosted run is claimed. A03/A04 records remain status=draft pending mathematical/metrology review, source/rights review and publication approval.


### Retrieval hardening iteration — 2026-12-12

- Added Windows drive-relative path and dot-segment rejection.
- Replaced the unbounded convenience read with a bounded file-handle read, post-open file metadata check and O_NOFOLLOW where the platform provides it.
- Added two negative tests. Reconstructed Node.js v22.16.0 harness rerun: **38 passed, 0 failed** (12 A03 + 12 A04 + 10 Markdown retrieval cases).
- This remains a reconstructed temporary harness, not a clean repository checkout. The module is not a complete race-resistant sandbox; platform-specific and adversarial security review remains open.
- A03/A04 catalogue-to-Markdown integration tests were added after the focused harness and were not included in the 34-case run.


### Catalogue integration verification — 2026-12-12

- Reconstructed Node.js v22.16.0 integration harness exercised the A03 and A04 catalogue records, edition paths, vector-file references, index PULL and bounded Markdown excerpt retrieval: **4 passed, 0 failed**.
- Combined focused reconstructed harness result: **38 passed, 0 failed** (12 A03 + 12 A04 + 10 Markdown retrieval + 4 catalogue integration).
- The integration harness used temporary sample catalogue/record/book fixtures and copied test logic. It is not a clean checkout of the repository. The committed integration tests remain pending execution from a clean checkout and hosted CI.


## Iteration 4 — source and publication governance

| Deliverable | Path | Status |
|---|---|---|
| Book edition review and publication governance | docs/governance/BOOK-EDITION-REVIEW-AND-PUBLICATION-001.md | Governance proposal drafted; enforcement not implemented |
| Source and rights register template | books/templates/source-and-rights-register-template.md | Added; per-book source registers remain to be populated |

The governance proposal defines edition states, independent reviewer roles, source/rights, translation, accessibility, acceptance, correction, withdrawal and supersession gates. It does not itself verify reviewers, authorize status changes or publish content. Rights and source metadata for A01–A04 remain incomplete.
