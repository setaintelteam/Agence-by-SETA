# Sprint 040 — ATLAS Opt-in Persistence & Revision History

**Branch:** `sprint-040/atlas-opt-in-persistence-revisions`  
**Parent:** Sprint 039 local persistence foundation, PR #100  
**Budget:** $0 new spend; no new paid infrastructure or runtime dependency.

## Mission

Integrate the existing local file adapter behind explicit configuration, add optimistic revision checks to in-process project updates, persist full revision snapshots, and expose read-only bounded project history. Preserve the default in-memory behavior and all loopback/GET-only boundaries.

## Work packages

1. Inject an optional store into the ATLAS registry and load existing records on startup.
2. Fail closed on invalid/unreadable snapshots; never silently replace a configured store with empty state.
3. Add allowlisted update semantics with mandatory expected revision.
4. Commit a complete next snapshot before changing in-memory state; prove failed commits do not mutate the registry.
5. Persist creation and update revision events and implement bounded newest-first history pagination.
6. Add read-only Console history endpoint and gateway route allowlist.
7. Add explicit `ATLAS_PROJECT_STORE_PATH` opt-in to local Console and web launchers; preserve ephemeral memory when unset.
8. Report actual configured storage mode without claiming database durability or production readiness.
9. Add restart, conflict, history, failed-write and gateway tests; update docs and Node.js 20/22 CI.

## Acceptance criteria

- [ ] No configured path means existing ephemeral-memory behavior remains unchanged.
- [ ] Explicit local path loads and saves records across registry restarts.
- [ ] Invalid configured snapshots stop startup with stable errors.
- [ ] Updates require expected revision and reject stale revisions.
- [ ] Store failure leaves in-memory state unchanged.
- [ ] Each successful update adds exactly one revision snapshot.
- [ ] History endpoint is GET-only, bounded, validates duplicate/unknown query keys and returns stable 404/400 responses.
- [ ] Gateway proxies only the exact history route and its two bounded query parameters.
- [ ] Full suite and focused ATLAS tests pass on Node.js 20 and 22 at the final exact head.
- [ ] Docs clearly state single-writer, unencrypted, no-fsync, no-backup and no-SF-001 limits.

## Explicit exclusions

No browser write controls, HTTP mutation routes, authentication, workspace authorization, multi-tenant access, cross-process locking, database migration, backup/restore service, encryption, remote exposure, production deployment, merge or release. Manual iPad/Safari visual/accessibility review remains a human gate.
