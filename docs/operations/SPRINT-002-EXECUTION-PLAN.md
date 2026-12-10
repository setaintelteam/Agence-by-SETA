# SETA Build Sprint 002 — Repository Audit and Validation Plan

**Status:** Planned / not executed.
**Base branch:** `main`
**Working branch:** `sprint-002/repository-audit-and-validation`
**Scope:** Repository-first engineering; documentation, contract validation, and test preparation.
**Operating constraints:** No new spending, no production activation, no secrets in Git, no physical GPU claims.

## 1. Baseline verified

The repository currently contains:
- `README.md` with project purpose, maturity levels, architecture principles, and delivery sequence.
- `docs/architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md`.
- `docs/governance/SAFE-EXECUTION-AND-MATURITY.md`.
- `docs/operations/SPRINT-001-EXECUTION-LOG.md`.
- `specs/agence/SETA-TASK-ENVELOPE-001.md`.
- `schemas/task-envelope/1.0.0.schema.json`.
- `examples/task-envelope/test-only-example.json`.
- `tests/task-envelope/VALIDATION-CASES.md`.
- Baseline specifications for SF-001, TRINE, and TRIKA.

The first sprint log records a lightweight JSON smoke check and explicitly says that a full JSON Schema Draft 2020-12 conformance run has not yet been performed. No production code or durable SF-001 backend is established by the current documentation.

## 2. Initial audit findings

1. **Task envelope validation is the first engineering gate.** The schema and example exist, but standards-compliant validation and automated runtime tests remain outstanding.
2. **Cross-field policy needs runtime enforcement.** JSON Schema alone cannot establish actor permissions, approval freshness, resource scope, or idempotency behavior.
3. **Format validation must be explicit.** The test harness must use a Draft 2020-12 validator configured to assert date-time formats; merely declaring `format` may not enforce it in every validator.
4. **SF-001 is a contract, not a database implementation.** Backend qualification, persistence, recovery, and tenant-isolation evidence remain open.
5. **Architecture domains are unevenly documented.** Agence, SF-001, TRINE, and TRIKA have baseline files. Dedicated ATLAS, SREEK OS, and FVGPU specifications are not present in the inspected `specs/` directories.
6. **Make remains downstream.** Do not change scenario selectors or activate scenarios until target mappings, request contracts, and test semantics are verified.

## 3. Six-hour execution schedule

### Hour 1 — Repository and contract inventory
- Record the current branch and baseline commit.
- Inventory every tracked source, schema, example, test, and specification.
- Map each system to its maturity level and evidence.
- Record missing files without treating absence from the inspected directories as proof that no external implementation exists.

**Exit evidence:** repository inventory and maturity/evidence matrix.

### Hour 2 — Task Envelope schema validation
- Run a standards-compliant JSON Schema Draft 2020-12 validator with format assertion enabled.
- Validate the checked-in test-only example.
- Add positive and negative machine-readable fixtures.
- Check that `DENY` and `TEST_ONLY` cannot be used with live mode.
- Record validator name/version, command, commit, and output.

**Exit evidence:** reproducible schema validation report. Do not claim a pass until the command actually runs.

### Hour 3 — Task policy and lifecycle tests
- Specify and test authorization expiry and approval scope.
- Specify and test actor capability checks.
- Define idempotency behavior for identical and conflicting requests.
- Define lifecycle transition invariants and terminal-state correction events.
- Verify simulation/test adapters cannot invoke live side effects.

**Exit evidence:** policy test matrix and executable tests or clearly marked implementation blockers.

### Hour 4 — SF-001 and evidence-ledger refinement
- Review record envelope, append-only semantics, idempotency, ordering, and namespace isolation.
- Define a backend-neutral persistence interface.
- Define read-after-write, backup/restore, corruption, and recovery test cases.
- Record the current backend and capacity blocker without claiming persistence.

**Exit evidence:** persistence interface contract and qualification checklist.

### Hour 5 — Missing system-domain specifications
- Add or refine architecture outlines for ATLAS, SREEK OS, and FVGPU-001.
- Preserve the distinction between simulation and physical execution.
- Define inputs, outputs, dependencies, permissions, failure modes, and evidence requirements.
- Cross-reference TRINE/TRIKA and SF-001 without implying implementation.

**Exit evidence:** domain specifications at L1-L2, clearly marked draft.

### Hour 6 — Review, CI preparation, and handoff
- Review changes for scope, consistency, and accidental secrets.
- Add a lightweight CI validation workflow only if it can be configured without exposing secrets or triggering paid services.
- Record exact tests run and not run.
- Produce a sprint completion report and list remaining blockers.
- Keep production workflows inactive.

**Exit evidence:** reviewable commits, validation report, and handoff log.

## 4. Definition of done

Sprint 002 is complete only when:
- The task-envelope schema and example have reproducible validator results.
- Positive and negative fixtures are checked in.
- Runtime policy requirements have executable tests or explicitly documented blockers.
- SF-001 persistence requirements and qualification tests are documented.
- ATLAS, SREEK OS, and FVGPU-001 draft specifications exist or their omission is justified.
- CI status is reported accurately.
- Every completion claim points to a commit or test artifact.

## 5. Explicit non-goals

- Do not activate Make scenarios.
- Do not create or purchase a storage backend, paid plan, VPS, or GPU.
- Do not deploy a production service.
- Do not claim that a simulated resource is physical hardware.
- Do not replace existing architecture or language baselines without review.
- Do not mark planned work as completed.

## 6. Handoff record

At sprint close, update this document with:
- Actual start/end time and timezone.
- Branch and final commit SHA.
- Files changed.
- Commands and validator versions used.
- Tests passed, failed, skipped, and not run.
- Known limitations and blockers.
- Next sprint recommendation.

Until those fields are populated with observed evidence, this file remains a plan, not a completion report.
