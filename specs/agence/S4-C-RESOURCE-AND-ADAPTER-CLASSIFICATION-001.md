# S4-C — Resource and Adapter Execution-Class Propagation

**Status:** Implementation slice authored; runtime verification and review pending.

## Contract

The JSON Schema is `schemas/resource-allocation/1.0.0.schema.json`.

Resource-allocation records carry two independent fields:
- `requested_execution_classification`: the class requested by the caller.
- `observed_execution_classification`: the class explicitly reported by the allocation boundary.

Both use classification contract v1.0.0. Missing legacy fields normalize to `unknown`. Unknown is a non-assertion and is never upgraded from a resource label, device name, target FPS, or resource quantity.

When both classes are explicit, they must match exactly. Simulation, virtual, and physical are not interchangeable. Physical classification requires a non-empty evidence reference structurally, but that reference is only a pointer; it is not authenticated evidence or execution authority.

## Adapter behavior

The local read-only reference adapter declares itself simulation-class, read-only, fixture-backed, and limited to simulation/test modes. A caller requesting an explicit virtual or physical class is rejected. A legacy invocation with no classification retains unknown in its result for compatibility; test mode does not imply a class.

The adapter performs no network calls, provider access, credential use, resource provisioning, or writes. Its classification describes the fixture execution boundary only.

## SETA-VH integration boundary

The Haskell SETA-VH allocation engine remains a virtual resource accounting model. This slice introduces a versioned language-neutral resource-allocation record contract; it does not claim the Haskell engine provisions physical resources. Native Haskell types and acceptance-test source now carry the same contract in `seta-vh/src/SETA/Types.hs`, `seta-vh/src/SETA/Engine.hs`, and `seta-vh/test/Main.hs`. Compilation and Cabal acceptance execution remain pending because GHC/Cabal execution is not available in the current validation environment.

## Verification required

- Execute Node tests from a clean checkout.
- Run the full schema and repository test suite.
- Add native Haskell classification fields and tests, then compile with a supported GHC/Cabal toolchain.
- Review evidence provenance and authorization separately before any physical class can be trusted.
- Preserve the main-branch CI workflow during branch reconciliation.
