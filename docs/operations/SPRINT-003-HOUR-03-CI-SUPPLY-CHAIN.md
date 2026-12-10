# Sprint 003 — Hour 3: CI Supply-Chain Hardening

**Repository:** `setaintelteam/Agence-by-SETA`  
**Branch:** `sprint-002/active-execution`  
**Status:** Implemented; validation run pending.

## Changes

1. Pinned `actions/checkout` and `actions/setup-node` to immutable commit SHAs.
   - `actions/checkout`: `11d5960a326750d5838078e36cf38b85af677262` (verified from the upstream `v4` Git ref at implementation time).
   - `actions/setup-node`: `49933ea5288caeca8642d1e84afbd3f7d6820020` (verified from the upstream `v4` Git ref at implementation time).
   - Human-readable `v4` comments are retained for maintainability; execution uses the SHA.
2. Added Dependabot configuration for weekly npm and GitHub Actions update proposals, with a cap of five open pull requests per ecosystem.
3. Updates are proposals only: no auto-merge or automatic deployment is configured.

## CI release gates currently defined

A push or pull request runs the repository validation workflow. The job requires:
- Locked dependency installation with `npm ci --ignore-scripts --no-audit`.
- Blocking `npm audit --audit-level=moderate`.
- JSON Schema Draft 2020-12 fixture validation.
- The Node test suite.

## Operational boundaries

- This change does not configure or claim branch protection, required status checks, CODEOWNERS review, signed commits, or environment approvals.
- Repository ruleset/branch-protection status was not changed as part of this task.
- Dependabot updates still require review and CI validation.
- No production deployment, Make activation, GPU provisioning, or infrastructure spending occurred.
- `main` remains untouched; work is confined to this sprint branch.

## Follow-up

Before merging, an authorized repository administrator should verify branch protection/rulesets and require the validation workflow on the target branch. Review each Dependabot update before merging.
