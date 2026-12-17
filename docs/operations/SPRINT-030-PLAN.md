# Sprint 030 — Checkpoint Process-Crash Qualification

**Status:** Implementation and hosted verification pending  
**Base:** `sprint-029/checkpoint-recovery-fault-qualification`  
**Dependency PR:** [#71 — Sprint 029](https://github.com/setaintelteam/Agence-by-SETA/pull/71)  
**Tracking:** [Issue #72](https://github.com/setaintelteam/Agence-by-SETA/issues/72)

## Objective

Exercise actual abrupt child-process termination at two deterministic checkpoint write boundaries. This advances beyond Sprint 029's injected exceptions, where JavaScript cleanup handlers still execute.

## Scenarios

1. **Exit before rename:** child writes a partial temporary checkpoint and exits immediately. Parent verifies the previous destination remains byte-identical and an orphan temporary file may remain because `finally` did not execute.
2. **Exit after rename:** child performs the real same-directory rename and exits immediately before reporting success. Parent verifies the destination contains the complete replacement envelope. This demonstrates an ambiguous caller outcome around commit acknowledgement, not power-loss durability.

## Implementation

- Small child fixture in `tests/fixtures/checkpoint-crash-child.mjs`.
- Parent tests use Node's `spawnSync` with the current Node executable and an isolated temporary directory.
- Parent owns cleanup in `finally`; the child only terminates its own process.
- Known exit codes distinguish the two intentional termination points.
- No external processes, system power controls, production files, or live services are touched.

## Acceptance

- Both child-process scenarios pass in focused tests.
- `npm ci --ignore-scripts --no-audit --no-fund` and `npm run validate:all` pass in hosted CI on the exact final PR head.
- Tests assert the previous file before rename, complete replacement after rename, and the expected orphan temp file before rename.
- No fsync, power-loss, universal atomic replacement, filesystem portability, cross-process locking, backup/restore or SF-001 durability claim.

## Next qualification

After this sprint, design platform-specific filesystem tests and an explicit recovery policy for orphan temporary files and ambiguous post-rename acknowledgement. Keep multi-writer locking and durable database work separate.
