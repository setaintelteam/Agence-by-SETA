# Sprint 029 — Checkpoint Recovery Fault Qualification

**Status:** In progress; one bounded regression and evidence package  
**Base branch:** `sprint-028/task-audit-checkpoint-integration`  
**Base SHA:** `59a48d1aae1ce5e09be74d3910ccb34ac7ee1c62`  
**Tracking:** [Issue #70](https://github.com/setaintelteam/Agence-by-SETA/issues/70)

## Objective

Close one specific reproducibility gap in the local checkpoint writer: deterministic coverage for failure before the temporary checkpoint file is created. Preserve existing partial-write and rename-failure tests, and explicitly document what the current synchronous I/O abstraction cannot qualify.

## Dependency and baseline review

- Sprint 026 defines the checkpoint/persistence boundary.
- Sprint 027 adds the bounded in-memory audit event ledger.
- Sprint 028 connects task execution, audit events and the local checkpoint adapter under synthetic TEST_ONLY authorization.
- Sprint 028 hosted validation: [run #49510402306](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49510402306), implementation SHA `b12eb28c58e65727b162ef968d3259ad09020d5d`; reported 211 passed, 0 failed.
- The Sprint 028 branch contains `package-lock.json` (lockfileVersion 3); its execution log records clean `npm ci` success.
- Existing `tests/task-engine-persistence.test.mjs` covers partial-write and rename failures, but not an injected failure before the temp-file creation/write operation.
- Existing PR validation did not list Sprint 028 as a target branch; this sprint adds that target so the focused regression and aggregate suite can run in hosted CI.

## Bounded deliverables

1. Add a deterministic pre-write failure test and assert the prior checkpoint bytes remain unchanged and no temporary file is left behind.
2. Keep the existing partial-write and rename-failure regression cases intact.
3. Add `docs/architecture/CHECKPOINT-RECOVERY-FAULT-MATRIX-001.md` describing tested and untested failure points.
4. Add the Sprint 028 dependency branch to the read-only PR validation workflow target list.
5. Update the master checklist and this execution log with exact implementation and CI evidence.

## Acceptance

- Focused checkpoint persistence tests execute and pass on the final PR commit.
- `npm ci --ignore-scripts --no-audit --no-fund` and `npm run validate:all` execute in hosted CI on the exact final commit.
- Test results are reported from the actual workflow, not inferred.
- No claims of fsync, power-loss durability, universal atomicity, cross-process locking, multi-writer operation, immutable audit retention or SF-001 durable storage.
- No production, live dispatch, external writes, paid resources or clinical/biomedical action.

## Exit / next dependency

If CI passes, mark only the tested pre-write failure case as verified. Next work should separately design an explicit file-descriptor I/O seam for write/flush/close fault injection, then qualify interrupted-process behavior, platform/filesystem semantics, backup/restore and concurrency. Do not combine those unqualified guarantees into this sprint.
