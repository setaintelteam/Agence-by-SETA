# SF-001 Evidence and Event Contract 001

Version: 1.0.0  
Status: event envelope and validator slice; not durable distributed storage.

## Event requirements

Every runtime event has a registered event type and a non-empty task identifier. Records are bounded by depth, array size, string length, and total encoded size. Credential-bearing fields are rejected before reaching the configured append function.

## Persistence requirements for a future SF-001 backend

- Atomic idempotency claims across all writers.
- Monotonic sequence assignment and append ordering.
- Integrity verification and explicit corruption handling.
- Crash consistency and restart qualification.
- Retention, backup, restore, and operator audit.
- Defined replication and conflict semantics before multi-host use.

The current file-backed ledger is single-host local development/test storage. The event validator and adapter boundary do not confer replication, tamper-proof guarantees, or production durability.
