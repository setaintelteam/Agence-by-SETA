# Agence Architecture Decision Register 001

**Status:** Initial register; decisions remain open unless explicitly marked accepted.  
**Owner:** Agence architecture workstream  
**Review rule:** A decision requires context, alternatives, consequences, and evidence. Availability alone is not a reason to select a platform.

## ADR-001 — Runtime and implementation language
- **Status:** OPEN
- **Context:** Agence needs a maintainable runtime for task validation, orchestration, adapters, and local/offline testing.
- **Options to evaluate:** Node.js/TypeScript; Haskell for selected typed subsystems; a polyglot boundary with explicit contracts.
- **Constraints:** iPad-friendly management, reproducible local tests, no assumed rented VPS, strong typing, clear packaging.
- **Evidence required:** prototype comparison, dependency footprint, testability, deployment portability, contributor workflow.
- **Decision:** None made.

## ADR-002 — Identity issuer and principal model
- **Status:** OPEN
- **Context:** Caller-supplied identity fields do not prove identity, membership, or authority.
- **Options to evaluate:** established OIDC issuer; organization-managed identity service; federated identity with locally verified signed claims.
- **Evidence required:** issuer trust, signature validation, audience/issuer checks, expiry, revocation, account recovery, audit and privacy review.
- **Decision:** None made. Live authorization remains blocked.

## ADR-003 — Durable event store
- **Status:** OPEN
- **Context:** Task lifecycle and SF-001 require reliable history and recovery.
- **Options to evaluate:** relational database; append-only event store; object storage plus transactional metadata; other qualified backend.
- **Evidence required:** atomicity, consistency, durability, concurrent writes, backup/restore, retention, deletion, export, and recovery tests.
- **Decision:** None made. Virtual storage is not treated as durable storage.

## ADR-004 — Queue, retries, and concurrency
- **Status:** OPEN
- **Context:** Task dispatch requires bounded concurrency, retry safety, cancellation, and duplicate protection.
- **Options to evaluate:** database-backed queue; managed queue; workflow orchestrator; in-process bounded queue for local simulation.
- **Evidence required:** at-least-once behavior, idempotency, ordering requirements, dead-letter handling, cancellation, backpressure, and recovery tests.
- **Decision:** None made.

## ADR-005 — Adapter registration and capability model
- **Status:** OPEN
- **Context:** Provider integrations must be replaceable and least-privilege.
- **Options to evaluate:** static typed registry; versioned manifest registry; signed remote registry.
- **Evidence required:** schema validation, signature/provenance model, capability allowlists, version compatibility, and revocation behavior.
- **Decision:** None made.

## ADR-006 — Envelope/result signing and provenance
- **Status:** OPEN
- **Context:** Task requests and results need tamper-evident provenance where trust boundaries require it.
- **Options to evaluate:** signed JWT/JWS; detached signatures; signed immutable event batches; trusted platform attestations.
- **Evidence required:** key custody, rotation, revocation, canonicalization, replay protection, verification, and auditability.
- **Decision:** None made.

## ADR-007 — Make integration boundary
- **Status:** GUARDED / NOT READY
- **Context:** Existing Make safety gates consume numeric codes whose mappings and identity evidence are not fully established.
- **Required before changes:** versioned operation/mode/permission registries, trusted identity source, approval semantics, task-specific payload mapping, and test evidence.
- **Decision:** Keep current scenarios inactive; do not patch or activate until prerequisites are accepted.

## Decision change control

When a decision is made, add:
1. Decision owner and date.
2. Selected option and rationale.
3. Alternatives rejected and why.
4. Security, privacy, cost, portability, and operational consequences.
5. Implementation and verification evidence.
6. Revisit triggers.

A decision record is not an implementation claim.
