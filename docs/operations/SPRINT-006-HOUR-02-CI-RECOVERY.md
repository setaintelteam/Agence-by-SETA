# Sprint 006 — Hour 02: Isolated Hosted Validation Workflow

Status: Workflow committed; first run evidence pending.

## Why this change

The recent push runs for sprint branches were attributed to a deleted GitHub Actions workflow named BuildFailed and failed before job creation. The existing active registry workflow is scoped to pushes on main, so it does not provide a clear branch-level validation path for this sprint.

## Change

Added a separately named workflow at .github/workflows/sprint-006-validation.yml. It:
- Runs on sprint-006 branch pushes when source, tests, schemas, examples, scripts, package metadata, or the workflow changes.
- Runs for matching pull requests targeting main.
- Uses read-only repository permissions.
- Pins checkout and setup-node to immutable action commit SHAs.
- Installs the existing exact Ajv and ajv-formats versions without writing a lockfile or changing package metadata.
- Runs task-envelope schema validation, operation-registry schema validation, and the full Node test suite.
- Applies a 10-minute job timeout and cancels superseded runs for the same ref.

## Verification

The workflow file is committed. A run must be observed and its jobs inspected before claiming that hosted validation is restored or tests pass. If GitHub still associates the push with the deleted workflow, the blocker is outside this workflow's job steps and needs repository Actions administration.

## Security boundary

The workflow does not deploy, dispatch tasks, activate Make scenarios, access secrets, or provision infrastructure.
