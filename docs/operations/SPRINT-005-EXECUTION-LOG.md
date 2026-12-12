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

## Verification

- First CI run reached repository-wide validation and exposed a pre-existing Ajv strict-types error in the Task Envelope conditional authorization schema.
- Corrected the conditional schema by explicitly declaring its authorization object type. This is a compatibility/schema correctness fix; runtime test status remains pending a new CI run.
- The initial run did not reach Book Runtime tests, so it is not evidence of runtime test success.

## Known limitations

- Search is lexical only; no embeddings or model routing.
- No permissions, identity, revocation, signed package authentication, or console integration.
- Markdown parsing is intentionally minimal.
- Runtime is read-only and does not execute content.
