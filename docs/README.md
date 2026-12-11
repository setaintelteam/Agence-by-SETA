# Documentation Index

This directory contains the operating documentation for Agence by SETA.

## Delivery control
- [Documentation completion checklist](operations/DOCUMENTATION-CHECKLIST.md)
- [Five-sprint programme plan](operations/SETA-FIVE-SPRINT-PROGRAMME-005.md)
- [Five-sprint programme execution log](operations/SETA-FIVE-SPRINT-PROGRAMME-005-EXECUTION-LOG.md)
- [SETA ecosystem architecture and evidence crosswalk](architecture/SETA-ECOSYSTEM-CROSSWALK-001.md)
- [Sprint 001 plan](operations/SPRINT-001-PLAN.md)
- [Sprint 001 execution log](operations/SPRINT-001-EXECUTION-LOG.md)
- [Sprint 002 plan](operations/SPRINT-002-PLAN.md)
- [Sprint 002 execution log](operations/SPRINT-002-EXECUTION-LOG.md)
- [Sprint 003 plan](operations/SPRINT-003-PLAN.md)
- [Sprint 003 execution log](operations/SPRINT-003-EXECUTION-LOG.md)

## Architecture
- [Architecture decision register](architecture/DECISION-REGISTER-001.md)
- [Provider adapter contract](architecture/PROVIDER-ADAPTER-CONTRACT-001.md)
- [Agence reference architecture 001](architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md)
- [SETA ecosystem crosswalk](architecture/SETA-ECOSYSTEM-CROSSWALK-001.md)
- [Developer-agent workforce 001](architecture/DEVELOPER-AGENT-WORKFORCE-001.md) — lead/specialist roles, task contracts, handoffs, budget routing, security and implementation gates
- [Make task-envelope adapter mapping](architecture/MAKE-TASK-ENVELOPE-ADAPTER-MAPPING.md)

## Governance
- [Identity and authorization trust model](governance/IDENTITY-AUTHORIZATION-TRUST-MODEL-001.md)
- [Operation and capability registry contract](governance/OPERATION-AND-CAPABILITY-REGISTRY-001.md)
- [Capability evaluation reference](governance/CAPABILITY-EVALUATION-REFERENCE-001.md)
- [Authorization decision record 001](governance/AUTHORIZATION-DECISION-RECORD-001.md)
- [Safe execution and maturity gates](governance/SAFE-EXECUTION-AND-MATURITY.md)
- [Agence Threat Model 001](governance/THREAT-MODEL-001.md)

## Developer-agent workforce
- [Workforce architecture 001](architecture/DEVELOPER-AGENT-WORKFORCE-001.md)
- [Role registry schema 1.0.0](../schemas/developer-agent/role-registry/1.0.0.schema.json)
- [Role registry fixture](../examples/developer-agent/role-registry-1.0.0.json)
- Validate with `npm run validate:agent-registry`; included in `npm run validate:all`.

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

- [Provider Adapter Schema 1.0.0](../schemas/provider-adapter/1.0.0.schema.json) — versioned descriptor, invocation, and result contract.
