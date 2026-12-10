# Sprint 010 — Platform Foundation Expansion

**Branch:** sprint-010/platform-foundation-expansion  
**Base:** sprint-009/wave-004-recovery-qualification  
**Scope:** 10 coordinated workstreams; source and contract build-out.

## Workstreams

1. **Core contracts:** task and domain metadata validation, versioned event envelopes.
2. **Governance:** deny-by-default capability decision function and host-grant separation.
3. **Resource management:** bounded per-task and global reservations for concurrency, model calls, tool calls, and tokens.
4. **Evidence:** secret-free, bounded event validation before audit append.
5. **Provider reliability:** idempotency semantics and conservative retry eligibility.
6. **Swarm runtime:** integration points for coordinator, worker pools, checker, and recovery.
7. **SF-001:** event/evidence boundary and durable backend qualification requirements.
8. **TRINE/TRIKA:** preserve typed metadata in task contracts; no compiler/runtime claims.
9. **ATLAS/FVGPU:** deterministic virtual workload planning; physical GPU claim must remain false.
10. **Developer operations:** isolated CI workflow, schema validation, aggregate test entry point, maturity reporting.

## Delivered implementation slices

- capability-policy.mjs
- resource-governor.mjs
- event-contract.mjs
- provider-retry-policy.mjs
- atlas-workload-planner.mjs
- associated deterministic node:test suites
- JSON Schemas for runtime events, ATLAS workloads, and resource-governor limits
- architecture, governance, provider, SF-001, and ATLAS contracts

## Acceptance gates

- [ ] Node.js >=20 CI run completes successfully.
- [ ] All tests pass from a clean checkout.
- [ ] JSON Schemas parse and required invariant checks pass.
- [ ] Capability policy denies all side-effect operations.
- [ ] Resource governor rejects over-reservation and over-consumption.
- [ ] Audit validator rejects credential material and oversized/deep payloads.
- [ ] Retry policy rejects ambiguous post-acceptance failures.
- [ ] ATLAS planner rejects physical execution claims and non-simulation modes.
- [ ] No test depends on paid provider access or Make activation.
- [ ] No maturity level above L3 is claimed until runner evidence exists.

## Explicit exclusions

No production dispatch, automatic recovery replay, Make scenario activation, paid model usage, remote infrastructure provisioning, physical GPU execution, or distributed consensus database.

## Next qualification cycle

Sprint 011 should integrate these modules into one dry-run orchestration path, add cross-process and crash-injection tests, verify provider-specific idempotency declarations, and publish test artifacts. Do not promote to production until those gates pass.
