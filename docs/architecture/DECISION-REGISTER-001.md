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


## ADR-008 — Virtual/simulated versus physical execution boundary
- **Status:** ACCEPTED AS A GOVERNANCE INVARIANT; implementation enforcement OPEN
- **Context:** SREEK OS, SETA-VH-001, ATLAS, and FVGPU-001 describe virtual resources and simulation workflows. Those descriptions must not be confused with physical compute, hardware access, real-world actuation, or measured performance.
- **Invariant:** Every resource and execution record must carry an explicit execution class (at minimum: `simulation`, `virtual`, or `physical`). A simulation or virtual allocation must never be represented as physical execution. Physical execution claims require independently inspectable device/host evidence and an explicitly authorized integration.
- **Options considered:** implicit inference from device class; caller-supplied free-form labels; required typed execution class with evidence references.
- **Rationale:** Explicit classification is auditable and prevents a virtual resource request from being misreported as a physical resource.
- **Consequences:** Existing contracts and dashboards need a versioned execution-class field; legacy records without it remain unknown rather than being upgraded by assumption. Physical execution remains disabled absent separately reviewed authorization.
- **Evidence required to close implementation:** schema changes, negative tests for class substitution, source-of-truth for physical device evidence, and independent review.
- **Revisit triggers:** new hardware integration, new actuation path, or changes to virtual resource semantics.

## ADR-009 — TRINE/TRIKA interoperability boundary
- **Status:** OPEN
- **Context:** TRINE balanced-ternary arithmetic and TRIKA's Threefold language model are related project specifications, but their exact shared ABI, serialization, and ownership semantics must not be inferred from names alone.
- **Options to evaluate:** shared versioned wire format; TRINE numeric core with explicit TRIKA bindings; independent language runtimes connected only through task-envelope contracts.
- **Evidence required:** canonical language specification paths, executable conformance vectors, numeric overflow/rounding semantics, ownership and isolation rules, and cross-language round-trip tests.
- **Decision:** None made. No compiler ABI or implicit semantic equivalence is assumed.

## ADR-010 — ATLAS scientific-model evidence and execution scope
- **Status:** OPEN
- **Context:** ATLAS is intended to support multiscale biological and environmental simulation. Visual detail, interactive zoom, or plausible animation is not by itself evidence that a model predicts physical biology accurately.
- **Options to evaluate:** visualization-only explorer; deterministic educational models; validated scientific models with provenance and uncertainty; separately gated physical-world interfaces.
- **Evidence required:** canonical specification, domain-specific model inventory, provenance for datasets, validation benchmarks, uncertainty reporting, reproducibility, and independent scientific review.
- **Decision:** None made. Until those gates are met, outputs must be labeled exploratory/simulated and must not be presented as validated biological predictions or physical measurements.

## ADR-011 — SF-001 backend qualification and durability vocabulary
- **Status:** OPEN
- **Context:** The in-memory qualification harness is useful for deterministic contract tests but does not establish persistence, crash recovery, or durability.
- **Options to evaluate:** relational transactional store; append-only log plus metadata store; other backend proposed with a documented failure model.
- **Evidence required:** named backend, transaction isolation, process/host failure tests, restart recovery, concurrent append behavior, backup/restore, retention/deletion, and integrity verification.
- **Decision:** None made. Use the terms `in-memory reference` and `simulated storage` until a named backend completes qualification.

