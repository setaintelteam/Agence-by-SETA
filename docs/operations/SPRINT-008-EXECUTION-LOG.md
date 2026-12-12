# Sprint 008 — Execution Log

**Opened:** 2026-12-12  
**Posture:** zero new spending; offline/test-only; no production execution  
**Status:** Active; replay executor implementation and hosted Book-OS validation passed for the cited branch commit.

## Baseline gaps
- No executable formal proof checker is integrated.
- No computation replay execution engine existed at kickoff.
- Conjecture discovery and verifier integration remain specifications, not running services.

## Committed kickoff deliverables
- [x] Sprint plan and acceptance criteria.
- [x] Strict computation-run schema 1.0.0 and illustrative fixture.
- [x] Ajv validator and positive/negative schema tests.
- [x] Package validation wiring and documentation index.
- [x] Hosted CI for commit ef99f3e38349a100eb7979f2c9d81db7a262ce08: Book-OS Validation 49004600916, Registry and Authorization 49004600976, Task Envelope Tests 49004600898; aggregate suite 139 passed, 0 failed. This evidence applies only to that commit and the schema/validator scope.

## Sprint 008 execution — replay adapter

Working branch: sprint-008-replay-executor

- [x] Added src/computation/replay-executor.mjs using the existing allowlisted offline worksheet runtime.
- [x] Added canonical JSON serialization and SHA-256 digests for worksheet source, inputs and actual output.
- [x] Added deterministic comparison of the recorded expected output against replayed actual output.
- [x] Preserved expected output on mismatch; records REPLAY_MISMATCH rather than silently correcting it.
- [x] Added explicit REJECTED outcome when expression-node count exceeds caller max_steps.
- [x] Added wall-clock observation and TIMEOUT classification. The synchronous worksheet calculation is not preempted; the limit is checked after execution.
- [x] Explicitly rejects max_memory_mb because memory quota enforcement is not implemented.
- [x] Added tests for matching replay, mismatch, changed inputs, changed worksheet revision digest, step-limit rejection, unsupported memory limits, malformed IDs, canonical ordering and non-finite digest inputs.
- [x] Added Computation Replay Executor 001 architecture note.

## Files added on working branch
- src/computation/replay-executor.mjs
- tests/computation-replay-executor.test.mjs
- docs/architecture/COMPUTATION-REPLAY-EXECUTOR-001.md

## Verification status
- [x] New executor tests ran in hosted CI on a clean GitHub Actions checkout.
- [x] Full npm run validate:all completed successfully; aggregate Node test suite: 161 passed, 0 failed.
- [x] Hosted Book-OS Validation run 49005070290 succeeded for head commit 4dc46c911340465f8e98b8cc976978e934d95af4.
- [x] Replay executor tests and schema validation passed as part of the aggregate workflow.
- [ ] Review API/record semantics before L4 assignment.

**Verified maturity:** replay executor source, tests and schema integration reached L4 for commit 4dc46c911340465f8e98b8cc976978e934d95af4, based on successful hosted run 49005070290 (job 150730616063). The run reported 161 tests passed and 0 failed. This evidence applies to the bounded worksheet replay scope only; it does not qualify process isolation, enforceable memory quotas, formal verification, or production use. The computation-run schema's earlier L4 evidence does not automatically qualify unrelated components.

## Still open
- [ ] Process-level timeout/cancellation and enforceable memory quotas.
- [ ] Canonical record persistence and replay retrieval.
- [ ] Actual pinned formal proof checker integration.
- [ ] Formal prover license/security evaluation.
- [ ] Bounded conjecture queue and independently checked counterexamples.
- [ ] Multi-model/skill evaluation and review-gated immutable book publishing.
- [ ] Console integration, durable storage and trusted signing-key lifecycle.

## Status discipline
A matching replay is evidence only for the bounded worksheet computation, exact worksheet digest, engine version and recorded inputs. It is not a mathematical proof or scientific validation. No arbitrary code from book text or model output is executed. No universal theorem-proving capability is claimed.

## Next actions
1. Verify the replay adapter with hosted tests.
2. Fix any test or schema failures before extending scope.
3. Add a replay-record CLI only after the module contract is stable.
4. Select a formal checker only after license, trust-kernel, offline and sandbox review.
