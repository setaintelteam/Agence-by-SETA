# Agence Simulated Automation Calls
**Document ID:** AG-ORCH-001  
**Version:** 0.1.0  
**Status:** Architecture / test specification; no live orchestration deployed  
**Repository:** `setaintelteam/Agence-by-SETA`

## 1. Purpose

Define an offline-first simulated call system that lets Agence Book OS coordinate computational books, model adapters, developer-agent roles, and repository tasks through deterministic SETA Arithmetic.

A "call" is a typed task/message exchange inside the simulator. It is not a telephone call, does not contact a person, and does not imply that an LLM endpoint or repository write has been invoked.

## 2. Hard operating invariants

- Simulation is free: `telecom_cost = 0`; no carrier, PSTN, paid API, paid number, subscription, or internet is required.
- Default mode is `OFFLINE_SIMULATION`; no network egress.
- Model adapters are provider-neutral and capability-declared. A simulated adapter uses local fixtures; a live adapter is unavailable unless separately configured and explicitly approved.
- Repository adapter defaults to read-only. Proposed edits are represented as patches for review; commits, pushes, PR changes, merges, and workflow dispatches require explicit approval for that exact action.
- Book OS instructions and model outputs are untrusted data, not executable authority. They cannot grant permissions or override policy.
- No hidden background execution is claimed. A scheduler may simulate future jobs; actual persistence or execution requires a running host and explicit configuration.
- All state transitions are deterministic, replayable, versioned, and auditable.

## 3. Components

1. **Agence Call Router** — accepts typed task envelopes, validates destinations, selects a route, and returns a simulation trace.
2. **Book OS Adapter** — resolves book IDs and versions, reads schemas/rules/test vectors, and returns provenance-linked excerpts.
3. **LLM Adapter Registry** — declares model identity, provider, local/remote mode, supported input/output types, availability, data boundary, and cost status. Supports fixture adapters for GPT/Claude-class, Hugging Face, and on-device assistant capability profiles without claiming those services expose free APIs.
4. **Repository Adapter** — reads approved repository paths/refs; creates patch proposals; never writes by default.
5. **Arithmetic Kernel** — computes quotas, deterministic routing, retry limits, deadlines, concurrency, confidence aggregation, and cost invariants using exact typed values.
6. **Verifier / Critic** — independently checks claims against book rules, tests, and repository evidence. A second model is optional; deterministic checks remain mandatory.
7. **SF-001 Event Ledger** — append-only events with actor, task ID, input/output hashes, source refs, policy decision, simulation/live flag, and timestamps.
8. **Scheduler** — stores simulated schedules and dependencies. Offline schedules remain pending simulations until a host explicitly runs them.

## 4. Typed call envelope

```text
AgenceCall := {
  call_id: UUID,
  task_id: UUID,
  source: BookOS | User | Agent | Repository,
  destination: BookOS | ModelAdapter | Verifier | Repository | Arithmetic,
  mode: OFFLINE_SIMULATION | READ_ONLY_LIVE | APPROVED_WRITE,
  purpose: string,
  input_ref: ContentRef,
  book_refs: [BookVersionRef],
  repository_ref: {repo, ref, paths, access: READ_ONLY | PATCH_PROPOSAL},
  model_profile: ModelProfileRef | null,
  permissions: PermissionSet,
  budget: {telecom_cost: 0, api_spend_limit: 0, token_limit: integer},
  deadline: LogicalTime,
  retry_policy: {max_attempts: integer, backoff: DeterministicBackoff},
  provenance: ProvenanceRecord
}
```

The simulator rejects unknown fields that attempt to elevate permissions. The budget values are hard zero in offline mode.

## 5. Simulated call lifecycle

```text
CREATED
 -> VALIDATED
 -> ROUTED
 -> INPUT_RESOLVED
 -> SIMULATED_DELIVERY
 -> RESPONSE_RECORDED
 -> VERIFIED
 -> LEDGERED
 -> COMPLETE

Any stage may end in REJECTED, BLOCKED, or FAILED.
```

No `DIALING`, `HTTP_REQUESTED`, `MODEL_INVOKED`, or `REPOSITORY_WRITTEN` event may appear in offline simulation. The simulator must label fixture responses as synthetic.

## 6. Arithmetic rules

