# Sprint 004 — Execution-Class Integrity

**Status:** Active; S4-A baseline and S4-B versioned envelope slice committed for review.  
**Working branch:** `sprint-003-next-wave` (branch reconciliation is still required).  
**Release status:** Not released. No production dispatch or physical execution is enabled.

## Objective

Make simulation, virtual, physical, and unknown execution classes explicit and non-interchangeable across task contracts, resource allocation records, adapter results, and audit views.

## Workstreams

1. **S4-A — Classification contract (P0):** versioned JSON Schema; conservative legacy normalization; mismatch rejection.
2. **S4-B — Task-envelope integration (P0):** add a backward-compatible envelope version carrying classification; old envelopes map to unknown, never physical.
3. **S4-C — Resource and adapter propagation (P1):** preserve classification through requests/results; reject class substitution at boundaries.
4. **S4-D — Evidence and authorization boundary (P1):** physical class remains blocked absent independently inspectable device/host evidence and a separately authorized integration. Evidence references are pointers, not proof.
5. **S4-E — CI, migration, and traceability (P1):** tests for legacy records, schema compatibility, invalid enum values, and all class substitutions; document migration and maturity.

## Invariants

- Allowed values: `unknown`, `simulation`, `virtual`, `physical`.
- Missing classification on legacy data means `unknown`.
- Never infer physical execution from a device label, target FPS, successful simulation, or user-supplied evidence string.
- A reference to evidence does not authenticate that evidence.
- No live task dispatch, Make scenario modification/activation, paid infrastructure, rented VPS, or physical GPU claims in this sprint.
- Preserve TRINE balanced-ternary and TRIKA threefold semantics; execution classification is an orchestration boundary, not a language ABI decision.

## Initial implementation slice

- `schemas/execution-class/1.0.0.schema.json`
- `src/execution/classification.mjs`
- `tests/execution/classification.test.mjs`

This slice defines the classification vocabulary, conservative normalization, physical-evidence-reference presence check, and mismatch rejection. The classification is integrated into Task Envelope v1.1.0; v1.0.0 remains unchanged and supported. Adapter/resource propagation and trusted evidence verification remain pending. Tests are authored; execution and CI evidence are pending.

## Acceptance gates

- [x] Task-envelope v1.1 schema, validator integration, and explicit v1.0-to-v1.1 migration tests authored.
- [ ] Resource/adapter round-trip propagation tests.
- [ ] Negative tests for simulation↔virtual, simulation↔physical, and virtual↔physical substitution.
- [ ] Schema and full repository tests pass in a clean checkout.
- [ ] Hosted CI is green for the exact reviewed commit.
- [ ] Architecture/security review approves evidence and physical execution boundary.
- [ ] Branch reconciliation against current `main`; no merge without explicit approval.

## Maturity

Initial contract artifacts: L2 (documented/testable specification).  
Task-envelope v1.1 integration artifacts: L2 (testable contract; execution evidence pending).  
Trusted physical evidence verification: L0 pending.  
Production authorization/dispatch: disabled.
