# Sprint 008 — OpenAI Agent Expansion & Swarm Orchestration

**Branch:** `sprint-008/openai-agent-swarms`  
**Baseline:** Sprint 007 head `b908dab80e8eea7949f39d5d2d41a1f6cb4301ed`  
**Duration:** 21 days — 2026-12-10 through 2026-12-30  
**Status:** Begun; architecture and contract implementation are in progress.  
**Execution posture:** local/source-controlled specification and simulation only.

## Objective

Expand Agence by SETA from single-agent task handling into a governed multi-agent system with:
- 12 named lead agents;
- 36 bounded specialist sub-agents (three per lead);
- four coordinated swarms;
- one Agence Coordinator that assigns work, enforces budgets and policy, and reconciles results;
- an OpenAI provider adapter boundary that can later connect to OpenAI agent capabilities without hard-coding credentials or claiming live API execution now.

This sprint builds the contracts, routing policy, simulation harness, test evidence, and integration plan. It does not represent 49 deployed autonomous agents. The 49 roles are the target logical topology; actual OpenAI agent instances require provider configuration, credentials, approval, and separately verified runtime execution.

## Non-negotiable guardrails

- Keep `main` untouched; all sprint work stays on this branch.
- Preserve Sprint 007 and all prior work; do not recreate or delete existing Make scenarios.
- No production dispatch, external side effects, Make scenario activation, paid usage, or new infrastructure.
- No credentials, API keys, or member data in source control.
- Every delegated task carries a scoped capability, budget, deadline, correlation ID, and evidence requirement.
- Sub-agents cannot grant themselves permissions, change parent scope, or authorize live execution.
- Swarms coordinate only through versioned task/result envelopes; no unrestricted agent-to-agent tool access.
- Fail closed on missing identity, invalid scope, expired grants, failed validation, budget exhaustion, or missing evidence.
- Simulation is not live execution; virtual compute is not physical GPU execution.
- Do not claim tests passed until a runner produces recorded output. Existing CI startup/routing failure remains a known blocker.

## Target topology

| Layer | Target | Responsibility |
|---|---:|---|
| Agence Coordinator | 1 logical controller | Intake, decomposition, routing, budgets, approval gates, final reconciliation |
| Lead agents | 12 | Own bounded domains and accept/return work packages |
| Specialist sub-agents | 36 | Three narrowly scoped specialists per lead |
| Swarms | 4 | Parallel collaboration groups with explicit membership and merge rules |
| Total logical agent roles | 49 | 1 coordinator + 12 leads + 36 sub-agents |

### Four swarms and their lead agents

1. **GOVERNANCE SWARM**
   - Identity & Trust Lead
   - Policy & Capability Lead
   - Audit & Provenance Lead

2. **ENGINEERING SWARM**
   - Planning & Decomposition Lead
   - Architecture Lead
   - Implementation Lead

3. **VALIDATION SWARM**
   - Test Engineering Lead
   - Adversarial Review Lead
   - Release Qualification Lead

4. **SYSTEMS SWARM**
   - TRINE/TRIKA Lead
   - ATLAS/SREEK Simulation Lead
   - SF-001 Data & Ledger Lead

Each lead owns three child roles: a domain researcher, a bounded task specialist, and an independent checker. Child roles inherit the parent task's scope and cannot expand it. The architecture specification names all 36 child roles and their limits.

## 21-day delivery plan

| Days | Workstream | Deliverable | Exit evidence |
|---|---|---|---|
| 1–2 | Agent topology and governance | Agent registry, role catalogue, swarm membership, authority hierarchy | Reviewed role matrix and schema |
| 3–4 | Agent task/result contracts | Versioned agent-task and result envelopes | Valid/invalid fixtures and schema checks |
| 5–6 | Delegation policy | Parent-child scope inheritance, depth/fan-out limits, budgets, deadlines | Deterministic policy tests |
| 7–8 | Swarm coordination | Fan-out, join, quorum, disagreement, timeout, cancellation semantics | State-transition tests |
| 9–10 | OpenAI adapter boundary | Provider-neutral interface and OpenAI adapter specification | Contract tests with fake provider |
| 11–12 | Tool and permission mediation | Tool allowlists, read/write separation, human approval gate | Negative authorization tests |
| 13–14 | Memory and evidence | Provenance, source references, per-agent evidence and conflict records | Audit fixture and replay checks |
| 15–16 | SETA domain integration | TRINE/TRIKA, SF-001, ATLAS, SREEK OS task profiles | Mapping specs and simulation-only fixtures |
| 17–18 | Resilience | Retry ceilings, idempotency, cancellation, partial swarm failure | Failure-injection tests |
| 19–20 | Integration and CI recovery | Aggregate validation, workflow routing diagnosis, mainline comparison | Runner output or explicit admin blocker |
| 21 | Qualification and closeout | Maturity assessment, unresolved risks, next sprint backlog | Evidence-backed release record |

## Work rules

- Coordinator decomposes work into independent tasks with explicit acceptance criteria.
- A lead may delegate to no more than three sub-agents per task; maximum delegation depth is two (Coordinator → Lead → Sub-agent).
- A swarm may run no more than four lead-agent tasks concurrently in simulation; the global budget is bounded by the run envelope.
- A result is not accepted solely because an agent reports success. The assigned checker must validate schema, evidence, and acceptance criteria.
- Conflicting outputs are preserved and escalated; the coordinator must not silently average or discard disagreement.
- Any side effect is denied by default. This sprint's adapters expose simulation and read-only modes only.
- Human approval is required before any future live tool action, external write, purchase, deployment, or Make activation.

## Acceptance criteria

