# Agence by SETA

**Repository:** `setaintelteam/Agence-by-SETA`  
**Default branch:** `main`  
**Purpose:** The source-controlled specification, implementation, validation, and release workspace for Agence by SETA.

Agence by SETA is a SETA-led project. It is distinct from “Agence by GPT.” This repository is the engineering record; connected automation platforms such as Make are downstream execution/orchestration systems, not substitutes for version-controlled source, schemas, tests, and evidence.

## Project planning

- [Documentation index](docs/README.md)
- [Documentation completion checklist](docs/operations/DOCUMENTATION-CHECKLIST.md)
- [Five-sprint programme plan — 40 planned hours](docs/operations/SETA-FIVE-SPRINT-PROGRAMME-005.md)
- [Five-sprint programme execution log](docs/operations/SETA-FIVE-SPRINT-PROGRAMME-005-EXECUTION-LOG.md)
- [SETA ecosystem architecture and evidence crosswalk](docs/architecture/SETA-ECOSYSTEM-CROSSWALK-001.md)
- [Sprint 001 plan](docs/operations/SPRINT-001-PLAN.md)
- [Sprint 001 execution log](docs/operations/SPRINT-001-EXECUTION-LOG.md)
- [Sprint 002 plan](docs/operations/SPRINT-002-PLAN.md)
- [Sprint 003 plan — larger three-week sprint](docs/operations/SPRINT-003-PLAN.md)
- [Sprint 003 execution log](docs/operations/SPRINT-003-EXECUTION-LOG.md)
- [console.seta foundation](console/README.md)

## Current engineering posture

This repository is being established incrementally. Do not infer that a documented component is implemented or deployed.

Use these maturity levels in every project record:

| Level | Meaning |
|---|---|
| L0 | Idea / unvalidated concept |
| L1 | Written requirements and scope |
| L2 | Architecture and interface contracts specified |
| L3 | Source implementation exists |
| L4 | Automated tests pass in a reproducible environment |
| L5 | Integrated and verified against dependent systems |
| L6 | Released, monitored, and operationally supported |

A maturity claim must link to evidence (commit, test output, integration record, release, or operational check).

## Initial architecture principles

1. **Contracts before orchestration.** Define stable task, identity, permission, evidence, and result envelopes before wiring Make scenarios.
2. **GitHub first; Make later.** GitHub holds canonical source, specifications, schemas, tests, and change history. Make consumes stable contracts for routing and automation.
3. **Offline-first where feasible.** Core specifications and local validation should not depend on a continuously available hosted service.
4. **Safe-by-default execution.** New integrations begin in simulation or test mode. Real-world side effects require explicit authorization and auditable evidence.
5. **Honest compute claims.** Virtual resource allocation and simulation are not physical GPU provisioning or proof of hardware execution.
6. **Typed and validated interfaces.** Apply TypeSafe design: explicit types, schema validation, bounded inputs, deterministic error handling, and versioned contracts.
7. **Evidence-backed status.** Distinguish specified, implemented, tested, integrated, deployed, and monitored states.

## Initial system domains

- **Agence Core:** task intake, planning, dispatch, tool adapters, results, and audit evidence.
- **SETA Task Envelope:** versioned cross-system task contract.
- **TRINE:** balanced-ternary language and arithmetic machine specification.
- **TRIKA:** threefold language, isolation boundaries, and typed ownership model.
- **SF-001:** arithmetic ledger and virtual storage contract; durable persistence remains unverified until a backend passes qualification tests.
- **SREEK OS:** desktop/session architecture; existing test-only gateway is not a production desktop.
- **ATLAS:** simulation and repository/workflow coordination; the README layout references `specs/atlas/`, but the Sprint 1 audit did not find the referenced ATLAS architecture files. A dedicated specification is a Sprint 3 priority.
- **FVGPU-001:** virtual GPU request and allocation simulation only unless separately verified hardware integration is documented.

## Repository layout

```text
.
├── README.md
├── console/
├── docs/
│   ├── architecture/
│   ├── governance/
│   └── operations/
├── schemas/
│   └── task-envelope/
├── specs/
│   ├── agence/
│   ├── trine/
│   ├── trika/
│   ├── sf-001/
│   ├── sreek-os/
│   ├── atlas/       # planned; Sprint 1 audit did not find expected architecture files
│   └── fvgpu/
├── examples/
├── src/
│   ├── console/
│   └── task-envelope/
├── tests/
│   ├── console/
│   └── task-envelope/
├── trine/
├── seta-vh/
└── .github/workflows/
```

## Initial delivery sequence

1. Establish the task envelope and maturity/evidence conventions.
2. Specify safety, authorization, idempotency, and error semantics.
3. Preserve TRINE and TRIKA language contracts as versioned specifications.
4. Define SF-001 persistence qualification and ledger invariants.
5. Add machine-readable schemas, examples, and validation tests.
6. Integrate Make only after the contracts are stable; keep scenarios inactive until test evidence is reviewed.

## Current implementation snapshot

| Component | Current maturity | Evidence / limitation |
|---|---|---|
| Task Envelope v1 specification | L2 | Versioned contract and JSON Schema committed. |
| Task Envelope validator | L3 | Dependency-free Node.js implementation committed. |
| Task Envelope tests | L3 | 14 envelope tests passed in a local Node.js v22.16.0 harness; hosted CI status must be checked against current commit. |
| Task lifecycle state machine | L3 | Deterministic transition helper and 8 tests; prior local harness recorded 22 passing tests. |
| Agence reference architecture | L2 | Logical components and adapter contract documented. |
| console.seta local API | L4 (local development slice) | README records 32/32 repository Node.js tests passed in GitHub Actions; production identity, durable storage, UI, and dispatch remain unimplemented. |
| Make envelope adapter | L2 | Mapping documented; numeric operation/mode/permission and identity mappings remain unresolved. |
| TRINE / TRIKA | L1–L2 | Baselines preserved; first Haskell packages are not yet compiled/verified. |
| SETA-VH-001 | L3 source / unverified | Simulation-only; GHC/Cabal compilation and acceptance tests remain unverified. |
| SF-001 | L2 | Ledger and backend qualification requirements documented; durable persistence unverified. |
| Developer-agent workforce | L2 | Role and orchestration architecture documented; no runtime is claimed. |
| ATLAS | L0–L1 cross-project target | Dedicated architecture specification was not found at the README-referenced paths during Sprint 1 audit. |

## Contribution and change control

- Keep changes small, reviewable, and committed with descriptive messages.
- Do not store credentials, API keys, private member data, or secrets in this repository.
- Do not activate production automations or incur paid usage without explicit approval.
- Record assumptions, unresolved questions, and test limitations.
- Never mark a feature complete based only on a successful API call or a design document.

## Status

**Repository baseline:** initialized.  
**Five-sprint programme:** Sprint 1 documentation kickoff started on branch `work/five-sprint-programme-2026-12-11`; no sprint completion is claimed.  
**Production deployment:** not established by this README.
