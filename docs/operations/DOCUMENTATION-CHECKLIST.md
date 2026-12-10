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

- [x] Product/repository purpose and distinction from Agence by GPT — README.md.
- [x] Project maturity scale and evidence convention — README.md.
- [ ] Product requirements document: users, core jobs, non-goals, constraints, measurable outcomes.
- [ ] Glossary and canonical naming/terminology for Agence, SETA, SREEK OS, TRINE, TRIKA, SF-001, ATLAS, and FVGPU-001.
- [ ] Release scope and roadmap with explicit dependencies and decision owners.

**Acceptance:** one approved product brief with measurable outcomes, explicit non-goals, and traceable terminology.

## B. Architecture and system boundaries

- [x] Logical reference architecture — docs/architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md.
- [x] Control-plane/data-plane distinction and adapter boundary — reference architecture.
- [x] Make adapter mapping and unresolved numeric mappings — docs/architecture/MAKE-TASK-ENVELOPE-ADAPTER-MAPPING.md.
- [ ] Component-level diagrams and sequence diagrams for intake, validation, authorization, dispatch, execution, result, and audit.
- [x] Initial architecture decision register artifact — docs/architecture/DECISION-REGISTER-001.md (decisions remain open).
- [ ] Runtime/deployment decision record, including explicit alternatives and selection rationale.
- [ ] Queue, retry, timeout, cancellation, concurrency, and idempotency architecture.
- [ ] Failure-mode and dependency map.

**Acceptance:** architecture is internally consistent; each runtime component has inputs, outputs, trust boundary, failure behavior, and evidence requirements.

## C. Contracts, APIs, and data

- [x] Task Envelope v1 specification — specs/agence/SETA-TASK-ENVELOPE-001.md.
- [x] Task Lifecycle v1 specification — specs/agence/SETA-TASK-LIFECYCLE-001.md.
- [x] Task Envelope JSON Schema and test fixture — schemas/task-envelope/ and examples/task-envelope/.
- [x] Local validator and lifecycle helper exist — src/task-envelope/.
- [ ] OpenAPI/API surface specification for service endpoints and error responses.
- [ ] Versioning, compatibility, deprecation, and migration policy for all public contracts.
- [x] Initial operation/capability registry contract — docs/governance/OPERATION-AND-CAPABILITY-REGISTRY-001.md (proposal only; no legacy numeric meanings assigned).
- [x] Draft operation-registry JSON Schema and proposed fixture — schemas/operation-registry/ and examples/operation-registry/ (structural checks only; Ajv conformance and negative fixtures open).
- [ ] Approved task-type catalogue and reviewed numeric compatibility mappings.
- [ ] Result/evidence envelope and canonical evidence-reference format.
- [x] Standards-based Draft 2020-12 schema validation script exists — scripts/validate-task-envelope-schema.mjs; hosted execution and broader fuzz/property coverage remain open.

**Acceptance:** all externally exchanged records are versioned, schema-validated, documented with examples, and covered by automated compatibility tests.

## D. Identity, authorization, and governance

- [x] Safe execution modes and maturity gates — docs/governance/SAFE-EXECUTION-AND-MATURITY.md.
- [x] Explicit distinction between TEST_ONLY, simulation, test, and live posture in current design records.
- [x] Initial identity/authorization trust-model artifact — docs/governance/IDENTITY-AUTHORIZATION-TRUST-MODEL-001.md (requirements only; no issuer selected).
- [ ] Identity issuer, principal lifecycle, verification, expiry, and revocation implementation/verification.
- [x] Initial permission/capability contract — docs/governance/OPERATION-AND-CAPABILITY-REGISTRY-001.md (proposal only; no grants or numeric scale assigned).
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
- [x] Initial provider adapter contract artifact — docs/architecture/PROVIDER-ADAPTER-CONTRACT-001.md (not yet certified).
- [ ] Adapter interface implementation and conformance test suite.
- [ ] Model-provider adapter contract: request/response, tool calls, streaming, usage, timeout, errors, and fallback policy.
- [ ] Tool-provider adapter contract: scopes, permissions, idempotency, rate limits, and side-effect classification.
- [ ] Read-only reference adapter and end-to-end test.
- [ ] Integration inventory showing configured, tested, inactive, and production status separately.

