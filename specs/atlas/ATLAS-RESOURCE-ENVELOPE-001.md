# ATLAS-RESOURCE-ENVELOPE-001 — Bounded Virtual Resource Contract

**Status:** L2 specification proposal; simulation-only until implementation and independent verification.  
**Purpose:** Define safe, auditable resource requests for Agence task execution and virtual compute scheduling.

## 1. Resource state vocabulary

Never conflate these states:
- REQUESTED — a task declares a desired resource envelope.
- VALIDATED — fields and policy bounds are syntactically and semantically valid.
- ADMITTED — quotas and scheduling policy permit the request.
- SIMULATED — a virtual allocation model produced a result.
- SCHEDULED — a real scheduler accepted a placement request.
- PROVISIONED — a named provider reports a resource allocated.
- HARDWARE_VERIFIED — independent evidence binds the allocation to a physical device and workload.

A simulation may reach SIMULATED only. It must not emit PROVISIONED or HARDWARE_VERIFIED.

## 2. Envelope fields

All limits are positive finite values with explicit units and bounded maxima. A request includes:
- envelope_id, schema_version, task_id, tenant_scope, workload_class;
- execution_mode: simulation or test by default;
- cpu_millicores;
- memory_bytes;
- scratch_storage_bytes and durable_storage_bytes (separate fields);
- max_runtime_ms and deadline;
- max_input_bytes and max_output_bytes;
- queue_weight, max_concurrency and max_fanout;
- accelerator profile (optional, descriptive only);
- cancellation policy and requested retention class;
- provenance and policy version.

No implicit defaults may increase authority, resource budget or retention. Unknown units and non-finite numbers are rejected.

## 3. Illustrative bounded envelope

```json
{
  "envelope_id": "atlas-envelope-synthetic-001",
  "schema_version": "1.0.0",
  "task_id": "task-synthetic-001",
  "tenant_scope": "tenant-synthetic",
  "workload_class": "unit-test",
  "execution_mode": "simulation",
  "resources": {
    "cpu_millicores": 500,
    "memory_bytes": 268435456,
    "scratch_storage_bytes": 104857600,
    "durable_storage_bytes": 0,
    "max_runtime_ms": 30000,
    "max_input_bytes": 1048576,
    "max_output_bytes": 1048576,
    "max_concurrency": 1,
    "max_fanout": 1
  },
  "accelerator": {
    "profile": "simulated-gpu-small",
    "physical_device_required": false
  },
  "provenance": {
    "fixture": true,
    "synthetic": true
  }
}
```

This is an illustrative contract example, not a schema-validated or provisioned allocation.

## 4. Admission controls

Admission must reject:
- negative, zero where disallowed, fractional byte counts, NaN or infinity;
- missing units, unknown resource dimensions or unsupported workload class;
- a requested value above the policy maximum;
- contradictory deadline/runtime values;
- durable storage requests when no qualified backend is available;
- concurrency/fanout values above tenant or global limits;
- live mode when the adapter, identity, approval or release gates are absent;
- accelerator claims without a provider-backed provisioning record.

Admission reserves quotas atomically in the future scheduler. Simulation computes a model result without reserving physical resources or charging a provider.

## 5. Scheduling and accounting

A scheduler must declare:
- tenant fairness and starvation controls;
- per-class concurrency and queue-depth ceilings;
- reservation, expiry and release semantics;
- preemption and cancellation behavior;
- resource measurement source and accuracy;
- overrun policy and reconciliation;
- retry cost accounting and output retention.

Requested, admitted and observed usage are separate measurements. A model estimate is not a hardware measurement. Do not bill or report physical utilization from simulated counters.

## 6. vGPU-specific constraints

A virtual GPU profile is a scheduling abstraction, not a physical GPU. Report separately:
- virtual profile requested;
- simulator version and allocation model;
- estimated memory/compute envelope;
- placement result (simulation or provider response);
- provider resource identifier, if truly provisioned;
- hardware attestation, if independently available.

No claim of CUDA execution, device memory allocation, GPU availability, throughput, or hardware-backed inference is allowed without provider and independent evidence.

## 7. Security and multi-tenancy

- Bind every envelope to a trusted tenant and task identity.
- Prevent caller-controlled tenant substitution.
- Enforce resource ceilings server-side at admission and execution.
- Do not expose host paths, provider credentials or cross-tenant metadata.
- Isolate workload filesystem/network by policy; no unsandboxed untrusted code.
- Treat accelerator profiles and model artifacts as untrusted metadata until verified.
- Redact resource telemetry that can reveal sensitive workloads.

## 8. Test matrix

| Test | Expected result |
|---|---|
| Negative memory or CPU | Reject |
| Byte value is fractional/non-finite | Reject |
| Missing unit or unsupported profile | Reject |
| Runtime exceeds policy maximum | Reject |
| Fanout/concurrency exceeds quota | Reject or bounded throttle |
| Durable storage without qualified backend | Reject |
| Simulation request with accelerator profile | SIMULATED only |
| Caller changes tenant after admission | Reject digest/scope mismatch |
| Cancellation before placement | Release reservation |
| Simulated result claims physical device | Reject invariant |
| Provider says provisioned but no independent hardware evidence | PROVISIONED only; not HARDWARE_VERIFIED |

## 9. Maturity boundary

This document is a contract proposal. It does not create a vGPU scheduler, cloud account, GPU resource, arithmetic accelerator, or physical hardware capability.
