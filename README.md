# Agence by SETA

**Repository:** `setaintelteam/Agence-by-SETA`  
**Default branch:** `main`  
**Purpose:** The source-controlled specification, implementation, validation, and release workspace for Agence by SETA.

Agence by SETA is a SETA-led project. It is distinct from “Agence by GPT.” This repository is the engineering record; connected automation platforms such as Make are downstream execution/orchestration systems, not substitutes for version-controlled source, schemas, tests, and evidence.

## Project planning

- [Sprint 022 XXXXXL SETA Resonance Computing Engine plan](specs/ralm/SPRINT-022-IMPLEMENTATION-PLAN.md)
- [Sprint 022 execution log](docs/operations/SPRINT-022-EXECUTION-LOG.md)
- [SAvGPU CPU reference ISA](specs/ralm/SAvGPU-ISA-001.md)
- [RSU bounded semantic graph store](specs/ralm/RSU-GRAPH-001.md)
- [SRA spectrum reference](specs/ralm/SRA-SPECTRUM-001.md)
- [Composed RALM CPU task runtime](specs/ralm/RALM-CPU-RUNTIME-001.md)
- [TRINE–SAvGPU numeric bridge proposal](specs/ralm/TRINE-SAvGPU-BRIDGE-001.md)

- [Sprint 021 XXXXXL SETA Trillion Resonance Fluidic Intelligence plan](docs/operations/SPRINT-021-PLAN.md)
- [Sprint 021 execution log](docs/operations/SPRINT-021-EXECUTION-LOG.md)
- [SETA RALM-XT 001 — Resonance Fluidic Intelligence Architecture](docs/architecture/SETA-RALM-XT-001.md)
- [RSU-001 semantic-state contract](specs/ralm/RSU-001.md)
- [SRA-001 resonance arithmetic contract](specs/ralm/SRA-001.md)
- [SAvGPU-001 arithmetic virtual GPU contract](specs/ralm/SAvGPU-001.md)
- [RALM parameter address-space accounting](specs/ralm/PARAMETER-SPACE-001.md)
- [RALM conversation, simulation, digital-reality and swarm runtime contracts](specs/ralm/RUNTIME-001.md)
- [RALM-XT evaluation protocol](docs/architecture/SETA-RALM-XT-EVALUATION-001.md)

- [Sprint 020 XXXXXL shared cross-platform client foundation plan](docs/operations/SPRINT-020-PLAN.md)
- [Sprint 020 execution log](docs/operations/SPRINT-020-EXECUTION-LOG.md)
- [Agence Client Domain and API Contract 001](docs/architecture/AGENCE-CLIENT-DOMAIN-API-CONTRACT-001.md)

- [Cross-platform client and distribution architecture — iOS, iPadOS, macOS, Windows, Linux, Android and store automation](docs/architecture/AGENCE-CLIENT-PLATFORM-ARCHITECTURE-001.md)
- [Sprint 019 XXXXXL cross-platform program plan](docs/operations/SPRINT-019-PLAN.md)
- [Sprint 019 execution log](docs/operations/SPRINT-019-EXECUTION-LOG.md)

