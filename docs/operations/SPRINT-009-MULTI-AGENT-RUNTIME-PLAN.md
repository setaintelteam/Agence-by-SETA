# Sprint 009 — Multi-Agent Runtime & OpenAI Provider Integration

**Branch:** `sprint-009/multi-agent-runtime`  
**Base:** Sprint 008 checkpoint `46b7e3f3c39f21e3a607969e90bdaa1f665a05ff`  
**Duration:** 30 days — 2026-12-10 through 2027-01-08  
**Status:** Started; implementation on isolated branch.  
**Execution posture:** deterministic local/test runtime first; OpenAI network calls disabled by default.

## Mission

Advance the Sprint 008 agent roster and policy contracts into a runnable, testable multi-agent orchestration runtime. Build a coordinator that can route bounded work to four swarms, collect independent results, and preserve audit evidence. Add an OpenAI Responses API adapter behind an explicit paid-usage and enablement gate.

## Scope

1. Provider contract and deterministic fake provider.
2. OpenAI Responses API adapter with explicit opt-in gates.
3. Agence Coordinator for four-swarm task routing and bounded concurrency.
4. Independent checker contract and result reconciliation.
5. Append-only audit event interface and in-memory test sink.
6. Idempotency and duplicate-task protection.
7. Retry, timeout, cancellation and partial-failure semantics.
8. SF-001 ledger adapter contract (interface only until durable backend is qualified).
9. TRINE/TRIKA task metadata mapping (typed metadata only; no compiler claim).
10. CI recovery, test execution, integration review and evidence-backed closeout.

## Target architecture

`Agence Coordinator → Swarm Router → Lead Role → Specialist Role → Provider Adapter`

- Coordinator validates every task and enforces scope, budget, idempotency, concurrency, and run mode.
- Each swarm may process at most three lead tasks concurrently in this sprint; maximum four swarms.
- Each task has a bounded model-call budget and no more than two retry attempts.
- Sub-agent delegation remains depth 2, maximum three children per lead, inherited capability scope.
- Provider outputs are untrusted; a distinct checker must validate evidence and acceptance criteria.
- Audit sink records assignment, provider invocation metadata, result, checker decision, and reconciliation.
- Audit sink interface is append-only. In-memory test sink is not durable SF-001 storage.

## OpenAI integration gate

The adapter targets the OpenAI Responses API `POST /v1/responses`. It must:
- use a model explicitly supplied by deployment configuration;
- obtain the API key from an injected secret provider or environment at runtime;
- never commit or log credentials;
- remain disabled unless `enabled=true` and `paidUsageApproved=true`;
- deny tool execution and external side effects in this sprint;
- send only minimized task fields;
- return normalized response IDs, output text, usage metadata, and errors;
- never claim that the live adapter has been tested unless an authorized network test actually runs.

A fake provider is the default for tests and development. No model is selected or paid API call initiated by this repository change.

## 30-day delivery plan

| Days | Workstream | Deliverable |
|---|---|---|
| 1–3 | Runtime foundation | Provider contract, fake provider, repair Sprint 008 syntax defect in inherited policy module |
| 4–6 | Coordinator | Four-swarm routing, concurrency limits, task lifecycle and result reconciliation |
| 7–9 | Verification | Independent checker, evidence contract, disagreement and partial-result handling |
| 10–12 | OpenAI adapter | Responses API adapter, credential boundary, disabled-by-default paid-usage gate |
| 13–15 | Audit and idempotency | Append-only audit interface, replay protection, in-memory sink tests |
| 16–18 | Resilience | Timeouts, cancellation, bounded retry, partial swarm failures |
| 19–21 | Domain integration | SF-001 event interface; TRINE/TRIKA metadata; ATLAS/SREEK simulation profiles |
| 22–24 | CI recovery | Fix stale workflow registration through authorized repo administration; run all tests |
| 25–27 | Integration | End-to-end fake-provider swarm runs; adversarial and failure injection |
| 28–30 | Qualification | Evidence report, maturity review, Sprint 010 backlog |

