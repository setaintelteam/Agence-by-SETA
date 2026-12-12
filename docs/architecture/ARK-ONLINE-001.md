# ARK-ONLINE-001 — Online Arithmetic Book Environment

**Status:** L2 architecture specification. No hosted service, persistent database, public API, authentication service, or production deployment is claimed.

## 1. Mission

Create a book-centered knowledge environment in which people can browse, search, calculate, retrieve, contribute, compare, and verify knowledge with short commands or structured selections rather than repeatedly composing long prompts.

Books remain the canonical human-readable knowledge units. The online environment indexes book sections and versioned records, runs registered arithmetic operations, and records provenance. It must also support printable/exportable books and an offline-first workflow.

## 2. Core design

The system has six layers:

1. **Book layer:** volumes, chapters, pages, definitions, equations, procedures, references and revision history.
2. **Registry layer:** stable IDs for books, records, variables, units, equations, operations, sources and users/roles.
3. **Arithmetic layer:** deterministic, versioned calculations with explicit units, assumptions and uncertainty.
4. **Command layer:** short commands, search, saved templates and guided forms.
5. **Exchange layer:** controlled pull/push, import/export, synchronization and conflict resolution.
6. **Governance layer:** identity, permissions, provenance, review, privacy, safety and audit history.

## 3. Books in the first library

| Book ID | Title | Scope |
|---|---|---|
| ARK-BOOK-000 | Constitution and Evidence Rules | Units, evidence, uncertainty, privacy, safety and maturity |
| ARK-BOOK-001 | Universal Arithmetic | Number systems, operations, statistics and validation |
| ARK-BOOK-002 | Human Vitalistics | Human aging, organ function, healthspan and research |
| ARK-BOOK-003 | Canine Vitalistics | Dog behavior, welfare, aging and healthspan |
| ARK-BOOK-004 | Comparative Vitalistics | Cross-species comparison and scaling |
| ARK-BOOK-005 | Living Systems Calculators | Registered calculators and calculation sheets |
| ARK-BOOK-006 | Research and Evidence | Literature, studies, replication and uncertainty |
| ARK-BOOK-007 | Automation and Exchange | Commands, APIs, synchronization and audit |
| ARK-BOOK-008 | Longevity Outcomes | Survival, function, disease, adverse outcomes and follow-up |

Books can reference one another by stable ID. A book may be rendered as Markdown, HTML, PDF or structured records without changing its canonical content.

## 4. Short command language

The initial command vocabulary is intentionally small:

| Command | Purpose | Example |
|---|---|---|
| OPEN | Open a book or chapter | `OPEN ARK-BOOK-003` |
| FIND | Search indexed content | `FIND "mobility baseline"` |
| PULL | Retrieve a record or calculation | `PULL DOG-BASELINE-001` |
| CALC | Run a registered calculation | `CALC DELTA current=8 baseline=10` |
| COMPARE | Compare two versioned records | `COMPARE HUMAN-OBS-12 HUMAN-OBS-18` |
| LINK | Show linked records and sources | `LINK VITAL-CELL-001` |
| VERIFY | Run defined checks | `VERIFY CALC-2026-001` |
| PUSH | Submit a new record or revision | `PUSH observation` |
| REPORT | Produce a scoped summary | `REPORT DOG-BOOK-003 period=30d` |
| EXPORT | Produce a portable book or record package | `EXPORT ARK-BOOK-003 format=md` |

The examples are command shapes, not evidence of a deployed command service.

### 4.1 Minimal-input interaction

The user should not have to type a full record. After a command, the environment should:

1. Resolve the requested book, record or operation.
2. Reuse saved context only when the user has authorized it and the context is current.
3. Show known fields and source provenance.
4. Ask only for required missing fields.
5. Offer defaults only when they are safe, explicit and reversible.
6. Display the calculation or proposed record before committing.
7. Require confirmation for writes or external side effects.

A command can be selected from a palette; parameters can be chosen from lists or entered into a small form. Natural-language requests may be converted into a proposed command, but the parsed command must be shown before a consequential write.

## 5. Arithmetic operation registry

Every operation has an immutable ID and version, input schema, unit rules, algorithm, output schema, test vectors, limitations and evidence requirements.

Initial operations:

