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

Pending clean-checkout execution and GitHub Actions. Do not treat authored tests as passed.

## Known limitations

- Search is lexical only; no embeddings or model routing.
- No permissions, identity, revocation, signed package authentication, or console integration.
- Markdown parsing is intentionally minimal.
- Runtime is read-only and does not execute content.
