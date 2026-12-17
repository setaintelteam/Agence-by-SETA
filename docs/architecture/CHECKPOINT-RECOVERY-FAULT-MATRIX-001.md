# Checkpoint Recovery Fault Matrix 001

**Status:** Local fault-injection and child-process exit inventory; not a durability certification  
**Implementation:** `src/books/task-engine-persistence.mjs`  
**Tests:** `tests/task-engine-persistence.test.mjs` and `tests/fixtures/checkpoint-crash-child.mjs`

## Current write path

The writer serializes a versioned checkpoint envelope, opens a uniquely named same-directory temporary file exclusively with mode `0600`, writes the complete buffer (handling short writes), closes it, then calls `renameSync`. A `finally` block attempts to close an outstanding descriptor and remove a remaining temporary path.

## Fault matrix

| Failure point | Evidence | Expected local behavior | Boundary |
|---|---|---|---|
| Temp create/open exception | Injected `openSync` error | Old destination unchanged; no temp artifact | Does not emulate OS permissions/disk-full |
| Partial write exception | Injected short write then error | Old destination unchanged; cleanup runs | Exception path, not process crash |
| Close exception | Injected close wrapper | Old destination unchanged; cleanup runs | No fsync or durability claim |
| Rename exception | Injected rename error | Old destination unchanged; cleanup runs | Platform semantics not fully qualified |
| Child exits after partial write, before rename | Real child Node process exits with code 73 | Old destination byte-identical; temp file may remain because `finally` does not execute | Abrupt process exit, not kernel crash or power loss |
| Child exits immediately after real rename | Real rename then child exits with code 74 | Destination contains complete replacement; caller may not observe success | Demonstrates ambiguous acknowledgement, not durability |
| Abrupt OS/process kill at arbitrary instruction | Not tested | Unknown beyond the two controlled child exit points | Requires further platform-specific qualification |
| File/directory fsync and power loss | Not implemented/tested | Unknown | No power-loss guarantee |
| Concurrent writers / cross-process locking | Not implemented/tested | Unsupported/unqualified | Local single-writer only |
| Backup/restore and orphan cleanup policy | Not implemented/tested | Manual parent test cleanup only | No operational recovery service |

## Claims supported

- Injected create, partial-write, close and rename failures preserve the prior checkpoint in the tested local runtime.
- Controlled child exit before rename preserves the old destination and can leave an orphan temp file.
- Controlled child exit after rename leaves the complete new destination even though the caller sees a non-zero child exit.
- Digests detect payload mismatch but are not signatures, authentication or immutable audit.

## Explicit non-claims

No fsync, directory fsync, power-loss durability, kernel-crash recovery, universal atomic replacement, filesystem portability, cross-process locking, multi-writer consistency, backup/restore, SF-001 durability or immutable audit guarantee.

## Sprint 031 — report-only temporary-file inventory

- `inspectTaskCheckpointTemps(checkpointPath)` scans only the checkpoint's parent directory.
- It accepts only names matching the exact checkpoint basename, a canonical UUID token and the `.tmp` suffix.
- It uses `lstat` and reports regular files only; symlinks and directories are excluded.
- Results are sorted and include path, byte size, modification time and `writer_liveness: unknown`.
- The function is read-only. It does not remove, rename, truncate or quarantine any file.
- A matching file is a candidate, not proof of abandonment. The writer has no process lock or lease; file age and filename cannot establish that a writer is inactive.

**Cleanup policy:** automatic cleanup is intentionally unavailable. Do not delete a candidate until a separately reviewed ownership/locking protocol can prove no writer is using it and a recovery policy is approved.

## Sprint 032 — fail-closed ownership reference protocol

- Protocol document: `docs/architecture/CHECKPOINT-OWNERSHIP-PROTOCOL-001.md`.
- Owner-record schema is Draft 2020-12; it records a UUID token, PID/hostname for diagnostics, acquisition timestamp and checkpoint-write purpose.
- The pure reference model permits one owner, rejects competing acquisition, and releases only on a matching token.
- Ownership does not expire with time. PID/hostname/timestamp are not liveness proof.
- This is a reference state model only; no filesystem lock or process inspection is implemented.
- No automatic stale-owner takeover or cleanup. A future operator recovery action requires independent process evidence and explicit human approval.

## Sprint 033 — local filesystem ownership adapter

- `src/books/local-checkpoint-lock.mjs` uses non-recursive `mkdir` as the exclusive acquisition primitive and writes a random UUID owner token to `owner.json` after acquisition.
- A pre-existing lock directory always remains held. Missing, malformed or unreadable owner metadata is diagnostic only and never authorizes takeover.
- Release verifies the owner token, unlinks only `owner.json`, and uses non-recursive `rmdir`; unexpected entries are preserved and prevent removal.
- A child-process exit while holding a lock is tested; a subsequent acquisition remains denied.
- Tests use isolated temporary directories. This is Linux CI qualification only, not distributed locking, power-loss durability, or a portability certification.

## Next qualification

1. Define safe orphan-temp discovery and cleanup rules that never delete the active checkpoint or a live writer's temp file.
2. Test platform-specific rename behavior and permissions on supported OS/filesystem combinations.
3. Design concurrency/locking and backup/restore as separate reviewed work.
