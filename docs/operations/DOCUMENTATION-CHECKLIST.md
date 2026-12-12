# Agence by SETA — Documentation Completion Checklist

**Document ID:** DOC-CHECKLIST-001  
**Baseline date:** 2026-12-09  
**Owner:** Agence by SETA project workstreams  
**Status:** Active; completion is evidence-driven.

## Status key

- [x] **Present:** a relevant source document or artifact exists in the repository.
- [ ] **Open:** incomplete, needs review, or has no adequate evidence.
- **Acceptance:** the condition required to close the item. Do not mark complete merely because a heading or placeholder exists.

## A. Product and project definition

- [x] Product/repository purpose and distinction from Agence by GPT — `README.md`.
- [x] Project maturity scale and evidence convention — `README.md`.
- [ ] Product requirements document: users, core jobs, non-goals, constraints, measurable outcomes.
- [ ] Glossary and canonical naming/terminology for Agence, SETA, SREEK OS, TRINE, TRIKA, SF-001, ATLAS, and FVGPU-001.
- [ ] Release scope and roadmap with explicit dependencies and decision owners.

**Acceptance:** one approved product brief with measurable outcomes, explicit non-goals, and traceable terminology.

## B. Architecture and system boundaries

- [x] Logical reference architecture — `docs/architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md`.
- [x] Control-plane/data-plane distinction and adapter boundary — reference architecture.
- [x] Make adapter mapping and unresolved numeric mappings — `docs/architecture/MAKE-TASK-ENVELOPE-ADAPTER-MAPPING.md`.
- [ ] Component-level diagrams and sequence diagrams for intake, validation, authorization, dispatch, execution, result, and audit.
- [x] Initial architecture decision register artifact — `docs/architecture/DECISION-REGISTER-001.md` (decisions remain open).
- [ ] Runtime/deployment decision record, including explicit alternatives and selection rationale.
- [ ] Queue, retry, timeout, cancellation, concurrency, and idempotency architecture.
- [ ] Failure-mode and dependency map.

**Acceptance:** architecture is internally consistent; each runtime component has inputs, outputs, trust boundary, failure behavior, and evidence requirements.

## C. Contracts, APIs, and data

- [x] Task Envelope v1 specification — `specs/agence/SETA-TASK-ENVELOPE-001.md`.
- [x] Task Lifecycle v1 specification — `specs/agence/SETA-TASK-LIFECYCLE-001.md`.
- [x] Task Envelope JSON Schema and test fixture — `schemas/task-envelope/` and `examples/task-envelope/`.
- [x] Local validator and lifecycle helper exist — `src/task-envelope/`.
- [ ] OpenAPI/API surface specification for service endpoints and error responses.
- [ ] Versioning, compatibility, deprecation, and migration policy for all public contracts.
- [x] Initial operation/capability registry contract — `docs/governance/OPERATION-AND-CAPABILITY-REGISTRY-001.md` (proposal only; no legacy numeric meanings assigned).
- [x] Draft operation-registry JSON Schema and proposed fixture — `schemas/operation-registry/` and `examples/operation-registry/` (structural checks only; Ajv conformance and negative fixtures open).
- [ ] Approved task-type catalogue and reviewed numeric compatibility mappings.
- [ ] Result/evidence envelope and canonical evidence-reference format.
- [x] Standards-based Draft 2020-12 schema validation script exists — `scripts/validate-task-envelope-schema.mjs`; hosted execution and broader fuzz/property coverage remain open.

**Acceptance:** all externally exchanged records are versioned, schema-validated, documented with examples, and covered by automated compatibility tests.

## D. Identity, authorization, and governance

