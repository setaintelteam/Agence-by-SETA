# SETA Platform Integration Architecture Roadmap 001

**Status:** L2 planning architecture; not a deployed system design or implementation claim.  
**Revision:** 0.1.0-draft  
**Repository baseline inspected:** 2026-12-14  
**Target:** Agence by SETA, TRINE, TRIKA, arithmetic services, vGPU/SETA-VH, ATLAS, Console, SF-001, Book-OS and related SETA systems.  
**Operating constraint:** documentation and test-only work first; no new spending, live services, external side effects or physical-compute claims are authorized by this plan.

## 1. Executive objective

Create one coherent SETA computing architecture in which:

- **TRINE** supplies explicit, deterministic arithmetic and computation semantics.
- **TRIKA** supplies typed policy, ownership, effect and isolation semantics.
- **Agence** plans, validates, authorizes and coordinates bounded work.
- **ATLAS** becomes the workload, knowledge, model, simulation and resource-coordination layer, subject to a separately approved implementation specification.
- **SETA-VH / vGPU** models capacity and, only after hardware and security qualification, routes bounded workloads to actual compute providers.
- **console.seta** gives authorized people a clear control, review, monitoring and evidence interface.
- **SF-001** stores durable, versioned task, accounting and audit records only after backend qualification.
- **Book-OS / SETA VERA** preserves packages, datasets, methods, provenance, results and research evidence.
- Other SETA systems integrate through versioned contracts rather than private, hidden coupling.

The platform must be useful at three distinct levels: local deterministic software, controlled virtual-resource simulation, and (only later) verified hosted or physical execution. The interfaces may be designed to support all three, but one level must never be presented as another.

## 2. Repository evidence and present boundaries

This roadmap extends existing artifacts; it does not replace them.

| Existing artifact | What it establishes | What it does not establish |
|---|---|---|
| `specs/trine/TRINE-001-language-baseline.md` | Balanced-ternary digits, Kleene K3, 27-trit TAM direction and `fix<18,9>` requirement | Complete grammar, compiler, TAM execution loop, fixed-point behavior or compiler conformance |
| `trine/` | A narrow Haskell arithmetic reference slice and Cabal tests | A compiled package, full language or production machine |
| `specs/trika/TRIKA-001-language-baseline.md` | Three laws and visibility/ownership design direction | Formal type/effect system, compiler enforcement or sandbox |
| `seta-vh/` and `specs/sreek-os/SETA-VH-001.md` | Typed virtual resource-accounting model and lifecycle design | Durable ledger, authenticated approval, distributed scheduling, hypervisor or physical GPU |
| `src/arithmetic/reference-engine.mjs` | Bounded exact integer reference operations | TRINE/TAM equivalence or GPU acceleration |
| `docs/architecture/INTEGER-REFERENCE-ENGINE-001.md` | BigInt-based integer reference contract | Decimal fixed-point, units, GPU determinism or scientific correctness |
| `docs/architecture/FREE-AND-ON-DEVICE-MODEL-INTEGRATION-001.md` | Provider-neutral integration approach and cost/privacy distinctions | A connected or approved inference provider |
| `docs/architecture/HUGGING-FACE-MODEL-CATALOG-001.md` | Metadata and model-revision catalog requirements | Approved model execution |
| `docs/architecture/RESEARCH-SIMULATION-WORKLOADS-001.md` | Bounded reproducible workload requirements | A production scheduler or research fleet |
| `docs/architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md` | Logical orchestration components and trust boundaries | Selected production identity, runtime, queue or persistence provider |
| `console/SECURITY.md` | Local-only, simulation/test Console guardrails and production release conditions | Production identity, public exposure or operational readiness |
| `specs/sf-001/` | Ledger contract and qualification plan | Certified durable storage |
| `docs/governance/THREAT-MODEL-001.md` | Initial Agence trust boundaries and threat scenarios | Completed platform-wide security assessment |

**Baseline rule:** a path, schema, interface or simulator is evidence of a specification or source artifact, not proof that the related service is deployed.

## 3. Target system map

The platform is divided into planes so that an agent, UI, model or provider cannot silently become an authority.

