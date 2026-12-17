# Checkpoint Recovery Fault Matrix 001

**Status:** Local fault-injection inventory; not a durability certification  
**Implementation:** `src/books/task-engine-persistence.mjs`  
**Focused tests:** `tests/task-engine-persistence.test.mjs`  
**Sprint:** 029 — [Issue #70](https://github.com/setaintelteam/Agence-by-SETA/issues/70)

## Current write path

Sprint 029 ports the explicit file-descriptor seam previously authored in Sprint 015 PR #41 into the Sprint 028 dependency branch. The writer serializes a versioned checkpoint envelope, opens a uniquely named same-directory temporary file exclusively with mode `0600`, writes the complete buffer (handling short writes), closes the descriptor, then calls `renameSync`. A `finally` block attempts to close an outstanding descriptor and remove a remaining temporary path.

The injectable boundary covers `openSync`, `writeSync`, `closeSync`, `renameSync`, `existsSync`, and `unlinkSync`. The test suite exercises create, partial-write, close, rename and simulated interrupted-write failures.

## Fault matrix

| Failure point | Evidence | Expected local behavior | Qualification boundary |
|---|---|---|---|
| Temp-file create/open failure | Injected `openSync` failure | Existing destination remains byte-identical; no temp artifact remains | Does not simulate OS permissions, disk-full or filesystem corruption |
| Partial temp-file write | Injected short write followed by error | Existing destination remains byte-identical; temp artifact is cleaned up | Does not model kernel crash or power loss |
| Close failure | Injected close wrapper closes descriptor then throws | Existing destination remains byte-identical; temp artifact is cleaned up | Does not prove storage flush or durability; no fsync is called |
| Rename failure | Injected `renameSync` failure | Existing destination remains byte-identical; temp artifact is cleaned up | Filesystem/platform replacement behavior still needs separate qualification |
| Interrupted-write simulation | Injected write error before rename | Existing destination remains byte-identical; cleanup runs | This is an exception simulation, not an actual process termination; `finally` executes |
| Abrupt process termination before rename | Not tested | Prior destination is expected to remain if replacement has not occurred; orphan temp file may remain | Requires child-process kill harness; `finally` will not run |
| Abrupt termination after rename before caller observes success | Not tested | Caller may not know whether replacement occurred | Requires restart/recovery and idempotency qualification |
| Directory metadata sync / power loss | Not implemented or tested | Unknown | No file or directory fsync; no power-loss guarantee |
| Concurrent writers / cross-process access | Not implemented or tested | Not supported or qualified | Local single-writer use only |
| Backup, restore and corruption recovery | Digest/graph rejection tests exist; full procedure open | Invalid digest/graph is rejected on load | No backup service, retention policy or disaster-recovery certification |

## Current guarantees and limitations

- The writer uses exclusive temporary-file creation, a complete-buffer write loop, explicit close and same-directory rename.
- Negative tests verify preservation of the previous checkpoint and cleanup for injected create, write, close and rename errors.
- The interrupted-write test is a synchronous exception simulation, not a process-kill or crash test.
- SHA-256 payload/graph digests provide consistency checks, not identity, signature, authorization or immutable audit.
- The checkpoint remains local JSON and single-writer. It is not SF-001, a distributed database or a durable multi-writer ledger.
- No fsync, directory fsync, universal atomic-replace, power-loss, cross-platform, backup/restore, crash-recovery or concurrency guarantee is claimed.

## Required next qualification

1. Add child-process termination at controlled points before and after rename.
2. Qualify behavior on each supported operating system/filesystem.
3. Design locking or transactional persistence separately.
4. Add backup/restore and recovery tests against a named backend before describing persistence as durable.

All fixtures and tests remain synthetic and local-only.
