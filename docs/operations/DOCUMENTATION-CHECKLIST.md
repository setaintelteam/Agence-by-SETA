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


## J. SAIDR-001 and SADS-001 — animal intelligence research and defensive support

- [x] SAIDR-001 research scope, operating model, non-goals, subsystem register, evidence rules, and acceptance criteria documented — `specs/sreek-forces/SAIDR-001.md`.
- [x] SADS-001 defensive support architecture, alert contract, hardware boundaries, failure modes, privacy, and acceptance criteria documented — `specs/sreek-forces/SADS-001.md`.
- [x] Animal welfare and voluntary participation policy drafted — `docs/governance/SAIDR-WELFARE-PROTOCOL-001.md`.
- [x] SETA/Agence/ATLAS/SF-001 integration boundaries and proposed data envelopes documented — `docs/architecture/SAIDR-SADS-INTEGRATION-001.md`.
- [x] Documentation-first R&D roadmap and gated release sequence documented — `docs/operations/SAIDR-SADS-R&D-ROADMAP-001.md`.
- [x] Requirements traceability matrix drafted with unique IDs, source sections, verification methods, evidence, and independent-review questions — `docs/governance/SAIDR-SADS-REQUIREMENTS-TRACEABILITY-001.md`.
- [ ] Independent veterinary/qualified behavior review of welfare and wearable requirements.
- [x] Five versioned JSON Schemas authored for animal profile, research session, observation, welfare event, and defensive alert — `schemas/saidr/` and `schemas/sads/`.
- [x] Five positive and five negative synthetic fixtures authored — `examples/saidrsads/`; no real animal or location data.
- [x] Dedicated Ajv Draft 2020-12 validation script added — `scripts/validate-saidr-sads-schemas.mjs`; available as `npm run validate:saidrsads` and included in `npm run validate:all`.
- [x] Dedicated validator executed successfully in GitHub Actions on commit `57de0cbf3afb47caead11e2f9226a9c0892913b0`: all five schemas and ten synthetic fixture checks passed.
- [x] Initial process-local synthetic-only recorder and 12 unit tests added — `src/saidr-sads/recorder.mjs`, `tests/saidr-sads/recorder.test.mjs`; all 12 recorder tests passed in GitHub Actions on commit `4cebfe7a141887dc10547f5ec4a6fd558ad9be32`.
- [ ] Complete local review/export UX, persistence policy, and broader deterministic test coverage; current recorder is in-memory only and accepts synthetic fixtures only.
- [ ] Security/privacy review, including location access, retention, and agent scopes.
- [ ] Manufacturer/device evaluation; no purchase or animal-worn test until separately approved.
- [ ] Separate written field-research authorization and applicable ethics/regulatory determination.

**Acceptance:** documentation is reviewed; all data contracts are versioned and tested; welfare and privacy gates are satisfied; software agents remain read-only; physical evaluation is separately authorized. No hardware or field deployment is implied by the checked documentation items.

**Mandatory boundary:** no autonomous animal dispatch, attack/pursuit/confrontation training, aversive stimulation, invasive interface, or unsupported interpretation of animal behavior. A welfare concern blocks testing regardless of technical progress.


## Sprint 004 tracking — SAIDR/SADS software foundation

- [x] Sprint 004 plan and execution log opened — formal window proposed for 2027-01-07 through 2027-01-20.
- [ ] S4-A requirements traceability and welfare review accepted.
- [x] S4-B versioned schemas and synthetic fixtures pass validation — GitHub Actions evidence on commit `57de0cbf3afb47caead11e2f9226a9c0892913b0`.
- [ ] S4-C local software-only observation prototype passes tests.
- [ ] S4-D defensive alert and recovery scenarios pass deterministic tests.
- [ ] S4-E read-only agent permissions and location privacy tests pass.
- [ ] Independent welfare, security, and technical review findings recorded.
- [ ] Sprint review and carryovers documented.

**Boundary:** Sprint 004 is planned, not started. Preparation documents do not count as implementation evidence. No hardware purchase, animal-worn test, field trial, autonomous dispatch, or production integration is authorized.
