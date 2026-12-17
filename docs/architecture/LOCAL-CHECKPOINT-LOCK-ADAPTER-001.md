# Local Checkpoint Lock Adapter 001

**Status:** Sprint 033 local adapter; test-only, Linux CI qualification  
**Dependency:** Checkpoint Ownership Protocol 001

## Contract

The adapter uses Node.js non-recursive `mkdir(lockDirectory)` as the exclusive acquisition primitive. The lock parent must already exist and be trusted. It does not create parent trees. The successful caller receives a cryptographically random UUID owner token; the token must be kept private and must not be logged.

Owner metadata is written inside the newly created directory using exclusive file creation. If initialization fails after directory creation, the adapter fails closed and deliberately leaves the directory in place. Subsequent attempts report HELD with MISSING/INVALID/UNREADABLE metadata; no automatic repair or deletion occurs.

## API

- `acquireLocalCheckpointLock(path)`: returns acquired owner token and metadata, or HELD status and any safely parsed owner metadata.
- `inspectLocalCheckpointLock(path)`: read-only status and owner metadata inspection.
- `releaseLocalCheckpointLock(path, token)`: validates the owner token, unlinks only `owner.json`, and calls non-recursive `rmdir`. Unknown files prevent directory removal and are preserved.

## Crash behavior

A child process that exits while holding a lock leaves the lock directory and owner metadata in place. A later process is denied acquisition. A crash between directory creation and owner metadata write can leave a held directory with missing metadata. Both conditions require manual review; neither is automatically reclaimed.

## Security and scope limits

- Assumes a trusted local parent directory and cooperative processes.
- Owner token is a capability, not a user identity; do not log or expose it.
- PID and hostname are diagnostic only, not proof of liveness.
- No TTL, heartbeat, expiry, PID-based takeover, stale cleanup or recovery command.
- No distributed/multi-host/NFS/SMB semantics or portability claim from a single Linux CI runner.
- No fsync, power-loss durability, directory-entry persistence, checkpoint data durability or SF-001 guarantees.
- No checkpoint writer integration or production use is authorized by this sprint.
- Tests use unique temporary directories and remove only their own test roots.

## Validation

Run `npm run validate:checkpoint-lock-adapter` and `npm run validate:all` on Node.js 22. The hosted workflow proves only behavior exercised by the tests on its runner.