```text
HUMAN / DEVICE EXPERIENCE
  console.seta | Book-OS | SREEK OS | approved SETA clients
                         |
                         v
CONTROL PLANE
  Identity + Membership + Policy + Approval + Capability Registry
                         |
                         v
AGENCE ORCHESTRATION
  Task Envelope -> Planner -> Dependency Graph -> Dispatcher
       |                |             |             |
       |                |             |             +--> Adapter Registry
       |                |             +----------------> Quotas / Deadlines
       |                +------------------------------> Review / Approval
       +-----------------------------------------------> Task & Result Contracts
                         |
              +----------+-----------+
              |                      |
              v                      v
       ATLAS COORDINATION       MODEL / KNOWLEDGE FABRIC
       Workload catalog         Model catalog + skills
       Research portfolios       Book-OS + SETA VERA
       Resource planning         Provenance / evaluations
              |                      |
              +----------+-----------+
                         |
                         v
EXECUTION PLANE
  TRIKA policy/type gate -> TRINE typed IR -> bounded runtime
          |                      |
          |                      +--> exact arithmetic/reference engine
          +--> effect/capability checks
                         |
                         v
RESOURCE PLANE
  SETA-VH virtual allocation simulator -> scheduler contract
                         |
               qualified compute adapter
                 /       |        \
              CPU      GPU/vGPU   remote provider
                        |         /
                ---- execution ---/
                         |
                         v
DATA / EVIDENCE PLANE
  SF-001 candidate event store + artifacts + checkpoint references
  Book-OS / SETA VERA provenance + reproducible result records
                         |
                         v
OBSERVABILITY & GOVERNANCE
  Console dashboards, audit review, alerts, incident response
```

This is a logical target map. It intentionally does not select cloud vendors, hardware, databases, identity issuers, queues, compiler backends or deployment hosts. Those remain architecture decisions with evidence requirements.

## 4. Responsibilities and non-overlapping authority

| System | Primary responsibility | Must not become |
|---|---|---|
| TRINE | Numeric semantics, arithmetic IR, deterministic computation primitives | Identity provider, authorization engine or arbitrary host shell |
| TRIKA | Type/effect/ownership/capability rules and module isolation | A decorative annotation system or a claim that labels alone make code secure |
| Agence | Task lifecycle, planning, policy orchestration, approvals, adapter routing and normalized results | An all-powerful agent with ambient credentials |
| ATLAS | Research and workload portfolio, resource planning, simulation coordination, artifact relationships and cross-system views | A second conflicting source of truth for identity, approvals or ledger balances |
| SETA-VH / vGPU | Resource request validation, capacity accounting, allocation lifecycle and scheduling interface | Proof of physical capacity, GPU availability or cloud service delivery |
| Console | Human review, administration, status, configuration and audit access | Client-side-only authorization or direct database bypass |
| SF-001 | Versioned durable records, arithmetic events and task/audit history | A name for an in-memory Map, Git files or an unqualified data store |
| Book-OS / SETA VERA | Knowledge packages, scientific sources, artifacts, citations, versions and evidence | A model's self-certification or a source of permission grants |
| Model adapters | Provider-specific inference and normalized model results | Independent permission issuers or trusted code execution authorities |

The identity/policy service is the only authority for authorization decisions. SF-001 is the durable record authority after qualification. The capability registry is the source for allowed operations. A model can suggest an action; it cannot grant itself the ability to perform it.

## 5. Shared contracts required across the platform

Prefer versioned JSON Schema contracts for service interchange and typed internal APIs where code is compiled. Keep a canonical semantic model; do not create near-identical incompatible envelopes in every component.

### 5.1 Core contract family

1. **Principal and membership reference:** opaque principal ID, issuer reference, principal type, tenant/namespace, authentication context, observed time and revocation reference. Never store bearer tokens in the record.
2. **Task Envelope:** existing Agence task contract plus explicit tenant, classification, deadline, idempotency key, resource estimate, input artifact references and requested execution mode.
3. **Plan / Task Graph:** nodes, dependencies, typed inputs/outputs, bounded fan-out, resource ceilings, cancellation, retry class and review checkpoints.
4. **Policy Decision:** exact request digest, principal, operation, resource, mode, policy version, allow/deny reason, time window and required approval references. It is a decision record, not a transferable execution token.
5. **Approval Receipt:** verified approver, exact digest and scope, decision, rationale, expiry, revocation state and evidence link.
6. **Compute Request:** instruction-set/runtime version, workload class, CPU/RAM/GPU/VRAM/storage/network requests, precision profile, data locality, privacy class, task deadline, budget ceiling and provider constraints.
7. **Allocation Receipt:** resource provider, allocation ID, tenant, requested and granted quantities, accounting units, validity window, lifecycle state, and explicit `simulated` versus `provider_confirmed` status.
8. **Computation Run:** source commit, language/compiler/runtime versions, task graph digest, model/data revisions, seed, precision, backend, parameters, limits, output digest and verification record.
9. **Result / Evidence:** status, partial failures, output artifact references, logs summary, resource usage, provenance, verifier outcome and independent review state.
10. **Audit Event:** event ID, sequence, tenant, subject, action, target, outcome, policy/registry versions, previous-event reference or integrity link, and timestamp.

