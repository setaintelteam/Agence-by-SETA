# Sprint 003 — Hour 2: Reproducible Dependency Installation

**Repository:** `setaintelteam/Agence-by-SETA`  
**Branch:** `sprint-002/active-execution`  
**Scope:** Commit the npm dependency lockfile, switch CI to `npm ci`, and make the moderate-level dependency audit a blocking check.  
**Status:** Complete; verified by GitHub Actions.

## Changes

1. Added a committed npm v3 lockfile for the exact development dependency set:
   - `ajv@8.20.0`
   - `ajv-formats@3.0.1`
   - Transitive dependencies and registry integrity hashes captured from the successful CI-generated lockfile artifact.
2. Replaced CI's mutable `npm install` with `npm ci --ignore-scripts --no-audit`.
3. Changed the audit step to `npm audit --audit-level=moderate` and removed `continue-on-error`, so moderate, high, and critical findings fail CI.
4. Removed the temporary lockfile artifact-upload step after committing the lockfile.

## Verification

GitHub Actions run: `48453529396`  
Commit: `c386bec10529a8a39558b30d86fc432608d0e5d9`  
Result: successful.

Observed checks:
- `npm ci`: installed six packages from the committed lockfile.
- `npm audit --audit-level=moderate`: found 0 vulnerabilities.
- JSON Schema Draft 2020-12: 5/5 cases passed with format assertion enabled.
- Node test suite: 26 tests, 26 passed, 0 failed.

## Outcome

Dependency installation is now reproducible from the committed lockfile for this Node/npm workflow, and the moderate-level audit is an enforced CI gate. The earlier Ajv advisory is resolved in the locked dependency graph.

## Follow-up

- Consider pinning GitHub Actions by immutable commit SHA in a separate CI-hardening task; current workflow uses version tags.
- Decide whether dependency updates should be automated through Dependabot or a reviewed update cadence.
- Keep the branch separate from `main` until the wider sprint review is complete.

No production deployment, external service activation, or infrastructure spending occurred.
