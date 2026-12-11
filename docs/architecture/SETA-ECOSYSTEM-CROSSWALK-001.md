# SETA Ecosystem Architecture and Evidence Crosswalk 001

**Status:** Sprint 1 working baseline; not an approved production architecture.  
**Date:** 2026-12-11  
**Programme:** [SETA Five-Sprint Programme 005](../operations/SETA-FIVE-SPRINT-PROGRAMME-005.md)

## 1. System roles and boundaries

| System | Intended responsibility | Current repository evidence | Explicit gap / boundary |
|---|---|---|---|
| SETA Console | Governed control-plane interface for identity-aware service discovery, task intake, policy decisions, and operator visibility | `console/README.md`; local Node HTTP API, health/catalogue endpoints, test-only task intake and in-memory lifecycle | No hosted UI, production identity/MFA, durable SF-001, production dispatch, key management, or live execution |
| ATLAS | Infrastructure and service coordination layer: repository/service registry, virtual resource coordination, storage qualification, and mesh architecture | README names ATLAS as a simulation/repository-workflow domain; references `specs/atlas/` in intended layout | Direct fetch of `specs/atlas/README.md` and `specs/atlas/ATLAS-001-ARCHITECTURE.md` returned NOT_FOUND; dedicated ATLAS specification is an immediate documentation gap |
| Agence by SETA | Task intake, planning, bounded delegation, adapter dispatch, result normalization, and evidence | `docs/architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md`; task envelope/lifecycle; validators; workforce architecture and role registry | Workforce document is L2 design; no verified multi-agent runtime, durable queue, or live adapter execution |
| SREEK OS | User-facing desktop/tablet/session environment and ecosystem access surface | `specs/sreek-os/SETA-VH-001.md`; `seta-vh/` simulation package | SETA-VH-001 is virtual-resource simulation, not a production OS, desktop shell, or deployed session service |

## 2. Shared foundation contracts

These are cross-system dependencies. A component is not shared merely because multiple documents mention it; integration requires a versioned contract and tests.

| Foundation | Required contract | Current evidence | Gate before integration |
|---|---|---|---|
| Identity and principal | Issuer, subject, lifecycle, verification, expiry, revocation, tenant/member mapping | Trust-model and authorization design documents | Select and verify authoritative issuer; caller assertions alone never establish identity |
| Authorization | Principal + operation + resource + mode + policy version + approval evidence | Capability evaluator and decision-record schema/semantic validator | Verify signatures/authority, scope, revocation, expiry, and durable audit independently |
| Task envelope | Versioned request, actor, operation, resource, mode, constraints, idempotency | Task Envelope schema, validator, lifecycle helper | Compatibility and negative tests; no unresolved numeric legacy mappings |
| Evidence/event record | Correlated event IDs, source revision, actor, decision, result, timestamps, provenance | Decision record and execution-log conventions | Tamper-evident durable append and access policy |
| Arithmetic | Canonical numeric representation, TRINE/TAM semantics, TRIKA typing/isolation | TRINE/TRIKA baselines and initial Haskell packages | GHC/Cabal compile evidence, conformance vectors, interoperability tests |
| SF-001 persistence | Ledger invariants, transaction boundary, ordering, duplicate handling, recovery | Ledger contract and persistence qualification plan | Named backend passes integrity, durability, backup/restore, concurrency, and recovery tests |
| Resource registry | Declared capability, limits, ownership, status, accounting, provenance | SETA-VH-001 virtual resource package and Console catalogue | Distinguish simulated records from provider-backed resources and physical hardware |
| Adapter interface | Version, operations, capabilities, modes, schemas, timeout, cancellation, idempotency, errors | Provider adapter contract and Make mapping | Read-only conformance first; writes require explicit approval and release gates |

## 3. Dependency order

