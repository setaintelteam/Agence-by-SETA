# SETA-VH-001 — Virtual Hardware Resource Engine

This is a simulation-only Haskell package. It models SETA-managed virtual resource capacity and lifecycle accounting. It does not provision physical hardware, create a rented VPS, or execute workloads on a physical GPU.

## Package modules

- SETA.Types — resource vectors, namespaces, requests, allocations, ledger events, and typed errors.
- SETA.Engine — request intake, approval, capacity reservation, allocation, suspend/resume, exactly-once release, and destroy.
- SETA.StateMachine — explicit allowed state transitions.
- TRINE.Arithmetic — resource-vector arithmetic routed through the TRINE balanced-ternary reference arithmetic.
- TRIKA.Policy — totality through typed results, pure policy functions, namespace isolation, non-negative resource checks, and approval-before-reservation. TRIKA visibility annotations and a full TRIKA type checker are not implemented.

## Accounting invariants

1. Requested resources must be non-negative.
2. Requested resources must fit within currently available virtual capacity.
3. Approval is required before reservation.
4. Capacity is committed at reservation and remains committed while allocated or suspended.
5. Release returns capacity exactly once. A repeated release reports AlreadyReleased and does not change the ledger.
6. Idempotency keys prevent duplicate request creation.
7. Namespace isolation is checked on each member-scoped operation.
8. Every accepted state transition appends an audit event with actor, timestamp, sequence, and state change.
9. All values are virtual accounting units; no physical execution is claimed.

## Build and test

The package depends on the adjacent TRINE arithmetic package:

    cd seta-vh
    cabal test

The local project file includes both this package and ../trine.

## Current limitations

- GHC and Cabal are not installed in the current environment; compilation and the Cabal acceptance suite are not yet verified.
- The ledger is in-memory only. It is not durable SF-001 storage.
- Identity and approval actors are caller-supplied identifiers; this package does not authenticate them.
- There is no distributed concurrency control, durable transaction log, scheduler, hypervisor, container runtime, physical GPU driver, or network provisioning.
- Capacity units and policy thresholds remain virtual and must be configured by a trusted control plane.

## Repository placement

This initial package is committed inside Agence-by-SETA because the previously referenced SREEK-OS repository was not found through the connected GitHub account. It can be moved to a dedicated repository later if that repository becomes accessible.