## Acceptance criteria

1. A valid task can be routed to any of the four swarms using the Sprint 008 registry.
2. More than three concurrent lead tasks in one swarm are rejected.
3. Duplicate task IDs and idempotency keys are rejected or safely replayed without duplicate provider calls.
4. All task capabilities and budgets remain within parent scope.
5. Results require an independent checker and evidence before acceptance.
6. Partial, failed, blocked, timed-out, and cancelled tasks remain visible in the final report.
7. Fake provider tests run deterministically without network access or API credentials.
8. OpenAI adapter refuses to call the network unless explicitly enabled and paid usage is approved.
9. OpenAI adapter uses Responses API request format and does not store secrets.
10. Audit interface is append-only; no durable SF-001 persistence claim until a real backend passes qualification.
11. Existing Make scenarios remain untouched and inactive.
12. CI and test status is reported from actual runner evidence; no unverified success claims.

## Guardrails

- No production dispatch, Make activation, external writes, deployments, purchases, or autonomous account actions.
- No API key or user secret in Git.
- No unbounded recursive delegation or autonomous swarm expansion.
- No physical GPU claims; ATLAS/FVGPU tasks remain simulation-only.
- No modification to `main`; Sprint 009 remains on its own branch.
- No silent merge/rebase over the one-commit mainline divergence noted at Sprint 008 closeout.

## Day 1 starting slice

- Repair the inherited Sprint 008 policy module's malformed literal newline.
- Add provider interface and deterministic fake provider.
- Add disabled-by-default OpenAI Responses adapter.
- Add four-swarm coordinator with concurrency, idempotency, independent-check, and audit hooks.
- Add tests for the above. Run locally if a compatible Node.js runtime is available; otherwise record the exact runner blocker.

## Completion rule

An adapter is not a live connection; a role registry is not a deployed workforce; an in-memory ledger is not durable SF-001 storage. Maturity claims require reproducible tests and operational evidence.


## Day 1 execution log — 2026-12-10

### Implemented on this branch

- Repaired the inherited Sprint 008 delegation-policy source defect (literal backslash-n in executable JavaScript).
- Added `src/agent-orchestration/openai-responses-provider.mjs`: OpenAI Responses API adapter using injected runtime secret provider and fetch transport; disabled unless both `enabled=true` and `paidUsageApproved=true`; accepts only `propose` and `read_only` modes; sends minimized task fields; no tools are configured.
- Added `src/agent-orchestration/fake-provider.mjs`: deterministic offline provider for test runs.
- Added `src/agent-orchestration/coordinator.mjs`: four-swarm batch routing, task/idempotency uniqueness, per-swarm concurrency cap (maximum three), independent checker gate, and result reconciliation.
- Added `src/agent-orchestration/audit-sink.mjs`: append-only in-memory audit sink for deterministic tests; this is not durable SF-001 storage.
- Added coordinator and OpenAI adapter test suites.
- Added `test:agent-runtime` and included it in `validate:all`.
- Added a dedicated `.github/workflows/sprint-009-runtime.yml` workflow targeting Sprint 009 branches and pull requests to main.

### Test and CI status

- Test cases authored in Sprint 009: 15 (9 coordinator/audit tests and 6 OpenAI adapter tests), in addition to Sprint 008 tests.
- No hosted test result is yet available. The latest push run reported `startup_failure` on deleted workflow ID `447797433` before job creation. The dedicated workflow file is committed, but its registration/execution has not yet been confirmed by a runner.
- A draft pull request could not be opened: GitHub returned HTTP 403 because the connected GitHub account requires at least one verified email address. No PR was created.
- OpenAI adapter tests use an injected fake transport; no live API call or paid usage has occurred.

### Safety and branch status

- Branch: `sprint-009/multi-agent-runtime`.
- Sprint 009 branch comparison against Sprint 008: 11 commits ahead, 0 behind at the latest comparison.
- Sprint 008 branch and `main` remain unchanged.
- No credentials committed, no Make scenario activated, no external side effects enabled, no production dispatch, and no physical GPU execution claimed.

