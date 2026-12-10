# Documentation Index

This directory contains the operating documentation for Agence by SETA.

## Delivery control
- [Documentation completion checklist](operations/DOCUMENTATION-CHECKLIST.md)
- [Sprint 001 plan](operations/SPRINT-001-PLAN.md)
- [Sprint 001 execution log](operations/SPRINT-001-EXECUTION-LOG.md)
- [Sprint 002 plan](operations/SPRINT-002-PLAN.md)
- [Sprint 002 execution log](operations/SPRINT-002-EXECUTION-LOG.md)
- [Sprint 003 plan](operations/SPRINT-003-PLAN.md)
- [Sprint 003 execution log](operations/SPRINT-003-EXECUTION-LOG.md)
- [Sprint 003 next-wave implementation record](operations/SPRINT-003-NEXT-WAVE-RECORD.md)
- [Sprint 004 execution-class integrity plan](operations/SPRINT-004-PLAN.md)
- [Sprint 005 expanded agent and swarm operating-fabric plan](operations/SPRINT-005-PLAN.md)
- [Sprint 005 execution log](operations/SPRINT-005-EXECUTION-LOG.md)
- [Agence Agent and Swarm contract](../specs/agence/AGENCE-AGENT-SWARM-001.md)

## Architecture
- [Architecture decision register](architecture/DECISION-REGISTER-001.md) — includes ADR-008 execution boundary and open ADR-009–011.
- [Agence architecture traceability crosswalk](architecture/SETA-ARCHITECTURE-TRACEABILITY-001.md)
- [Provider adapter contract](architecture/PROVIDER-ADAPTER-CONTRACT-001.md)
- [Agence reference architecture 001](architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md)
- [Make task-envelope adapter mapping](architecture/MAKE-TASK-ENVELOPE-ADAPTER-MAPPING.md)

## Governance
- [Identity and authorization trust model](governance/IDENTITY-AUTHORIZATION-TRUST-MODEL-001.md)
- [Operation and capability registry contract](governance/OPERATION-AND-CAPABILITY-REGISTRY-001.md)
- [Capability evaluation reference](governance/CAPABILITY-EVALUATION-REFERENCE-001.md)
- [Authorization decision record 001](governance/AUTHORIZATION-DECISION-RECORD-001.md)
- [Safe execution and maturity gates](governance/SAFE-EXECUTION-AND-MATURITY.md)
- [Threat Model 001](governance/THREAT-MODEL-001.md)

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
