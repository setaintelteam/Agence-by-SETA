# SF-001 — Arithmetic Ledger and Persistence Contract

**Status:** Draft specification (L2). Durable persistence is not yet verified.

## Purpose

SF-001 is the proposed virtual arithmetic database and ledger layer for SETA. It is intended to combine flexible document-style records with reliable key-based retrieval and auditable arithmetic events. This document specifies requirements, not a running database.

## Required record envelope

Every persisted record should carry:
- `record_id`: stable unique identifier;
- `record_type`: namespaced type;
- `schema_version`: immutable schema version;
- `created_at` and `updated_at`: RFC 3339 timestamps;
- `tenant_or_namespace`: explicit isolation boundary;
- `payload`: validated typed content;
- `integrity`: content hash and algorithm identifier;
- `provenance`: originating task/event and actor references;
- `classification`: handling and access classification.

## Ledger invariants

1. Accepted ledger events are append-only; corrections use compensating events.
2. Event identity and idempotency prevent duplicate posting.
3. Arithmetic operations are deterministic and versioned.
4. Every balance or derived value can be reconstructed from its source events.
5. A successful write acknowledgement is not enough; read-after-write and recovery tests are required.
6. Tenant/namespace isolation is enforced on every read and write.
7. Integrity checks detect truncation, mutation, and ordering gaps.
8. Schema migration is explicit, reversible where feasible, and recorded.

## Backend qualification

A candidate backend is not qualified until tests demonstrate:
- create, read, update (where permitted), and delete/retention behavior;
- append-only ledger semantics;
- read-after-write consistency expectations;
- idempotent duplicate handling;
- concurrent writer behavior;
- pagination and deterministic ordering;
- backup and restore;
- corruption detection and recovery;
- access isolation and denied-access tests;
- capacity and failure behavior.

## Virtual versus physical storage

“Virtual database” describes the logical interface and resource model. It does not establish physical storage capacity, durability, geographic redundancy, or hardware allocation. The selected backing store and its operational guarantees must be named and independently verified.

## Current known limitations

- Previous Make Data Store creation was blocked by available storage capacity.
- Existing Make scenarios and adapters do not by themselves prove durable SF-001 persistence.
- No production storage backend is certified by this specification.

## Qualification outcome

Record one of: `NOT_TESTED`, `PASS_LIMITED`, `PASS`, `FAIL`. Include backend/version, test evidence, scope, and limitations. Never use `PASS` without recovery and isolation evidence.