All contracts require compatibility policy, unknown-field behavior, canonical encoding where signatures are used, negative fixtures and migration rules.

### 5.2 Common vocabulary

Use the same meaning across systems for:

- `proposed`, `validated`, `authorized`, `queued`, `reserved`, `running`, `checkpointed`, `verifying`, `completed`, `rejected`, `cancelled`, `timed_out`, `failed`, `unknown`.
- `simulation`, `test_only`, `provider_test`, `live` as separate modes; never treat them as interchangeable.
- `virtual_units`, `provider_reported_units`, and `measured_hardware_metrics` as separate measurement categories.
- `generated`, `schema_valid`, `type_checked`, `tested`, `formally_verified`, `scientifically_validated`, and `human_approved` as distinct evidence states.

## 6. API surface to design

The following are candidate interface operations, not existing endpoints.

| API family | Candidate operations | Required controls |
|---|---|---|
| Agence tasks | submit, inspect, plan, approve, cancel, retry, reconcile | authenticated principal, policy decision, idempotency and task digest |
| TRINE services | parse, type-check, compile, evaluate, format, convert | pinned language version, bounded inputs, deterministic error semantics |
| TRIKA services | check policy, infer effects, validate ownership, inspect capabilities | no ambient authority; fail-closed type/effect validation |
| ATLAS projects | create research project, attach workload, inspect dependencies, compare runs | provenance, project tenancy and authorized membership |
| Compute / vGPU | estimate, request reservation, inspect allocation, release, query capacity | explicit virtual/provider status, quota, deadline and approval rules |
| Model gateway | catalog, evaluate, generate structured output, cancel | data policy, provider availability, consent, budget and output validation |
| Artifacts / Books | register, retrieve, verify digest, publish package, deprecate | license, classification, signatures, provenance and access policy |
| Console | read dashboards, review decisions, manage allowlisted config, inspect audit | server-side authorization, MFA for privileged operations and full audit |

Avoid exposing a generic `run arbitrary code`, `execute shell`, or `root` API to models or ordinary task callers. Any future administrative maintenance channel must be separate, strongly authenticated, scoped and human-controlled.

## 7. Data, arithmetic and provenance strategy

### 7.1 Numeric domains

Keep separate types and contracts for:

- balanced-ternary integers and TAM words;
- exact decimal/fixed-point values, including a fully specified `fix<18,9>`;
- rational values;
- dimensional quantities with units;
- binary floating-point values and declared precision;
- probability/statistical estimates with calibration evidence;
- virtual resource accounting units;
- measured provider/hardware metrics.

No implicit conversion between these domains. A conversion records source type, target type, rounding/overflow policy, precision loss and version.

### 7.2 Arithmetic provenance

Every consequential computed value should be reproducible from the operation, canonical operands, numeric domain, algorithm version, and input artifact digests. For monetary and resource accounting records, use exact arithmetic and explicit rounding policies; do not use binary floating point as the authoritative balance representation.

GPU kernels may use floating point. Their precision, determinism, hardware/backend, compiler and tolerance must be declared. Exact CPU/reference results remain the comparison baseline where appropriate. A GPU result that differs from the declared tolerance is marked discrepant, not silently accepted.

### 7.3 Evidence chain

Use the sequence: source artifact -> normalized dataset -> workload manifest -> immutable run configuration -> task and allocation events -> raw output -> validation -> independent review -> accepted research/evidence record. Preserve negative, failed and inconclusive results.

## 8. Cross-system integration rules

