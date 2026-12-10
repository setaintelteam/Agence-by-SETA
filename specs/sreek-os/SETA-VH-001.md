# SETA-VH-001 — Virtual Hardware Allocation Engine

**Status:** Haskell source package updated with execution-class propagation; GHC/Cabal compilation and acceptance tests remain unverified in the current environment.

## Purpose

SETA-VH-001 models SETA-managed virtual resource capacity and allocation lifecycle. It is a deterministic software accounting model, not a hypervisor, cloud provider, physical GPU allocator, or rented VPS.

## Resource model

The current resource vector tracks vCPU units, vRAM MiB, vGPU virtual allocation units, vVRAM MiB, virtual storage MiB, and virtual network capacity Mbps. All values are logical accounting quantities. They do not prove existence, reservation, or performance of physical hardware.

## Execution-class contract

The Haskell type layer now represents `Unknown`, `Simulation`, `Virtual`, and `Physical` as distinct constructors. Each request carries a requested classification; each allocation stores an observed classification; each ledger event records both.

- Legacy/unknown requests remain unknown and are not upgraded by the engine.
- This engine's explicit allocation boundary is virtual capacity accounting. Explicit virtual requests are recorded as virtual.
- Explicit simulation or physical requests are rejected as class substitutions at this boundary.
- Physical declarations require a nonempty evidence-reference list structurally. References remain opaque pointers and do not authenticate devices, authorize execution, or establish physical compute.
- Evidence references must be nonempty and unique.
- Device labels, FPS, and resource quantities never infer execution class.

## Package module map

| Module | Responsibility |
|---|---|
| SETA.Types | Typed requests, execution classes, namespaces, resource vectors, allocations, ledger events, errors. |
| SETA.Engine | Request intake, class-boundary validation, approval, reservation, allocation, suspend/resume, release, destroy. |
| SETA.StateMachine | Explicit permitted allocation lifecycle transitions. |
| TRINE.Arithmetic | Resource arithmetic routed through the balanced-ternary reference kernel. |
| TRIKA.Policy | Non-negative resource checks, namespace isolation, approval-before-reservation. |

## Accounting rules

1. Requested resources must be non-negative.
2. Requests must fit within available virtual capacity.
3. Approval must be recorded before reservation.
4. Capacity is committed when reserved.
5. Capacity remains committed while reserved, allocated, or suspended.
6. Release returns capacity exactly once; repeated release returns AlreadyReleased without changing the ledger.
7. Idempotency keys prevent duplicate request creation.
8. Namespace isolation is checked on member-scoped operations.
9. Every accepted transition appends a sequenced audit event including requested and observed execution classifications.
10. Destruction is permitted only after release.

## Lifecycle

Requested → Approved → Reserved → Allocated ↔ Suspended → Released → Destroyed.

Requests may be rejected before reservation. Invalid transitions are denied.

## Current limitations

- The ledger is in-memory only and is not durable SF-001 storage.
- Identity and approval actor strings are caller-supplied; no authentication or authoritative membership check is implemented.
- No distributed concurrency control or transactional persistence exists.
- No scheduler, hypervisor, container runtime, physical GPU driver, or physical network/storage provisioning exists.
- The Haskell package and acceptance tests have not yet been compiled or run.

## Repository placement

The initial package is stored under `seta-vh/` in Agence-by-SETA. Do not move it or create another repository without owner direction.
