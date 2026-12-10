# Documentation Index

This directory contains the operating documentation for Agence by SETA.

## Delivery control
- [Documentation completion checklist](operations/DOCUMENTATION-CHECKLIST.md)
- [Sprint 001 plan](operations/SPRINT-001-PLAN.md)
- [Sprint 001 execution log](operations/SPRINT-001-EXECUTION-LOG.md)
- [Sprint 002 plan](operations/SPRINT-002-PLAN.md)
- [Sprint 002 execution log](operations/SPRINT-002-EXECUTION-LOG.md)

## Architecture
- [Architecture decision register](architecture/DECISION-REGISTER-001.md)
- [Provider adapter contract](architecture/PROVIDER-ADAPTER-CONTRACT-001.md)
- [Agence reference architecture 001](architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md)
- [Make task-envelope adapter mapping](architecture/MAKE-TASK-ENVELOPE-ADAPTER-MAPPING.md)

## Governance
- [Identity and authorization trust model](governance/IDENTITY-AUTHORIZATION-TRUST-MODEL-001.md)
- [Operation and capability registry contract](governance/OPERATION-AND-CAPABILITY-REGISTRY-001.md)
- [Safe execution and maturity gates](governance/SAFE-EXECUTION-AND-MATURITY.md)

## Specifications
- [Task Envelope 001](../specs/agence/SETA-TASK-ENVELOPE-001.md)
- [Task Lifecycle 001](../specs/agence/SETA-TASK-LIFECYCLE-001.md)
- [SF-001 persistence qualification plan](../specs/sf-001/SF-001-PERSISTENCE-QUALIFICATION-PLAN.md)
- [SETA-VH-001 virtual allocation engine](../specs/sreek-os/SETA-VH-001.md)
- TRINE and TRIKA language baselines are maintained under `specs/`.

## Haskell packages
- [TRINE arithmetic package](../trine/README.md) — balanced-ternary reference arithmetic and 27-trit TAM word.
- [SETA-VH-001 package](../seta-vh/README.md) — simulation-only virtual resource allocation and lifecycle accounting.

## Status convention

Use L0–L6 maturity levels from the repository README and attach evidence to every implementation, test, integration, or release claim. A document existing does not mean the described capability is implemented.

- [Agence Threat Model 001](governance/THREAT-MODEL-001.md) — trust boundaries, threat register, security invariants, and verification backlog.

- [SF-001 Qualification Harness 001](architecture/SF-001-QUALIFICATION-HARNESS-001.md) — backend-independent qualification runner contract and limitations.

- [SF-001 append-only integrity ledger](architecture/SF-001-APPEND-ONLY-LEDGER-001.md) — hash-chained event format, idempotency, signed checkpoints, trust authority, and export/import contract.


- [SF-001 Recovery Authority 001](architecture/SF-001-APPEND-ONLY-LEDGER-001.md#10-recovery-authority-policy) — application-layer quorum approvals and audited recovery decisions; no automatic registry mutation.


- [SF-001 Recovery Execution Bridge 001](architecture/SF-001-APPEND-ONLY-LEDGER-001.md#11-recovery-execution-bridge) — operator-gated execution of approved signer suspension/revocation decisions.

- [SF-001 Recovery Audit & Continuity Authority 001](architecture/SF-001-RECOVERY-AUDIT-CONTINUITY-001.md) — read-only reconciliation of recovery decisions, trust events, and separately retained continuity anchors.
- [Sprint 005 plan](operations/SPRINT-005-PLAN.md) — expanded recovery continuity, evidence, governance, integration, and validation workstreams.
- [Sprint 005 execution log](operations/SPRINT-005-EXECUTION-LOG.md) — implementation evidence, CI status, limitations, and carry-forward work.

- [SF-001 Evidence Bundle 001](architecture/SF-001-EVIDENCE-BUNDLE-001.md) — canonical, checksum-protected audit report packages with source provenance and explicit trust limitations.
- [Sprint 006 plan](operations/SPRINT-006-PLAN.md) — evidence export, schema/fixture validation, privacy review, and independent reviewer workflow.
- [Sprint 006 execution log](operations/SPRINT-006-EXECUTION-LOG.md) — implementation inventory, validation status, and remaining acceptance work.

- [SF-001 Evidence Attestation 001](architecture/SF-001-EVIDENCE-ATTESTATION-001.md) — domain-separated Ed25519 signatures bound to evidence-bundle hashes and governed by a dedicated Trust Authority purpose.
- [Sprint 007 plan](operations/SPRINT-007-PLAN.md) — signed evidence attestation, external trust verification, and qualification workstreams.
- [Sprint 007 execution log](operations/SPRINT-007-EXECUTION-LOG.md) — implementation inventory, test status, trust boundaries, and carry-forward requirements.


- [SF-001 Trust Root Pin 001](architecture/SF-001-TRUST-ROOT-PIN-001.md) — Ed25519 root-key fingerprint pinning with an independently authenticated comparison value.
- [Sprint 008 plan](operations/SPRINT-008-PLAN.md) — root trust distribution, independent verification, integration, and qualification workstreams.
- [Sprint 008 execution log](operations/SPRINT-008-EXECUTION-LOG.md) — implementation inventory, validation status, and remaining trust-distribution controls.

- [SF-001 Independent Trust Verification 001](architecture/SF-001-INDEPENDENT-TRUST-VERIFICATION-001.md) — independently replays root-signed Trust Authority history against an external root pin and optional retained checkpoint.
- [Sprint 009 plan](operations/SPRINT-009-PLAN.md) — large-build workstreams for registry replay, rollback detection, evidence integration, and qualification.
- [Sprint 009 execution log](operations/SPRINT-009-EXECUTION-LOG.md) — delivered files, validation status, and remaining acceptance gates.
