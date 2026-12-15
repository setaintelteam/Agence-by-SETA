# Sprint 017 — SF-MASTER verified acceptance counting

**Status:** IN PROGRESS — bounded implementation submitted for hosted verification  
**Mode:** TEST_ONLY; repository-only  
**Spending:** none  
**Planned programme cap:** 40 hours; no hours booked by this entry  
**Verified cumulative elapsed engineering hours:** not measured

## Work block 1 — prevent unverified acceptance totals

### Baseline
- Inspected the current default branch, open issues and pull requests, recent commit history, branch list, package.json, Sprint 014 plan/log, SF-MASTER governance standard, schema, synthetic fixture, validator, runtime helper and tests.
- Confirmed the existing registry validator and schema are already wired into npm run validate:all; do not recreate them.
- Confirmed the SF-MASTER standard treats GitHub issue numbers, commit SHAs, workflow IDs and Make scenario IDs as evidence references, not canonical task IDs.
- Confirmed legacy task-ID reconciliation remains open. No official IDs or accepted real project tasks were allocated by this work block.

### Defect addressed
The previous summarizeRegistry returned counts.ACCEPTED as the accepted total without first checking whether the complete registry reconciled. A malformed acceptance receipt or duplicate identity could therefore leave a misleading accepted count visible even while invariant validation failed.

### Changes
- Updated src/governance/sf-master-registry.mjs so summary output retains raw lifecycle counts but reports accepted: 0 unless the complete registry passes invariant reconciliation.
- Added duplicate acceptance-receipt-ID detection to registry invariants.
- Added reconciliation_valid and reconciliation_errors to summary output for explicit diagnostic state.
- Added tests for one valid accepted task, an invalid digest that must not count, and reused receipt IDs that must not count.
- Updated docs/governance/SF-MASTER-REGISTRY-CONTRACT-001.md to document conservative count semantics.

### Repository commits
- Runtime helper: 0a3f65d00b6f92120e0e14dab339802d77c0bdad
- Tests: eff101eda38217ada637fd428d824897655c1f7d
- Contract: 5b70b444fb60e98e98ac6d7603b9ec24b0499288

### Verification
- No local Node/npm project tests were run in this work block.
- Hosted verification passed on the code-bearing PR head `0ae58c022684e8c8f4ff1b801096a63f67b8f27c` (latest code/test changes were committed at `19e30d64bbdbe16490cedc7f32fde6713032a6f9`; the tested commit includes those changes plus documentation updates).
- Agence Book-OS Validation run #192, ID `49440135514`, passed on `19e30d64bbdbe16490cedc7f32fde6713032a6f9`; its `Run aggregate validation` step completed successfully.
- Agence Book-OS Validation run #193, ID `49440148365`, passed on `0ae58c022684e8c8f4ff1b801096a63f67b8f27c`; its `Run aggregate validation` step completed successfully. The workflow command is `npm run validate:all`, which invokes the SF-MASTER validator and focused tests.
- Run links: https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49440135514 and https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49440148365.
- These are hosted CI results, not local test executions. The subsequent branch commit `db46e81494ee1457097940162bab3d61dda91c27` changes only the execution log; no application code or tests changed after run #193.

### Remaining blockers and next work
1. Obtain successful focused and aggregate hosted CI on the exact PR head.
2. Continue legacy ID inventory and semantic duplicate review only from source records that can be inspected; do not infer canonical IDs from issue/PR numbers.
3. Define a committed, reviewable acceptance-receipt archive/index before claiming receipt immutability.
4. Keep package-lock/clean npm ci unresolved until genuine npm-generated metadata and clean install evidence exist.
5. No real task acceptance total or 1.5-million target progress percentage is established.

