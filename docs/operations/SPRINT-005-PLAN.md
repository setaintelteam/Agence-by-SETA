# Sprint 005 — Agence Agent & Swarm Operating Fabric

**Status:** Planned and architecture baseline authored; implementation not yet verified.  
**Working branch:** `sprint-003-next-wave` (branch reconciliation remains mandatory).  
**Proposed duration:** 4 weeks after Sprint 004 trust-boundary review.  
**Release status:** Not released. No autonomous production agents, external dispatch, or paid model usage is enabled.

## Mission

Build a larger, modular agent operating fabric for Agence by SETA: a governed registry of specialist agents, nested sub-agent teams, multi-swarm coordination, task decomposition, evaluation, audit, and controlled provider adapters. The objective is to make Agence capable of coordinating many bounded agents without turning agent count into uncontrolled execution authority.

This sprint expands the architecture and testable local contracts. It does not claim that OpenAI Agents have been created in an external account, that models are running continuously, or that a production swarm is active.

## Sprint scale

Ten workstreams, three delivery waves, and a shared verification gate:

- **Wave A — Foundations:** registry, identity, capability, task delegation, hierarchy, and deterministic planning.
- **Wave B — Coordination:** swarm membership, dependency graph, scheduling, shared context, and evaluation.
- **Wave C — Integration readiness:** provider adapter contract, audit/observability, resilience tests, and SREEK/SETA traceability.

## Workstreams

1. **S5-A — Agent registry and role catalogue (P0):** versioned agent definitions; role, owner, model/provider abstraction, allowed tools, input/output contracts, budget ceilings, status, and maturity. Initial role schema and twelve-role catalogue are authored; runtime registry is not implemented.
2. **S5-B — Agent identity and capability isolation (P0):** per-agent identity; least-privilege capability grants; parent delegation cannot exceed parent authority; deny-by-default for missing or unknown grants. Structural role and capability attenuation checks plus an Ed25519 signed-grant verifier are authored; production issuer enrollment, trusted key lifecycle, revocation distribution, and dispatch authorization remain open. A root-to-leaf signed grant-chain verifier now checks parent lineage and strict capability/scope/time attenuation; this remains a verification component, not dispatch authorization.
3. **S5-C — Hierarchical sub-agent delegation (P0):** root orchestrator, swarm coordinators, specialist agents, worker agents, and verifier agents; bounded depth, fan-out, recursion, and task budgets. A simulation-only proposed delegation envelope and structural validator are authored; no sub-agent spawning runtime exists.
4. **S5-D — Swarm planning and dependency DAG (P0):** deterministic decomposition into bounded tasks; dependency validation; cycle detection; deterministic ordering; no implicit dispatch.
5. **S5-E — Scheduler and resource budgeting (P1):** queue states, concurrency ceilings, deadlines, cancellation, retry policy, token/cost/time budgets, and fair-share rules. Simulation only until approved runtime exists.
6. **S5-F — Shared context and memory boundaries (P1):** task-scoped context packets, provenance, source references, retention rules, redaction, and isolation between members/projects.
7. **S5-G — Evaluation and quality assurance (P1):** independent verifier role; acceptance criteria; evidence grading; regression suites; disagreement handling; human review thresholds.
8. **S5-H — Audit and observability (P1):** immutable-intent event model, parent/child trace IDs, agent lineage, decision records, tool-call summaries, cost accounting, and failure taxonomy. Durable storage remains unqualified until SF-001 backend tests pass.
9. **S5-I — Provider/model adapter boundary (P1):** provider-neutral model interface; OpenAI-compatible adapter contract as an option; capability discovery; rate-limit/error normalization; no API key storage in repository; no live calls by default.
10. **S5-J — Integration and release readiness (P1):** SREEK OS/SETA-VH/ATLAS/FVGPU-001 crosswalk, security review, load simulation, documentation, reproducible CI, migration plan, and release gates.

## Initial specialist-agent catalogue

The registry should support multiple instances and versioned role profiles for:

- **Agence Orchestrator:** owns the top-level plan and delegates bounded work.
- **Swarm Coordinator:** coordinates a single swarm and reports aggregate status.
- **Intake Analyst:** normalizes requests and extracts constraints.
- **Planner / Decomposer:** builds dependency graphs and acceptance criteria.
- **Research Agent:** gathers source-backed evidence and provenance.
- **Systems Architect:** maintains interface and dependency consistency.
- **Builder Agent:** proposes or authors bounded source changes.
- **Test Engineer:** creates and executes permitted test plans.
- **Security / Trust Reviewer:** checks capabilities, provenance, and authorization boundaries.
- **Documentation Agent:** maintains specifications, decision records, and release notes.
- **Independent Verifier:** checks deliverables against acceptance criteria without inheriting builder approval.
- **Operations Observer:** monitors simulated queue, budget, and failure state; read-only by default.

Four initial swarm profiles are defined in `examples/agent-swarm/swarm-profile-catalogue-0.1.0.json`: Engineering Delivery, Research and Evidence, Security and Assurance, and Operations and Observability. These are role definitions and proposed team compositions, not claims that deployed model instances or active swarms already exist. One role may have several instances; an instance may serve only one assigned role per task unless the contract explicitly permits otherwise.

## Architecture invariants

- Agents are software principals with explicit identities and scoped capabilities, not unrestricted authorities.
- A parent may delegate only capabilities it possesses and only within the delegated task scope, expiry, and budget.
- Sub-agents cannot grant themselves permissions, expand a parent's scope, or convert a simulation task into a virtual/physical task.
- Maximum delegation depth, fan-out, active agents, task count, retry count, and budget are explicit configuration values. Defaults are conservative and finite.
- Every delegated task has a parent task ID, root trace ID, assigned agent identity, role version, capability reference, deadline, budget, and acceptance criteria.
- Swarm planning creates a plan; it does not dispatch work. Dispatch requires a separate authorized runtime.
- No recursive spawning without a bounded policy; no infinite loops; no hidden background activity.
- Untrusted task content, tool output, retrieved documents, and agent messages are data, never authority-bearing instructions.
- Shared memory is task-scoped and provenance-tagged. Private member data and secrets are excluded from cross-agent context by default.
- Execution classification remains explicit: unknown, simulation, virtual, physical. This sprint's default is simulation; physical execution remains blocked.
- TRINE/TRIKA semantics are preserved; no language/runtime choice is implied by this orchestration design.
- No Make scenario edits or activation, no paid API/model calls, no VPS, and no physical GPU claims.

## Proposed bounded defaults for local planning tests

| Limit | Proposed default | Notes |
|---|---:|---|
| Delegation depth | 4 | Root → coordinator → specialist → worker/verifier |
| Children per parent | 8 | Configurable only through reviewed policy |
| Agents per swarm | 32 | Planning/simulation ceiling, not deployed capacity |
| Concurrent simulated tasks | 64 | No live dispatch implied |
| Retries per task | 2 | Retry only classified transient failures |
| Wall-clock budget per task | 15 minutes | Simulated scheduler policy |
| Root plan budget | 100 task units | Abstract units until provider costing is integrated |
| Spawn policy | Explicit allow-list | No autonomous recursive spawning |

## Current implementation snapshot

- S5-A: role schema, twelve-role catalogue, and research-agent fixture authored; validation pending.
- S5-B: structural agent-definition and capability attenuation checks authored. They do not authenticate identity or grant authority.
- S5-C: simulation-only delegation schema, structural validator, fixture, and negative tests authored. The validator always reports `authorization_established: false`.
- S5-D: bounded swarm-plan schema and structural DAG validator authored.
- No production identity issuer, trusted grant authority, scheduler, provider integration, or dispatch runtime exists.

## Acceptance gates

### Contracts
- [ ] Agent definition schema and role catalogue reviewed.
- [ ] Agent task/delegation envelope schema and versioning policy approved.
- [ ] Swarm plan schema validates parent/child lineage, DAG dependencies, and execution class.
- [ ] Capability inheritance and attenuation rules are testable and deny-by-default.
- [ ] Context packet schema records provenance, scope, and sensitivity classification.