- **Agence to ATLAS:** Agence owns task lifecycle and permission decisions; ATLAS can organize research projects, dependencies and resource plans, but cannot override policy.
- **ATLAS to SETA-VH:** request capacity through a versioned compute request. SETA-VH returns a virtual simulation receipt until a provider adapter is separately certified.
- **SETA-VH to TRINE:** resource arithmetic uses named numeric types and checked operations. Accounting results must match exact reference vectors.
- **SETA-VH to TRIKA:** tenant isolation and approval predicates are policy obligations. Caller-provided actor strings are not identity proof.
- **Agence to LLMs:** models return constrained structured proposals. Agence validates, type-checks, policy-checks and seeks approval before any tool or task executes.
- **Console to all services:** Console uses authenticated service APIs; it does not write directly around policy or audit.
- **SF-001 to all services:** only qualified storage adapters may claim durable writes. Reconciliation is required after ambiguous outcomes.
- **Book-OS / VERA to all services:** every model, dataset, compiler, skill, verifier and result is pinned to a version and provenance record.
- **SREEK OS and other future clients:** consume the same contracts; no client-specific bypass of tenancy, policy or execution-mode constraints.

## 9. Dependency-ordered roadmap

### Phase 0 — Architecture and governance alignment
- [ ] Ratify system responsibilities, canonical vocabulary and control/data-plane boundaries.
- [ ] Complete the decision register: runtime/toolchain, identity issuer, durable event store, queue, signing and provider registry.
- [ ] Define tenant, namespace, data-classification and retention vocabulary.
- [ ] Link existing threat model, Console security, SF-001 qualification and model/skill contracts into one platform review.
- [ ] Document unresolved decisions without silently selecting vendors or incurring cost.

**Exit:** reviewed L2 architecture and decision register; no implementation maturity upgrade.

### Phase 1 — Language and arithmetic contracts
- [ ] Formalize TRINE grammar, numeric types, conversion, division, overflow, rounding and serialization.
- [ ] Formalize TRIKA grammar, ownership, effect system, capabilities, module visibility and isolation.
- [ ] Define shared typed intermediate representation and stable foreign-function boundary.
- [ ] Create cross-language conformance vectors and property-based tests.
- [ ] Compile and run Haskell package tests in an actual GHC/Cabal environment.

**Exit:** independently reproducible conformance suite; compiler/runtime is still not considered production-safe.

### Phase 2 — Deterministic local runtime
- [ ] Build a parser and type checker before a production compiler.
- [ ] Implement a reference evaluator with step, memory, recursion, output and wall-time limits.
- [ ] Add deterministic serialization and replay.
- [ ] Reject network/filesystem/process access by default.
- [ ] Add malformed program, overflow, budget exhaustion and cross-tenant negative tests.

**Exit:** bounded, test-only local runtime with documented language subset.

### Phase 3 — LLM and tool integration
- [ ] Define a model-neutral request/result schema with model, prompt-template, dataset and revision provenance.
- [ ] Use constrained output formats for TRINE/TRIKA proposals.
- [ ] Treat model output, retrieved documents and tool arguments as untrusted.
- [ ] Run type/effect checks and deterministic verification before execution.
- [ ] Build a mock provider and local/offline evaluation harness before any metered provider.
- [ ] Add prompt-injection, data-exfiltration, invalid-output and capability-escalation tests.

**Exit:** model-generated proposals can be safely inspected and rejected; no model can self-authorize execution.

### Phase 4 — vGPU allocation and scheduling simulation
- [ ] Extend SETA-VH with explicit virtual capacity pools, reservation expiry and capacity reconciliation.
- [ ] Define scheduler policies: quotas, fair share, priority, preemption, deadlines, locality and backpressure.
- [ ] Add workload classes and resource estimation contracts.
- [ ] Add multi-tenant, concurrency, duplicate request, capacity exhaustion and crash-recovery tests.
- [ ] Compare exact resource accounting against the TRINE reference arithmetic.

**Exit:** deterministic scheduler simulation with explicit virtual-only labels and test evidence.

### Phase 5 — ATLAS / Console / SF-001 integration
- [ ] Define ATLAS project, dataset, workload, run and artifact relationship contracts.
- [ ] Expose ATLAS planning through Agence task graphs rather than a parallel execution authority.
- [ ] Add Console read-only overview and review workflows first.
- [ ] Qualify SF-001 candidate backend for atomicity, durability, isolation, idempotency, backup and restore.
- [ ] Persist audit, allocation, task and computation records only after backend qualification.

**Exit:** integrated test environment with traceable task-to-result lineage; no production claim.

