# Sprint 004 — Execution-Class Integrity

**Status:** Active; S4-A and S4-B committed; S4-C JavaScript and native Haskell propagation source/tests authored; verification pending.  
**Working branch:** `sprint-003-next-wave` (branch reconciliation is still required).  
**Release status:** Not released. No production dispatch or physical execution is enabled.

## Objective

Make simulation, virtual, physical, and unknown execution classes explicit and non-interchangeable across task contracts, resource allocation records, adapter results, and audit views.

## Workstreams

1. **S4-A — Classification contract (P0):** versioned JSON Schema; conservative legacy normalization; mismatch rejection.
2. **S4-B — Task-envelope integration (P0):** backward-compatible envelope version; legacy records map to unknown.
3. **S4-C — Resource and adapter propagation (P1):** preserve classification through requests/results; reject class substitution at boundaries.
4. **S4-D — Evidence and authorization boundary (P1):** physical class remains blocked absent independently inspectable device/host evidence and separately authorized integration.
5. **S4-E — CI, migration, and traceability (P1):** compatibility tests, negative substitution tests, and reproducible CI.

## Invariants

- Allowed values: `unknown`, `simulation`, `virtual`, `physical`.
- Missing classification on legacy data means `unknown`.
- Never infer physical execution from a device label, target FPS, successful simulation, or user-supplied evidence string.
- Evidence references are pointers, not authenticated proof.
- No live task dispatch, Make scenario modification/activation, paid infrastructure, rented VPS, or physical GPU claims.
- Preserve TRINE balanced-ternary and TRIKA threefold semantics; classification is an orchestration boundary, not a language ABI decision.

## S4-C artifacts

- `schemas/resource-allocation/1.0.0.schema.json`: Draft 2020-12 resource-allocation record schema.
- `src/execution/resource-allocation.mjs` and `tests/execution/resource-allocation.test.mjs`: versioned resource-allocation record helpers and tests.
- `src/adapters/read-only-reference-adapter.mjs`: adapter descriptor version 1.1.0; explicit simulation-class fixture boundary; request/result class propagation; mismatch rejection.
- `tests/adapters/read-only-reference-adapter.test.mjs`: legacy unknown preservation, simulation round-trip, and virtual/physical substitution tests.
- `seta-vh/src/SETA/Types.hs` and `seta-vh/src/SETA/Engine.hs`: typed requested/observed execution classifications, class-boundary enforcement, and audit-event propagation.
- `seta-vh/test/Main.hs`: native acceptance cases for virtual preservation, simulation/physical substitution rejection, physical evidence structure, and legacy unknown preservation.
- `specs/agence/S4-C-RESOURCE-AND-ADAPTER-CLASSIFICATION-001.md`: contract and integration boundaries.

## Acceptance gates

- [x] Task-envelope v1.1 schema, validator integration, and explicit v1.0-to-v1.1 migration tests authored.
- [x] Resource-allocation record helpers and adapter propagation tests authored.
- [x] Negative substitution cases authored; clean execution still pending.
- [x] Native Haskell SETA-VH allocation types and acceptance-test source carry the class contract; GHC/Cabal execution remains pending.
- [ ] Schema and full repository tests pass in a clean checkout.
- [ ] Hosted CI is green for the exact reviewed commit.
- [ ] Architecture/security review approves evidence and physical execution boundary.
- [ ] Branch reconciliation against current `main`; no merge without explicit approval.

## Maturity

Classification and task-envelope artifacts: L2 (documented/testable contract; execution evidence pending).  
Resource-allocation, adapter, and native Haskell SETA-VH artifacts: L2 (implementation/test source authored; execution evidence pending).  
Trusted physical evidence verification: L0 pending.  
Production authorization/dispatch: disabled.
