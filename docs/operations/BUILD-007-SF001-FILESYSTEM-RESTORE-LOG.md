# Build 007 — SF-001 Filesystem Backup Adapter and Isolated Restore Engine

**Started:** 2026-12-10  
**Branch:** sprint-006/sf001-storage-restore-engine  
**Repository:** setaintelteam/Agence-by-SETA  
**Status:** Implementation and documentation committed to branch; hosted test evidence pending; no pull request created.

## Build objective

Advance Build 006's manifest and restore-preflight contract into an executable local filesystem reference adapter. The work deliberately does not claim integration with a live SF-001 database or production-grade durability.

## Delivered

- `src/sf-001/filesystem-backup-adapter.mjs`
  - export caller-supplied byte artifacts into a staging directory;
  - compute artifact lengths and SHA-256 digests and write a Build 006 manifest;
  - reject unsafe, duplicate, reserved, and non-byte artifact inputs;
  - refuse an existing backup identifier;
  - independently enumerate bundle contents and reject symlinks, special files, missing files, and unlisted extras;
  - verify every listed artifact's byte count and digest;
  - restore only to an absent target using a sibling staging directory;
  - verify staged restore contents before final rename;
  - clean staging after ordinary caught errors and support deterministic fault-injection drills.
- `tests/sf-001/filesystem-backup-adapter.test.mjs`
  - eight test cases covering export, validation, collisions, inventory mismatch, tampering, symlinks, isolated restore, overwrite refusal, and simulated interruption.
- `specs/sf-001/SF-001-FILESYSTEM-BACKUP-ADAPTER-001.md`
  - API, safety invariants, test scope, limitations, and backend qualification requirements.
- Updated `.github/workflows/sf001-backup-restore-ci.yml` to run on this sprint branch.
- Updated documentation index and documentation completion checklist.

## Important boundaries

The adapter receives a caller-supplied snapshot; it does not create a transactionally consistent SF-001 snapshot or pause writers. It is local-filesystem and single-writer oriented. It does not provide cross-process locking, distributed coordination, hostile-race protection, encryption, signed provenance, retention, replication, automatic orphan-stage recovery, or production backup scheduling.

The interruption test injects an ordinary application error. It is not a physical power-loss or host-crash test. File contents are synced, but parent-directory metadata is not explicitly fsynced. Filesystem rename and durability behavior must be qualified on each supported platform.

No live database is attached, no actual SF-001 records are backed up, and no production restore has been demonstrated.

## Verification status

- Eight new test cases are committed, but this turn did not execute them in a clean local checkout.
- A successful GitHub Actions run for this branch has not yet been confirmed.
- The Build 006 committed suite and the new Build 007 suite must be run together through `npm run validate:all`.
- No pull request has been created. The previous GitHub PR attempt was blocked by an account email-verification requirement; that status is not assumed to have changed.

## Acceptance gates

1. Confirm workflow execution on Node.js 20 and 22 from a clean checkout.
2. Fix any test or CI failures and preserve the run URL.
3. Add process termination and filesystem crash-recovery drills.
4. Add race-safe reservation/locking and orphan-stage recovery.
5. Select and integrate a named SF-001 database snapshot provider.
6. Prove ledger-head/checkpoint consistency and application-level restored-state equivalence.
7. Complete security, encryption, retention, access-control, RPO, and RTO qualification before making durability claims.
