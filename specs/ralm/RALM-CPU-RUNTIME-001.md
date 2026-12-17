# RALM-CPU-RUNTIME-001 — Composed CPU Reference Task

**Version:** 0.1.0-draft. **Maturity:** L3 source implementation added; tests pending.

## Purpose

Compose scoped RSU retrieval, SRA spectrum extraction and SAvGPU arithmetic execution in one deterministic CPU task. This is a narrow vertical slice, not a general LLM, agent orchestrator or production runtime.

## Request

The current function accepts:
- `task_id`: bounded identifier;
- `scope`: exact scope type and ID;
- `rsu_ids`: up to 100 RSU identifiers to retrieve;
- optional `signal`: real samples and sample rate;
- optional `arithmetic_program`: allowlisted SAvGPU ISA instructions;
- optional `limits`: lowered execution ceilings.

## Execution order

1. Validate request envelope and exact scope.
2. Resolve every RSU through the scoped graph store; missing or cross-scope references fail the task.
3. Calculate canonical SHA-256 digests for retrieved RSU records.
4. If a signal is supplied, run the bounded direct DFT.
5. If an arithmetic program is supplied, run the allowlisted CPU interpreter.
6. Return a versioned result with RSU references, computed summaries and backend declarations.

No partial success is returned if a requested component fails. No external side effects occur.

## Security properties

- RSUs are data and are never executed.
- Arithmetic programs contain only allowlisted instructions.
- Exact scope is required for all graph reads.
- Input counts and component limits are bounded.
- Output explicitly reports no hardware GPU and no model training.
- External actions, network calls, filesystem operations and physical-world control are absent.

## Limitations

This vertical slice is synchronous, in-process and CPU-only. It has no authentication layer, durable storage, streaming protocol, model adapter, natural-language generation or asynchronous scheduler. Caller authorization must be provided by a future trusted service boundary.

## Acceptance

- Combined RSU + spectrum + arithmetic synthetic task succeeds deterministically.
- Cross-scope references fail closed.
- Malformed and over-budget requests are rejected.
- Result reports backend and maturity honestly.
