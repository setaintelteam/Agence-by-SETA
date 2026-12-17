# Sprint 039 — ATLAS Local Persistence & Project History Foundation

**Branch:** `sprint-039/atlas-local-persistence-history`  
**Parent:** `sprint-038/atlas-project-service-integration`  
**Budget:** $0 new spend; local/test-only; no new production dependency.

## Mission

Add an explicitly local, bounded, versioned file-store reference adapter for ATLAS project snapshots. Establish validation, atomic-replacement attempt semantics, fault boundaries and a migration path without claiming SF-001 durability or production readiness.

## Work packages

1. Define a versioned project-store snapshot envelope and strict field allowlists.
2. Implement bounded load/save with stable errors, exclusive temporary-file creation and same-directory rename.
3. Validate project records, unique IDs, revision history references and maximum size/counts.
4. Add synthetic tests for missing store, round trip, defensive reload, malformed JSON, invalid history and size bounds.
5. Document the local single-writer trust boundary, failure modes and deferred integration gates.
6. Extend package validation and CI branch/path filters.
7. Record exact-head hosted CI evidence and remaining qualification gaps.

## Acceptance criteria

- [ ] Empty store loads as a version 1 envelope.
- [ ] Valid bounded snapshots save and reload exactly.
- [ ] Unknown fields, duplicate IDs, invalid project records and orphan/mismatched history fail closed.
- [ ] Oversized input and output fail with stable errors.
- [ ] Writes use a unique exclusive temporary file and same-directory rename.
- [ ] Observed write errors attempt temporary cleanup and preserve the previous destination where the platform permits.
- [ ] Focused tests and full repository suite pass on Node.js 20 and 22.
- [ ] Docs clearly distinguish local file persistence from SF-001 and hosted multi-tenant storage.

## Explicit exclusions

No default persistence activation, registry/API mutation routes, browser write controls, production identity, workspace authorization, cross-process locking, fsync/power-loss guarantee, backup/restore service, encryption, remote access, task dispatch, agent execution, deployment, merge or release. Manual iPad/Safari acceptance remains a separate human gate.
