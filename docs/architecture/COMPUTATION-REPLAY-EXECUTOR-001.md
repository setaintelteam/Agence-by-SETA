# Computation Replay Executor 001

**Status:** L3 implementation; L4 only after hosted tests pass.  
**Sprint:** SPRINT-008  
**Mode:** offline deterministic worksheet replay.

## Scope

The replay executor re-runs a versioned worksheet using the existing allowlisted worksheet runtime. It records the worksheet digest, canonical input/output digests, engine identity, resource bounds, result and limitations in the computation-run 1.0.0 record format.

## API

replayWorksheet({ runId, worksheet, inputs, expectedOutput, resourceBounds, recordedBy?, sourceRevision? })

- runId: stable record identifier.
- worksheet: exact parsed worksheet revision; its canonical JSON receives a SHA-256 digest.
- inputs: supplied worksheet inputs; canonicalized and hashed.
- expectedOutput: previously recorded output to compare; it is never overwritten.
- resourceBounds: max_seconds and max_steps. The executor caps max_steps at 100,000 and checks expression-node count before evaluation.
- recordedBy and sourceRevision: provenance fields.

## Outcomes

- REPLAYED_MATCH: actual output exactly matches the canonical expected output.
- REPLAY_MISMATCH: output differs; both expected and actual are retained.
- REJECTED: request invalid or the step budget is exceeded.
- TIMEOUT: measured synchronous execution exceeded the wall-clock target. This check is post-execution, not a preemptive interrupt.

The underlying worksheet runtime also enforces its own maximum expression depth and node count. The executor explicitly rejects max_memory_mb because it does not currently enforce a memory quota. It does not claim arbitrary-code isolation, process-level CPU limits, or remote execution.

## Trust boundary

A matching replay is evidence only for this bounded worksheet computation and its exact inputs, worksheet digest and engine version. It is not a mathematical proof, a scientific validation, or evidence that an LLM assertion is true. The executor never evaluates code from book text or model output.

## Validation

Run npm test and npm run validate:computation-runs. Hosted CI evidence must be recorded against the exact commit before assigning L4.
