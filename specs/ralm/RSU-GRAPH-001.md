# RSU-GRAPH-001 — Bounded Semantic Graph Store

**Version:** 0.1.0-draft. **Maturity:** L3 in-memory reference implementation added; tests pending.

## Data model

RSU records are keyed by `rsu_id`, with exact scope key `scope_type:scope_id`. Relation RSUs create typed edges using subject, predicate and object references.

## Operations

- insert: schema-validator callback, canonical serialization, byte quota, duplicate-ID rejection and relation endpoint checks;
- get/list: exact-scope retrieval, optional kind filter and bounded result limit;
- related: incoming, outgoing or bidirectional edge lookup;
- delete: scope-checked removal and incident-edge cleanup;
- digest: SHA-256 over deterministic key-sorted canonical JSON.

## Isolation and integrity

Records in other scopes are not returned. Relation endpoints must exist in the same scope. Returned records are defensive copies. Record and byte limits are enforced. Canonicalization rejects non-JSON values and non-finite numbers. Duplicate identifiers are rejected.

## Limitations

In-memory only; no restart durability, distributed consensus, encryption at rest, caller authentication, retention scheduler, or database-grade transactions. Production persistence requires a separately reviewed adapter with access control, audit and deletion guarantees.

## Acceptance

Canonical digest independent of object insertion order; exact-scope retrieval; relation endpoint validation; duplicate/quota rejection; defensive-copy behavior; traversal; scoped deletion and incident-edge cleanup.