- [x] Safe execution modes and maturity gates — `docs/governance/SAFE-EXECUTION-AND-MATURITY.md`.
- [x] Explicit distinction between TEST_ONLY, simulation, test, and live posture in current design records.
- [x] Initial identity/authorization trust-model artifact — `docs/governance/IDENTITY-AUTHORIZATION-TRUST-MODEL-001.md` (requirements only; no issuer selected).
- [ ] Identity issuer, principal lifecycle, verification, expiry, and revocation implementation/verification.
- [x] Initial permission/capability contract — `docs/governance/OPERATION-AND-CAPABILITY-REGISTRY-001.md` (proposal only; no grants or numeric scale assigned).
- [ ] Implemented permission/capability evaluation and scope rules.
- [ ] Human approval workflow, approver authority, expiry, and revocation.
- [ ] Threat model, abuse cases, data classification, privacy, and retention policy.
- [ ] Audit event schema, integrity/provenance strategy, and access policy.
- [ ] Incident response and security review checklist.

**Acceptance:** no caller-supplied assertion is treated as verified identity or approval; every privileged operation has a traceable policy decision and audit evidence.

## E. Integrations and provider adapters

- [x] Make mapping design and blockers — architecture mapping document.
- [x] Initial operation/capability registry proposal — legacy Make numeric values remain unresolved.
- [ ] Reviewed and approved Make operation/mode/permission numeric mappings.
- [x] Initial provider adapter contract artifact — `docs/architecture/PROVIDER-ADAPTER-CONTRACT-001.md` (not yet certified).
- [ ] Adapter interface implementation and conformance test suite.
- [ ] Model-provider adapter contract: request/response, tool calls, streaming, usage, timeout, errors, and fallback policy.
- [ ] Tool-provider adapter contract: scopes, permissions, idempotency, rate limits, and side-effect classification.
- [ ] Read-only reference adapter and end-to-end test.
- [ ] Integration inventory showing configured, tested, inactive, and production status separately.

**Acceptance:** every adapter declares supported operations, required capabilities, execution modes, schemas, idempotency, timeout/cancellation, health checks, and errors.

## F. Persistence and arithmetic ledger

- [x] SF-001 ledger and persistence contract exists — `specs/sf-001/`.
- [ ] Data model, consistency guarantees, transaction boundaries, and conflict policy.
- [ ] Retention, backup, restore, export, deletion, and disaster-recovery procedures.
- [x] SF-001 persistence qualification plan — `specs/sf-001/SF-001-PERSISTENCE-QUALIFICATION-PLAN.md`.
- [ ] Qualification suite proving write/read integrity, durability, recovery, concurrency, and auditability.
- [ ] Clear distinction between virtual storage model, local test fixtures, and a verified durable backend.

**Acceptance:** persistence is called durable only after repeatable write/read/recovery tests pass against a named backend.

## G. TRINE, TRIKA, and cross-project specifications

