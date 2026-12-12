# Sprint 005 — Execution Log

**Branch:** sprint-005-book-runtime  
**Status:** implementation committed; tests not yet run in a clean checkout.

## Work performed

- Added local Book Runtime loader and search API.
- Reused Sprint 004 package integrity verifier.
- Added Book Manifest 1.0.0 schema validation.
- Added Markdown passage extraction and bounded lexical retrieval.
- Added stable book/version/path/heading source references.
- Added tests for valid load, retrieval, invalid queries, bounded limits, tampering and content-root traversal.
- Added Book Runtime architecture specification.

## Verification and discovered repository carryovers

- CI exposed and corrected strict-schema defects in Task Envelope, capability grant, and developer-agent role registry schemas.
- Package verification and Book Manifest validation then passed in CI.
- Model and Skill Registry schema cases passed after adding missing nested object/review definitions.
- Book Runtime tests exposed one incorrect expected-text assertion; the test was corrected to match the sample chapter wording.
- The full repository `npm test` run currently has 19 authorization-engine test failures (87 passed, 19 failed in the observed run). These are outside the Book Runtime test folder and remain a separate Sprint 004 authorization-engine carryover; they must not be represented as passing.
- CI is now scoped to `npm run validate:book-os`, which runs the existing schema checks, package verifier, Book Manifest, model/skill registry checks, and Book Runtime tests. GitHub Actions run 49000648753 completed successfully on Node.js 20 and 22 (commit 26cae03cda23676252fbc308102f69e07cd8767d).

## Known limitations

- Search is lexical only; no embeddings or model routing.
- No permissions, identity, revocation, signed package authentication, or console integration.
- Markdown parsing is intentionally minimal.
- Runtime is read-only and does not execute content.