**Acceptance:** every adapter declares supported operations, required capabilities, execution modes, schemas, idempotency, timeout/cancellation, health checks, and errors.

## F. Persistence and arithmetic ledger

- [x] SF-001 ledger and persistence contract exists — specs/sf-001/.
- [ ] Data model, consistency guarantees, transaction boundaries, and conflict policy.
- [ ] Retention, backup, restore, export, deletion, and disaster-recovery procedures.
- [x] SF-001 persistence qualification plan — specs/sf-001/SF-001-PERSISTENCE-QUALIFICATION-PLAN.md.
- [x] Deterministic backup-manifest validator and restore-preflight reference layer — src/sf-001/backup-manifest.mjs; 13 local Node tests passed in an isolated implementation harness, but the committed 14-test suite remains unverified in hosted CI.
- [x] Local filesystem backup reference adapter — src/sf-001/filesystem-backup-adapter.mjs; supports manifest-backed artifact export, independent file enumeration, byte verification, and isolated new-target restore. This is not connected to a live database and is not durability-certified; Build 007 test execution remains pending.
- [ ] Qualification suite proving write/read integrity, durability, recovery, concurrency, and auditability.
- [ ] Clear distinction between virtual storage model, local test fixtures, and a verified durable backend.

**Acceptance:** persistence is called durable only after repeatable write/read/recovery tests pass against a named backend.

## G. TRINE, TRIKA, and cross-project specifications

- [x] TRINE language baseline is preserved under specs/trine/.
- [x] TRIKA language baseline is preserved under specs/trika/.
- [x] Initial Haskell balanced-ternary/TAM package and Cabal test suite exist under trine/.
- [ ] GHC/Cabal compile and test evidence.
- [ ] TRINE/TRIKA interoperability and conformance fixtures.
- [ ] Explicit language/toolchain version and license decision (no license is selected on the user's behalf).

**Acceptance:** language claims are tied to executable conformance tests; uncompiled code is clearly marked unverified.

## H. Quality, testing, and release

- [x] Node test command exists in package.json.
- [x] 22 local Node tests are recorded in the Sprint 001 execution log.
- [x] GitHub Actions workflow exists under .github/workflows/.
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


## SF-001 backup, restore, and recovery journal

- [x] Deterministic backup manifest and artifact checksum validation reference — Build 006.
- [x] Local filesystem backup export, independent inventory verification, and isolated new-target restore reference — Build 007.
- [x] File-backed hash-chained recovery journal and transaction/recovery lifecycle reducer reference — Build 008.
- [ ] Cross-process locking, stale-lock recovery, and race-safe filesystem reservations.
- [ ] Crash-safe journal checkpointing, compaction, and orphan-stage scavenging.
- [ ] Database-native consistent snapshot, atomic transaction coupling, and idempotent replay.
- [ ] Authenticated journal provenance, encryption/key management, and key rotation.
- [ ] Process-kill, host-reboot, disk-full, and concurrent-writer fault drills.
- [ ] Clean-checkout hosted CI evidence and security review.

**Acceptance:** the reference modules pass clean-checkout CI; a named SF-001 storage engine provides consistent snapshots and atomic replay; recovery behavior is fault-tested on supported platforms; integrity and provenance are independently verified. Do not mark production recovery complete based on reference modules alone.

## SF-001 journal concurrency and reconciliation
- [x] Atomic directory-lock reference for independent journal instances — Build 009.
- [x] Bounded lock wait, ownership-checked release, and explicit stale-lock diagnostics — Build 009.
- [x] Verified journal event-count and head-hash checkpoint reconciliation — Build 009.
- [ ] Child-process stress and process-termination fault tests.
- [ ] Filesystem/platform durability qualification and directory metadata sync.
- [ ] Fencing/lease protocol for distributed storage.
- [ ] Authenticated checkpoint signatures and key rotation.
- [ ] TRINE sequence/trit agreement with a concrete SF-001 ledger engine.

**Acceptance:** multi-process tests pass on every supported filesystem; stale-lock recovery is operator-safe; checkpoint values have authenticated origin; database transaction coupling and crash-replay semantics are proven before production claims.
