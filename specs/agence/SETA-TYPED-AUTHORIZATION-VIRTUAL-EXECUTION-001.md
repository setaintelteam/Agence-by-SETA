# SETA — Typed Authorization and Virtual Execution Boundary 001

**Status:** Interface requirements (L2). No TRINE compiler, TRIKA type checker, production authorization service, or physical compute integration is claimed.

## Purpose

Define the boundary between Agence authorization decisions, TRINE/TRIKA typed semantics, and SREEK OS / ATLAS virtual-resource simulations.

## Authorization values

- Operation and capability identifiers remain canonical strings resolved from a reviewed registry.
- Resource scope, namespace, execution mode, policy version, and evidence references remain explicit fields.
- Balanced-ternary numeric values must not be used as implicit permission ranks or substituted for capability identifiers.
- Conversion between balanced-ternary resource quantities and conventional serialized quantities must be explicit, bounded, and versioned.
- An authorization decision is not a task result, a dispatch command, or evidence of physical execution.

## TRINE boundary

TRINE-001 preserves balanced-ternary digits (-, 0, +), Kleene K3 logic, the 27-trit TAM word target, and fix<18,9> money representation. These numeric and machine semantics may support deterministic virtual resource accounting after their arithmetic and conversion rules are formally validated.

TRINE arithmetic must not silently reinterpret a capability name, principal identity, permission level, or execution mode. Monetary values and quotas require explicit unit and rounding rules.

## TRIKA policy correspondence

| TRIKA law | Authorization boundary interpretation | Current status |
|---|---|---|
| − Totality | Every supported policy input produces an explicit allow/deny result; malformed input fails closed | Pure JavaScript evaluator exists; language-level enforcement not implemented |
| 0 Purity | Policy evaluation performs no network, storage, dispatch, or hidden side effects | Current evaluator is pure |
| + Isolation | Principal, namespace, resource, and capability scopes are explicit and non-interchangeable | Partial policy checks exist; durable tenant isolation is not implemented |

TRIKA visibility annotations @pub, @int, and @sec remain language design elements. They do not provide runtime access control until a compiler/type checker and enforcement mechanism are implemented and tested.

## SREEK OS / ATLAS / FVGPU boundary

- SETA-VH-001 resource vectors are virtual accounting quantities.
- A simulated allocation may update only the in-memory virtual ledger unless a separately qualified persistence adapter is named.
- A virtual GPU allocation is not a physical GPU reservation, driver call, cloud instance, or measured render.
- ATLAS simulation results must label simulated inputs, assumptions, outputs, and evidence provenance.
- The field physical_execution_claim must remain false for simulation-only requests and results.
- No FPS, latency, hardware availability, or real-world effect may be claimed from a virtual accounting result alone.

## Mode policy

- simulation: deterministic model execution only; no external side effects.
- test: controlled test adapters only; no production data mutation.
- live: denied by the current capability evaluator. Any future live pathway requires a separate authorization design, trusted identity and grant resolution, approval binding, idempotency, audit persistence, adapter qualification, and explicit owner approval.

## Evidence and maturity

Every integration claim must identify source commit, schema version, test evidence, mode, and known limitations. Haskell compilation remains unverified until GHC/Cabal acceptance tests are run. SF-001 persistence remains unqualified until backend recovery and isolation tests pass.

## Non-goals

This document does not define a TRINE compiler, TRIKA compiler/type checker, SREEK OS hypervisor, physical GPU scheduler, production ATLAS simulator, or production execution authorization service.
