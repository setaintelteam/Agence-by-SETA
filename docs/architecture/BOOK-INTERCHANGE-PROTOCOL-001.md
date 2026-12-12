# Book Interchange Protocol 001

**Status:** L1 requirements / L2 interface proposal  
**Version:** 0.1.0-draft

## Purpose

Define safe, versioned exchange between arithmetic books, Agence services, datasets and authorized readers. The protocol is transport-neutral. A local file index, repository API or future service may implement it; no live service is implied.

## Operations

| Operation | Meaning | Required behavior |
|---|---|---|
| PULL | Read records | Enforce caller scope, filters, pagination and provenance |
| PUSH | Submit records | Validate and place submissions in pending review |
| SYNC | Reconcile versions | Detect conflicts, incompatibility, tombstones and stale cursors |
| EXECUTE | Invoke operation | Validate permission, schema, quota and resource budget |

## Common request

Every request contains protocol version, unique request ID, operation, authenticated principal reference, target book ID, resolved or requested book version, requested capability, schema-conforming payload, timestamp and idempotency key for writes or execution. The trusted host supplies identity and authorization; payload fields cannot authenticate a caller.

## Common response

Every response contains protocol version, request ID, status (accepted, completed, pending_review, rejected, conflict, partial or failed), result reference where applicable, resolved book ID/version, provenance references, timestamp and structured error code/message where applicable.

## PULL

Support exact record IDs and indexed queries with explicit page size and cursor. Enforce maximum page size, query complexity, permissions and data classification. Preserve evidence labels and provenance. Missing data is not a verified negative finding.

## PUSH

PUSH is an intake operation. Validate schema, size, provenance and data classification. Assign a review state and receipt ID. Never overwrite an immutable published record. Intake acceptance is not scientific validation or publication.

## SYNC

Compare immutable package versions and dependencies. Report compatible updates, incompatible major versions, conflicting edits, missing dependencies, corrections/tombstones and stale cursors. No silent last-write-wins for scientific or provenance records. Conflict resolution creates a new attributed version.

## EXECUTE

Invoke only operations registered by the trusted runtime. Validate caller capability, policy decision, operation/input schema, task limits, resource budget, dependency pins, cancellation and side-effect classification. Arbitrary code, model-generated commands, chapter text and unreviewed skill instructions are not executable authority. External side effects require separate approval.

## Privacy and reliability

Books declare public, internal, confidential or restricted data classes. Enforce access at record and field level. Personal health data and private reader profiles do not enter public books. Write/execute operations use idempotency keys, bounded retries, timeouts, cancellation, quotas, backpressure and dead-letter handling. A timeout does not prove a write failed; clients query by request or idempotency ID.

## Audit

Record principal, capability, policy decision, operation, input/output digests, book/runtime versions, dataset/model revisions, timestamps and approval reference. Do not copy sensitive payloads into general logs.

## Acceptance tests

Unauthorized PULL is denied; PUSH enters pending review; duplicate idempotency keys do not duplicate writes; SYNC reports conflicts; EXECUTE rejects unknown operations and excessive resource requests; caller identity cannot be forged in payload; restricted records do not leak through search; completed operations have provenance and audit references.

**Current status:** protocol proposal only; no deployed API or runtime is claimed.