1. The 12 lead roles and 36 sub-agent roles are named, versioned, and mapped to exactly four swarms.
2. Agent-task and agent-result contracts reject missing identity, missing correlation, invalid scope, excessive depth/fan-out, and invalid budgets.
3. The coordinator can simulate fan-out, collection, independent checking, timeout, cancellation, and partial failure deterministically.
4. OpenAI integration is represented by an adapter contract and fake-provider tests; no real API call or credential is required for this sprint.
5. Tool permissions are mediated centrally and inherited downward; children cannot elevate authority.
6. Audit records capture assignment, delegation, tool request, decision, evidence, result, and reconciliation.
7. Domain profiles preserve TRINE/TRIKA, SF-001, ATLAS, SREEK OS, and FVGPU simulation boundaries.
8. Validation is executed and its output recorded, or the precise runner/administrative blocker is documented.
9. No production, Make, paid, physical-GPU, or main-branch change occurs.

## Known blockers carried forward

- Sprint 007's latest push was routed to deleted workflow ID `447797433` (`BuildFailed`) and failed before job creation. No test jobs or logs were produced. An authorized repository administrator must repair Actions workflow registration/routing.
- `npm run validate:all` remains the aggregate target; do not claim hosted success until a job executes.
- Durable SF-001 persistence remains unqualified.
- TRINE/TRIKA Haskell compilation remains unverified.
- OpenAI provider execution is not connected or enabled in this sprint.

## Day 1 start

Day 1 begins with the role registry, agent contract, swarm map, and policy limits. Initial implementation is deliberately simulation-first. The first executable slice will prove deterministic delegation and refusal behavior without calling an external model or tool.

## Closeout rule

A role is not a running agent; a contract is not an integration; a simulation is not a deployed swarm. Every maturity claim must link to source, tests, integration evidence, or operational evidence.

## Day 1 execution log — 2026-12-10

### Committed artifacts

- `specs/agence/SETA-AGENT-SUBAGENT-SWARM-001.md` — authority hierarchy, role catalogue, four-swarm protocol, tool mediation, provider boundary, and maturity rules.
- `specs/agence/agent-registry-1.0.0.json` — machine-readable roster with 12 lead roles and 36 sub-agent roles; all are explicitly `not_instantiated`.
- `schemas/agent-orchestration/1.0.0.schema.json` — bounded task envelope schema.
- `src/agent-orchestration/policy.mjs` — deterministic task validation, parent-child delegation checks, fan-out limits, result reconciliation, and tool-request mediation.
- `tests/agent-orchestration/policy.test.mjs` — 19 policy test cases authored.
- `scripts/validate-agent-orchestration.mjs` — registry count, swarm membership, unique-role, and safety-default validator.
- `package.json` — `validate:agents` added to `validate:all`.
- README and documentation index updated with Sprint 008 references.

### Structural checks performed

- Agent registry JSON parsed successfully.
- Agent task schema JSON parsed successfully.
- Roster counts verified from the fetched registry: 4 swarms, 12 lead roles, 36 sub-agent roles.
- All registered roles report `runtime_status: not_instantiated`.
- Safety defaults verified in the registry: external writes, production dispatch, Make activation, paid usage, and physical-GPU claims are disabled.

### CI and test execution status

The push associated with the latest documentation/package update produced run `48471871658`, routed to deleted workflow ID `447797433`, with conclusion `startup_failure`. No job execution or test result is available. The 19 test cases and registry validator are committed but **not yet executed**. An authorized repository administrator must repair the stale Actions workflow registration/routing before hosted validation can be accepted.

### Branch and safety snapshot

- Latest known commit at this checkpoint: `4d368a26749e90dbb79027cea6502baa1c0ad8dd`.
- Latest comparison against main: 46 commits ahead, 1 behind; main remains untouched.
- Existing Make scenarios remain untouched and inactive.
- No OpenAI API credentials or model calls were used.
- No production dispatch, external write, paid usage, Make activation, deployment, or physical GPU provisioning occurred.

### Day 1 remaining work

- Execute `npm run validate:all` in a functioning runner and attach output.
- Review the delegation policy against the authorization trust model.
- Add deterministic swarm state-machine tests for fan-out, join, timeout, cancellation, and partial failure.


### Day 1 continued — swarm lifecycle slice

- Added `src/agent-orchestration/swarm-state.mjs` with deterministic queued → assigned → running → collecting → checking → terminal transitions.
- Added `tests/agent-orchestration/swarm-state.test.mjs` covering normal progression, independent-check/evidence requirements, collection gates, blocker/cancellation/failure records, partial outcomes, terminal-state behavior, and invalid transitions.
- Total Sprint 008 orchestration test cases authored: 28 (19 delegation/reconciliation cases + 9 lifecycle cases). These remain **authored, not executed** until a working runner is available.
- Latest source commit at this checkpoint: `f51a5dc9fd9b14fbeba72efc6b1a9418bbd40b87`.


## Day 1 closeout — latest repository checkpoint

- Branch head: `4f85e89f589ead7364cdc1a1a24a8767d0ea2f98`.
- Comparison against `main`: 53 commits ahead, 1 behind. The one incoming mainline commit remains unreconciled; do not merge or rebase automatically. `main` is untouched.
- Latest push run: `48472032834`; workflow ID `447797433`; conclusion `startup_failure`; no test job executed. The stale/deleted Actions workflow registration remains the CI blocker.
- The registry and schema JSON were parsed successfully and the roster counts were checked. This is structural inspection, not a substitute for the Node test suite.
- Current authored Sprint 008 test count: 28. Execution status: **NOT RUN / NOT VERIFIED**.
- The sprint remains in progress. Next priority: restore an executable validation path, then implement explicit swarm fan-out/join/cancellation tests and the fake OpenAI provider adapter.
