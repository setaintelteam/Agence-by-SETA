# Sprint 004 — Agence Book-OS and Intelligence Fabric

**Sprint ID:** SPRINT-004  
**Opened:** 2026-12-12 (America/New_York)  
**Execution posture:** documentation-first; local/test-only; no new spending  
**Initial execution block:** six focused hours, divided into six one-hour gates  
**Status:** Active planning and implementation; completion requires evidence.

## Sprint goal

Turn BOOK-OS-001 from an architecture proposal into the first validated, machine-readable book-package contract and a staged implementation backlog for the Agence Book Runtime, arithmetic verification, Hugging Face model catalog, skills registry, secure orchestration and SETA VERA preservation.

Sprint 003 remains a separate authorization-integrity/reproducibility workstream; this sprint does not silently close or replace its carryovers.

## Workstreams and acceptance gates

### S4-A — Book package contract (P0)
Deliver a manifest JSON Schema, sample valid manifest, negative fixtures, package layout, dependency/version rules, locale linkage and digest/signature metadata requirements.

**Acceptance:** valid fixture passes Draft 2020-12 validation; invalid fixtures fail for missing identity/version, invalid dependency, malformed digest metadata and unsafe permission declaration. Schema validity does not establish signature authenticity.

### S4-B — Book Runtime design and minimal parser (P0)
Deliver runtime interface, deterministic package loading/indexing contract, reference resolution, validation errors, execution-plan boundary and test vectors.

**Acceptance:** parser accepts only supported manifest versions; malformed/unknown versions fail closed; package text is data, never executable authority; no arbitrary code execution without a sandbox design.

### S4-C — Arithmetic verification (P0)
Deliver arithmetic operation registry, canonical numeric representation requirements, invariant/test-vector format, TRINE/TRIKA interoperability plan and comparison against conventional reference arithmetic.

**Acceptance:** arithmetic results are deterministic and testable; balanced ternary or arithmetic is not represented as cryptographic security.

### S4-D — Hugging Face model catalog (P1)
Deliver normalized model record schema and read-only discovery adapter contract; immutable revision, license, modality, task, source, runtime mode, evaluation and availability fields.

**Acceptance:** distinguish Hub metadata, hosted inference, dedicated endpoints and local execution; no model is approved solely by popularity or model-card text; no secrets or paid inference calls.

### S4-E — Universal skills registry (P1)
Deliver skill manifest, source/provenance, license review, permission request, risk tier, sandbox profile, test status and deprecation lifecycle.

**Acceptance:** skills are untrusted until reviewed; declared permissions are not self-granting; no skill execution without runtime-enforced least privilege and resource/egress limits.

### S4-F — Security, governance and recovery (P0)
Deliver threat-model update, trust-boundary diagram, signing/key-custody decision backlog, authorization boundary, audit-event requirements, revocation, backup/restore and incident runbooks.

**Acceptance:** separate integrity, authenticity, confidentiality and availability controls; use established cryptography; no "unhackable" guarantee; production gates remain closed pending independent review.

### S4-G — SETA VERA and ARK preservation (P1)
Deliver provenance receipt schema/interface proposal, preservation package format, key/authority questions, retention/revocation semantics and recovery test protocol.

**Acceptance:** a Git commit or hash is not misrepresented as a SETA VERA transaction; no ledger integration or physical artifact is claimed until implemented and verified.

### S4-H — Traceability, CI and operations (P1)
Deliver book-to-requirement matrix, L0-L6 evidence ledger, clean-install/test plan, CI gates, operator runbook and carryover register from Sprint 003.

**Acceptance:** each capability has owner/workstream, source path, dependencies, risk, maturity and next evidence; CI success is claimed only from observed run evidence.

## Six-hour initial execution block

| Hour | Focus | Exit evidence |
|---|---|---|
| 1 | Reconcile requirements and book taxonomy | Gap register and book-series dependency map |
| 2 | Define book manifest and package schema | Schema plus valid/invalid fixtures |
| 3 | Define runtime and arithmetic contracts | Runtime interface and arithmetic test-vector format |
| 4 | Define model and skill manifests | Hugging Face and skill registry schemas/contracts |
| 5 | Define security and SETA VERA boundaries | Threat/control matrix and provenance interface |
| 6 | Integrate docs, validate, record carryovers | Updated index/checklist/log and test evidence |

