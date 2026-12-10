# SETA-FVGPU-001 — Fluid Virtual GPU Gateway Simulation Contract

**Status:** Draft simulation contract (L1-L2).
**Purpose:** Define a virtual GPU allocation and workload evaluation interface that never confuses simulation with physical GPU provisioning.

## 1. Operating principle

FVGPU-001 models resource requests, admission decisions, logical allocations, quotas, workload estimates, and telemetry. In simulation mode it does not reserve, provision, or execute on physical GPU hardware.

The required simulation indicator is:
- execution_mode: simulation
- physical_gpu_claim: false
- test_mode: true for test fixtures

A physical allocation may only be reported by a separately approved adapter with verifiable provider/device evidence.

## 2. Request contract

A request should identify:
- request_id and idempotency_key;
- actor and tenant/namespace;
- workload identifier and workload class;
- requested device class and resource quantities;
- target quality/performance objective;
- execution mode;
- time/resource budget;
- approval and policy references.

Unknown or unbounded resource requests must fail closed.

## 3. Resource model

Logical resources may include:
- virtual device class;
- logical compute units;
- logical memory budget;
- estimated throughput class;
- supported feature flags;
- quota and reservation window;
- scheduler/admission state.

These are abstract simulation values. Do not label them as CUDA cores, VRAM, physical device counts, or measured FLOPS unless a real adapter supplies verified evidence.

## 4. Admission and lifecycle

Requested → Validated → Policy Checked → Admitted/Rejected → Logically Allocated → Simulated → Evaluated → Released.

The simulator must:
- enforce tenant quotas;
- reject requests above configured limits;
- account for overlapping allocations;
- release logical allocations on completion, timeout, or cancellation;
- produce deterministic results for fixed inputs and model version;
- record rejected requests and reasons.

## 5. Workload evaluation

Each evaluation records:
- workload and evaluator version;
- resource assumptions and model parameters;
- requested target and estimated result;
- queue/admission delay assumptions;
- uncertainty and limitations;
- whether the result is simulated or measured.

A target such as 120 FPS is a desired objective, not a guaranteed capability. Measured frame rate requires an identified runtime, device, workload, and reproducible benchmark.

## 6. Safety and authorization

- New integrations default to simulation.
- TEST_ONLY never authorizes live provider calls.
- Live provider operations require a separate adapter, explicit approval, bounded spend, and rollback/cancellation plan.
- Never expose provider credentials to the simulator or client.
- No physical device access or resource claim is implied by a logical allocation record.

## 7. Initial implementation sequence

1. Define versioned request/result JSON schemas.
2. Build deterministic admission and quota simulation.
3. Add allocation lifecycle and release invariants.
4. Add workload estimation fixtures with explicit assumptions.
5. Add reproducibility and failure tests.
6. Consider a provider adapter only after separate security, cost, and approval review.

## 8. Open decisions

- Canonical resource units and normalization.
- Workload taxonomy and benchmark suite.
- Quota ownership and policy integration.
- Simulation model calibration.
- Provider adapter interface, if ever approved.
- Telemetry retention and evidence signing.

This contract does not claim that a GPU, VPS, or physical accelerator has been provisioned.
