# Sprint 003 — Native Agence Core Execution Plan

**Status:** CI trigger repair committed; hosted workflow dispatch is still blocked by a stale/deleted workflow registration.  
**Working branch:** `sprint-003/ci-trigger-repair`  
**Base:** latest `main` at branch creation.  
**Execution posture:** repository validation and simulation only. Live execution remains disabled.

## Current objective

Establish a reliable test gate on the current repository before porting or extending native Agence Core components. The older native-core draft branch is not a safe merge base because it has substantial divergence from main.

## S3-01 — Reconcile native-core work

- Inventory current main before moving any implementation.
- Compare draft PR #3 file-by-file against current main.
- Keep changes already merged in PR #8 and PR #9 as authoritative.
- Port only missing, reviewed code; do not replay old commits or force-update the draft branch.
- Preserve console.seta's explicit local-only, ephemeral-memory, TEST_ONLY behavior.

## S3-02 — CI trigger repair (implementation committed)

- Updated `.github/workflows/task-envelope-tests.yml` to trigger on relevant repository code, schema, fixture, documentation, specification, and workflow changes.
- Added push coverage for main and other branches; pull-request coverage for the same relevant paths; retained manual dispatch.
- Added read-only repository permissions, bounded job timeout, and concurrency cancellation.
- The workflow runs the Draft 2020-12 Task Envelope validator, operation-registry validator, and full Node.js test suite on Node 22.
- This is a workflow configuration change only. It is not evidence that Actions successfully started or that tests passed.

**Acceptance:** a new hosted Actions run creates a job and completes all three validation steps successfully.

## S3-03 — Dispatcher trust boundary

- Confirm actor/principal fields are claims, not authentication.
- Keep live mode rejected and external dispatch disabled.
- Keep TEST_ONLY authorization as a simulation gate, not a substitute for authenticated approval.
- Add negative tests for untrusted identity claims, malformed requests, idempotency conflicts, and unexpected methods.
- Treat in-process adapter callbacks as trusted code; do not describe them as sandboxed.

## S3-04 — SF-001 local ledger qualification

- Qualify append/read, duplicate keys, restart recovery, hash-chain validation, malformed records, truncated final lines, and write failures.
- State limits precisely: local filesystem and one cooperating process unless stronger guarantees are tested.
- No distributed concurrency, replication, tamper-proofing, or production durability claims.
- Backend selection remains open until backup, restore, access control, retention, and operational recovery are independently assessed.

## S3-05 — Domain adapters and TRINE/TRIKA

- Review desktop-session, approval-intake, FVGPU, and SREEK CHAT adapters against versioned contracts.
- Keep Make scenarios unchanged and inactive.
- FVGPU remains a simulation/request contract; it does not allocate physical GPU hardware.
- Verify balanced-ternary reference arithmetic boundaries; do not equate JavaScript reference code with a TRINE compiler or TAM runtime.
- Preserve TRIKA's specification and maturity status; do not claim an implemented compiler/runtime without tests.

## Guardrails

- No production/live execution, external dispatch, or identity-provider activation.
- No Make scenario changes or activation.
- No spending, hosted service provisioning, rented VPS, or physical GPU claims.
- No secrets or personal/member data in source control.
- No production SF-001 persistence claim without qualification evidence.

## Verification log

- CI trigger repair commit: `0fcb3a60caf7103ed538edb3c8d4fa89b46c6e53`.
- Push after the workflow edit produced run #203 / ID `48455134880`, but it invoked workflow ID `447797433` (`BuildFailed`, deleted) and ended in `startup_failure` with zero jobs. This is not a test result. The updated workflow file is present in the branch, but GitHub's run association still resolves to the stale workflow registration.
- Latest observed branch comparison: 4 commits ahead, 0 behind `main` (base `b44560add27029f326ad3915b8f41a1b49c0adb0`).
- Local full-suite result: not run in this environment.
- Pull request: not opened; GitHub previously rejected issue/PR creation pending verified email on the connected account. Do not treat branch readiness as PR review or merge approval.

## Definition of done

- [ ] CI workflow starts a job on this branch and completes successfully.
- [ ] Reconciliation matrix identifies already-present, missing, superseded, and unsafe draft changes.
- [ ] Required native-core changes ported onto a fresh branch from current main.
- [ ] Dispatcher negative tests pass.
- [ ] SF-001 qualification tests and limitation matrix pass review.
- [ ] Domain adapters and TRINE reference arithmetic have bounded tests.
- [ ] PR records exact commit, workflow evidence, maturity, and remaining production gaps.
