# Sprint 019 Plan — SAIP-001 Offline Arithmetic Benchmark Runner

**Date:** 2026-12-14  
**Branch:** `sprint/019-saip-001-benchmark-runner`  
**Base:** `sprint/018-saip-001-foundation`  
**Cost posture:** $0 new spending; offline deterministic fixtures only.

## Objective

Turn the SAIP-001 benchmark protocol into a first executable artifact by adding a versioned arithmetic suite, a deterministic reference runner, a candidate-response scorer and automated tests.

## Baseline inspected

- Reused `src/arithmetic/reference-engine.mjs` for exact integer and balanced-ternary operations.
- Reused existing Ajv 2020-12 and ajv-formats development dependencies.
- Reused the existing model catalog revision-pinning convention.
- No model provider, paid endpoint, GPU, or external service is required.

## Work blocks

### S19-A — Benchmark contract
- [x] Add Draft 2020-12 benchmark suite schema.
- [x] Add synthetic exact-integer and balanced-ternary test suite.
- [x] Pin expected outputs and explicit truncation semantics.

### S19-B — Deterministic runner
- [x] Execute the suite using the existing exact arithmetic reference engine.
- [x] Score candidate response records against exact expected outputs.
- [x] Require model ID, immutable revision, benchmark version and declared evaluation track.
- [x] Reject duplicate/unknown case IDs and unsupported tracks.
- [x] Treat omitted responses as failures.

### S19-C — Repository integration
- [x] Add Node tests and a package validation command.
- [x] Index the schema, fixture, runner and tests.
- [x] Add sprint acceptance items to the master documentation checklist.
- [ ] Add benchmark validation to the aggregate validate:all command.
- [x] Add explicit hosted CI steps for arithmetic benchmark and mission access validation.
- [x] Hosted arithmetic benchmark validator, mission access validator, and repository Node test suite passed on commit `e27861427b507fe39edd2e253bd7380d042a442d`.

## Non-goals

- No model is queried or downloaded.
- No result is presented as an LLM capability score until a real, pinned model response record is supplied.
- No scientific, semantic or general-intelligence claim is proved by this arithmetic suite.
- No changes to production routing or live vGPU infrastructure.

## Acceptance

A clean checkout must pass the arithmetic benchmark validator and test file; the aggregate validation command must include the new suite; branch CI must report success before the sprint is marked validated.