- [Documentation index](docs/README.md)
- [Documentation completion checklist](docs/operations/DOCUMENTATION-CHECKLIST.md)
- [Sprint 001 plan](docs/operations/SPRINT-001-PLAN.md)
- [Sprint 001 execution log](docs/operations/SPRINT-001-EXECUTION-LOG.md)
- [Sprint 002 plan](docs/operations/SPRINT-002-PLAN.md)
- [Sprint 003 plan — larger three-week sprint](docs/operations/SPRINT-003-PLAN.md)
- [Sprint 003 execution log](docs/operations/SPRINT-003-EXECUTION-LOG.md)
- [Sprint 004 plan — Agence Book-OS and Intelligence Fabric](docs/operations/SPRINT-004-PLAN.md)
- [Sprint 004 execution log](docs/operations/SPRINT-004-EXECUTION-LOG.md)
- [Sprint 010 plan — persistent execution and recovery](docs/operations/SPRINT-010-PLAN.md)
- [Sprint 010 execution log](docs/operations/SPRINT-010-EXECUTION-LOG.md)
- [Sprint 011 plan — CI recovery and reproducible validation](docs/operations/SPRINT-011-PLAN.md)
- [Sprint 011 execution log](docs/operations/SPRINT-011-EXECUTION-LOG.md)
- [Sprint 012 plan — versioned checkpoint contracts](docs/operations/SPRINT-012-PLAN.md)
- [Sprint 012 execution log](docs/operations/SPRINT-012-EXECUTION-LOG.md)
- [Sprint 013 plan — reproducible recovery, Console and Vitalistics](docs/operations/SPRINT-013-PLAN.md)
- [Sprint 013 execution log](docs/operations/SPRINT-013-EXECUTION-LOG.md)
- [console.seta foundation](console/README.md)
- [Agence Book-OS 001](docs/architecture/BOOK-OS-001.md)
- [AGENCE by SETA — iSH Edition 001](docs/architecture/ISH-EDITION-001.md)
- [iSH Edition installation and commands](ish/README.md)
- [SETA ARK-001 preservation tablet package](specs/ark/README.md)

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
8. **Archive integrity over “unhackable” claims.** Use least privilege, signed releases, checksums, independent backups, threat modeling, and tested recovery. No system is guaranteed unhackable.

## Initial system domains

- **Agence Core:** task intake, planning, dispatch, tool adapters, results, and audit evidence.
- **SETA Task Envelope:** versioned cross-system task contract.
- **TRINE:** balanced-ternary language and arithmetic machine specification.
- **TRIKA:** threefold language, isolation boundaries, and typed ownership model.
- **SF-001:** arithmetic ledger and virtual storage contract; durable persistence remains unverified until a backend passes qualification tests.
- **SREEK OS:** desktop/session architecture; existing test-only gateway is not a production desktop.
- **ATLAS:** simulation and repository/workflow coordination; no physical-world or GPU capability is implied.
- **FVGPU-001:** virtual GPU request and allocation simulation only unless separately verified hardware integration is documented.
- **SETA ARK-001:** proposed book-based knowledge archive and preservation tablet; biological preservation remains with qualified partner facilities.
- **Agence Book-OS:** arithmetic-native documentation, model/skill adapter registry, retrieval, provenance, and archive interoperability.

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
├── specs/
│   ├── agence/
│   ├── ark/
│   ├── sf-001/
│   ├── sreek-os/
│   ├── trika/
│   └── trine/
├── examples/
├── src/
├── tests/
├── trine/
└── seta-vh/
```

## Current implementation snapshot

| Component | Current maturity | Evidence / limitation |
|---|---|---|
| Task Envelope v1 specification | L2 | Versioned contract and JSON Schema committed. |
| Task Envelope validator | L3 | Dependency-free Node.js implementation committed. |
| Task Envelope tests | L4 | Hosted Node test workflow passed in commit `94e8296237af42a46760f15310d0730bd8f9725a`; 124 tests passed, 0 failed across the repository test suite. |
| Task lifecycle state machine | L3 | Deterministic transition helper and tests committed. |
| console.seta local API | L4 (local development slice) | Repository test evidence exists; production identity, durable storage, UI, and dispatch remain unimplemented. |
| Agence reference architecture | L2 | Logical components and adapter contract documented. |
| Make envelope adapter | L2 | Mapping documented; numeric operation/mode/permission and identity mappings remain unresolved. |
| TRINE / TRIKA | L1–L2 | Proposed baselines and reference package; compiler/runtime claims require independent build evidence. |
| SETA-VH-001 | L3 source / unverified | Simulation-only; no physical hardware claims. |
| SF-001 | L2 | Ledger and backend qualification requirements documented; durable persistence unverified. |
| Agence Book-OS | L3 (local read-only slice) | Twelve schema-validated packages, local registry/search, policy-gated PULL, and path/size checks have source and hosted test evidence. Remote PUSH/SYNC, signature verification, model routing, skill execution and production remain open. |
| Arithmetic worksheet/reference engine | L3 | Offline deterministic worksheet evaluator and bounded BigInt exact-integer reference engine have source and hosted test evidence; no quantum hardware or scientific efficacy claim. |\n| SETA ARK-001 | L1–L2 | Preliminary mechanical, biological, archive, BOM, book-catalogue, and Agence integration documents committed; no physical prototype or preservation qualification exists. |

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
