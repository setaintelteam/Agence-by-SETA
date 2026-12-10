# Sprint 008 — SF-001 Ephemeral Ledger Reference

**Branch:** `sprint-008/sf001-ledger-reference`  
**Purpose:** Build an executable, process-local reference adapter to exercise a narrow subset of the SF-001 authorization ledger contract.  
**Maturity target:** L3 source / test cases; L4 only after tests actually pass in a reproducible environment.

## Scope delivered

- Namespace-scoped append of authorization decision audit events.
- Event ID uniqueness within a namespace.
- Defensive copying so callers cannot mutate stored events through returned objects.
- Correlation-ID filtering and deterministic append-order pagination.
- Explicit receipts that state `durable: false` and `commit_boundary: process-memory`.
- Rejection of records that claim `execution_authorized: true`.

## Explicit limitations

This is an ephemeral reference adapter, not the SF-001 production database or a qualified storage backend. It is process-local and loses all records on process exit. It does not implement idempotency claims, cross-process atomicity, tenant authentication, cryptographic integrity, backup/restore, replication, retention, or production authorization. Namespace isolation is a storage API boundary only; the caller must authenticate and authorize namespace access.

The module intentionally does not claim a durable persistence receipt. A successful append means only that the event was copied into this process's memory.

## Tests

Nine Node.js test cases cover append receipts, namespace-local duplicate detection, namespace separation, read scoping, correlation filtering, pagination, defensive copies, event boundary validation, and cursor/limit validation. These are committed test cases, not a claim that they have passed. Hosted CI is currently blocked by the repository's deleted Actions workflow registration; no job has been created for recent pushes.

## Qualification still required

A real SF-001 backend must separately pass atomic uniqueness under concurrency, append-only immutability, read-after-write, deterministic pagination, cross-tenant denial, restart/failover, backup/restore, corruption/truncation, and failure-injection tests. This in-memory adapter cannot satisfy those production gates.