- ADD, SUBTRACT, MULTIPLY, DIVIDE
- RATE, ACCUMULATE, TRANSFER, BALANCE
- CONVERT-UNIT, NORMALIZE
- DELTA, COMPARE, TREND
- MEAN, MEDIAN, VARIANCE, STANDARD-DEVIATION
- PROBABILITY, BAYES-UPDATE
- SURVIVAL-STEP, COMPETING-RISK
- UNCERTAINTY-PROPAGATE
- VERIFY-DIMENSIONS, VERIFY-CONSERVATION
- SENSITIVITY, SCENARIO, REPORT

No operation may silently mix incompatible units, replace unknown with zero, discard uncertainty, or turn a correlation into a causal claim.

## 6. Pull and push contracts

### PULL

A pull is read-only by default. It returns:
- exact book/record ID and version;
- content and structured fields;
- source references and evidence grade;
- timestamp and freshness;
- access scope;
- limitations and unresolved conflicts.

### PUSH

A push creates a draft or proposed version first. A committed write must:
- identify the author or authorized service;
- validate against the record schema;
- preserve the previous version;
- record the reason for change;
- record source and evidence provenance;
- pass permission and privacy checks;
- be idempotent or reject duplicate IDs;
- create an append-only audit event.

No public write endpoint is implied by this specification.

## 7. Proposed API surface

Versioned REST-style contract; routes are proposed, not deployed:

- `GET /v1/books`
- `GET /v1/books/{book_id}`
- `GET /v1/books/{book_id}/sections/{section_id}`
- `GET /v1/records/{record_id}`
- `POST /v1/search`
- `POST /v1/operations/{operation_id}/run`
- `POST /v1/records/drafts`
- `POST /v1/records/{record_id}/versions`
- `GET /v1/records/{record_id}/history`
- `POST /v1/verify`
- `POST /v1/exports`

All endpoints require authentication and authorization in a real deployment. Read and write permissions are separate. Rate limits, payload limits, idempotency keys, audit logs, and version checks are required.

## 8. Storage and synchronization

The logical data model separates:
- immutable book revisions;
- structured records;
- source and citation records;
- calculation inputs and outputs;
- user/role/permission records;
- audit events;
- search indexes;
- synchronization checkpoints.

Offline-first clients may keep an encrypted local working copy. Sync must detect conflicts rather than silently overwrite them. A conflict is preserved as a conflict record until reviewed. A cache is not the authoritative database.

The first implementation should use a replaceable storage adapter. No vendor, database, hosting provider, or paid infrastructure is selected by this specification.

## 9. Trust, safety and privacy

- Human health records and animal records require separate access scopes.
- Minimize personally identifying and precise location data.
- Do not expose a dog's private household routine or a person's health data publicly.
- Animal observations are not diagnoses; persistent concerning changes require appropriate veterinary review.
- Human health calculations are educational/research support, not diagnosis or treatment.
- No intervention, medication, peptide administration, device actuation or external purchase may be initiated by a book command.
- Write operations require explicit authorization and a reviewable preview.
- Model-generated interpretations remain hypotheses until independently verified.
- AI agents may propose records and calculations; they may not silently approve their own high-impact outputs.

## 10. Maturity and acceptance gates

| Level | Acceptance |
|---|---|
| L1 | Requirements and command grammar documented |
| L2 | Schemas, API and permission contracts reviewed |
| L3 | Local deterministic command parser and arithmetic engine implemented |
| L4 | Unit, schema, security and regression tests pass |
| L5 | Storage, identity, search and synchronization integrated and independently verified |
| L6 | Deployed, monitored, recoverable and supported |

Current status: **L2 specification draft**. A hosted online environment, persistent backend, live multi-model connection and production pull/push are not established.

## 11. First release scope

The first safe release should provide:
1. Read-only book catalogue and search.
2. Deterministic arithmetic operations on explicitly supplied values.
3. Local book export.
4. Draft-only push with schema validation.
5. Audit-friendly version history.
6. Human approval before any persistent or externally visible write.

Live health data, live animal telemetry, clinical decisions, intervention recommendations and automated experimental workflows are excluded from the initial release.

## 12. Open questions for engineering

- Select a replaceable database only after persistence requirements and cost are reviewed.
- Decide whether the first UI is a simple web interface, a command palette, or both.
- Define identity provider and role model.
- Define signed provenance and source snapshot strategy.
- Define conflict resolution and backup/restore tests.
- Establish a public/private book publishing policy.


## 13. Offline synchronization and immutable revision contract — Sprint continuation

This section narrows the synchronization requirements into testable rules. It is a specification, not an implemented sync service.

### 13.1 Identity and revision keys

