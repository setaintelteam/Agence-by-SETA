# SF-001 — Local Append-Only Ledger Adapter

## Purpose

This sprint adds a concrete local persistence adapter for the SF-MOD-001 command audit interface. It stores newline-delimited JSON events and links each event to the previous event with a SHA-256 hash.

## API

`createAppendOnlyJsonlStore({ filePath, clock? })` returns:

- `append(record, { idempotencyKey })`: validates input, checks the existing chain, rejects duplicate keys, appends one event, and calls filesystem sync before resolving.
- `list()`: returns a verified ordered event list.
- `getById(idempotencyKey)`: returns one verified event or null.
- `verifyChain()`: reports whether sequence, previous-hash links, and event hashes validate.

The store implements the injected `auditStore.append(record, { idempotencyKey })` contract used by `receiveCommand`.

## Integrity model

Each event includes a monotonic sequence number, recorded timestamp, idempotency key, previous event hash, immutable-by-convention record snapshot, and its own SHA-256 hash. Reads and subsequent appends verify the complete existing chain first. Altered records, broken links, invalid JSON, and incomplete trailing lines fail closed.

## Explicit limitations

- This is local filesystem persistence, not a replicated or distributed database.
- Write serialization and duplicate detection are guaranteed within one store instance in one cooperating Node.js process. Multiple independent processes or hosts sharing the same path are not protected by a cross-process lock or atomic compare-and-swap.
- A hash chain is tamper-evident, not tamper-proof. An actor able to rewrite the entire file can recompute hashes; external anchoring, access controls, backups, and key management are not included.
- Filesystem sync behavior depends on the host filesystem and storage hardware.
- No production SF-001 service, authorization identity provider, retention policy, encryption-at-rest, replication, or disaster recovery is supplied here.

## Safe integration

Pass this store to `receiveCommand` as `auditStore`. The command intake continues to return `RECEIVED_PENDING_APPROVAL` only after a successful append. It does not approve or execute the command.

## Verification

Run `npm test` with Node.js 20 or newer. The test suite uses temporary directories and checks persistence, ordered appends, duplicate rejection, concurrent calls through one instance, and tamper detection.
