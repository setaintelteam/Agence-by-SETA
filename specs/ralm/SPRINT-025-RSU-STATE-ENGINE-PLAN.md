# Sprint 025 — RSU Native State Transition Engine

**Status:** Implementation prototype planned and partially delivered on the existing Sprint 023 branch.  
**Maturity target:** L3 reference runtime; L4 only after repository tests execute successfully.  
**Parent:** FRAS-001 / Sprint 024.

## Mission

Introduce a deterministic, bounded RSU state runtime that converts validated semantic packets into model-owned state and applies explicit state-transition events. This is the first executable substrate for later learning experiments; it is not yet a trainable LLM.

## Deliverables

- `src/ralm/rsu-state-engine.mjs`: state creation, validation, bounded transitions and deterministic replay.
- `tests/rsu-state-engine.test.mjs`: tests for immutability, updates, normalization, scope, revision, bounds and replay.
- `specs/ralm/RSU-STATE-TRANSITION-CONTRACT-001.md`: state/event contract and failure semantics.
- `docs/operations/SPRINT-025-EXECUTION-LOG.md`: scope, implementation evidence and verification record.
- Package test discovery through the existing Node test runner (no package script changes required).

## Runtime contract

A state is derived from a validated Semantic Packet 1.0.0 and carries a stable state ID, revision, encoder/schema identity, scope, units, relations and provenance. State creation must not mutate the source packet.

Transitions are immutable: each accepted event returns a new state and increments the revision exactly once. Every event must provide an exact scope match and expected revision. Stale revisions, scope mismatches, unknown unit IDs, unsupported operations and out-of-range values fail closed.

Initial operations:
- `feature-delta`: bounded integer delta vector matching feature dimension.
- `phase-shift`: finite phase delta normalized to [-pi, pi].
- `frequency-scale`: finite positive multiplier with frequency bounds.
- `confidence-delta`: integer adjustment within [0, 1,000,000].

Replay is ordered and deterministic for a fixed initial state and event sequence. No external actions, network access, arbitrary code execution or unbounded work are supported.

## Acceptance criteria

1. Source packet is validated with the existing Sprint 023 validator.
2. State creation is deterministic and does not mutate packet input.
3. All transitions return new state objects and preserve the original.
4. Event scope and expected revision are mandatory.
5. All arithmetic and collection sizes are bounded.
6. Unsupported operations are rejected.
7. Replay is deterministic for fixed ordered inputs.
8. Tests cover positive, negative, boundary and rejection paths.
9. Full repository validation is run in a Node.js 20+ environment before declaring L4.
10. No model training, GPU acceleration, semantic superiority or speedup is claimed.

## Explicit limitations

This runtime applies hand-specified transitions. It does not calculate gradients, optimize a learned objective, update a trained parameter bank or prove semantic reasoning. A separate learning rule, dataset, optimizer/update process and benchmark are required in the next milestone.

## Next milestone

Sprint 026: deterministic SAvGPU training-step prototype with a declared objective, bounded update rule, reproducible synthetic data and baseline CPU measurements.