- [x] TRINE language baseline is preserved under `specs/trine/`.
- [x] TRIKA language baseline is preserved under `specs/trika/`.
- [x] Initial Haskell balanced-ternary/TAM package and Cabal test suite exist under `trine/`.
- [ ] GHC/Cabal compile and test evidence.
- [ ] TRINE/TRIKA interoperability and conformance fixtures.
- [ ] Explicit language/toolchain version and license decision (no license is selected on the user's behalf).

**Acceptance:** language claims are tied to executable conformance tests; uncompiled code is clearly marked unverified.

## H. Quality, testing, and release

- [x] Node test command exists in `package.json`.
- [x] 22 local Node tests are recorded in the Sprint 001 execution log.
- [x] GitHub Actions workflow exists under `.github/workflows/`.
- [ ] Confirm GitHub Actions run and preserve run URL/result (workflow now installs pinned Ajv/Ajv Formats and runs schema validation plus Node tests).
- [ ] Add schema-standard conformance and coverage reporting.
- [ ] Add security/dependency scanning and secret scanning review.
- [ ] Define release tags, changelog, rollback, and release sign-off.
- [ ] Define operational SLOs, monitoring, alerting, and support ownership.

**Acceptance:** CI passes from a clean checkout; test commands and environment are reproducible; release evidence is linked to a commit.

## I. Developer and operator documentation

- [ ] Local setup and prerequisites for supported environments.
- [ ] One-command validation/test instructions.
- [ ] Contribution guide, branching, pull-request, and review rules.
- [ ] Configuration and secret-management guide (no secrets in repository).
- [ ] Operator runbooks for failed tasks, stuck tasks, retries, cancellation, and incidents.
- [ ] Troubleshooting guide and known limitations.

**Acceptance:** a new contributor can set up, run tests, make a safe change, and submit a reviewable pull request without undocumented access or assumptions.

## Current baseline summary

| Domain | Baseline |
|---|---|
| Repository purpose and maturity language | Present |
| Core task envelope and lifecycle | Specified; local implementation exists |
| Reference architecture | Draft L2 |
| Safe execution governance | Draft L2 |
| Make mapping | Draft L2; unresolved mappings block scenario patching |
| Identity and approval authority | Not verified; design work open |
| Durable SF-001 persistence | Not verified |
| TRINE Haskell compile | Not verified |
| CI workflow | Present; hosted run evidence pending |
| Production deployment | Not established |

## Change control

Update this checklist in the same pull request as the deliverable it tracks. For every item closed, add the source path and, where applicable, a test/run/commit/evidence link. Keep unresolved decisions visible rather than silently choosing defaults.


## Sprint 002 tracking

- [x] Sprint 002 plan created — `docs/operations/SPRINT-002-PLAN.md`.
- [x] Initial architecture decision register created — decisions remain open.
- [x] Initial identity/authorization trust model created — requirements only.
- [x] Initial provider adapter contract created — implementation and conformance remain open.
- [x] SF-001 persistence qualification plan created — no backend is certified.
- [ ] Sprint 002 acceptance criteria and carryover issues closed with evidence.


## Sprint 002 kickoff additions
- [x] Threat Model 001 document created and indexed (L2 design baseline; verification backlog remains open).
- [ ] Hosted Task Envelope CI passes against the corrected schema.
- [ ] Identity and authorization threat tests implemented and passing.


## Capability evaluation work

- [x] Pure fail-closed capability evaluator and 14 denial/allow test cases committed (`src/authorization/`, `tests/authorization/`).
- [x] Trust-boundary and limitations documented (`docs/governance/CAPABILITY-EVALUATION-REFERENCE-001.md`).
- [ ] Run the committed Node test suite from a clean repository checkout and capture CI evidence. A temporary reconstructed Node 22.16.0 harness passed 14/14 cases; this is not a clean checkout.
- [ ] Add cryptographic evidence verification, policy versioning, approval binding, durable audit, and revocation integration before production use.

- [x] Capability grant Draft 2020-12 schema and non-authoritative fixture committed (`schemas/authorization/capability-grant/` and `examples/authorization/`).
- [x] Registry validator expanded to cover reviewed legacy mapping evidence and capability grant positive/negative cases; full Ajv run remains pending.


## Authorization decision record work

- [x] Draft 1.0.0 decision-record schema and non-authoritative fixture committed (`schemas/authorization/decision-record/` and `examples/authorization/decision-record-test.json`).
- [x] Contract documentation defines exact principal/operation/resource/mode/version/grant/approval/request-digest binding and explicitly states the record is not an execution token.
- [x] Ajv validator extended with 10 positive/negative decision-record cases, including immutable `execution_authorized: false` and live-mode deny-only invariant.
- [ ] Execute the full Ajv suite from a clean checkout and capture a successful hosted CI run.
- [ ] Implement semantic time-window checks, canonical request hashing, cryptographic evidence verification, authoritative grant/approval resolution, revocation, and durable tamper-evident audit before integration.

**Acceptance:** a decision record is accepted only when its digest matches the canonical request, evidence is independently verified, the decision is unexpired and correctly scoped, and the audit record is durably appended. Schema validity alone is insufficient.


## Sprint 003 — larger sprint preparation

- [x] Three-week Sprint 003 plan opened with five parallel workstreams and explicit acceptance gates.
- [x] Sprint 003 execution log opened; preparation is separated from the formal execution window.
- [x] Decision-record semantic validator implemented for canonical JSON SHA-256 digest binding, exact operation/resource/mode scope, timestamp ordering, expiry, and live-mode deny-only checks.
- [x] Fourteen semantic validator tests authored; execution from a clean checkout and hosted CI evidence remain open.
- [x] Aggregate command `npm run validate:all` added for schema validation and the Node test suite.
- [ ] Generate and commit a reproducible package lock; verify clean install.
- [ ] Obtain successful hosted CI evidence for the aggregate suite.

**Boundary:** semantic validation does not authenticate identities, verify signatures, establish grant/approval authority, check authoritative revocation, or provide durable audit. It is not a production authorization boundary.


## Sprint 004 — Book-OS and intelligence fabric

- [x] BOOK-OS-001 architecture documented and indexed.
- [x] Book Runtime Contract 001 documented; implementation remains open.
- [x] Hugging Face Model Catalog Contract 001 documented; discovery adapter remains open.
- [x] Skills Registry Contract 001 documented; ingestion, review tooling and sandbox remain open.
- [x] Arithmetic Verification Contract 001 documented; executable conformance vectors remain open.
- [x] SETA VERA Provenance and Preservation Contract 001 documented; live ledger integration remains open.
- [x] Model Catalog 1.0.0 schema and metadata-only fixture added; live discovery remains open.
- [x] Skill Registry 1.0.0 schema and quarantined fixture added; ingestion and sandbox execution remain open.
- [x] Model/skill Ajv validator added to npm run validate:all; execution evidence remains open.
- [x] Ajv strict-schema blockers in capability-grant, task-envelope and developer-agent role-registry schemas diagnosed and patched; final hosted evidence remains open.
- [x] Authorization timestamp regex escaping defect diagnosed and patched; final hosted test evidence remains open.
- [x] Existing Task Envelope Tests and Registry/Authorization Tests passed on commit 99409166565307b2259c24dcecb033edf296674a (workflow runs 204 and 103).
- [x] Added a dedicated Book-OS aggregate validation workflow; first hosted execution remains unverified.
- [ ] Confirm the new Book-OS workflow validates Book Manifest, Model Catalog and Skill Registry schemas and aggregate tests.
- [x] Book Manifest 1.0.0 JSON Schema and valid fixture added.
- [x] Book Manifest Ajv validator added and included in npm run validate:all.
- [ ] Run Book Manifest validator in a clean checkout and capture output.
- [ ] Add invalid manifest fixtures as standalone files and broader package-level tests.
- [ ] Implement Book Runtime parser/indexer; no execution of book-provided code.
- [ ] Implement arithmetic reference vectors and TRINE/TRIKA conformance tests.
- [ ] Implement read-only Hugging Face catalog discovery; no paid inference.
- [ ] Implement metadata-only skill discovery and quarantine workflow.
- [ ] Define SETA VERA receipt, authority, signature/key custody and revocation contract.
- [ ] Qualify ARK package export, backup, restore and independent verification.
- [ ] Close Sprint 003 carryovers separately: lockfile/clean install, hosted CI evidence, adapter conformance and SF-001 qualification.

**Acceptance:** close only with committed artifacts and reproducible evidence. Documentation presence is not runtime completion.


## Sprint 005 — Arithmetic books and research automation

- [x] Arithmetic Book Series 001 defines twelve book IDs, package requirements and evidence classes.
- [x] Book Interchange Protocol 001 specifies PULL/PUSH/SYNC/EXECUTE semantics and trust boundaries.
- [x] Research Simulation Workloads 001 defines bounded workload lifecycle, reproducibility and domain safeguards.
- [x] Sprint 005 plan and execution log opened.
- [ ] Add machine-readable manifests for all twelve books and validate dependency links.
- [ ] Add interchange and workload JSON Schemas with positive/negative fixtures.
- [x] Implement offline read-only package resolver with schema and path-containment checks; bounded scheduler remains open.
- [ ] Add model cards and synthetic-only longevity, cancer and peptide fixtures.
- [x] Hosted CI evidence captured: Book-OS run 49001625567, Task Envelope run 49001625475 (124 tests passed), Registry/Authorization run 49001625607. Separate clean-checkout evidence remains open.

**Acceptance:** architecture documents are not evidence of an operational book runtime, distributed simulation fleet, clinical capability or quantum hardware integration.

- [x] Book interchange request envelope schema 1.0.0 added; validator/fixtures remain open.
- [x] Research simulation workload manifest schema 1.0.0 added; semantic DAG validation/fixtures remain open.
- [x] Twelve-book arithmetic catalogue fixture added; individual book packages/manifests remain open.

- [x] Arithmetic book contract validator added for interchange/workload schema fixtures and catalogue integrity.
- [x] npm run validate:arithmetic-books added to validate:book-os and aggregate validate:all.
- [ ] Execute new validator in CI/clean checkout; no pass claim until observed.
- [ ] Review validator's semantic DAG checks and expand fixtures for malformed graph references and workload boundary cases.

- [x] GitHub Actions Agence Book-OS Validation run 49000564942 passed after fixing the PUSH idempotency requirement and task-DAG cycle test.
- [x] GitHub Actions Task Envelope Tests run 49000565058 passed for the same code commit.
- [ ] Registry and Authorization Tests run 49000564945 was still in progress at last observation.


## Sprint 006 — Arithmetic worksheet and book runtime

- [x] Offline deterministic arithmetic worksheet schema, evaluator, example and authored tests.
- [x] Twelve canonical arithmetic book packages with Book Manifest 1.0.0 and chapter entrypoints.
- [x] Catalogue/package identity, title, version, summary and dependency validation.
- [x] Local book registry with deterministic listing, lookup, search and dependency-cycle rejection.
- [x] Read-only PULL guarded by an explicit policy callback, root containment and byte ceiling.
- [x] Sprint 006 plan, execution log and runtime implementation note indexed.
- [ ] Full hosted npm run validate:all passes on the latest main commit.
- [ ] Canonical package digest and signature verification with trusted key lifecycle.
- [ ] PUSH review queue and SYNC conflict-resolution implementation.
- [ ] Bounded arithmetic task DAG executor, checkpointing and cancellation.
- [ ] Exact decimal and unit-aware worksheet arithmetic.
- [ ] Evidence-grounded longevity, cancer and peptide model cards with synthetic fixtures.

**Acceptance:** local source implementation is not production readiness; record hosted CI evidence and retain unsigned packages as read-only until cryptographic trust and authorization are independently implemented.

- [x] Sprint 006 hosted Agence Book-OS Validation run 49001684386 passed on commit fdea13fa6ee917da14941f5b1d4de66bfd9dd228.
- [x] Sprint 006 hosted Registry and Authorization Tests run 49001684363 passed on the same commit.
- [x] Sprint 006 hosted Task Envelope Tests run 49001684276 passed on the same commit.
- [x] CI path filters include canonical books/** packages.

## Sprint 009 — Deterministic replay and bounded task graphs

- [x] Canonical JSON and SHA-256 digests for worksheet, inputs and replay output.
- [x] Execute real worksheet code and compare expected/actual outputs.
- [x] Explicit REPLAYED_MATCH and REPLAY_MISMATCH outcomes.
- [x] Bounded local task DAG schema, example and validator.
- [x] Deterministic topological scheduling and direct dependency value passing.
- [x] In-memory idempotency and conflict detection.
- [x] Cooperative cancellation with pending task reporting.
- [x] Aggregate CI integration and hosted verification (Book-OS 49005132352; Registry 49005132308; Task Envelope 49005132370).
- [ ] Durable checkpoints and persistent idempotency.
- [ ] Hard execution isolation and preemptive timeouts.
- [ ] Retry policy, queue fairness and tenant isolation.
- [ ] Exact decimal and unit-aware arithmetic.
- [ ] Book signing, PUSH/SYNC and distributed workers.
- [ ] Independent formal verifier and validated research model cards.

## Sprint 010 — Persistent execution and recovery

- [x] Local checkpoint envelope with graph binding, digest validation and bounded file size.
- [x] Atomic same-directory checkpoint replacement and restrictive file permissions.
- [x] Resume completed task records and persistent idempotency after process restart.
- [x] Bounded 1–3 attempt retries for explicitly allowlisted transient adapter errors only.
- [x] Persistence, integrity, graph mismatch and retry tests added.
- [ ] Hosted targeted and aggregate CI verification for the exact Sprint 010 commit.
- [ ] Cross-process locking, backup/restore, fsync and platform-specific crash qualification.
- [ ] Durable database qualification; local JSON checkpoints are not an SF-001 durable backend.
- [ ] Hard execution isolation, preemptive timeout, remote workers, queue fairness and tenant isolation.

**Acceptance:** checkpoint/recovery is a local single-writer test capability only until crash, concurrency, backup and platform qualification passes.


## Sprint 011 — Artifact Intelligence and Reconstruction

- [x] SAI-001 package index and evidence-first scope documented.
- [x] SAI-ARCH-001 architecture defines intake, observation, hypothesis testing, inscription gate, reconstruction modes and validation.
- [x] SAI-BOOKS-001 registers twelve arithmetic/vitalistics artifact books.
- [x] SAI-CASE-0001 records the submitted burned-wood photograph without claiming an inscription or translation.
- [x] Artifact observation JSON Schema 1.0.0 added.
- [x] Add a valid observation fixture, dedicated schema validator and positive/negative tests.
- [x] Integrate artifact observation validation into `npm run validate:book-os` and `npm run validate:all` through the existing aggregate script.
- [ ] Implement immutable image intake, digest recording and provenance metadata.
- [ ] Implement reproducible image-quality assessment and region annotation.
- [ ] Build a labeled, rights-cleared benchmark covering natural patterns, tool marks, known inscriptions and deceptive lookalikes.
- [ ] Implement baseline geometry/texture measurements and report false inscription rate.
- [ ] Add reconstruction masks distinguishing original, transformed, interpolated and generated pixels.
- [ ] Independent review of any candidate reading; no automatic authentication or translation.
- [ ] Create the twelve book manifests and initial chapter manuscripts; catalogue presence is not manuscript completion.

**Acceptance:** do not claim an operational artifact-reading or reconstruction engine until the validators, image pipeline, benchmark, calibration, independent review and reproducible CI evidence exist. Current deliverables are L1/L2 documentation and a preliminary case record only.


## Sprint 012 — SETA Vitalistics Perception Engine

- [x] SVPE-001 research programme and scope documented.
- [x] Human-inspired perception architecture documented, including multi-scale processing, grouping, predictive hypotheses, attention, memory, decision and abstention.
- [x] Vitalistics arithmetic book documents geometry, ratios, contrast, signal/noise, symmetry, evidence dependence and uncertainty.
- [x] Human-inspired learning protocol defines curriculum, curated labels, hard negatives, review and benchmark metrics.
- [x] Research reference register added with explicit limits on scientific interpretation.
- [x] Artifact arithmetic book catalogue extended with perception and learning volumes.
- [ ] Implement an offline multi-scale image-analysis prototype with deterministic tests.
- [ ] Add image-quality gate and coordinate-preserving region annotation.
- [ ] Add natural-pattern and non-linguistic hard-negative benchmark with documented data rights.
- [ ] Measure false-positive inscription rate, calibration and abstention coverage on protected test data.
- [ ] Add reviewer feedback and provenance-aware retrieval without training on unverified model outputs.
- [ ] Validate with independent human observers and domain experts under a controlled protocol.
- [ ] Integrate all tests into CI and record actual passing workflow evidence.

**Maturity:** SVPE remains L2 documentation/architecture. No human-brain simulation, production visual cognition system or validated inscription-reading capability is claimed.


## Sprint 013 — Visual Thinking Laboratory

- [x] Dependency-free grayscale JSON intake and strict pixel-buffer validation implemented.
- [x] Deterministic multi-scale image pyramid and 16-bin intensity summaries implemented.
- [x] Sobel gradient magnitude, edge density and orientation histogram implemented.
- [x] Row/column contrast projections and spacing descriptors implemented.
- [x] Low-resolution, low-contrast and high-edge-density quality flags implemented.
- [x] Explicit INDETERMINATE / NOT_CALIBRATED interpretation gate implemented.
- [x] Node built-in tests added for determinism, repeated-band non-interpretation, quality flags, malformed input and scale/confidence boundaries.
- [x] SVPE prototype test command integrated into Book-OS aggregate validation.
- [ ] Execute tests in hosted CI and capture passing run evidence.
- [ ] Add tested JPEG/PNG decoder adapter and immutable original-image digest/provenance intake.
- [ ] Add multi-region annotations and coordinate transforms.
- [ ] Implement line/groove segmentation and connected component analysis with hard-negative fixtures.
- [ ] Build a rights-cleared benchmark of natural patterns, tool marks, known inscriptions and deceptive lookalikes.
- [ ] Evaluate false-positive inscription rate, calibration, abstention coverage and domain shift.
- [ ] Add independent observer review and reproducible reconstruction masks.

**Current maturity:** executable baseline committed to sprint branch; runtime tests authored but not yet observed running in hosted CI. This baseline measures grayscale image structure only. It does not decode JPEG/PNG, identify materials, recognize scripts, interpret meaning, reconstruct 3-D geometry or simulate a human brain.


## Sprint 014 — Real Image Intake

- [x] Add dependency-free PNG decoder using Node built-in zlib.
- [x] Support non-interlaced 8-bit grayscale, RGB, grayscale-alpha and RGBA PNGs.
- [x] Implement PNG None, Sub, Up, Average and Paeth scanline filters.
- [x] Verify PNG chunk CRCs and reject unsupported critical/transparent-key formats.
- [x] Add bounded 12-megapixel intake and decompressed scanline checks.
- [x] Convert supported input to grayscale with documented luminance weights and white alpha compositing.
- [x] Hash and record original PNG bytes with SHA-256, byte length and decoder version.
- [x] Add file-based artifact analysis CLI and connect decoded pixels to multi-scale feature analysis.
- [x] Add PNG decoder tests for grayscale, RGB, filtering, CRC, unsupported formats and bounds.
- [x] Include PNG tests in `npm run validate:svpe` and Book-OS aggregate validation.
- [x] Run hosted CI: 177 tests passed, 0 failed on the updated PNG intake commit (workflow runs 444 and 343).
- [ ] Add JPEG, HEIC and EXIF-orientation support through separately tested adapters.
- [ ] Add ICC/gamma-aware color conversion and perceptual blur/glare quality estimates.
- [ ] Add source case manifest, region coordinates and transform provenance.
- [ ] Add groove/line segmentation and multi-view consistency tests.
- [ ] Evaluate on a rights-cleared natural-pattern versus inscription benchmark.

**Current maturity:** PNG intake and analysis CLI are implemented in the sprint branch; runtime/CI verification remains pending. Only the documented PNG subset is supported. This is not general image-format support, material identification, OCR, inscription translation or a human-brain simulation.
