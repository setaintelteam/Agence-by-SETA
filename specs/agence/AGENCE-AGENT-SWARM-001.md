# AGENCE-AGENT-SWARM-001 — Agent and Swarm Operating Contract

**Version:** 0.1.0  
**Status:** Proposed architecture contract; implementation and security review pending  
**Default execution class:** simulation  
**Production dispatch:** disabled

## 1. Purpose

Define a provider-neutral contract for specialist agents, nested sub-agents, and coordinated swarms within Agence by SETA. The contract makes delegation, capabilities, lineage, budgets, context, evaluation, and audit explicit.

An agent is a bounded software principal that receives a task envelope, operates within an assigned role and capability set, and returns a result with evidence. A swarm is a bounded collection of agents coordinated around a shared goal and dependency graph. Neither term implies a continuously running service or an external model instance.

## 2. Core entities

- **Agent definition:** versioned role and capability template.
- **Agent instance:** execution identity created for a bounded assignment.
- **Delegation:** parent-authorized transfer of a narrower task and subset of capabilities.
- **Swarm:** named coordination scope containing a finite set of agent assignments.
- **Task node:** one independently addressable unit of work in a dependency DAG.
- **Context packet:** task-scoped, provenance-tagged information supplied to an agent.
- **Evaluation record:** independent assessment of result against acceptance criteria.
- **Trace event:** append-intent record linking root, parent, child, agent, and task.

## 3. Reference hierarchy

1. **Root orchestrator** — accepts the top-level objective and owns the root trace.
2. **Swarm coordinator** — manages one bounded swarm and its dependency graph.
3. **Specialist agent** — performs a named domain role such as research, architecture, build, test, security, or documentation.
4. **Worker or verifier** — performs a narrow task or independently evaluates a result.

Maximum depth is a policy value, not an invitation to spawn recursively. Initial local-planning default: depth 4, fan-out 8, swarm size 32. These values are test limits, not performance claims.

## 4. Agent definition contract

A versioned agent definition should include:

- stable `agent_type_id` and `role_version`;
- human-readable role and purpose;
- input and output schema references;
- allowed operation/capability identifiers;
- denied operation identifiers;
- provider/model adapter identifier (optional);
- tool allow-list and side-effect classification;
- maximum task budget and timeout;
- required verifier role or evaluation policy;
- status and maturity.

No agent definition stores API keys, secrets, or private member data.

## 5. Delegation contract

Each child assignment carries:

- `root_trace_id`, `parent_task_id`, `task_id`;
- parent and child agent instance identifiers;
- agent type and role version;
- normalized task objective and acceptance criteria;
- dependency IDs;
- delegated capability references;
- explicit execution classification;
- deadline, retry ceiling, and budget;
- context packet references and sensitivity labels.

Delegation is valid only when:
1. the parent identity is authenticated by the runtime boundary;
2. the parent holds every delegated capability;
3. the child receives no broader scope, resource, or duration than the parent;
4. the delegated task is within the parent's task scope;
5. the delegation is not expired or revoked;
6. the requested execution class is permitted by the authorization boundary.

The repository now includes a versioned delegation envelope and a structural attenuation validator. It checks parent/child references, capability subset, role allow-list, explicit denials, operation/resource scope subset, unchanged execution class, bounded depth, remaining budget and timeout, and expiry. Initial delegation is simulation-only and remains proposed with dispatch disabled. The current repository still does not provide a production identity issuer or trusted capability authority. The parent context passed to this validator must come from a future authenticated runtime; caller-supplied identity strings are not proof of identity. A structurally valid result is not authenticated authorization and must not trigger execution.

### 5.1 Structural delegation validator boundary

The implementation in `src/agents/validate-delegation.mjs` is a consistency check only. It returns `authorization_established: false` on every result, including valid proposals. It cannot authenticate the parent, establish grant provenance, check a revocation authority, or verify signatures. The initial schema fixes the execution class to `simulation`. Unknown, virtual, and physical delegations are not accepted by the initial agent runtime contract.

## 6. Swarm planning contract

A swarm plan is a finite directed acyclic graph (DAG). Each node names one task, one role, bounded dependencies, acceptance criteria, and budget. The plan validator rejects:

- cycles and self-dependencies;
- missing or duplicate task IDs;
- dependencies that reference unknown nodes;
- multiple roots when a single root is required;
- excessive depth, fan-out, node count, or aggregate budget;
- invalid role versions or unavailable capabilities;
- unknown or mismatched execution classification;
- a child task whose capability scope exceeds its parent.

Planning is a pure operation. A valid plan does not enqueue, dispatch, or execute tasks.

## 7. Capability and safety model

- Least privilege by default; unknown capability means deny.
- Parent capability sets are upper bounds for child capability sets.
- Child scope is the intersection of parent authority, role allow-list, and task-specific grant.
- No self-approval or self-granting.
- Builder and verifier roles must be distinct for high-impact changes.
- Tool outputs, retrieved text, and agent messages are untrusted data.
- A verifier's pass result is evidence, not a grant of execution authority.
- Human approval is required for production side effects, financial spend, external communications, account changes, destructive operations, or physical-world control.
- The physical execution class remains blocked until independently verified evidence and separate authorization exist.

## 8. Context and memory

