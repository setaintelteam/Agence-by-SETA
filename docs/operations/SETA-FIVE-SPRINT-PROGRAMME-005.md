# SETA Five-Sprint Programme — 40-Hour Delivery Plan

**Programme ID:** SETA-PROGRAMME-005  
**Created:** 2026-12-11 (America/New_York)  
**Scope:** Five sequential sprint packages, eight planned work-hours each (40 planned hours total).  
**Canonical repository:** `setaintelteam/Agence-by-SETA`  
**Execution posture:** Documentation-first; test/simulation-only; no new spending.  
**Status:** Sprint 1 started; no sprint is complete by virtue of this plan.

## Purpose

Coordinate the work across SETA Console, ATLAS, Agence by SETA, and SREEK OS in one dependency-aware programme. GitHub is the canonical source for plans, code, schemas, tests, decisions, and evidence. Existing Make scenarios remain untouched and inactive until a separately reviewed migration and parity plan is accepted.

The eight-hour allocations are planning budgets, not a promise of uninterrupted background execution. Work advances only when the repository and available tools permit it. Every run must record its actual work, evidence, and next checkpoint.

## Programme order

| Sprint | Eight-hour work package | Primary outcome | Exit gate |
|---|---|---|---|
| 1 | Master architecture and documentation | Unified scope, system crosswalk, dependency map, acceptance plan | All four system domains have traceable requirements, maturity, dependencies, and evidence gaps |
| 2 | SETA Console and arithmetic | Console/API, identity boundary, TRINE/TRIKA, SF-001 and funding contracts | Contracts and tests are reviewable; no unverified identity, billing, or persistence claims |
| 3 | ATLAS infrastructure | Repository/service registry, storage qualification, virtual compute, mesh boundaries | Simulation is distinguished from real infrastructure; interfaces and tests are documented |
| 4 | Agence workforce and Make migration | Agent runtime/delegation design, dispatcher, adapters, migration parity | Test-only workflow demonstrates bounded delegation; no Make changes or live side effects |
| 5 | SREEK OS and ecosystem integration | OS architecture, sessions/UI/communications contracts, end-to-end integration evidence | Cross-system test path is documented and verified to the extent available; release gaps remain explicit |

## Sprint 1 — Master architecture and documentation (8 hours)

1. Repository and evidence inventory; reconcile existing plans, open issues, and current maturity.
2. Define the unified ecosystem architecture and boundaries for Console, ATLAS, Agence, and SREEK OS.
3. Build the Console requirements and evidence crosswalk.
4. Build the ATLAS requirements and evidence crosswalk.
5. Build the Agence requirements and evidence crosswalk.
6. Build the SREEK OS requirements and evidence crosswalk.
7. Produce dependency order, Make migration register, risk register, and end-to-end acceptance plan.
8. Review links, terminology, maturity claims, and checklist traceability; record accepted, open, and blocked items.

**Sprint 1 deliverables:** master architecture/crosswalk, four domain completion matrices, dependency map, Make migration register, programme acceptance plan, and execution log.

## Sprint 2 — SETA Console and arithmetic (8 hours)

1. Audit Console API, service catalogue, task intake, and existing tests.
2. Define account, identity, session, and principal lifecycle requirements.
3. Review API scopes, capability evaluation, approval binding, and fail-closed behavior.
4. Review TRINE arithmetic, TAM bounds, and test vectors.
5. Define TRIKA typing/isolation and TRINE interoperability requirements.
6. Advance SF-001 ledger data model and backend-neutral persistence qualification.
7. Review funding/billing event contracts, reconciliation, and audit requirements.
8. Run available tests, document gaps, and update acceptance evidence.

**Exit gate:** no identity authority, payment processing, financial ledger durability, or production authorization is claimed without independently verified implementation and evidence.

## Sprint 3 — ATLAS infrastructure (8 hours)

