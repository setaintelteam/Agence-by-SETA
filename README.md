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
- **SETA Task Envelope and Policy:** versioned task contract plus a separate trusted authorization decision layer. The policy evaluator does not execute tasks.
- **TRINE:** balanced-ternary language and arithmetic machine specification.
- **TRIKA:** threefold language, isolation boundaries, and typed ownership model.
- **SF-001:** arithmetic ledger and virtual storage contract; durable persistence remains unverified until a backend passes qualification tests.
- **SREEK OS:** virtual desktop/session architecture; session simulation is not a production desktop or physical host.
- **ATLAS:** multiscale biological simulation architecture; scientific provenance and model validation are required at every supported scale.
- **FVGPU-001:** virtual GPU request, allocation, and workload simulation only unless a separately approved hardware adapter supplies verifiable evidence.

## Repository layout

```text
.
├── .github/workflows/
├── README.md
├── docs/
│   ├── architecture/
│   ├── governance/
│   └── operations/
├── examples/
├── schemas/
│   └── task-envelope/
├── scripts/
├── specs/
│   ├── agence/
│   ├── trine/
│   ├── trika/
│   ├── sf-001/
│   ├── sreek-os/
│   ├── atlas/
│   └── fvgpu/
├── src/
│   └── task-envelope/
└── tests/
    ├── task-envelope/
    └── sf-001/
```

## Initial delivery sequence

1. Establish the task envelope and maturity/evidence conventions.
2. Specify safety, authorization, idempotency, and error semantics.
3. Preserve TRINE and TRIKA language contracts as versioned specifications.
4. Define SF-001 persistence qualification and ledger invariants.
5. Add machine-readable schemas, examples, and automated validation.
6. Add domain specifications for ATLAS, SREEK OS, and FVGPU-001.
7. Integrate Make only after the contracts are stable; keep scenarios inactive until test evidence is reviewed.

## Contribution and change control

- Keep changes small, reviewable, and committed with descriptive messages.
- Do not store credentials, API keys, private member data, or secrets in this repository.
- Do not activate production automations or incur paid usage without explicit approval.
- Record assumptions, unresolved questions, and test limitations.
- Never mark a feature complete based only on a successful API call or a design document.

## Sprint 002 verification

The active sprint branch adds automated Draft 2020-12 schema checks, a task authorization policy evaluator, SF-001 adapter qualification requirements, and draft architecture baselines for ATLAS, SREEK OS, and FVGPU-001. See `docs/operations/SPRINT-002-EXECUTION-LOG.md` for commit and test evidence.

## Status

**Repository baseline:** initialized; Sprint 002 changes are on a separate working branch until reviewed and merged.  
**Production deployment:** not established by this README.
