# Documentation Index

This directory contains the operating documentation for Agence by SETA.

## Delivery control
- [Documentation completion checklist](operations/DOCUMENTATION-CHECKLIST.md)
- [Sprint 001 plan](operations/SPRINT-001-PLAN.md)
- [Sprint 001 execution log](operations/SPRINT-001-EXECUTION-LOG.md)
- [Sprint 002 plan](operations/SPRINT-002-PLAN.md)
- [Sprint 002 execution log](operations/SPRINT-002-EXECUTION-LOG.md)
- [SF-001 Build 006 execution log](operations/BUILD-006-SF001-BACKUP-RESTORE-LOG.md)
- [SF-001 Build 007 execution log](operations/BUILD-007-SF001-FILESYSTEM-RESTORE-LOG.md)
- [SF-001 Build 008 execution log](operations/BUILD-008-SF001-RECOVERY-JOURNAL-LOG.md)
- [SF-001 Build 009 execution log](operations/BUILD-009-SF001-LOCKING-RECONCILIATION-LOG.md)

## Architecture
- [Architecture decision register](architecture/DECISION-REGISTER-001.md)
- [Provider adapter contract](architecture/PROVIDER-ADAPTER-CONTRACT-001.md)
- [Agence reference architecture 001](architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md)
- [Make task-envelope adapter mapping](architecture/MAKE-TASK-ENVELOPE-ADAPTER-MAPPING.md)

## Governance
- [Identity and authorization trust model](governance/IDENTITY-AUTHORIZATION-TRUST-MODEL-001.md)
- [Operation and capability registry contract](governance/OPERATION-AND-CAPABILITY-REGISTRY-001.md)
- [Capability evaluation reference](governance/CAPABILITY-EVALUATION-REFERENCE-001.md)
- [Authorization decision record 001](governance/AUTHORIZATION-DECISION-RECORD-001.md)
- [Safe execution and maturity gates](governance/SAFE-EXECUTION-AND-MATURITY.md)

## Specifications
- [Task Envelope 001](../specs/agence/SETA-TASK-ENVELOPE-001.md)
- [Task Lifecycle 001](../specs/agence/SETA-TASK-LIFECYCLE-001.md)
- [SF-001 persistence qualification plan](../specs/sf-001/SF-001-PERSISTENCE-QUALIFICATION-PLAN.md)
- [SF-001 backup, restore, and integrity audit](../specs/sf-001/SF-001-BACKUP-RESTORE-AND-INTEGRITY-001.md)
- [SF-001 filesystem backup adapter](../specs/sf-001/SF-001-FILESYSTEM-BACKUP-ADAPTER-001.md)
- [SF-001 recovery journal and transaction integrity](../specs/sf-001/SF-001-RECOVERY-JOURNAL-AND-TRANSACTION-INTEGRITY-001.md)
- [SF-001 cross-instance locking and checkpoint reconciliation](../specs/sf-001/SF-001-CROSS-INSTANCE-LOCKING-AND-CHECKPOINT-RECONCILIATION-001.md)
- [SETA-VH-001 virtual allocation engine](../specs/sreek-os/SETA-VH-001.md)
- TRINE and TRIKA language baselines are maintained under specs/.

## Haskell packages
- [TRINE arithmetic package](../trine/README.md) — balanced-ternary reference arithmetic and 27-trit TAM word.
- [SETA-VH-001 package](../seta-vh/README.md) — simulation-only virtual resource allocation and lifecycle accounting.

## Status convention

Use L0–L6 maturity levels from the repository README and attach evidence to every implementation, test, integration, or release claim. A document existing does not mean the described capability is implemented.

- [Agence Threat Model 001](governance/THREAT-MODEL-001.md) — trust boundaries, threat register, security invariants, and verification backlog.
- [Provider Adapter Schema 1.0.0](../schemas/provider-adapter/1.0.0.schema.json) — versioned descriptor, invocation, and result contract.