1. Audit ATLAS-related repository artifacts and missing specifications.
2. Define repository and service registry contracts.
3. Define SF-001 storage adapter boundary and qualification protocol.
4. Define FVGPU virtual-resource registry and request contract.
5. Define virtual instance lifecycle and accounting invariants.
6. Define Intramesh/Extramesh offline-first discovery and synchronization boundaries.
7. Define Console/Agence service discovery and dependency integration.
8. Validate schemas/tests available; publish ATLAS maturity and evidence report.

**Exit gate:** virtual resource simulation is never described as physical GPU provisioning; no storage is called durable until a named backend passes recovery and integrity tests.

## Sprint 4 — Agence workforce and Make migration (8 hours)

1. Audit the workforce registry, role contracts, and existing test coverage.
2. Specify the bounded agent runtime and task execution lifecycle.
3. Define queue, dispatch, retry, timeout, cancellation, and idempotency behavior.
4. Define subagent delegation, result envelopes, and handoff provenance.
5. Define hierarchical swarm coordination, concurrency, budgets, and stop conditions.
6. Specify model/tool provider adapters and read-only conformance tests.
7. Inventory Make scenarios and map each operation to a proposed native equivalent; do not patch or activate scenarios.
8. Run test-only orchestration checks where supported and record evaluation/security evidence.

**Exit gate:** role definitions or agent plans are not called a running workforce. No private content reconstruction or unauthorized data access; use only permitted sources and scopes.

## Sprint 5 — SREEK OS and ecosystem integration (8 hours)

1. Audit SREEK OS specifications and execution-base decisions.
2. Define desktop/tablet shell, navigation, and accessibility contracts.
3. Define session, device, and virtual-resource lifecycle.
4. Define SREEK CHAT and communications contracts.
5. Map Console, ATLAS, Agence, TRINE/TRIKA, and SF-001 integration points.
6. Define cross-system identity, event, audit, and error correlation.
7. Run the end-to-end test path in simulation/test mode where available.
8. Produce release-readiness review, evidence index, carryovers, and next-stage recommendation.

**Exit gate:** no OS deployment, device control, production integration, or live operation is claimed without actual verified device/system evidence and explicit authorization.

## Common work rules

- No new spending, paid services, rented infrastructure, or unapproved resource provisioning.
- Preserve existing infrastructure and current repository history; use a dedicated branch and reviewable pull request.
- Documentation and tests accompany implementation.
- No production activation, live external side effects, or Make scenario edits in this programme.
- Fail closed on missing identity, authorization, approval, dependencies, or security evidence.
- Distinguish specified (L1/L2), implemented (L3), tested (L4), integrated (L5), and released/operated (L6) states.
- A test is complete only when its command, environment, result, and commit are recorded. Authored tests are not passing tests.
- Never claim agent swarms, background work, durable persistence, physical GPU execution, or deployment unless directly evidenced.
- Carry unresolved work forward with owner/role, blocker, and next action; do not silently mark it done.

## Continuation protocol

At the beginning of each continuation:
1. Read this plan and the latest execution log.
2. Inspect the repository head, open pull requests, and relevant CI/test evidence.
3. Resume the earliest incomplete sprint and avoid repeating already evidenced work.
4. Make one bounded, reviewable change at a time.
5. Update the execution log and checklist with exact paths, commit SHAs, test results, and limitations.
6. Start the next sprint only after its predecessor's exit review is recorded; carry blockers forward rather than masking them.

Scheduled automatic continuation is not configured by this document. If an automation slot becomes available, it may be used to trigger this continuation protocol; it must not be represented as a continuously running eight-hour worker.

## Programme definition of done

- [ ] Sprint 1 review and deliverables accepted.
- [ ] Sprint 2 review and deliverables accepted.
- [ ] Sprint 3 review and deliverables accepted.
- [ ] Sprint 4 review and deliverables accepted.
- [ ] Sprint 5 review and deliverables accepted.
- [ ] Cross-system acceptance path has test evidence or explicit blockers.
- [ ] All open security, persistence, identity, deployment, and CI limitations are listed.
- [ ] Final programme report links the exact commits, tests, PRs, and carryover issues.
