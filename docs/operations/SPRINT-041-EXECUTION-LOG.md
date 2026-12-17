# Sprint 041 — Execution Log

**Branch:** `sprint-041/atlas-snapshot-integrity-recovery`  
**Parent:** `sprint-040/atlas-opt-in-persistence-revisions` (PR #103)  
**Status:** implementation candidate; exact-head hosted validation pending.

## Initial inspection

- PR #103 is open, draft, unmerged and mergeable; it is based on PR #100.
- The ATLAS local file adapter already validates the live-store snapshot and commits via exclusive temporary-file creation, write, close and same-directory rename.
- Existing tests covered round-trip persistence and rename failure, but not a checksummed backup envelope, guarded restore or all individual write interruption points.
- The existing web workflow's pull-request base filter did not include Sprint 040; Sprint 041 now adds both Sprint 040 and Sprint 041 branches so this PR receives the intended checks.

## Work performed

- Added a distinct `seta-atlas-project-backup` version 1 envelope.
- Added SHA-256 checksum generation over canonical serialized snapshot JSON.
- Added strict backup envelope validation, input bounds, snapshot validation and checksum verification before any restore write.
- Added restore through the existing validated temporary-file/rename commit path.
- Added tests for backup/restore round trip, altered backup contents, unsupported envelopes, failed restore preservation, and injected open/partial-write/close failures. Existing rename-failure coverage remains.
- Added the ATLAS local backup/recovery architecture and operator runbook.
- Updated persistence/revision-history architecture gates, documentation checklist and documentation index.
- Updated workflow branch/path filters to run the web-platform suite for Sprint 041 changes and pull requests targeting Sprint 040/041.

## Validation status

No local Node.js execution is claimed. Hosted validation is pending for the final PR head.

Required exact-head checks:
- Focused ATLAS file-store and persistence tests.
- `npm run validate:atlas-projects`.
- `npm test` complete repository suite.
- Node.js 20 and 22 matrix on the Agence web platform workflow.
- Task Envelope Tests and Registry/Authorization Tests.

Record run IDs, exact commit SHA, and test totals here after the final workflow run. Any source/test changes after a passing run require revalidation on the new head.

## Boundaries

- Live store remains format version 1; default registry remains ephemeral memory unless the operator opts in.
- Backup checksum is corruption detection, not origin authentication or tamper-proof signing.
- Backups are unencrypted and require separate protected storage.
- No scheduler, remote copy, retention service, encryption, signature, HMAC, fsync, power-loss guarantee, cross-process lock, database transaction, SF-001 semantics or production recovery SLA.
- Restore overwrites the selected destination after validation; operator must preserve a separate pre-restore copy.
- Manual iPad/Safari and supported-filesystem restore rehearsal remains outstanding.
- $0 new spending; no merge, deployment, release, tag, remote exposure or task dispatch.