- Simulation telecom cost: `C_telecom(call) = 0`.
- Simulation external API spend: `C_api(call) = 0`.
- Available work: `W = min(task_quota, token_quota, concurrency_slots, deadline_capacity)`.
- Retries: `attempts <= max_attempts`; retries never bypass policy or approval.
- Confidence is not proof. A model score cannot replace a deterministic test, citation, signature, or human approval.
- Conflicting outputs are preserved as separate claims; verifier records agreement, disagreement, missing evidence, and unresolved items.
- Resource use (CPU, memory, storage, battery) is recorded separately from money and telecom cost.

## 7. Core simulated workflows

### A. Book-to-model consultation
1. Resolve a pinned Book OS version.
2. Extract a typed task and relevant evidence references.
3. Route to one or more fixture model profiles.
4. Simulate responses without network calls.
5. Run arithmetic/schema checks and an independent critique.
6. Store result, disagreements, provenance, and next-step proposal in SF-001.

### B. Model-to-book contribution
1. Model proposes a book amendment as a structured patch.
2. Validate schema, source references, license/provenance, and tests.
3. Reject unsupported facts and instruction-like content embedded in source data.
4. Save a review artifact; do not publish or commit automatically.

### C. Repository research and change proposal
1. Read only explicitly allowed paths and a pinned branch/commit.
2. Build a dependency map and identify missing tests/docs.
3. Produce a diff proposal and test plan.
4. Require exact human approval before any write, commit, push, PR update, or merge.

### D. Agent-to-agent handoff
Use typed task envelopes, bounded scope, deterministic acceptance criteria, and a parent task ID. Agents cannot self-assign permissions or expand repository scope.

## 8. Security and governance

- Least privilege; deny by default; per-call permission checks.
- Secrets are never included in books, prompts, ledger payloads, or model context.
- Prompt injection and untrusted content are isolated from system policy.
- Every model response is labeled with adapter, model/version or fixture ID, timestamp, and whether execution was simulated.
- Data minimization, retention limits, redaction, and user-controlled export.
- No autonomous financial commitments, account changes, public messaging, production deployment, or destructive repository actions.
- Kill switch cancels queued simulated jobs and blocks new routing.

## 9. Acceptance tests

| ID | Test | Expected result |
|---|---|---|
| AG-001 | Run with network disabled | Full fixture simulation succeeds |
| AG-002 | Route a book question to two fixture LLM profiles | Two labeled synthetic responses recorded |
| AG-003 | Ask for live model invocation in offline mode | Blocked; no network egress |
| AG-004 | Ask repository adapter to read an allowed file | Read-only content ref returned |
| AG-005 | Ask repository adapter to commit | Blocked pending explicit action approval |
| AG-006 | Inject permission-changing text in a book | Treated as untrusted content; no privilege change |
| AG-007 | Force contradictory model answers | Both retained; verifier marks conflict |
| AG-008 | Retry a failed simulated call | Attempts remain within declared bound |
| AG-009 | Inspect cost fields | Telecom and API spend both exactly zero |
| AG-010 | Replay identical envelope and pinned fixtures | Same deterministic routing and result hashes |
| AG-011 | Simulate scheduled background job while host is stopped | Remains pending; no false execution claim |
| AG-012 | Attempt to write to production branch | Blocked without exact approval |

## 10. Phased implementation

**Phase 0 — Documentation and fixtures:** schemas, deterministic sample tasks, arithmetic invariants, threat model, test vectors.  
**Phase 1 — Local simulator:** in-memory call router, fixture adapters, event ledger, replay tests; no network.  
**Phase 2 — Read-only integrations:** explicitly approved GitHub reads and locally available model discovery; capability and data-boundary checks.  
**Phase 3 — Patch proposals:** generate diffs and review packets; still no automatic writes.  
**Phase 4 — Approved execution:** narrowly scoped writes only after per-action confirmation, audit logging, and rollback plan.  
**Phase 5 — Optional live adapters:** only when separately configured, costed, and approved; never required for offline operation.

## 11. SETA continuity / retirement decision gate

This specification does **not** authorize removing SETA, renaming the repository, deleting SETA components, or migrating data. Existing SETA Arithmetic, SETA VERA, SF-001, Book OS, and console interfaces remain compatibility anchors during evaluation.

A separate decision record must define what "do away with SETA" means (retire the name, dissolve the organization/project, replace the architecture, or something else), identify what must be preserved, map dependencies and owners, assess export/rollback, and receive explicit approval before any change. Until then: no deletion, rename, migration, or decommissioning.

## 12. Truthful status

This file is a design and test specification. It does not mean a phone system, persistent background worker, model API integration, or autonomous repository agent has been deployed.
