# SAvGPU-001 — SETA Arithmetic Virtual GPU Contract

**Status:** L3 CPU reference interpreter source added; tests and CI validation pending.  
**Version:** 0.1.0-draft.

## 1. Definition

SETA Arithmetic Virtual GPU (SAvGPU) is a software-defined virtual execution environment for arithmetic and resonance workloads. Initial execution uses ordinary CPU instructions through a deterministic interpreter or runtime. It is not a physical GPU, does not create hardware parallelism, and must not report simulated virtual cores as physical compute devices.

## 2. Virtual device model

A virtual device exposes:
- device profile and backend identifier;
- virtual arithmetic core count (logical scheduling slots);
- memory budget and allocation ledger;
- instruction-set version;
- supported numeric formats;
- queue and deadline policy;
- deterministic execution mode;
- telemetry and provenance.

Virtual core count describes scheduler capacity, not actual simultaneous CPU cores.

## 3. Initial logical core classes

- Ternary arithmetic core: balanced-ternary add/subtract/compare and conversion.
- Integer/reference core: bounded exact integer operations.
- Tensor/vector core: CPU matrix/vector kernels.
- Resonance core: signal feature transforms and phase interactions.
- State-routing core: RSU graph lookup, indexing and bounded routing.
- Validation core: schema, invariant and numerical checks.

Core classes are logical operation groups; they may share one CPU thread and are not separate hardware processors.

## 4. Instruction families (proposed)

- `TADD`, `TSUB`, `TCMP`: ternary arithmetic.
- `IADD`, `IMUL`, `IDIV`: bounded integer reference operations.
- `VEC_DOT`, `MATMUL`: vector and matrix operations.
- `FFT`, `PHASE_DIFF`, `RESONANCE_PAIR`: signal features.
- `RSU_GET`, `RSU_LINK`, `RSU_VALIDATE`: semantic-state operations.
- `ALLOC`, `FREE`, `CHECKPOINT`, `CANCEL`: resource lifecycle.
- `TRACE`, `METRIC`: observable execution evidence.

This list is a design inventory, not an implemented ISA. Each instruction needs typed inputs, bounded dimensions, overflow behavior, error codes and deterministic test vectors before implementation.

## 5. Scheduling and isolation

- Bounded queues and explicit quotas per task/workspace.
- Fair scheduling with deadline and cancellation support.
- No unbounded recursion, allocation or generated-kernel expansion.
- Memory pages carry owner scope and access policy.
- Checkpoints are versioned and integrity-checked.
- A failed task cannot mutate another task's state.
- No arbitrary native code execution from model-generated instructions.

## 6. Resource accounting

Report separately:
- virtual slots configured;
- host CPU threads actually used;
- CPU time;
- wall-clock time;
- peak resident memory;
- allocated virtual memory;
- operations completed;
- cache hits/misses;
- queue wait;
- errors and cancellations.

Do not report FLOPS or GPU utilization unless measured with a documented methodology. Estimated operation counts must be labeled estimates.

## 7. Backends

Initial: portable CPU reference backend.  
Future optional backends: optimized CPU vectorization, WebAssembly, or actual GPU adapters. Each backend requires correctness parity tests and separate measured performance reports. A virtual GPU API alone does not accelerate computation.

## 8. Implemented CPU reference slice

The allowlisted scalar integer ISA is specified in [SAvGPU-ISA-001](SAvGPU-ISA-001.md) and implemented in `src/ralm/savgpu-interpreter.mjs`. It supports CONST, ADD, SUB, MUL, DIV_TRUNC, NEG and HALT using bounded BigInt registers. It is a CPU interpreter, not GPU hardware or a parallel compute engine. Tests are in `tests/savgpu-interpreter.test.mjs`.

## 9. Acceptance tests

- deterministic replay for seeded workloads;
- bounded memory and queue behavior;
- correct cancellation and cleanup;
- task isolation;
- arithmetic reference-vector agreement;
- resonance-kernel numerical tolerance;
- truthful resource telemetry;
- unsupported instructions fail closed;
- no generated instruction can escape the validated instruction set.
