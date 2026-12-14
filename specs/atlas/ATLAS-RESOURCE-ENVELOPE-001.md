# ATLAS Resource Envelope 001

**Status:** Draft machine-readable resource contract (L2).  
**Schema:** `schemas/atlas/resource-envelope/1.0.0.schema.json`  
**Execution posture:** simulation/test only; no network access or physical hardware claim.

## Purpose

Provide a bounded, auditable resource request record for ATLAS task graphs and virtual allocation simulations. The envelope separates resource ceilings, virtual allocation quantities, execution mode, and provenance. It deliberately does not include currency, carrier charges, or estimated monetary cost.

## Resource dimensions

| Field | Unit | Meaning |
|---|---|---|
| `max_cpu_time_ms` | milliseconds | Maximum CPU time budget |
| `max_memory_bytes` | bytes | Maximum memory budget |
| `max_storage_bytes` | bytes | Maximum temporary/persisted data budget |
| `max_queue_depth` | tasks | Maximum queued task count |
| `max_task_count` | tasks | Maximum task graph size; capped at 256 |
| `max_wall_time_ms` | milliseconds | Observed wall-time budget; not a hard preemptive timeout |
| `max_network_egress_bytes` | bytes | Fixed at zero in this offline/test contract |

Virtual allocation quantities follow SETA-VH-001:
- vCPU units;
- vRAM MiB;
- vGPU virtual allocation units;
- vGPU virtual memory MiB;
- virtual storage MiB;
- virtual network Mbps.

All virtual quantities are accounting values only. They do not reserve or prove physical hardware capacity.

## Invariants

1. The task graph is bound by a SHA-256 content digest.
2. Execution mode is limited to `simulation` or `test`.
3. `physical_hardware_claim` is always false.
4. `network_access` is always false and network egress budget is zero.
5. Resource limits are explicit, non-negative where appropriate, and bounded.
6. Monetary amounts are not used as substitutes for CPU, memory, storage, queue, or network measurements.
7. An offline simulated telecom call may have zero carrier charge while still consuming separately measured compute, memory, storage, and battery resources.
8. This schema validates shape and limits; a runtime must enforce the budget and record observed consumption.

## Validation

Run `npm run validate:atlas-resources`. The validator checks one positive synthetic fixture and negative fixtures for a physical-hardware claim and live execution mode. The schema is included in `npm run validate:all`.

## Non-goals and limitations

This contract does not provide a scheduler, hypervisor, GPU driver, network isolation mechanism, persistent ledger, durable SF-001 backend, hard timeout, or cost estimator. Schema validation alone does not enforce runtime limits. SF-001 durability remains unqualified until the separate persistence qualification matrix passes.
