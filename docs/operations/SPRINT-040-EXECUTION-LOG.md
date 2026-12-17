# Sprint 040 — Execution Log

**Branch:** `sprint-040/atlas-opt-in-persistence-revisions`  
**Status:** implementation candidate; hosted validation pending.

## Initial inspection

- Sprint 039 PR #100 adds an optional versioned file store but does not wire it into the default registry.
- Default registry is process-local memory.
- Existing project API is read-only and exposes list/detail.
- Several sibling Sprint 039 PRs are open; this branch deliberately stacks on PR #100 and does not combine sibling branches.

## Work performed

- Added optional store injection to the ATLAS project registry; default remains in-memory.
- Added fail-closed startup loading for configured snapshots.
- Added revision-checked domain update with allowlisted fields and mandatory expected revision.
- Store commit occurs before registry state mutation; failed commits leave in-memory state unchanged.
- Added creation/update history snapshots and bounded newest-first history pagination.
- Added read-only Console project history endpoint and strict query validation.
- Added loopback gateway allowlist for the exact history route and its bounded query parameters.
- Added explicit `ATLAS_PROJECT_STORE_PATH` opt-in to standalone Console and web development launchers.
- Added registry persistence/restart/conflict tests, history API tests and gateway route tests.
- Added architecture and sprint documentation; CI and package validation updated.

## Validation — exact candidate before this log-only commit

Candidate source/test head: `c1d500d5b80bf2752c90583a10525d72d2f3dc81`.

- Push workflow [#49960725722](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49960725722): Node.js 20 and 22 both passed focused web tests (35/35), ATLAS validation (26/26) and full repository suite (236/236).
- Pull-request workflow [#49960731882](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49960731882): both Node.js 20 and 22 matrix jobs passed focused web tests, ATLAS validation and the full 236-test repository suite.
- Task Envelope Tests [#49960731804](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49960731804): passed.
- Registry and Authorization Tests [#49960731795](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49960731795): passed.

This execution-log update is documentation-only. Its resulting exact head still requires a final workflow run. No local Node.js execution is claimed.

## Known limitations

- Local file store is single-process/single-writer only.
- No fsync, directory sync, power-loss guarantee, cross-process locking, backup/restore, encryption or multi-host semantics.
- The registry's update operation is in-process only; no HTTP mutation route exists.
- No authenticated identity, workspace authorization or tenant isolation.
- The adapter is not SF-001 and does not establish production database durability.
- Manual iPad/Safari visual and accessibility acceptance remains outstanding.