Every synchronizable object MUST carry:
- stable `record_id` and `book_id`;
- positive integer `version` within that record's revision lineage;
- immutable `parent_record_id` or explicit null for the first revision;
- `created_at` and `updated_at` timestamps in RFC 3339 date-time form;
- `content_digest` over a documented canonical serialization;
- `schema_version`, `author_ref`, and provenance;
- an idempotency key scoped to the submitting principal and operation.

The digest algorithm and canonicalization profile must be fixed by a future versioned contract before any digest is treated as a signature or proof of authorship. A digest detects content changes; it does not establish identity, authorization, truth, or rights.

### 13.2 Pull semantics

1. PULL is read-only and returns the exact revision requested, not an implicitly upgraded "latest" revision.
2. A separate explicit latest-version lookup may return the current head plus the revision identifier used to resolve it.
3. Every response includes record ID, version, schema version, digest, status, provenance, access classification, and retrieval timestamp.
4. A missing or inaccessible record is distinguishable from an empty record; the interface must not leak restricted record existence to unauthorized callers.
5. A stale offline cache is labeled stale and includes its last verified synchronization checkpoint.

### 13.3 Draft-only push and idempotency

1. PUSH creates a local or server-side draft proposal; it never commits directly to an accepted/public revision.
2. The request includes an expected parent revision and idempotency key.
3. Repeating the same key with the same canonical request returns the original proposal result.
4. Reusing a key with different content is rejected as an idempotency conflict.
5. A write proposal records author/principal, requested scope, schema validation result, source references, content digest, timestamp and review status.
6. Promotion from draft to reviewed/accepted requires an independent authorized reviewer and an auditable decision record. The proposer cannot approve their own proposal.
7. Until authenticated identity, persistent storage, append-only history, authorization checks and human approval are implemented and qualified, PUSH remains an uncommitted local draft only.

### 13.4 Conflict detection and resolution

A sync client MUST NOT use last-write-wins for canonical book content. If the server head differs from the proposal's expected parent revision:
- preserve both the current head and incoming proposal;
- create a conflict record with both revision identifiers and digests;
- do not silently overwrite, merge, or discard either side;
- require a reviewer to choose an explicit resolution strategy;
- record the resolution as a new revision with links to both inputs and the reviewer decision.

Automatic field-level merge may be considered only for fields explicitly declared merge-safe by schema. Narrative text, evidence conclusions, access policy, provenance and approval decisions are never silently auto-merged.

### 13.5 Offline queue and replay

An offline client queue stores operation ID, principal reference, object ID, expected parent version, schema version, idempotency key, payload digest, creation time and local status. Replay is ordered per object, bounded, and retry-safe. The queue must distinguish pending, sent, acknowledged, rejected, conflicted and unknown-outcome states. A timeout is an unknown outcome, not proof that the server did not commit; clients must query by idempotency key before retrying a write.

### 13.6 Backup and restore acceptance

A future persistence adapter must pass, at minimum:
- export/import round-trip with record counts and digest equality;
- restore into an isolated empty target;
- verification that revision parents and audit references remain resolvable;
- interrupted backup and interrupted restore tests;
- duplicate replay and idempotency tests;
- conflict preservation and reviewer-resolution tests;
- authorization denial tests for restricted records;
- point-in-time recovery evidence with a stated recovery-point and recovery-time objective.

An in-memory index, local file cache or Git commit alone is not described as a qualified SF-001 durable database.

### 13.7 Acceptance matrix

| ID | Requirement | Minimum evidence |
|---|---|---|
| SYNC-01 | Exact-version pull | Test proves requested revision is returned unchanged |
| SYNC-02 | Stale cache labeling | Test proves stale state and checkpoint are visible |
| SYNC-03 | Idempotent draft push | Same key/request yields one proposal |
| SYNC-04 | Key misuse rejection | Same key/different payload is rejected |
| SYNC-05 | Optimistic concurrency | Parent-version mismatch creates a conflict |
| SYNC-06 | No silent overwrite | Both revisions remain addressable after conflict |
| SYNC-07 | Independent approval | Proposer cannot approve own draft |
| SYNC-08 | Offline replay | Retry after timeout queries idempotency result before resubmission |
| SYNC-09 | Backup/restore | Restored counts, digests, ancestry and audit links verify |
| SYNC-10 | Restricted access | Unauthorized pull reveals no protected content |

**Current maturity:** L2 specification. No synchronization endpoint, persistent queue, backup service, independent reviewer service or production storage integration is claimed.
