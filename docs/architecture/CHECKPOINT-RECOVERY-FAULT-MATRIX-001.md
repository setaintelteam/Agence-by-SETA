# Checkpoint Recovery Fault Matrix 001

**Status:** Qualification inventory; not a durability certification  
**Implementation:** `src/books/task-engine-persistence.mjs`  
**Focused tests:** `tests/task-engine-persistence.test.mjs`  
**Sprint:** 029 — [Issue #70](https://github.com/setaintelteam/Agence-by-SETA/issues/70)

## Current write path

The current implementation serializes a versioned checkpoint envelope, writes it to a uniquely named same-directory temporary path with `writeFileSync` (exclusive create flag and restrictive mode), then calls `renameSync` to replace the destination. A `finally` block attempts to remove a remaining temporary path.

The code uses synchronous convenience functions. It does not expose distinct open, write, flush, close, directory-sync, or process-crash injection points. The existence of a payload SHA-256 digest detects content mismatch; it does not establish authenticity, durable media persistence, or tamper-proof storage.

## Fault matrix

| Failure point | Existing / planned evidence | Expected local behavior | Qualification boundary |
|---|---|---|---|
| Temp-file create/open fails before bytes are written | Sprint 029 adds an injected pre-write failure case | Existing destination remains byte-identical; no temp artifact should remain | Injection is at the `writeFileSync` boundary; not an OS permission, disk-full, or filesystem fault test |
| Partial temp-file write | Existing persistence test | Existing destination remains unchanged; cleanup removes the partial temp file | Does not test power loss or kernel/filesystem failure |
| Flush / close failure | Not separately injectable with current `writeFileSync` seam | Unknown beyond the runtime's synchronous call behavior | Requires explicit file-descriptor I/O design and separate injected operations; no fsync claim |
| Rename failure | Existing persistence test | Existing destination remains unchanged; temp artifact is cleaned up | Platform/filesystem-specific replacement behavior still needs qualification |
| Process termination before rename | Not tested | Destination is expected to remain the previous version if rename has not happened; orphan temp file may remain | Requires subprocess kill/crash harness; JS `finally` will not run after abrupt termination |
| Process termination after rename but before success is observed | Not tested | Caller may not know whether replacement occurred | Requires crash/restart and idempotent recovery design |
| Directory metadata sync / power loss | Not implemented or tested | Unknown | No directory fsync or power-loss durability claim |
| Concurrent writers / cross-process access | Not implemented or tested | Last-writer/conflict behavior is not qualified | Local single-writer use only; requires locking/transaction design |
| Backup, restore and corruption recovery | Partial digest and graph checks exist; full procedure unqualified | Invalid digest/graph is rejected on load | No backup service, retention policy, or disaster-recovery certification |

## Current guarantees and limitations

- The implementation writes to a temporary path in the destination directory before attempting replacement.
- Existing tests exercise partial-write and rename failures; Sprint 029 adds a failure injected before the temp write/create call completes.
- Checkpoint payload digests and graph binding provide consistency checks, not identity, signature, authorization, or immutable audit.
- The checkpoint remains local JSON and single-writer. It is not SF-001, a distributed database, or a durable multi-writer ledger.
- No fsync, directory fsync, universal atomic-replace, power-loss, cross-platform, backup/restore, or crash-recovery guarantee is claimed.

## Required next qualification

1. Design an injectable file-descriptor adapter for open/create, write, fsync, close, rename and unlink.
2. Test short writes, write errors, fsync errors, close errors, rename errors, and cleanup errors independently.
3. Use a child process to terminate at controlled points before and after rename; reopen and inspect destination/temp state.
4. Qualify behavior on each supported operating system/filesystem.
5. Add locking or transactional persistence only through a separately reviewed design.
6. Run backup/restore and integrity tests against a named backend before describing any persistence as durable.

All fixtures and tests must remain synthetic and local-only.
