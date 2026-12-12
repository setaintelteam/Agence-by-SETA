# Sprint 008 — Universal Proof Execution Engine

**Opened:** 2026-12-12  
**Repository:** setaintelteam/Agence-by-SETA  
**Posture:** zero new spending; offline/test-only; no production execution  
**Status:** Active

## Mission

Move Agence from proof-record validation and verifier specifications toward an executable, reproducible computation-and-proof pipeline. The objective is not an impossible universal prover: each result must be classified according to what its evidence actually establishes.

## Baseline

Sprint 007 added proof/claim records, status validation, an independent-verifier adapter contract and a bounded conjecture lifecycle specification. The existing Book OS has a bounded worksheet evaluator. The next missing layer is a canonical computation-run record that captures enough inputs, engine identity, limits and outputs to reproduce a calculation.

## Work packages

### P0 — Computation replay records
- Define a strict, versioned schema for computation requests and results.
- Bind each run to exact worksheet/claim revisions, normalized inputs, engine version, bounds, outputs and evidence digests.
- Distinguish replayable computation from formal proof and simulation.
- Add positive and negative fixtures and schema tests.

### P0 — Replay executor
- Implement a deterministic replay adapter for the existing offline worksheet runtime.
- Reject unsupported operations and out-of-bounds requests.
- Re-run the same versioned worksheet and inputs; compare canonical outputs.
- Record mismatch as REPLAY_MISMATCH, never silently repair the expected output.
- Do not execute arbitrary code from book text or model output.

### P0 — Formal verifier integration research
- Evaluate maintained proof assistants/theorem provers for offline use, supported formal systems, licenses, resource bounds and independent kernel checking.
- Select a first adapter only after compatibility and security review.
- Do not claim formal proof execution until a real proof artifact is accepted by a pinned checker.

### P1 — Conjecture queue
- Machine-readable task queue, state transitions, bounded generation and deduplication.
- Candidate generation is untrusted; only evidence changes claim status.
- Counterexamples retained and independently rechecked.

### P1 — Multi-model/skills workforce
- Discover provider/model metadata and licensing; no assumption that all models or skills are available.
- Use multiple models for proposal, critique and translation, not as a vote that establishes truth.
- Sandbox skills with allowlists, quotas, provenance and human approval for external side effects.

### P1 — Book publication
- Generate immutable book revisions from reviewed records.
- Keep failed attempts, counterexamples, uncertainty and supersession history.
- No automatic public posting or irreversible publication.

## Acceptance criteria

1. Strict schema accepts valid computation records and rejects malformed or unsupported records.
2. A replay fixture produces the same canonical output from the same pinned worksheet and inputs.
3. A changed input, worksheet version, engine version or output is detected.
4. Timeouts, unsupported operations and resource limits are explicit outcomes.
5. No finite search, simulation, LLM consensus or schema validation is mislabeled PROVEN.
6. All tests run in hosted CI; run IDs and commit SHA are written to the execution log.
7. No paid API, new infrastructure or production network execution is required.

## Deliverables

- Computation replay schema and fixture.
- Replay validator and tests.
- Replay adapter implementation and tests, if supported by current runtime semantics.
- Formal prover evaluation report with decision and license/security notes.
- Conjecture queue specification.
- Updated sprint execution log and documentation index.

## Explicit non-goals

- Proving arbitrary statements or solving undecidable problems.
- Claiming complete knowledge of all human skills or all available LLMs.
- Treating custom arithmetic as cryptography.
- Autonomous execution of arbitrary model-generated code.
- Unreviewed mutation of canonical books or external services.

## Evidence and maturity

A specification is L2. Passing deterministic tests can qualify a component at L4 for the tested scope. A formal theorem is PROVEN only when an independent checker accepts the exact proof artifact in a declared formal system with its assumptions recorded.
