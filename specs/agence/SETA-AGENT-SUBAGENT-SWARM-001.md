# SETA Agent, Sub-Agent & Swarm Architecture 001

**Version:** 1.0.0  
**Status:** L2 architecture contract; implementation and runtime status tracked separately  
**Owner:** Agence by SETA  
**Related sprint:** Sprint 008 — OpenAI Agent Expansion & Swarm Orchestration

## 1. Purpose

Define a safe, scalable topology for coordinating OpenAI-backed agents, specialist sub-agents, and multi-agent swarms under Agence governance. The design is provider-adaptable: OpenAI is the intended model/agent provider, while task contracts and authorization remain owned by Agence/SETA.

This document specifies logical roles. It does not claim that the listed agents have been instantiated, that an OpenAI API call has occurred, or that a swarm is operational.

## 2. Authority model

`Agence Coordinator → Swarm Lead → Lead Agent → Specialist Sub-Agent`

The Coordinator is the only orchestration authority. It creates a root task, assigns a swarm and lead, enforces policy, and reconciles final outputs. A lead may delegate to at most three named sub-agent roles. Maximum depth is two delegation edges from Coordinator to specialist.

Authority is non-escalating:
- Child scope is the intersection of parent scope, task scope, and centrally granted capability.
- A child cannot mint, widen, transfer, or renew a grant.
- A model response is untrusted data, never an authorization decision.
- Tool adapters independently enforce the same authorization envelope.
- Missing or unverifiable authority fails closed.

## 3. Target logical roster

### 3.1 Governance Swarm

| Lead role | Three specialist sub-agent roles | Boundary |
|---|---|---|
| Identity & Trust Lead | Principal Evidence Analyst; Issuer & Trust Mapper; Revocation/Expiry Checker | Analyze supplied trust evidence; no self-authentication or credential issuance |
| Policy & Capability Lead | Scope Mapper; Capability Registry Analyst; Deny-Reason Reviewer | Evaluate declared policy; cannot grant execution authority |
| Audit & Provenance Lead | Event Recorder; Evidence Linker; Replay/Integrity Reviewer | Preserve evidence and lineage; no silent deletion or rewriting |

### 3.2 Engineering Swarm

| Lead role | Three specialist sub-agent roles | Boundary |
|---|---|---|
| Planning & Decomposition Lead | Requirements Extractor; Dependency Planner; Acceptance-Criteria Writer | Decompose tasks; cannot approve its own completion |
| Architecture Lead | Interface Designer; Threat-Boundary Mapper; Compatibility Analyst | Propose contracts; changes require review |
| Implementation Lead | Contract Implementer; Adapter Implementer; Refactoring Specialist | Work only on assigned branch/files and accepted scope |

### 3.3 Validation Swarm

| Lead role | Three specialist sub-agent roles | Boundary |
|---|---|---|
| Test Engineering Lead | Schema Test Author; Unit Test Author; Integration Test Planner | Create and run permitted tests; report exact evidence |
| Adversarial Review Lead | Prompt-Injection Tester; Authorization Abuse Tester; Failure-Mode Analyst | Probe boundaries in isolated fixtures; no live exploitation |
| Release Qualification Lead | CI Evidence Reviewer; Maturity Auditor; Release Gatekeeper | Verify evidence and blockers; cannot deploy or merge |

### 3.4 Systems Swarm

| Lead role | Three specialist sub-agent roles | Boundary |
|---|---|---|
| TRINE/TRIKA Lead | Balanced-Ternary Specialist; TAM/Type-System Analyst; Language Conformance Checker | Preserve language specifications; compilation claims require compiler evidence |
| ATLAS/SREEK Simulation Lead | ATLAS Scenario Planner; SREEK Session Modeler; Virtual Resource Verifier | Simulation and virtual sessions only; no physical GPU or real-world control claim |
| SF-001 Data & Ledger Lead | Ledger Schema Designer; Persistence Qualification Analyst; Reconciliation Checker | Specify ledger invariants; durable persistence remains unverified until qualified |

The four swarms contain three leads each and nine specialist sub-agent roles each: 12 leads + 36 sub-agents. The Coordinator is a separate root controller.

## 4. Standard task contract

Every task must include:
- `task_id`, `correlation_id`, `parent_task_id` (null only for root);
- `agent_role`, `swarm_id`, `contract_version`;
- `objective`, `acceptance_criteria`, `input_refs`;
- `requested_capabilities`, `execution_mode`;
- `budget` (maximum model/tool calls and token allowance);
- `deadline`, `delegation_depth`, `delegation_limit`;
- `evidence_required`, `idempotency_key`.

