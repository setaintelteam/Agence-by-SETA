# Sprint 003 — Native Agence Core Reconciliation Plan

**Status:** Current-main baseline refreshed; reconciliation implementation queued.  
**Baseline branch:** `main`  
**Baseline commit at kickoff:** `fd113e1db61045ab1344f59d5a6150998d68e014`  
**Working branch:** `sprint-003/current-main-baseline`  
**Execution posture:** local/test/simulation only. Live execution remains disabled.

## Goal

Bring the useful native Agence Core work into the current repository without replaying stale commits, duplicating newer work, or overwriting changes already merged to `main`. Produce hosted test evidence and preserve clear boundaries between local simulation, durable storage, authentication, and production operation.

## Repository state at kickoff

- `console.seta` local development API foundation merged in PR #8.
- Console maturity documentation merged in PR #9: L4 applies only to the local development API/test slice; production control-plane maturity remains L1–L2.
- Draft PR #3 contains native dispatcher, policy, Make-migration adapter candidates, local JSONL ledger, and TRINE balanced-ternary reference arithmetic.
- PR #3 head: `2052034fa33e929ede04bd2b879f6c69a2b67681`.
- PR #3 comparison against the kickoff baseline reported 41 commits ahead and 89 behind, with merge base `bb2e7157181f8b1ca7f5db867663b11419a44c46`. Do not merge or force-update that branch as a shortcut.
- The latest observed push workflow on the current main commit `fd113e1db61045ab1344f59d5a6150998d68e014` also ended in `startup_failure` (run 48454867733). This is not test evidence; the blocker affects the current baseline too.

## Work packages

### S3-01 — Baseline and change reconciliation (P0)
- Inventory current `main` before porting any file.
- Compare each PR #3 path against the current tree.
- Classify each change as already present, still needed, superseded, or unsafe/incomplete.
- Port only still-needed changes onto a fresh branch from current `main`.
- Preserve existing console.seta files and current task-envelope/lifecycle behavior.

**Exit evidence:** path-by-path reconciliation table and a clean comparison against current `main`.

### S3-02 — CI repair and reproducible verification (P0)
- Inspect the active workflow path and event/path filters.
- Ensure relevant changes under `src/`, `tests/`, `schemas/`, `examples/`, and `specs/` trigger the repository suite.
- Run the full Node.js test suite on Node.js 22.
- Record the workflow URL, exact commit SHA, job result, and test count.

**Exit evidence:** successful hosted Actions run on the reconciled branch.

### S3-03 — Native dispatcher security review (P1)
- Review principal provenance, envelope validation, capability checks, adapter registration, lifecycle transitions, and idempotency.
- Keep live execution rejected.
- Treat adapter callbacks as trusted code unless an actual sandbox boundary is implemented and tested.
- Do not interpret caller-provided identity fields as authentication.

**Exit evidence:** negative tests and a reviewed trust-boundary note.

### S3-04 — SF-001 local ledger qualification (P1)
- Test append/read behavior, duplicate keys, restart recovery, hash-chain verification, corrupted records, truncated final lines, and write failures.
- State the actual scope: local filesystem, one cooperating Node.js process/store instance.
- Do not claim distributed concurrency, replication, tamper-proofing, or production durability.
- Keep backend selection open until backup, restore, access control, retention, and operational recovery are independently qualified.

**Exit evidence:** automated tests and a limitation matrix.

### S3-05 — Domain adapter and TRINE review (P2)
- Review desktop-session, approval-intake, FVGPU, and SREEK CHAT adapters against source contracts.
- Keep all Make artifacts unchanged and inactive.
- Confirm FVGPU remains a request validator/simulation contract, not a physical GPU allocator.
- Verify balanced-ternary encode/decode and signed 27-trit arithmetic boundary behavior; distinguish a JavaScript reference kernel from a TRINE compiler or TAM runtime.

**Exit evidence:** adapter conformance tests and explicit maturity notes.

## Guardrails

- No production/live execution.
- No Make scenario activation, deletion, or modification.
- No spending, hosted service provisioning, rented VPS, or physical GPU claims.
- No secrets or personal/member data in source control.
- No SF-001 production durability claim without qualification evidence.
- Preserve TRINE and TRIKA specifications; do not claim a TRIKA compiler/runtime exists unless implemented and tested.

## Definition of done

- [ ] Reconciliation table complete; no unexplained stale-branch divergence.
- [ ] Required implementation changes ported without overwriting current main.
- [ ] Hosted repository test workflow passes on the reconciled commit.
- [ ] Dispatcher negative tests and trust boundaries reviewed.
- [ ] SF-001 local ledger limitations and qualification evidence recorded.
- [ ] Domain adapters and TRINE arithmetic have bounded, reproducible tests.
- [ ] PR describes exact maturity and remaining production gaps.

## Blockers

GitHub rejected creation of a tracking issue because the connected account does not currently have a verified email address. This does not prevent repository reads or branch creation. Verify an email address in GitHub before creating issues or pull requests through this connection.