1. **Canonical contracts:** task envelope, identity requirements, capability/approval model, event/evidence format, arithmetic and resource schemas.
2. **Deterministic local core:** validators, lifecycle state machines, policy evaluation, read-only adapters, local Console APIs.
3. **Persistence qualification:** SF-001 backend-neutral tests first; select no backend until requirements and evidence justify it.
4. **ATLAS registries:** repository/service/resource declarations backed by validated contracts and explicit simulation labels.
5. **Agence orchestration:** dispatcher and bounded agent runtime only after task state, permissions, budget, cancellation, and audit contracts exist.
6. **SREEK OS integration:** session/UI/communications clients consume stable APIs; they do not bypass Console or authorization boundaries.
7. **Controlled integration:** end-to-end test mode with evidence correlation; live side effects remain separately gated.

## 4. Make migration register

| Legacy workflow area | Native target | Current state | Migration rule |
|---|---|---|---|
| Task intake and safety gate | Agence task envelope + Console validation/policy | Contract and local test-only intake exist | Inventory inputs, selectors, modes, and failure semantics before parity claim |
| Universal tool dispatcher | Agence dispatcher + provider adapter registry | Adapter contracts and workforce design exist | Implement read-only/test adapter first; compare outputs and errors |
| Identity registry/evaluator | Console identity and authorization service | Design and candidate evaluation artifacts exist | Do not treat caller-supplied assertions as verified identity or approval |
| Deliverable maturity evaluator | Repository evidence/maturity checks | Maturity scale and docs conventions exist | Evaluate linked artifacts and test results, not unchecked booleans |
| Release readiness gate | CI + security + human approval | Guardrail documents exist | No release/production transition without explicit human approval |
| SF-001 arithmetic registry | Qualified ledger/storage service | Contract and qualification plan exist | Do not claim persistence parity before named-backend recovery tests |

**No Make scenario was inspected or modified as part of this crosswalk.** This register is a migration planning baseline, not a parity certification. A complete inventory must be sourced from the user's current Make workspace before any replacement or retirement decision.

## 5. End-to-end acceptance path

The first integrated acceptance test should remain test-only:

1. A test principal submits a versioned task envelope to Console.
2. Console validates schema and records a fail-closed policy decision.
3. Agence accepts only the authorized test task and decomposes it into bounded steps.
4. ATLAS returns a declared simulated resource or read-only service capability.
5. Agence invokes a deterministic local/read-only adapter and normalizes the result.
6. SF-001 test harness records a simulated ledger/event result; no durability is claimed unless a qualified backend is actually used.
7. SREEK OS test client displays task status from the documented API contract.
8. All steps share correlation IDs and link to source revision, test output, and audit evidence.
9. Negative cases prove denial for invalid schema, missing authority, scope mismatch, expired approval, unsupported mode, duplicate idempotency key, and adapter failure.

## 6. Sprint allocation

- Sprint 1: complete this architecture/evidence crosswalk, domain matrices, dependencies, Make register, and acceptance plan.
- Sprint 2: advance Console, identity/authorization contracts, TRINE/TRIKA conformance, and SF-001 qualification.
- Sprint 3: create the missing ATLAS specification and define registries, virtual compute, mesh, and storage boundaries.
- Sprint 4: advance Agence workforce runtime design/implementation and native Make parity in test mode.
- Sprint 5: specify SREEK OS user/session surfaces and verify the cross-system test path.

## 7. Open decisions and blockers

- Identity issuer and authoritative grant/approval source are unselected.
- Revocation and cryptographic evidence verification are not established.
- Durable SF-001 backend is not qualified.
- Runtime/deployment, queue, retry, timeout, and cancellation choices remain open.
- ATLAS specification is missing at the paths referenced by this repository's README.
- Developer-agent runtime dependencies are not installed or authorized; workforce architecture remains design-only.
- Hosted CI and clean-checkout validation evidence must be rechecked against current branch/commit.
- No Make scenario inventory or parity proof is included here.
- No production deployment or physical GPU execution is established.

## 8. Evidence and change control

Update this crosswalk in the same pull request as material architecture changes. For each status upgrade, attach the exact file path, commit, test command/result, CI run URL, and limitation. Keep L0–L6 maturity claims consistent with the root README. Do not convert an open decision into an assumed implementation choice.
