# Sprint 031 — Safe Checkpoint Temporary-File Inventory

**Status:** Implementation submitted; hosted validation pending  
**Base:** `sprint-030/checkpoint-process-crash-qualification`  
**Tracking:** [Issue #74](https://github.com/setaintelteam/Agence-by-SETA)

## Objective

Provide a read-only inventory of possible abandoned checkpoint temp files left by interrupted writers. This sprint deliberately does not delete or mutate candidates because current single-writer persistence has no cross-process lock or lease and cannot prove writer liveness.

## Deliverables

1. Add `inspectTaskCheckpointTemps(checkpointPath)`.
2. Match only the exact checkpoint basename, canonical UUID token and `.tmp` suffix in the same directory.
3. Use `lstat`; report regular files only and ignore symlinks/directories.
4. Return stable sorted metadata and `writer_liveness: unknown`.
5. Return an empty array for a missing parent directory.
6. Test exact matching, unrelated names, directory/symlink exclusion, stable ordering and no mutation.
7. Update the recovery matrix, checklist, execution log and read-only PR validation target.

## Safety policy

- Discovery is read-only.
- No age-based deletion, automatic cleanup, rename, quarantine or truncation.
- No filename/mtime-based inference that a writer is inactive.
- No process lock, lease or multi-writer support is added.
- A future cleanup capability requires an explicit reviewed locking/ownership and recovery design.

## Acceptance

Focused checkpoint tests and `npm run validate:all` must pass in hosted CI on the exact final PR head. No local test result is claimed without an available runtime.

## Constraints

TEST_ONLY/local-only, synthetic files, $0 new spending, no production deployment, external dispatch, merge, force-push, release or paid resource. No durability, fsync, power-loss, portability or SF-001 claim.
