# Agence by SETA

**Repository:** `setaintelteam/Agence-by-SETA`  
**Default branch:** `main`  
**Purpose:** The source-controlled specification, implementation, validation, and release workspace for Agence by SETA.

Agence by SETA is a SETA-led project. It is distinct from “Agence by GPT.” This repository is the engineering record; connected automation platforms such as Make are downstream execution/orchestration systems, not substitutes for version-controlled source, schemas, tests, and evidence.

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
│   └── task-envelope/
├── tests/
├── trine/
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
| Task Envelope tests | L3 | 14 envelope tests passed in a local Node.js v22.16.0 harness; GitHub Actions has not yet run. |
| Task lifecycle state machine | L3 | Deterministic transition helper and 8 tests; all 22 repository tests passed in the local harness. |
| Agence reference architecture | L2 | Logical components and adapter contract documented. |
| Make envelope adapter | L2 | Mapping documented; numeric operation/mode/permission and identity mappings remain unresolved. |
| TRINE / TRIKA | L1–L2 | Baselines preserved; a first Haskell balanced-ternary/TAM arithmetic package is committed but not yet compiled. No compiler/runtime is claimed. |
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


## Native Agence Core — Sprint 003

The first native dispatcher implementation is in review:

- `src/agence/dispatcher.mjs`: in-memory task dispatch and explicit adapter registry.
- `src/policy/evaluate.mjs`: fail-closed mode and capability evaluation.
- `src/task-envelope/lifecycle.mjs`: existing lifecycle state machine integrated into dispatch results.
- `tests/agence/dispatcher.test.mjs`: core dispatcher tests.

Run `npm test` with Node.js 20 or later. Live execution is deliberately rejected. Adapter callbacks are trusted JavaScript and are not sandboxed; side-effect absence is not independently verified. Idempotency remains process-local and non-durable.

See [Sprint 003 implementation notes](docs/operations/SPRINT-003-NATIVE-AGENCE-CORE.md) and [Make migration register](docs/migration/MAKE-TO-REPOSITORY-MIGRATION-AND-RETIREMENT.md).