This is a work plan, not a claim that a background process is running.

## Auto-continue sequence

Continue in order through safe documentation and test-only tasks:
1. Finish package/schema and fixtures.
2. Add validators and tests using existing dependencies.
3. Add local Book Runtime parser/indexer in Node.js after contracts stabilize.
4. Add read-only Hugging Face discovery; do not invoke paid inference.
5. Add skill registry ingestion in metadata-only mode.
6. Add sandbox design and adversarial tests before executable skills.
7. Add SETA VERA integration only after authority, signature, key custody and receipt semantics are specified.
8. Run clean-install validation and hosted CI; record exact evidence.
9. Update checklist and carry unresolved tasks into Sprint 005.

Stop for explicit approval before new spending, production deployment, external write actions, credential creation, paid endpoints, destructive operations or physical-world actions. Continuation between sessions requires the user to return or an explicitly configured automation; no background execution is implied.

## Explicit exclusions

- No claim that Agence is unhackable or that all models/skills have been integrated.
- No model weights copied into the repository.
- No secrets, private data or credentials committed.
- No paid model calls, new subscriptions, rented servers or infrastructure purchases.
- No production activation or unsandboxed skill execution.
- No claim that SETA VERA, ARK hardware or durable SF-001 storage is operational without evidence.
- No change to TRINE/TRIKA semantics or licensing without a reviewed decision.

## Kickoff progress — 2026-12-12

- [x] Gap review completed against the repository checklist and existing architecture.
- [x] Book manifest schema, valid fixture and Ajv validator added.
- [x] Aggregate validation command extended with book-manifest validation.
- [x] Book Runtime Contract 001 added.
- [x] Hugging Face Model Catalog Contract 001 added.
- [x] Skills Registry Contract 001 added.
- [x] Model Catalog 1.0.0 schema and metadata-only fixture added.
- [x] Skill Registry 1.0.0 schema and quarantined fixture added.
- [x] Model/skill Ajv validator included in aggregate validation command.
- [x] Arithmetic Verification Contract 001 added.
- [x] SETA VERA Provenance and Preservation Contract 001 added.
- [x] Two pre-existing Ajv strict-schema compile blockers diagnosed and patched.
- [ ] Verify post-fix GitHub Actions and investigate the moderate npm audit finding.
- [x] Documentation index and completion checklist updated.
- [ ] Execute validator from clean checkout; no pass claim until observed.
- [ ] Add standalone negative fixtures and runtime implementation.

## Kickoff progress — 2026-12-12

- [x] Gap review completed against the repository checklist and existing architecture.
- [x] Book manifest schema, valid fixture and Ajv validator added.
- [x] Aggregate validation command extended with book-manifest validation.
- [x] Book Runtime Contract 001 added.
- [x] Hugging Face Model Catalog Contract 001 added.
- [x] Skills Registry Contract 001 added.
- [x] Documentation index and completion checklist updated.
- [ ] Execute validator from clean checkout; no pass claim until observed.
- [ ] Add standalone negative fixtures and runtime implementation.

## Definition of done

- [ ] Book manifest schema and fixtures committed and validated.
- [ ] Runtime contract and failure semantics reviewed.
- [ ] Arithmetic verification contract and reference vectors documented.
- [ ] Hugging Face model record and read-only discovery contract committed.
- [ ] Skill manifest and trust lifecycle committed.
- [ ] Threat/control matrix and recovery requirements committed.
- [ ] SETA VERA provenance contract committed with integration status pending.
- [ ] Ten-book series and dependency map indexed.
- [ ] Clean-install and test evidence captured; hosted CI run linked if available.
- [ ] Checklist and execution log updated; unresolved items carried forward.

## Related records

- [BOOK-OS-001](../architecture/BOOK-OS-001.md)
- [Documentation checklist](DOCUMENTATION-CHECKLIST.md)
- [Sprint 003 plan](SPRINT-003-PLAN.md)
- [Provider adapter contract](../architecture/PROVIDER-ADAPTER-CONTRACT-001.md)
- [Threat Model 001](../governance/THREAT-MODEL-001.md)
