# Documentation Index

This directory contains the operating documentation for Agence by SETA.

## Delivery control
- [Documentation completion checklist](operations/DOCUMENTATION-CHECKLIST.md)
- [Sprint 001 plan](operations/SPRINT-001-PLAN.md)
- [Sprint 001 execution log](operations/SPRINT-001-EXECUTION-LOG.md)
- [Sprint 002 plan](operations/SPRINT-002-PLAN.md)
- [Sprint 002 execution log](operations/SPRINT-002-EXECUTION-LOG.md)
- [Sprint 004 plan — SAIDR/SADS foundation](operations/SPRINT-004-PLAN.md)
- [Sprint 004 execution log](operations/SPRINT-004-EXECUTION-LOG.md)

## Architecture
- [Architecture decision register](architecture/DECISION-REGISTER-001.md)
- [Provider adapter contract](architecture/PROVIDER-ADAPTER-CONTRACT-001.md)
- [Agence reference architecture 001](architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md)
- [Developer-agent workforce 001](architecture/DEVELOPER-AGENT-WORKFORCE-001.md) — lead/specialist roles, task contracts, handoffs, budget routing, security and implementation gates
- [Make task-envelope adapter mapping](architecture/MAKE-TASK-ENVELOPE-ADAPTER-MAPPING.md)
- [SAIDR/SADS integration architecture 001](architecture/SAIDR-SADS-INTEGRATION-001.md)

## Governance
- [Identity and authorization trust model](governance/IDENTITY-AUTHORIZATION-TRUST-MODEL-001.md)
- [Operation and capability registry contract](governance/OPERATION-AND-CAPABILITY-REGISTRY-001.md)
- [Capability evaluation reference](governance/CAPABILITY-EVALUATION-REFERENCE-001.md)
- [Authorization decision record 001](governance/AUTHORIZATION-DECISION-RECORD-001.md)
- [Safe execution and maturity gates](governance/SAFE-EXECUTION-AND-MATURITY.md)
- [SAIDR animal welfare and participation protocol 001](governance/SAIDR-WELFARE-PROTOCOL-001.md)
- [SAIDR/SADS requirements traceability matrix 001](governance/SAIDR-SADS-REQUIREMENTS-TRACEABILITY-001.md)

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
- [SAIDR-001 animal intelligence research specification](../specs/sreek-forces/SAIDR-001.md)
- [SADS-001 defensive support system specification](../specs/sreek-forces/SADS-001.md)
- [SAIDR animal profile schema 1.0.0](../schemas/saidr/animal-profile/1.0.0.schema.json)
- [SAIDR research session schema 1.0.0](../schemas/saidr/research-session/1.0.0.schema.json)
- [SAIDR observation schema 1.0.0](../schemas/saidr/observation/1.0.0.schema.json)
- [SAIDR welfare event schema 1.0.0](../schemas/saidr/welfare-event/1.0.0.schema.json)
- [SADS defensive alert schema 1.0.0](../schemas/sads/defensive-alert/1.0.0.schema.json)
- [Synthetic fixtures](../examples/saidrsads/) — positive and negative examples; all are explicitly synthetic.
- Validate with `npm run validate:saidrsads`; included in `npm run validate:all`.
- [Synthetic-only recorder prototype](../src/saidr-sads/recorder.mjs) with [12 recorder tests](../tests/saidr-sads/recorder.test.mjs); process-local only, no live-data or device interface.
- [Synthetic telemetry-quality evaluator](../src/saidr-sads/defensive-evaluator.mjs) with [nine defensive evaluator tests](../tests/saidr-sads/defensive-evaluator.test.mjs); stale/unhealthy feed alerts only, no hazard determination or actuation.
- TRINE and TRIKA language baselines are maintained under `specs/`.

## R&D roadmaps
- [SAIDR/SADS R&D roadmap 001](operations/SAIDR-SADS-R&D-ROADMAP-001.md)

## Haskell packages
- [TRINE arithmetic package](../trine/README.md) — balanced-ternary reference arithmetic and 27-trit TAM word.
- [SETA-VH-001 package](../seta-vh/README.md) — simulation-only virtual resource allocation and lifecycle accounting.

## Status convention

Use L0–L6 maturity levels from the repository README and attach evidence to every implementation, test, integration, or release claim. A document existing does not mean the described capability is implemented.

- [Agence Threat Model 001](governance/THREAT-MODEL-001.md) — trust boundaries, threat register, security invariants, and verification backlog.
- [Provider Adapter Schema 1.0.0](../schemas/provider-adapter/1.0.0.schema.json) — versioned descriptor, invocation, and result contract.
