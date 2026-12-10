# Agence by SETA

**Repository:** `setaintelteam/Agence-by-SETA`  
**Default branch:** `main`  
**Purpose:** The source-controlled specification, implementation, validation, and release workspace for Agence by SETA.

Agence by SETA is a SETA-led project. It is distinct from “Agence by GPT.” This repository is the engineering record; connected automation platforms such as Make are downstream execution/orchestration systems, not substitutes for version-controlled source, schemas, tests, and evidence.

## Project planning

- [Documentation index](docs/README.md)
- [Documentation completion checklist](docs/operations/DOCUMENTATION-CHECKLIST.md)
- [Sprint 001 plan](docs/operations/SPRINT-001-PLAN.md)
- [Sprint 001 execution log](docs/operations/SPRINT-001-EXECUTION-LOG.md)
- [Sprint 002 plan](docs/operations/SPRINT-002-PLAN.md)
- [Sprint 003 plan — larger three-week sprint](docs/operations/SPRINT-003-PLAN.md)
- [Sprint 003 execution log](docs/operations/SPRINT-003-EXECUTION-LOG.md)
- [Sprint 006 — 12-workstream authorization hardening](docs/operations/SPRINT-006-12-HOUR-PLAN.md)
- [Sprint 006 release qualification](docs/operations/SPRINT-006-HOUR-12-RELEASE-QUALIFICATION.md)
- [Sprint 007 mainline reconciliation](docs/operations/SPRINT-007-MAINLINE-RECONCILIATION.md)
- [Sprint 008 — OpenAI agent expansion and swarm orchestration](docs/operations/SPRINT-008-AGENT-SWARMS-PLAN.md)
- [Sprint 009 — Multi-Agent Runtime & OpenAI Provider Integration](docs/operations/SPRINT-009-MULTI-AGENT-RUNTIME-PLAN.md)
- [Agent Provider Contract 001](specs/agence/SETA-AGENT-PROVIDER-CONTRACT-001.md)
- [Agent, sub-agent, and swarm architecture 001](specs/agence/SETA-AGENT-SUBAGENT-SWARM-001.md)
- [Agent registry 1.0.0](specs/agence/agent-registry-1.0.0.json)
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
- **ATLAS:** simulation and repository/workflow coordination; no physical-world or GPU capability is implied.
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
│   ├── atlas/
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


## Sprint 010 — Platform Foundation Expansion

Sprint 010 adds deny-by-default capability evaluation, bounded resource accounting, secret-free runtime event validation, provider idempotency-aware retry decisions, and ATLAS simulation-only workload planning. See [the sprint execution record](docs/operations/SPRINT-010-PLATFORM-FOUNDATION-EXPANSION.md). Source maturity remains L3 until the independent Sprint 010 CI workflow executes successfully.

## Current implementation snapshot

| Component | Current maturity | Evidence / limitation |
|---|---|---|
| Task Envelope v1 specification | L2 | Versioned contract and JSON Schema committed. |
| Task Envelope validator | L3 | Dependency-free Node.js implementation committed. |
| Task Envelope tests | L3 | 14 envelope tests passed in a local Node.js v22.16.0 harness; an Ajv Draft 2020-12 validation script is committed; hosted CI has not yet run. |
| Task lifecycle state machine | L3 | Deterministic transition helper and 8 tests; all 22 repository tests passed in the local harness. |
| Agence reference architecture | L2 | Logical components and adapter contract documented. |
| console.seta local API | L4 (local development slice) | 32/32 repository Node.js tests passed in GitHub Actions; production identity, durable storage, UI, and dispatch remain unimplemented. |
| Make envelope adapter | L2 | Mapping documented; numeric operation/mode/permission and identity mappings remain unresolved. |
| TRINE / TRIKA | L1–L2 | Baselines preserved; a first Haskell balanced-ternary/TAM arithmetic package is committed but not yet compiled. No compiler/runtime is claimed. |
| SETA-VH-001 | L3 source / unverified | Haskell virtual-resource ledger, lifecycle, TRINE arithmetic bridge, and TRIKA policy modules committed; GHC/Cabal compilation and acceptance tests remain unverified. Simulation-only; no physical hardware claims. |
| SF-001 | L2 | Ledger and backend qualification requirements documented; durable persistence unverified. |

## Contribution and change control

- Keep changes small, reviewable, and committed with descriptive messages.
- Do not store credentials, API keys, private member data, or secrets in this repository.
- Do not activate production automations or incur paid usage without explicit approval.
- Record assumptions, unresolved questions, and test limitations.
- Never mark a feature complete based only on a successful API call or a design document.

## Status

**Repository baseline:** initialized.  
**Current maturity:** L1–L2 for this repository's initial project framing; individual systems have their own maturity and must be assessed separately.  
**Production deployment:** not established by this README.


Sprint 009 resilience build: [Wave 003 plan](docs/operations/SPRINT-009-MULTI-AGENT-RUNTIME-PLAN.md) and [SF-001 file-ledger qualification contract](specs/sf001/SF-001-FILE-LEDGER-QUALIFICATION-001.md).

## Sprint 011

Integrated dry-run runtime composition is under active qualification. See [the Sprint 011 operations plan](docs/operations/SPRINT-011-INTEGRATED-DRY-RUN-RUNTIME.md) and [dry-run execution contract](specs/agence/AGENCE-DRY-RUN-EXECUTION-CONTRACT-001.md). Tests are authored but have not yet been executed.

## Sprint 012

SF-001 local restart and recovery qualification is in progress. See [Sprint 012 operations](docs/operations/SPRINT-012-SF001-RECOVERY-QUALIFICATION.md), [SF-001 qualification specification](specs/sf001/SF-001-RESTART-AND-RECOVERY-QUALIFICATION-001.md), and run `npm run test:sf001` plus `npm run qualify:sf001` in a local Node.js 20+ checkout. These tests and commands have been authored but not executed in this sprint session.