### Phase 6 — Provider and hardware qualification
- [ ] Define a compute-provider adapter contract and physical resource inventory schema.
- [ ] Assess candidate CPU/GPU providers for identity, isolation, driver/runtime, telemetry, support and cost.
- [ ] Require provider-confirmed allocation and hardware/runtime attestation before claiming hardware execution.
- [ ] Run a limited, authorized benchmark with a strict spend ceiling only after separate approval.
- [ ] Validate rollback, isolation, incident response and operational monitoring.

**Exit:** independently reviewed provider-specific proof of concept, or a documented no-go decision. No automatic production activation.

### Phase 7 — Controlled pilot and operations
- [ ] Establish SLOs, service ownership, capacity alerts, incident response and recovery objectives.
- [ ] Run security review and external penetration assessment appropriate to deployment exposure.
- [ ] Review privacy, licenses, export, retention and deletion requirements.
- [ ] Verify backup recovery and tenant isolation under realistic load.
- [ ] Approve a narrowly scoped pilot with named operators and rollback controls.

**Exit:** release approval tied to a commit and evidence set. L6 only after monitoring and operational support are real.

## 10. Architecture decisions that remain open

| Decision | Options to evaluate | Required proof before selection |
|---|---|---|
| TRINE compiler implementation | Haskell reference-first, Rust, or another formally reviewed implementation | conformance, maintainability, package and portability tests |
| TRIKA enforcement | static type/effect checker plus runtime capability enforcement | negative tests showing forbidden effects cannot cross boundary |
| Intermediate representation | typed canonical IR with stable versioning | round-trip, deterministic serialization and compatibility fixtures |
| Runtime sandbox | process/container/VM/WASM or another isolated execution substrate | threat analysis, escape testing, resource enforcement and deployment portability |
| vGPU scheduler | local simulator first; later a selected provider scheduler | queue/retry/concurrency, quota, isolation and attestation evidence |
| Storage | relational/event/object hybrid or other candidate | SF-001 qualification plan and recovery evidence |
| Identity | trusted OIDC or organization-managed identity | issuer, audience, MFA, revocation, membership and recovery proof |
| Agent/model router | provider-neutral gateway and local/mock implementations | policy-preserving fallback and privacy/cost test |
| ATLAS data model | shared schemas over SF-001 and artifact storage | no competing identity, approval or ledger truth |

## 11. Non-goals and release blockers

This plan does not authorize: paid infrastructure, public deployment, physical GPU provisioning, high-risk live automation, unrestricted shell access, automatic financial actions, clinical decisions, peptide synthesis, dosing or experimentation on people or animals.

The following are hard blockers for any multi-tenant live compute: trusted identity; current authorization and revocation; enforceable sandbox isolation; quota/deadline limits; secret isolation; durable idempotency; audit integrity; qualified persistence; monitoring; incident response; and independent security review.

## 12. How this roadmap is maintained

- Update the roadmap and the relevant subsystem contract in the same pull request.
- Every completed item links to source, a test, a run, a review or a release record.
- Keep proposed architecture, implemented code, passing tests, integrated services and monitored operations separate.
- Record costs and vendor dependencies explicitly; zero-spend remains the default.
- Revisit this roadmap when a decision is accepted, a threat changes, a provider is evaluated or an integration is retired.

## 11. Sprint 018 implementation progress addendum

The following bounded source artifacts have since been added on the Sprint 018 branch:

- TRINE: `src/trine/proposed-reference.mjs` and `src/trine/expression-parser.mjs` provide BigInt arithmetic and an integer-expression parser subset; neither is a full compiler or TAM VM.
- TRIKA: `src/trika/effect-checker.mjs` and `src/trika/visibility-checker.mjs` provide experimental static metadata checks; they do not replace compiler enforcement or runtime isolation.
- Structured interfaces: Draft 2020-12 schemas and synthetic fixtures exist for TRINE/TRIKA vectors and TRIKA effect graphs.
- SETA-VH: Haskell tests now cover virtual GPU count and VRAM capacity limits, exact-capacity reservation and release; GHC/Cabal verification remains pending.
- Hosted JavaScript verification: aggregate run #49442078569 passed 199/199 tests on commit `d3dac96f970688516bcbc352be29f370edca8021`. Later effect-graph/visibility additions require their own successful run.

These additions advance the reference and test layers. They do not establish a full language implementation, production scheduler, physical GPU execution, durable SF-001 storage or production identity.