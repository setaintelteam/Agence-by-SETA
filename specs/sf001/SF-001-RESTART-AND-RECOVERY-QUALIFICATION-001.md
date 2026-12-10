# SF-001 Restart and Recovery Qualification 001

Status: local single-host qualification harness; execution pending.

## Scope
Qualify the existing append-only JSONL ledger for persistence across independent instances and Node.js processes, atomic idempotency claims under a shared local filesystem lock, hash-chain integrity, and read-only interrupted-task assessment.

## Required invariants
- Journal sequence and SHA-256 predecessor chain verify before reads or writes.
- Partial final records and modified records fail closed.
- Concurrent processes cannot both acquire the same idempotency key.
- A repeated claim after process restart remains rejected.
- A stale lock is not silently stolen or deleted.
- Recovery assessment never automatically replays an interrupted task.
- Corruption blocks recovery qualification.

## Limits
This is a local filesystem, single-host coordination prototype. It is not distributed consensus, multi-host locking, tamper-proof storage, backup, disaster recovery, or production database qualification. A SHA-256 chain detects accidental or unsophisticated modification; an attacker with write access can rewrite the journal and recompute hashes.

## Test plan
Run `npm run test:sf001` and `npm run qualify:sf001` on Node.js 20 or newer. The tests include independent-process claim contention, concurrent appends, restart persistence, stale locks, corruption, and manual-only recovery assessment.

## Promotion gate
Do not describe SF-001 as production durable until storage failure modes, filesystem guarantees, backup/restore, key management, multi-host concurrency, operational monitoring, and independent review are qualified.