No production services, Make scenarios, paid APIs, external writes, personal health data, or deployment were used. No hours are claimed; elapsed time is not instrumented.
### Follow-up hardening
- Receipt verification now requires a non-empty receipt ID before a task can count as accepted.
- Added a negative test proving an ACCEPTED status with a missing receipt ID remains visible in the raw status count but contributes zero to the verified accepted total.
- Follow-up commits: runtime helper `aecd8f3a46d97e3dc16400cc7711cb7c253c6963`; test `19e30d64bbdbe16490cedc7f32fde6713032a6f9`.
- Verification remains pending hosted CI on the final PR head.
### Hosted verification started
- Draft PR: https://github.com/setaintelteam/Agence-by-SETA/pull/42
- Exact observed PR head at check time: `0ae58c022684e8c8f4ff1b801096a63f67b8f27c`.
- GitHub Actions run #193 / ID `49440148365`: Agence Book-OS Validation; checkout, Node setup, package-manifest preflight and pinned AJV installation completed successfully. The aggregate validation step was still IN_PROGRESS when checked: https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49440148365.
- No pass is claimed until the run concludes successfully. The PR may advance if more documentation edits are made, so verify the final head again before acceptance.
### Final evidence checkpoint
- Run #192 and run #193 jobs were inspected; both completed with conclusion SUCCESS, including checkout, Node setup, package preflight, pinned AJV installation and aggregate validation.
- The final PR branch head at this documentation update is `db46e81494ee1457097940162bab3d61dda91c27`; the only commit after the successful code-bearing validation run is this evidence-log update.
- The checklist was subsequently updated in documentation-only commit `b10fe3fc751ccc3b2dc1f353ec73b2bd29f245b3` to close the hosted-validation evidence item. No source or test files changed after successful run #193.


## Work block 2 — partial legacy identifier inventory

### Scope and source inspection
- Re-inspected repository metadata, current main tree, open issues, open pull requests, recent commits, and PR #42 head before continuing.
- Read the SF-MASTER-001 acceptance standard, operation/capability registry contract, Make task-envelope adapter mapping, documentation index, Sprint 014 plan/log, SF-MASTER schema, and synthetic registry fixture.
- Inspected the complete recursive main-branch tree (407 entries; GitHub returned `truncated: false`) to identify existing project artifacts and identifier namespaces.
- Confirmed the existing operation mapping explicitly leaves Make operation codes 1–9, execution/test mode meanings, and numeric permission levels unresolved. Do not assign meanings from numeric order or infer authority from caller-supplied flags.
- Confirmed the only task ID in the inspected SF-MASTER fixture is `sfmt-synthetic-001`, explicitly marked as a test fixture rather than an official allocated project task.

### Deliverable
- Added `docs/governance/SF-MASTER-LEGACY-ID-INVENTORY-001.md`.
- Classified observed Make scenario IDs and selector strings, GitHub issue/PR numbers, commit SHAs, Actions run IDs, specification/document identifiers, arithmetic book IDs, sprint/work-package labels, and the synthetic fixture ID.
- Recorded examples with source-document pointers and explicit handling rules.
- Added duplicate/collision review criteria and the remaining evidence gaps.
- Indexed the inventory in `docs/README.md` and updated the documentation completion checklist.

### Findings and limitations
- The repository contains a partial Make reference map: scenarios `7382557`, `7382549`, `7229953`, `7250500`, `7325527`, plus selector `SCN_7382549`. These are external object references, not canonical task IDs.
- The repository does not contain a complete Make scenario export or a complete cross-system legacy task-ID crosswalk in the inspected tree. No connected Make account export was retrieved in this work block.
- GitHub issue/PR/commit/workflow IDs and document/spec/book identifiers are not to be counted as canonical tasks by themselves.
- No official task IDs were allocated, no duplicate/supersession decisions were made, and no accepted-task count or 1.5-million target percentage is established.
- No receipt archive/index immutability claim is made; that remains separate work.

### Verification and safety
- This block changed documentation only; no application source, schema, or tests changed.
- No local tests or new hosted workflow run are claimed for this documentation-only block.
- No Make scenarios were read from or changed in the connected account; no scenario was activated.
- No production deployment, paid service, external write, credential, personal health data, or live integration was used.
- No hours are claimed; elapsed time remains unmeasured.

### Next bounded work
1. Obtain an authorized read-only Make scenario/export inventory and preserve its retrieval evidence.
2. Expand repository candidate-work-item extraction across plans, issues, PRs, and deliverables; retain every source reference.
3. Produce duplicate candidates for human review without auto-merging or allocating IDs.
4. Separately design the receipt archive/index immutability and correction/supersession model.
