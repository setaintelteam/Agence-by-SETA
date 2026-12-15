# Sprint 018 — Platform contracts and checklist advancement

**Status:** IN PROGRESS — documentation and contract foundation  
**Planned programme cap:** 40 focused engineering hours; this is a cap, not elapsed time  
**Execution posture:** repository-only, offline-first, TEST_ONLY; no new spending  
**Branch:** `sprint-018/platform-contracts-and-checklist`

## Mission

Advance more than one SETA workstream in a coordinated sprint. Convert open checklist items into concrete, reviewable contracts and fixtures across Agence Core/Console, queue safety, ATLAS virtual resource governance, SF-001 qualification, TRINE/TRIKA conformance, and operator security. Preserve the current architecture and do not silently select vendors, identity issuers, durable databases, hardware, or paid services.

## Starting evidence and blockers

- Main branch and open work were inspected before this sprint branch was created.
- PR #42 (Sprint 017) remains a separate draft, unmerged change. This sprint branches from main and does not depend on unmerged SF-MASTER code.
- Console local API is a loopback-only development slice with in-memory storage; no production identity, durable persistence, external dispatch, or live operation.
- SF-001 has a qualification plan but no certified durable backend.
- TRINE and TRIKA have preserved language baselines; parser/compiler/type-checker and conformance tests are not established.
- ATLAS/vGPU is simulation/resource-allocation design only; no physical GPU provisioning is implied.
- A genuine npm lockfile and clean `npm ci` remain blocked by the previously recorded package-registry/DNS access issue. Do not fabricate dependency metadata or change CI install mode without real clean-install evidence.

## Workstream allocation (40-hour ceiling)

| Workstream | Planned cap | Deliverables |
|---|---:|---|
| A — Agence API, versioning, queue and lifecycle contracts | 8h | API/error contract, compatibility policy, queue/retry/cancel contract |
| B — Console security and operator readiness | 6h | threat-to-control verification matrix, incident response and release checklist |
| C — ATLAS resource governance and vGPU boundaries | 6h | versioned resource-envelope contract, quota and admission semantics |
| D — SF-001 qualification | 6h | synthetic dataset, backend-neutral test protocol, report template |
| E — TRINE/TRIKA language conformance | 8h | normative cross-language test plan and machine-readable vectors |
| F — Integration, checklist, QA and evidence | 6h | index/checklist/log updates, validation and review evidence |
| **Total** | **40h** | |

Actual elapsed hours remain unmeasured until independently recorded. No background execution is implied.

## Work packages and acceptance gates

### S18-A — Agence API, versioning, queue and lifecycle
- Specify versioned API request/response/error semantics for current local routes and future production routes separately.
- Define backward-compatible, additive, breaking, deprecated, and retired contract changes.
- Specify queue states, admission limits, deadlines, cancellation, idempotency, retry classification, dead-letter handling, and ambiguous provider outcomes.
- Include sequence diagrams and explicit trust boundaries.
- Do not claim production API implementation or queue runtime.

**Acceptance:** contracts are internally consistent with Task Envelope, lifecycle, adapter, authorization, and Console documents; unknown operations fail closed.

### S18-B — Console security and operator readiness
- Map threat-model risks to preventive/detective controls and executable evidence.
- Add incident response phases, severity criteria, evidence preservation, credential containment, recovery and post-incident review.
- Add a production readiness checklist with explicit hard blockers.
- Preserve the loopback/test-only Console boundary.

**Acceptance:** every release gate has evidence requirements and an owner placeholder; no live enablement is authorized.

### S18-C — ATLAS resource governance
- Define bounded virtual resource requests: CPU, memory, storage, queue depth, concurrency, execution time, output bytes and cancellation.
- Specify admission, quota, fairness, reservations, accounting, release and failure behavior.
- Distinguish requested, admitted, simulated, scheduled, provisioned and hardware-verified states.
- Make physical GPU/hardware claims impossible without separate attestation.

**Acceptance:** schema and examples distinguish simulation from physical provisioning and reject unbounded or inconsistent requests.

### S18-D — SF-001 qualification
- Add deterministic synthetic records and a backend-neutral qualification protocol.
- Define exact expected results for integrity, ordering, idempotency, concurrent writers, atomicity, restart, backup/restore, access, retention and export.
- Keep test fixtures synthetic and avoid personal health or member data.

**Acceptance:** qualification can be executed against a named backend with captured environment, commands, outputs, fault model and evidence. No backend is certified by documentation alone.

### S18-E — TRINE/TRIKA conformance
- Convert the preserved language baselines into shared and language-specific conformance matrices.
- Define balanced-ternary arithmetic, K3 truth tables, TAM word boundaries, overflow and fixed-point behavior.
- Define TRIKA Totality/Purity/Isolation, visibility, ownership, borrowing and capability-boundary cases.
- Identify executable vectors, expected results and negative tests before compiler claims.

**Acceptance:** normative semantics and vectors are unambiguous; unimplemented language features remain clearly marked.

### S18-F — QA, review and handoff
- Update checklist and documentation index in the same PR.
- Run only validations supported by available repository/runtime tools; record exact command, commit and result.
- Do not claim local tests unless actually run; inspect hosted Actions for exact commits.
- Review changes for secrets, personal data, unsafe authority escalation, unbounded work and unsupported hardware/storage claims.

## Definition of done

- [ ] API/error and compatibility contracts indexed.
- [ ] Queue/retry/cancellation semantics indexed.
- [ ] Console threat verification and incident response documents indexed.
- [ ] ATLAS resource-envelope contract and bounded examples added.
- [ ] SF-001 synthetic qualification fixture/protocol added.
- [ ] TRINE/TRIKA conformance matrix and vectors added.
- [ ] Documentation checklist updated only for artifacts actually present.
- [ ] Aggregate validation and relevant hosted workflows inspected for exact source commit.
- [ ] PR remains draft until review and evidence are complete.

## Explicit non-goals and controls

No production deployment, Make scenario activation or edits, paid inference, external writes, cloud resource provisioning, identity-provider selection, database selection, secrets, private member data, clinical decision support, compiler/runtime completion claims, or physical GPU claims. Existing services and infrastructure are preserved.
