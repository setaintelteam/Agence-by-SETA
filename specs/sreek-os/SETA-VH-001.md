# SETA-VH-001 — Virtual Hardware Allocation Engine

**Status:** Initial Haskell source package committed (L3 source maturity); compilation and acceptance tests remain unverified because GHC/Cabal are unavailable in the current environment.

## Purpose

SETA-VH-001 models SETA-managed virtual resource capacity and allocation lifecycle. It is a deterministic software accounting model, not a hypervisor, cloud provider, physical GPU allocator, or rented VPS.

## Resource model

The current resource vector tracks:
- vCPU units;
- vRAM in MiB;
- vGPU virtual allocation units;
- vVRAM in MiB;
- virtual storage in MiB;
- virtual network capacity in Mbps.

All values are logical accounting quantities. They do not prove the existence, reservation, or performance of physical hardware.

## Package module map

| Module | Responsibility |
|---|---|
| SETA.Types | Typed requests, namespaces, resource vectors, allocations, ledger events, errors. |
| SETA.Engine | Request intake, approval, reservation, allocation, suspend/resume, release, destroy. |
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
9. Every accepted transition appends a sequenced audit event with actor, timestamp, and state change.
10. Destruction is permitted only after release.

## Lifecycle

Requested → Approved → Reserved → Allocated ↔ Suspended → Released → Destroyed.

Requests may be rejected before reservation. Invalid transitions are denied.

## Current limitations

- The ledger is in-memory only and is not durable SF-001 storage.
- Identity and approval actor strings are caller-supplied; no authentication or authoritative membership check is implemented.
- No distributed concurrency control or transactional persistence exists.
- No scheduler, hypervisor, container runtime, physical GPU driver, or physical network/storage provisioning exists.
- The Haskell package and its acceptance tests have not yet been compiled or run.

## Repository placement

The previously referenced SREEK-OS repository was not found through the connected GitHub account. This initial package is therefore stored under the current Agence-by-SETA repository in the seta-vh directory. Do not create a new repository or move the package without owner direction.
