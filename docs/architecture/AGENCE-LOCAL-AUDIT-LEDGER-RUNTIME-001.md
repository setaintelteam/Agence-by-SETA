# Local Audit Event Ledger — Runtime Contract 001

**Status:** Implemented local prototype; conformance tests pending hosted CI  
**Data:** Synthetic only  
**Persistence:** Process memory only; not a durable or tamper-proof ledger

## Purpose

Provide a bounded local append interface for the versioned Agence Audit Event 1.0.0 schema. The module is deliberately independent of identity resolution, authorization decisions, task execution, and external storage.

## Implemented behavior

- Validate each event through a caller-supplied schema validator.
- Canonicalize JSON objects by sorted property names while preserving array order.
- Recompute SHA-256 over `event_payload` and reject a digest mismatch.
- Enforce monotonically increasing ledger sequence and per-project/task aggregate version.
- Treat an identical event-ID replay as idempotent; reject reuse of the ID with changed content.
- Reject secret-like payload property names rather than silently persisting them.
- Bound payload nesting, individual strings, serialized payload bytes, and total in-memory event count.
- Return defensive copies so consumers cannot mutate stored history through returned objects.

## Explicit non-goals and limitations

- No disk, database, SF-001, replication, multi-process coordination, transaction isolation, or crash durability.
- No signatures, trusted timestamps, author identity, non-repudiation, or proof of source truth.
- No cryptographic hash chain; a digest only detects accidental or deliberate payload mismatch when the expected digest is independently trusted.
- No authorization or dispatch. The ledger cannot grant permission to execute tasks or tools.
- No automatic redaction. Secret-like keys are rejected; callers remain responsible for minimizing and classifying payload content.
- The ledger is an in-memory test/prototype component and must not be used as an audit archive.

## Acceptance

The focused test suite exercises canonicalization, event ordering, idempotent replay, changed-payload ID conflicts, aggregate version conflicts, digest mismatch, sensitive-key rejection, payload bounds, capacity limits, and defensive-copy behavior. A passing GitHub Actions run on the exact implementation commit is required before labeling this prototype tested.
