# Developer-Agent Workforce 001

**Status:** L2 — architecture and interface contract specified; no runtime implementation is claimed.  
**Date:** 2026-12-10  
**Owner:** Agence Core  
**Scope:** A TypeScript-first, user-controlled developer workforce for repository engineering.

## 1. Decision summary

Build one **Lead Developer Agent** that remains accountable for the plan and final result. It may call bounded specialist agents as tools for independent work. Use handoffs only when a specialist genuinely needs to own a separate interaction. Start with a small, sequentially verifiable workflow; add parallel execution after task contracts, budgets, cancellation, and evidence capture are tested.

Recommended first runtime: **OpenAI Agents SDK for TypeScript** (`@openai/agents`) with Zod v4 for typed input/output contracts. The repository currently declares Node >=20, ESM, Node's built-in test runner, and AJV-based schema validation; it does **not** yet declare the Agents SDK or Zod. Treat SDK adoption as a proposed dependency change, not an installed capability.

Official references:
- [Agents SDK for TypeScript](https://openai.github.io/openai-agents-js/)
- [SDK orchestration patterns](https://developers.openai.com/api/docs/guides/agents/orchestration)
- [Agent definitions](https://developers.openai.com/api/docs/guides/agents/define-agents)
- [Tracing](https://openai.github.io/openai-agents-js/guides/tracing/)
- [Model catalog](https://developers.openai.com/api/docs/models)
- [API pricing](https://developers.openai.com/api/docs/pricing)

## 2. Workforce topology

| Role | Responsibility | Required output | Default permissions |
|---|---|---|---|
| Lead Developer | Intake, decomposition, dependency graph, model/budget selection, merge recommendation, final report | Approved plan, task graph, integrated result | Read project context; dispatch bounded tasks; cannot bypass approval gates |
| Architect | System boundaries, ADRs, interfaces, migration and failure analysis | Design brief, diagrams in text/Mermaid, ADR proposal | Read repository; propose only |
| Researcher | Verify docs, APIs, versions, licenses, pricing, alternatives | Source-backed research memo with retrieval date | Read-only web/docs; no account changes |
| Implementer | Make a narrowly scoped code change against an assigned contract | Patch, changed-file list, tests run, known gaps | Isolated branch/workspace; no secrets; no production deploy |
| Tester | Create/run unit, integration, regression, and adversarial tests | Reproducible test report and failure artifacts | Test environment only; may not weaken assertions to pass |
| Security Reviewer | Threat-model changes, inspect permissions, dependencies, injection and secret exposure | Findings by severity with evidence and remediation | Read-only review; cannot approve own remediation |
| Documentarian | Keep README, API contracts, runbooks, decision records and changelog aligned | Documentation patch and traceability map | Docs branch/workspace; no release authority |

The Lead is the only default integrator. Specialist outputs are proposals until the Lead validates them. For material changes, the Security Reviewer and Tester must be independent of the Implementer.

### Parallelism rule

Parallelize only tasks with disjoint files or stable interfaces. A safe initial cap is **three concurrent specialist runs**, configurable downward; do not equate a larger agent count with greater throughput. Serialize edits to shared files and all integration/release actions. Nested delegation is disabled in the first implementation. Later nesting must inherit the parent task's scope, deadline, model/cost budget and tool permissions, with a maximum depth of one additional level until evaluated.

## 3. Task contract

Every delegated task uses a versioned envelope. Required fields:

- `task_id`, `parent_task_id`, `project_id`, `contract_version`
- `objective`, `context_refs`, `input_artifacts`, `acceptance_criteria`
- `assigned_role`, `allowed_tools`, `denied_actions`, `workspace_ref`
- `depends_on`, `deadline`, `max_model_calls`, `max_input_tokens`, `max_output_tokens`, `max_cost_usd`
- `status`, `created_at`, `updated_at`, `attempt`
- `result_summary`, `output_artifacts`, `tests`, `evidence_refs`, `risks`, `handoff_to`

Use explicit states: `queued → ready → running → review → accepted`; terminal alternatives are `blocked`, `rejected`, `cancelled`, and `failed`. State transitions are validated; a specialist cannot mark its own work `accepted`.

Outputs must be structured and concise. A completion claim without artifact references and test evidence is incomplete. Never store API keys, passwords, private user data, or unrestricted conversation dumps in task context.

## 4. Handoff protocol

1. Lead writes the objective, non-goals, acceptance criteria, dependencies, permission envelope and budget.
2. Dispatcher checks the task schema, available budget, concurrency cap and role/tool allowlist.
3. Specialist receives only the relevant context excerpts and artifact references, not the entire project history by default.
4. Specialist returns a typed result: summary, artifacts, tests, citations/evidence, risks, remaining work and actual usage if available.
5. Lead validates schema, checks dependencies and compares output against acceptance criteria.
6. Tester runs the required test set; Security Reviewer independently reviews security-sensitive changes.
7. Lead integrates only accepted patches, records provenance and requests human approval for protected actions.
8. Lead emits a status report: completed, blocked, tests, spend, decisions, risks and next action.

Use SDK **agents-as-tools** for specialist consultations while the Lead retains control. Use a handoff only for a branch where the specialist must own the next user-facing turn. The SDK provides tracing, guardrails, sessions, tools and human-in-the-loop patterns; these do not remove the need for application-level authorization, storage, cost accounting or approval logic.

## 5. Shared project context and memory

Keep canonical project state outside model context:
- Git repository = source, specs, ADRs, schemas, tests and review history.
- Task store = task envelopes, status, parent/child relations and idempotency keys.
- Artifact store = patches, test logs and research snapshots, referenced by immutable IDs/checksums.
- Context assembler = role-specific, minimal excerpts plus relevant decisions and file paths.
- Run ledger = model/provider/version, prompt/template version, tool calls, timestamps, token usage where available, estimated/actual cost, approvals, failures and trace IDs.

Do not treat model conversation history as the source of truth. Context must be reproducible from repository revision + task envelope + referenced artifacts. Add retention controls and a user-accessible export/delete policy before storing personal or sensitive data.

## 6. Model and cost routing

Use capability-based routing, not one premium model for every role. Re-check the live [model catalog](https://developers.openai.com/api/docs/models) and [pricing](https://developers.openai.com/api/docs/pricing) before each budget decision; prices and availability can change.

As observed in the official model catalog on 2026-12-10:
- GPT-6.2 Astra: strongest option listed for hardest reasoning/coding; $8 input / $40 output per million tokens.
- GPT-6.2 Sol: balanced general-purpose work; $2 / $10 per million tokens.
- GPT-6 Luna: high-volume focused work; $0.10 / $0.50 per million tokens.
- GPT-6.1 Terra: efficient visual reasoning/computer-use and writing; $1 / $5 per million tokens.

Suggested starting policy, subject to availability and task evals:
- Lead planning and final review: Sol; escalate a difficult architecture/security ambiguity to Astra.
- Research extraction, documentation formatting and simple classification: Luna or Terra.
- Implementation: Sol for ordinary changes; Astra only for high-complexity changes after a small eval.
- Testing: deterministic test runners first; model assistance only for test design, failure triage and fuzz-case suggestions.
- Security: deterministic scanners and policy checks first; model review is supplementary and never a substitute for tests or qualified review.

Illustrative token-only estimate for one workload of 100k input + 20k output tokens, excluding tools, storage, retries and any other charges: Astra about $1.60; Sol about $0.40; Terra about $0.20; Luna about $0.02. This is arithmetic from listed per-token rates, not a quote or a forecast. Enforce per-task and per-run ceilings, reserve budget for retries, and stop dispatch when a ceiling is reached. No paid API usage is authorized by this document.

## 7. Safety, security and user control

- Default to read-only tools. Grant write access only to a scoped branch/workspace and only for the assigned files.
- Never expose API keys to model prompts or specialist agents. Use server-side secret storage and short-lived scoped credentials.
- Treat repository content, issues, web pages, dependencies and tool output as untrusted data, not instructions.
- Require human approval before merging to protected branches, publishing releases, deploying, changing billing, contacting third parties, deleting data, or executing irreversible actions.
- Run code in an isolated, disposable workspace with network access denied by default; allowlist any required endpoints.
- Pin dependencies, generate lockfiles and SBOMs, scan dependencies and secrets, and review licenses.
- Record immutable audit events for dispatch, tool invocation, approval, patch, test, rejection and release.
- Support cancellation, timeouts, retry limits, idempotency, rollback and circuit breakers.
- Do not let the same agent both implement and independently approve the same security-sensitive change.
- No autonomous purchasing, account creation, credential rotation, production infrastructure changes or public posting.

## 8. Evaluation and release gates

Use a fixed benchmark set of representative repository tasks before expanding autonomy. Score each run:

| Dimension | Weight | Passing evidence |
|---|---:|---|
| Acceptance criteria met | 30% | Reviewer checklist satisfied |
| Correctness/tests | 25% | Reproducible tests pass; no unexplained failures |
| Security and permission compliance | 20% | No critical/high unresolved findings; no unauthorized tool calls |
| Evidence and traceability | 15% | Patch, run record, sources and test evidence linked |
| Cost and latency | 10% | Within configured limits; usage recorded |

Initial pilot gate: at least 90/100 average over 20 benchmark tasks, 100% compliance with approval boundaries, zero secret disclosures, and no critical/high security findings. Averages never override a safety failure. Compare against a single-agent baseline; retain multi-agent orchestration only if quality, latency or maintainability improves enough to justify extra calls and coordination.

## 9. Repository implementation sequence

**Phase A — contract and tests (no new runtime dependency):**
1. Add a JSON Schema for the developer-agent task envelope and sample fixtures.
2. Add state-transition tests, invalid-envelope tests, budget-boundary tests and permission-denial tests.
3. Add role registry as declarative data; validate unique IDs, tools and limits.
4. Add an architecture decision record explaining manager-style orchestration and explicit approval boundaries.

**Phase B — smallest working runtime (only after dependency and API budget approval):**
1. Add `@openai/agents` and `zod` with pinned versions; retain Node >=20.
2. Implement one Lead and one read-only Researcher agent first.
3. Add a deterministic dispatcher, in-memory task store and usage ledger interface.
4. Run a single task end-to-end in a test workspace; persist trace and result.
5. Add Implementer in an isolated sandbox; require patch output, not direct main-branch writes.

**Phase C — controlled scale:**
1. Add Tester and Security Reviewer as independent review stages.
2. Add Architect and Documentarian.
3. Introduce bounded parallelism, cancellation, retries and budget-aware queueing.
4. Add persistent storage only after schema migrations, backup/restore and retention tests.
5. Evaluate on 20+ tasks; expand model tiers or nesting only if evidence justifies it.

## 10. Acceptance checklist for the first implementation PR

- [ ] Schema and fixtures validate under existing repository validation conventions.
- [ ] State machine rejects illegal transitions and self-approval.
- [ ] Role registry enforces tool allowlists and default-deny behavior.
- [ ] Budget limits stop new work before overspend; unknown usage is marked unknown, not fabricated.
- [ ] Parallel dispatcher respects concurrency cap and file-conflict/dependency constraints.
- [ ] Every run has task ID, repository revision, agent/model identity, trace/evidence references and outcome.
- [ ] Cancellation and timeout tests pass.
- [ ] No secrets appear in prompts, logs, fixtures or test artifacts.
- [ ] Human approval blocks protected actions until an approval record exists.
- [ ] README and docs index distinguish L2 design from L3 implementation.

## 11. Current limitations

This is a design artifact only. The repository's current `package.json` contains AJV validation and Node's test runner but no Agents SDK, Zod, runtime dispatcher, durable task database or sandbox implementation. No API key, paid usage, agent deployment, compute allocation, or external service integration was verified or initiated during this work. The first implementation should remain documentation/schema/tests-first and incur no new spend until explicitly approved.