### Day 1 remaining work

- Confirm the dedicated Sprint 009 workflow is registered and executes; otherwise obtain authorized repository administration to repair Actions registration.
- Run `npm run validate:all` and record the complete runner output.
- Extend coordinator tests with timeout/cancellation and explicit partial-swarm scenarios.
- Review task-envelope scope inheritance and idempotency semantics before any live provider test.


## Wave 002 — Distributed swarm execution

### Implemented slice

- Added `distributed-executor.mjs` with real per-swarm worker pools (maximum three active tasks per swarm), cross-swarm task grouping, bounded retry (maximum two retries), task timeout, cancellation propagation, independent result checking, and run reconciliation.
- Added a ledger adapter contract and deterministic in-memory ledger for atomic-claim semantics and append-only event testing. This is a test implementation, not durable SF-001; production adapters must provide atomic claims across workers/processes.
- Added bounded child-task dispatch using the Sprint 008 delegation policy, explicit cross-swarm handoff metadata, and independent evidence-backed disagreement adjudication.
- Added strict task-envelope validation at the distributed entry point, duplicate-claim rejection, in-flight cancellation races, bounded retry, timeout, and reconciliation.
- Added deterministic tests for concurrency, retry exhaustion/recovery, timeout, cancellation, duplicate idempotency, malformed task envelopes, delegation scope, handoff, and adjudication.

### Qualification status

- Tests are committed as source but have not yet been executed by a working runner.
- A repeated idempotency claim is rejected rather than replayed because this in-memory ledger does not persist a prior result payload; safe replay of a completed result requires a qualified durable ledger implementation.
- The in-memory ledger is not a production shared database. Multi-process atomic claims, durable replay protection, and distributed locking remain unqualified.
- Provider execution remains injectable; the default test provider is fake. No OpenAI paid calls or production dispatch occur.

- Wave 002 adds 14 deterministic test cases. Static source inspection confirms the intended validation, concurrency, cancellation-race, retry-cap, idempotency, delegation, and independent-check paths are present; this is not a substitute for executing the tests.
- Push run `48473956726` (commit `00cbf1e6df4ef8a3c9cd29a4e1049d24e5a1e94f`) again ended in `startup_failure` against deleted workflow ID `447797433`; GitHub returned zero jobs. The dedicated workflow file is present on the branch, but the repository's Actions workflow registration remains an external blocker.


## Wave 003 — Resilience, shared state, and qualification

### Implemented slice

- Added `file-backed-ledger.mjs`: restart-persistent JSONL event journal using Node.js built-ins, sequence numbers, SHA-256 hash chaining, serialized writer claims, and fsync on append.
- Added atomic idempotency-claim semantics across independent ledger instances on the same host using an exclusive lock directory.
- Added full-chain verification and fail-closed handling for altered records and truncated final lines.
- Added recovery inspection for tasks with an assignment event but no terminal result. Recovery is manual-review-only; interrupted work is never automatically replayed.
- Updated distributed execution to persist assignment, retry, provider-result, checker-result, cancellation, task-result, and run-reconciliation events.
- Added a qualification contract for the SF-001 local file adapter and eight focused tests, including a four-swarm fake-provider end-to-end run.

### Qualification status and boundaries

- Test source is committed; no test runner has yet executed it. The repository's Actions workflow registration remains blocked by the stale deleted workflow ID.
- This is a durable local single-host development/test journal, not a replicated distributed database, production SF-001 service, backup strategy, or tamper-proof audit system.
- A crashed process can leave a lock directory. The implementation fails closed rather than stealing a potentially live lock; an operator must confirm the owning process is gone before removing a stale lock.
- Hash chaining detects accidental corruption and unsophisticated modification; it does not authenticate writers or prevent a privileged administrator from rewriting the complete journal.
- No automatic retry/replay of interrupted tasks is enabled. Provider-side idempotency and a qualified recovery authorization protocol are prerequisites.
- No OpenAI paid usage, production dispatch, Make activation, or external writes were performed.
