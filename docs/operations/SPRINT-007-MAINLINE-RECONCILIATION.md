# Sprint 007 — Mainline Reconciliation Record

**Branch:** sprint-007/mainline-integration  
**Base at branch creation:** main at 5a0b73aae4c228c0a91ec482e739d0e937fa7a88  
**Current reviewed main head:** ecbb879087812e7e6e4bd1733ae605adc5775993  
**Status:** One incoming mainline change reviewed and copied by content; ancestry remains unmerged.

## Incoming mainline change

Only one commit was added to main after the branch point:

- \`ecbb879087812e7e6e4bd1733ae605adc5775993\` — \`ci: register Sprint 004 Node test workflow\`
- File: \`.github/workflows/sprint-004-ci.yml\`
- Change: adds a dedicated Sprint 004 Node test workflow (36 lines).

The workflow file was fetched from main and copied into this branch in commit \`3164858a183c9990f7608c971729b1b95fadeb65\`. This establishes file-content parity for the only incoming mainline file identified by the compare endpoint. It does not make the original mainline commit an ancestor of this branch.

## Reconciliation posture

- The Sprint 007 integration branch contains the Sprint 006 workstreams plus the current mainline workflow file.
- The compare endpoint still reports one commit behind because the original mainline commit was not merged or cherry-picked.
- No merge, rebase, cherry-pick, pull request, or main-branch write was performed.
- Before opening a PR, re-run comparison against the then-current main and verify that no additional incoming commits exist.

## CI status

The latest observed push run on this branch at the time of closeout:
- Run ID: 48469733047
- Workflow ID: 447797433 (deleted workflow path BuildFailed)
- Conclusion: startup_failure
- Jobs created: 0

The new branch workflow file is present and is configured for sprint-006 and sprint-007 branch pushes. The push event still routes to the deleted workflow ID. This is a repository Actions administration/routing issue, not a test assertion failure.

## Next acceptance gates

1. An authorized repository administrator resolves the stale/deleted workflow association.
2. A new run executes the dedicated workflow and creates a job.
3. The aggregate \`npm run validate:all\` command completes successfully.
4. Any failures are fixed and rerun with evidence on the final branch SHA.
5. Mainline is compared again and any new commits are reviewed before PR creation.

## Safety

No deployment, Make activation, live task dispatch, paid infrastructure, or physical GPU provisioning occurred.


## Latest branch snapshot

- Branch head before this documentation-only correction: `1c16abcae69e01edd3119eda9ddab695d6f9a499`.
- Compare against main: 34 commits ahead, 1 behind. The one incoming mainline commit is the Sprint 004 workflow registration noted above; its file content is copied, but commit ancestry is intentionally not merged.
- The latest push run remains a startup failure with no jobs. No Node or schema tests have been executed by that run.


## Sprint 007 — latest CI routing investigation (2026-12-09)

The latest push run was re-queried directly:

- Commit: `b908dab80e8eea7949f39d5d2d41a1f6cb4301ed`
- Run: `48469769175`
- Workflow ID: `447797433`
- Run path: `BuildFailed`
- Workflow state: `deleted`
- Conclusion: `startup_failure`
- Jobs endpoint: `total_count: 0`; the workflow-run jobs endpoint also returned an empty array.

The workflow object itself reports `state: deleted` and path `BuildFailed`. The run object independently reports the same workflow ID and path. This confirms the push did not reach a job in the committed YAML workflow.

The branch currently contains four workflow files:
- `.github/workflows/sprint-006-validation.yml` — the only push workflow configured for `sprint-007/**`.
- `.github/workflows/sprint-004-ci.yml` — push is restricted to the Sprint 004 branch.
- `.github/workflows/registry-authorization-tests.yml` — push is restricted to `main`; pull-request trigger only runs for a PR.
- `.github/workflows/task-envelope-tests.yml` — push is restricted to `main` and `console-seta-foundation-001`; pull-request trigger only runs for a PR.

Thus the Sprint 007 validation YAML is present and its branch filter matches the branch, but GitHub reports the event against a deleted workflow registration instead. This is not evidence of a syntax error, a failing test, or a failing action step. No job logs exist because no job was created.

The available GitHub connection exposes workflow and run reads but no workflow-dispatch action. No repository administration or workflow registration setting was changed. An authorized repository administrator must inspect/repair the repository's Actions workflow registration/routing; then a new push or manual dispatch must prove that the Sprint 007 workflow creates a job.

### Validation and dependency note

The branch `package.json` matches `main` and declares Ajv `8.17.1`. The Sprint 007 aggregate workflow uses `npm install --ignore-scripts --no-audit --no-fund` because the repository does not currently contain a package lockfile. This installs manifest-declared versions but is not a lockfile-reproducible dependency installation. Do not describe it as locked or fully reproducible until a lockfile and corresponding install strategy are committed.

### Current release gate

- Hosted test status: **NOT RUN** (startup failure before job creation).
- Node/schema pass status: **NOT VERIFIED**.
- Branch changes: retained on this branch only.
- Main: untouched.
- PR/merge: none.
- Deployment, Make activation, live dispatch, paid infrastructure, and physical GPU provisioning: none.


## Sprint 007 — dependency hardening and follow-up push

The repository manifest and the two pre-existing schema/test workflows were aligned to Ajv `8.20.0` on this branch:

- `package.json` — Ajv devDependency updated from `8.17.1` to `8.20.0`.
- `.github/workflows/registry-authorization-tests.yml` — explicit install pin updated to `8.20.0`.
- `.github/workflows/task-envelope-tests.yml` — explicit install pin updated to `8.20.0`.

This prevents those workflow install commands from reintroducing the older dependency when they run. The update is branch-only; no test execution is claimed.

The push for the dependency-alignment commit `2889a1ca0238deefe47d4c24a02242fc982c9e32` generated run `48470876190`, again associated with deleted workflow ID `447797433` and conclusion `startup_failure`. CI routing therefore remains unresolved.

Latest comparison against main at this checkpoint: 40 commits ahead, 1 behind; merge base remains `5a0b73aae4c228c0a91ec482e739d0e937fa7a88`. The incoming main commit's workflow file content is copied, but ancestry is not reconciled. Main remains untouched.