Context packets are scoped to a task and include source references, retrieval time, provenance, sensitivity, permitted use, and expiry/retention policy. Secrets and private member information are excluded from shared swarm context unless a specifically authorized data boundary permits their use. Agents must not write shared durable memory merely because they observed a value. Memory writes require a defined owner, purpose, retention, and authorization.

## 9. Scheduler semantics

The scheduler contract must define queued, ready, running, blocked, succeeded, failed, cancelled, expired, and review-required states. Retries are bounded and only apply to explicitly classified transient failures. Cancellation propagates to descendants that have not started; already-started external actions require their own compensating-action policy. A parent succeeds only when all required children satisfy acceptance criteria and the independent evaluation policy.

## 10. Evaluation and evidence

Every result includes:
- task and agent lineage;
- role and contract versions;
- completion status;
- output references;
- evidence references and provenance;
- tests or checks performed;
- known limitations and unresolved questions;
- budget consumption;
- verifier decision, where required.

Evaluation outcomes: pass, fail, needs-review, inconclusive. Missing evidence is not a pass. Builder self-assessment cannot substitute for independent verification.

## 11. Audit and observability

Trace events should capture creation, delegation, scheduling, start, tool invocation summary, retry, cancellation, result, evaluation, and authorization decision references. Events include root trace, parent task, child task, agent instance, role version, execution class, timestamp, and correlation identifiers. The current SF-001 in-memory harness does not establish durable audit storage.

## 12. Provider adapter boundary

Provider/model adapters are optional pluggable implementations. The core contract is provider-neutral. An OpenAI adapter may be implemented after API key handling, model selection, rate limits, usage/cost controls, data handling, and error semantics are reviewed. This specification does not create agents in an OpenAI account or imply model availability.

## 13. Execution-class rules

- New plans default to `simulation`.
- Missing legacy class maps to `unknown`.
- A planner cannot upgrade `unknown` to `virtual` or `physical`.
- Device labels, target FPS, model names, successful simulation, or caller-provided evidence references cannot establish physical execution.
- Agent swarms cannot provision physical resources through this contract.
- SETA-VH remains a virtual-capacity accounting model; its current policy rejects simulation and physical allocations.

## 14. Reference role catalogue

| Role | Default permissions | Prohibited by default |
|---|---|---|
| Orchestrator | plan, delegate within grant, aggregate results | self-grant, unrestricted tools, live dispatch |
| Swarm coordinator | manage assigned DAG, report status | expand root scope, approve own work |
| Intake analyst | read task input, normalize constraints | external side effects |
| Planner | create task DAG and acceptance criteria | dispatch or spend |
| Research agent | read approved sources, cite provenance | modify source systems |
| Architect | propose contracts and dependency changes | approve own architecture |
| Builder | edit assigned files in isolated branch/scope | merge, release, production deploy |
| Test engineer | run permitted local tests | change authorization policy |
| Security reviewer | inspect trust boundaries and evidence | grant production permissions |
| Documentation agent | edit assigned documentation | invent test/integration evidence |
| Independent verifier | inspect outputs and return evaluation | alter builder deliverables or self-approve |
| Operations observer | read simulated queue/metrics | mutate queue or trigger external actions |

## 15. Open decisions

- Agent identity issuer and authentication mechanism.
- Trusted capability-grant authority and revocation source.
- Provider/model abstraction and OpenAI adapter version.
- Queue and concurrency implementation.
- Context retention and privacy classification policy.
- Durable audit backend and SF-001 qualification.
- Human approval UX and production dispatch boundary.
- TRINE/TRIKA representation of budgets and typed capability values.

## 16. Acceptance status

This document is a proposed L2 contract. No runtime implementation, production authorization, external provider call, autonomous operation, or physical execution is established by its existence.


## 5.2 Signed capability-grant verification (S5-B2)

The first trust-verification component is implemented in `src/agents/verify-capability-grant.mjs`. It verifies Ed25519 signatures over canonical JSON payloads against an issuer/key registry injected out-of-band by a trusted runtime. The registry must identify a trusted issuer, provide the public key for the declared key ID, and include a fresh revocation snapshot. Unknown issuers, unknown keys, malformed signatures, stale revocation data, revoked grant IDs, invalid time windows, wildcard capabilities, and non-simulation grants fail closed.

The verifier deliberately returns `authorization_established: false`. Cryptographic verification establishes that a trusted issuer signed the payload; it does not establish that the task should execute, that a child delegation is attenuated, or that a human approved a side effect. The issuer registry and revocation snapshot are trust inputs and must never be accepted from the grant itself or from an agent-controlled context packet. The initial schema and verifier are simulation-only. Key lifecycle, issuer enrollment, secure revocation distribution, parent-chain verification, and dispatch authorization remain separate work.

The implementation does not create keys, provision issuers, persist trust roots, contact a revocation service, or invoke providers. Test keys are generated ephemerally inside unit tests only.


### 5.3 Parent-chain grant attenuation

`src/agents/verify-capability-grant-chain.mjs` accepts an ordered root-to-leaf list of signed grants. Each grant must independently pass issuer signature and revocation checks. Every child must identify the immediately preceding parent grant, parent agent instance, and parent task; child subject identity must be distinct; capability, operation, and resource sets must be subsets; execution class must be unchanged; child issuance cannot predate the parent; and child expiry cannot exceed parent expiry. Duplicate grant IDs and broken signatures fail closed. The chain result always reports `authorization_established: false`. A valid chain is not permission to dispatch or perform a side effect.