Task scope must be explicit. Do not pass secrets or unnecessary personal data into model context. Inputs are references or minimized content, not arbitrary authority-bearing instructions.

## 5. Result contract

Every result includes:
- task and correlation identifiers;
- status: `completed`, `partial`, `blocked`, `refused`, or `failed`;
- structured output references;
- evidence references and validation status;
- model/provider metadata when available;
- tool-use ledger and side-effect declaration;
- unresolved assumptions, disagreements, and error codes;
- checker identity and check outcome.

A lead result is not accepted until an independent checker validates the acceptance criteria. The Coordinator records accepted, rejected, partial, and disputed outcomes separately.

## 6. Swarm coordination protocol

1. **Plan:** Coordinator creates a bounded work package and chooses one swarm.
2. **Fan-out:** The lead assigns up to three independent child tasks with inherited scope.
3. **Work:** Agents operate only within their task contract and tool allowlist.
4. **Collect:** The lead gathers results without discarding failed or dissenting outputs.
5. **Check:** A distinct checker validates schema, evidence, and acceptance criteria.
6. **Resolve:** Conflicts are recorded; the Coordinator may request a bounded retry or human decision.
7. **Commit:** Only the authorized implementation path may propose source changes; repository writes remain separately permissioned.
8. **Reconcile:** Coordinator emits one final status with evidence and open blockers.

### Coordination limits

- Maximum delegation depth: 2.
- Maximum child tasks per lead task: 3.
- Maximum concurrent lead tasks per swarm simulation: 3.
- Maximum active swarm count per orchestration run: 4.
- Retry ceiling: 2 attempts per task unless a new authorized run envelope is issued.
- Budget exhaustion, timeout, cancellation, or policy denial terminates the affected branch and is surfaced to the parent.
- No implicit recursive delegation or autonomous swarm expansion.

## 7. Tool and OpenAI provider boundary

The OpenAI adapter is responsible for translating the Agence task/result contracts into the selected OpenAI agent/runtime interface. It must not become the source of truth for identity, permission, audit, or business policy.

Required adapter methods (logical interface):
- `create_run(taskEnvelope)`
- `poll_run(providerRunId)`
- `cancel_run(providerRunId)`
- `normalize_result(providerResponse)`
- `record_usage(providerUsage)`

The fake provider must implement the same interface for deterministic tests. Real provider configuration, API keys, billing, and network execution are excluded from this sprint. Do not store credentials in repository files.

Tool access is mediated by capability allowlists:
- `read`: explicitly scoped repository/specification reads;
- `propose`: produce patches or recommendations without applying them;
- `write_branch`: branch-scoped writes after authorization;
- `external_write`: denied in this sprint;
- `production_dispatch`: denied in this sprint;
- `make_activate`: denied in this sprint;
- `paid_usage`: denied in this sprint.

A model's suggestion to call a tool is only a request. The trusted adapter checks the task envelope, principal evidence, scope, mode, expiry, budget, and approval state before every action.

## 8. Safety, privacy, and trust

- Treat all model outputs, retrieved documents, tool results, and sub-agent messages as untrusted.
- Prevent prompt injection from changing system policy, scope, tool permissions, or output destinations.
- Minimize data passed to sub-agents; use references and redaction where possible.
- Keep tenant/member data isolated by principal and task.
- Record provenance for external sources and tool outputs.
- Do not expose secrets in prompts, logs, fixtures, or audit records.
- Human approval is required for future external writes, financial actions, deployment, production dispatch, or Make activation.
- Fail closed on missing evidence, malformed envelopes, scope mismatch, expired grants, unrecognized roles, and conflicting authority.

## 9. SETA domain integration

- **TRINE/TRIKA:** typed task attributes and policy semantics may be represented in adapters; language runtime/compilation is not implied.
- **SF-001:** audit and result events may target the SF-001 ledger contract; persistent storage is not claimed.
- **ATLAS:** swarms may coordinate simulation workloads and scenario metadata; no physical-world agency is implied.
- **SREEK OS:** session/desktop agents remain test or simulation roles until independently authorized and verified.
- **FVGPU-001:** resource allocation remains virtual/simulated; `physical_gpu_claim=false` is mandatory in simulation fixtures.

## 10. Maturity and evidence

- L1: role catalogue and requirements documented.
- L2: contracts, schemas, and coordination rules specified.
- L3: deterministic policy and simulation code committed.
- L4: tests pass in a reproducible runner with recorded output.
- L5: OpenAI adapter and dependent systems integrated and verified.
- L6: operational release, monitoring, support, and governance established.

No role or swarm may be called deployed based on a role catalogue or simulated run.
