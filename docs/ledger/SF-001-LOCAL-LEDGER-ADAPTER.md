# SF-001 Local Append-Only JSONL Adapter — Qualification Notes

**Status:** local reference adapter; not a production database.  
**Scope:** one local filesystem and one cooperating Node.js process.

## Implemented behavior

- Ordered JSONL append with per-store-instance write serialization.
- `FileHandle.sync()` after each appended record before the append promise resolves.
- SHA-256 event chain, including sequence, timestamp, idempotency key, previous hash, and record body.
- Full-chain verification before reads and subsequent writes.
- Duplicate idempotency-key rejection within the verified file.
- Restart recovery by constructing a new store instance over the same file.
- Fail-closed behavior for malformed JSON and a truncated final line.

## API

`createAppendOnlyJsonlStore({ filePath, clock? })` returns:

- `append(record, { idempotencyKey })`
- `list()`
- `getById(idempotencyKey)`
- `verifyChain()`

## Integrity and limitations

The hash chain is tamper-evident, not tamper-proof. Anyone able to rewrite the entire file can recompute the chain. No external anchoring, encryption-at-rest, access-control model, backup/restore, retention policy, replication, cross-process locking, or disaster recovery is implemented.

The sync call requests a filesystem flush; it is not a universal guarantee against every storage-device, operating-system, filesystem, or power-loss failure. Concurrent writes are serialized only through one store instance in one Node.js process. Multiple instances or processes sharing one path are not protected by a distributed lock or atomic compare-and-swap.

This adapter is a candidate local audit-store implementation for command intake. It does not authenticate actors, grant approvals, or execute commands. A successful append means only that the local adapter accepted and synchronized the append operation within the stated limits.

## Tests

- `tests/ledger/append-only-jsonl-store.test.mjs`
- `tests/ledger/qualification.test.mjs`

The suite covers ordered append, readback, duplicate rejection, same-instance concurrent appends, record tampering, restart recovery, truncated final line, metadata tampering, and malformed existing records. It does not establish production durability or multi-process safety.