### Algorithms and implementation
- [ ] Deterministic task decomposer emits a stable DAG for the same input.
- [ ] Cycle detection, duplicate task detection, orphan detection, and invalid dependency checks pass.
- [ ] Hierarchy planner enforces depth, fan-out, task, and budget limits.
- [ ] Scheduler simulation handles queue, cancellation, deadlines, retries, and concurrency ceilings.
- [ ] Independent verifier can reject an otherwise complete builder result.
- [ ] Agent failure does not silently mark parent task successful.

### Trust and operations
- [ ] Parent-to-child capability attenuation tests pass.
- [ ] Prompt injection and untrusted-output boundary tests pass.
- [ ] Trace records preserve root, parent, child, agent, role version, and decision references.
- [ ] No provider call occurs in offline tests.
- [ ] No external side effect can occur without an independently authorized dispatch boundary.

### Integration and release
- [ ] Clean-checkout validation and exact-commit hosted CI pass.
- [ ] Security review and architecture decision review are recorded.
- [ ] SREEK OS, SETA-VH, TRINE, TRIKA, SF-001, ATLAS, and FVGPU-001 traceability is updated.
- [ ] Human operator approves any live integration separately.
- [ ] Branch is reconciled with main; no merge without explicit approval.

## Delivery milestones

- **Week 1:** S5-A through S5-D contracts and local deterministic planner.
- **Week 2:** capability attenuation, bounded hierarchy, context packet, and audit event model.
- **Week 3:** simulated scheduler, independent evaluation, and resilience/security tests.
- **Week 4:** provider adapter specification, cross-project integration review, CI, and release decision.

## Dependencies and blockers

- Sprint 004 S4-D evidence/authorization boundary must be reviewed before any physical or live execution design is considered.
- The repository branch is known to have diverged from main; reconcile the main-only workflow commit before relying on hosted CI.
- GHC/Cabal are not available in the current build environment; native Haskell verification requires a suitable reproducible toolchain.
- SF-001 is an in-memory qualification harness only; production audit durability is not established.
- Provider identity, key management, rate limits, and billing controls remain undecided.

## Maturity and non-claims

At kickoff, this sprint is L1–L2: requirements and architecture baseline. No S5 runtime implementation, model deployment, agent account provisioning, persistent swarm, production dispatch, or provider integration is claimed. Advance maturity only with commit-linked source, reproducible tests, integration evidence, and operational review.

## Sprint review template

- Accepted workstreams:
- Deferred workstreams:
- Security findings:
- Test evidence:
- Integration evidence:
- Cost/budget evidence:
- Open decisions:
- Release decision:


## Wave B expansion — context, scheduling, and audit contracts

The next large build adds three provider-neutral foundations while retaining a plan-only execution boundary:

- **S5-F context packet:** `schemas/agent-context-packet/1.0.0.schema.json` and `src/agents/validate-context-packet.mjs` define task/root-trace ownership, bounded lifetime, sensitivity classification, source provenance, content digests, trust labels, and redaction requirements. Raw content and secret fields are rejected from packet items. A source marked `verified_source` is rejected unless a trusted upstream verifier explicitly enables that classification.
- **S5-E deterministic scheduler simulation:** `src/agents/simulate-scheduler.mjs` validates unique tasks, dependencies, cycles, execution class, deadlines, task count, and aggregate budget. It returns a stable topological plan and never executes or dispatches tasks.
- **S5-H audit event contract:** `schemas/agent-audit-event/1.0.0.schema.json` defines trace-linked decision events for proposals, planning, grant verification, delegation, context attachment, evaluation, rejection, and cancellation. The schema is a contract only; durable or tamper-evident storage is not implemented.

The schema-validation script now compiles the context-packet and audit-event schemas in addition to the agent, swarm, delegation, and capability-grant schemas. Tests are authored but remain unexecuted until a clean runtime is available.

The scheduler contract is versioned at `schemas/agent-schedule-plan/1.0.0.schema.json`. It fixes the plan execution class to `simulation`, task states to `planned`, and `dispatch_authorized` to `false`; it caps plans at 64 tasks and 100 budget units. The schema compiler includes this contract.
