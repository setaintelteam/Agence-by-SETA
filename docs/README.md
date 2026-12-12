# Documentation Index

This directory contains the operating documentation for Agence by SETA.

## Delivery control
- [Documentation completion checklist](operations/DOCUMENTATION-CHECKLIST.md)
- [Sprint 001 plan](operations/SPRINT-001-PLAN.md)
- [Sprint 001 execution log](operations/SPRINT-001-EXECUTION-LOG.md)
- [Sprint 002 plan](operations/SPRINT-002-PLAN.md)
- [Sprint 002 execution log](operations/SPRINT-002-EXECUTION-LOG.md)
- [Sprint 004 Book-OS plan](operations/SPRINT-004-PLAN.md)
- [Sprint 004 execution log](operations/SPRINT-004-EXECUTION-LOG.md)

## Architecture
- [Architecture decision register](architecture/DECISION-REGISTER-001.md)
- [Provider adapter contract](architecture/PROVIDER-ADAPTER-CONTRACT-001.md)
- [Agence reference architecture 001](architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md)
- [Agence Book-OS 001](architecture/BOOK-OS-001.md)
- [SETA ARK-001 Agence integration](architecture/ARK-AGENCE-INTEGRATION-001.md)
- [Developer-agent workforce 001](architecture/DEVELOPER-AGENT-WORKFORCE-001.md)
- [Make task-envelope adapter mapping](architecture/MAKE-TASK-ENVELOPE-ADAPTER-MAPPING.md)

## Book Runtime
- [Book Runtime architecture 001](architecture/BOOK-RUNTIME-001.md)
- [Sprint 005 plan](operations/SPRINT-005-PLAN.md)
- [Sprint 005 execution log](operations/SPRINT-005-EXECUTION-LOG.md)
- Search the sample package with `npm run book:search -- examples/book-package/agence-book-os-core "read-only package"`.
- Run Book-OS validation with `npm run validate:book-os`; run the focused runtime tests with `npm run test:book-runtime`.

## Book-OS contracts and validation
- [Book Manifest schema 1.0.0](../schemas/book-manifest/1.0.0.schema.json)
- [Book Package Integrity Index schema 1.0.0](../schemas/book-package-index/1.0.0.schema.json)
- [Model Registry schema 1.0.0](../schemas/model-registry/1.0.0.schema.json)
- [Skill Registry schema 1.0.0](../schemas/skill-registry/1.0.0.schema.json)
- [Sample package](../examples/book-package/agence-book-os-core/)
- Validate with `npm run validate:book-package`, `npm run validate:book-manifest`, and `npm run validate:model-skill`.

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
- Validate with `npm run validate:agent-registry`.

## Specifications
- [Task Envelope 001](../specs/agence/SETA-TASK-ENVELOPE-001.md)
- [Task Lifecycle 001](../specs/agence/SETA-TASK-LIFECYCLE-001.md)
- [SF-001 persistence qualification plan](../specs/sf-001/SF-001-PERSISTENCE-QUALIFICATION-PLAN.md)
- [SETA-VH-001 virtual allocation engine](../specs/sreek-os/SETA-VH-001.md)
- [SETA ARK-001 preservation tablet package](../specs/ark/README.md)
- TRINE and TRIKA language baselines are maintained under `specs/`.

## Haskell packages
- [TRINE arithmetic package](../trine/README.md)
- [SETA-VH-001 package](../seta-vh/README.md)

Use L0–L6 maturity levels from the repository README and attach evidence to every implementation, test, integration, or release claim.
