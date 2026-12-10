# Sprint 003 — Hour 1: Dependency and Build-Safety Audit

**Repository:** `setaintelteam/Agence-by-SETA`  
**Branch:** `sprint-002/active-execution`  
**Scope:** Inspect the current CI dependency installation and identify a safe, evidence-based remediation path.  
**Status:** Investigation in progress; no dependency upgrade applied.

## Findings

6. The detailed JSON audit report identified direct dependency Ajv 8.17.1 as affected by GHSA-2g4f-4pwh-qvx6 (ReDoS when using the `$data` option), with vulnerable range `>=7.0.0-alpha.0 <8.18.0`. npm reported a compatible non-major fix at Ajv 8.20.0.

1. The root `package.json` declares no dependencies or devDependencies. It only defines the Node test script and Node >=20 engine requirement.
2. There is no root `package-lock.json` on the working branch.
3. CI installs `ajv@8.17.1` and `ajv-formats@3.0.1` with `npm install --no-save --no-package-lock`.
4. The latest previously inspected successful CI job reported one moderate npm audit vulnerability among seven audited packages, but the default install output did not include the advisory identifier, affected package, vulnerable range, or patched version.
5. Because no lockfile is committed, transitive dependency resolution is not pinned. The direct package versions are pinned in the workflow command, but the complete install graph is not reproducible from a committed lockfile.

## Change made

- Added Ajv and ajv-formats as explicit development dependencies.
- Updated Ajv from 8.17.1 to 8.20.0, the patched version npm reported as available.
- Updated CI to install declared dependencies and create npm's lock metadata before running the audit. The lockfile is currently generated on the runner; a committed lockfile is still required for fully reproducible installs.

The repository validation workflow now includes a non-blocking `npm audit --json` diagnostic step immediately after installation. Its purpose is to expose the advisory metadata in CI logs without hiding schema and unit-test results while triage is pending.

Workflow change commit: `5632d3ed9e52224fa1d8131b7f7a54e0e7df7813`.

## Safety decisions

- No `npm audit fix --force` was run.
- No dependency versions were upgraded without identifying the advisory and compatibility impact.
- No production dependency or runtime capability was added.
- The audit diagnostic is non-blocking for now; the moderate finding remains an open release-readiness item.
- Do not treat a successful test run as proof that dependency risk is resolved.

## Remaining work

1. Obtain the JSON audit report from a run of the updated workflow.
2. Identify the exact vulnerable transitive package, advisory, affected range, and patched version.
3. Check whether the fix is compatible with the pinned Ajv and format-validation behavior.
4. Move the schema tools into explicit development dependencies and generate/commit a lockfile using a supported npm environment, or document why a lockfile is intentionally not used.
5. Re-run schema validation and the complete Node test suite after any dependency change.
6. Keep this branch separate from `main` until review.

## Verification status

- The diagnostic step initially failed because `npm audit` requires a lockfile; the workflow was corrected to install declared dev dependencies first.
- With Ajv 8.17.1, the audit identified GHSA-2g4f-4pwh-qvx6 and offered 8.20.0 as a compatible non-major fix.
- Ajv 8.20.0 has been committed in package.json. CI run `48453148592` completed successfully; `npm audit` reported an empty vulnerabilities object and zero moderate/high/critical findings.
- The current CI-generated lock metadata is ephemeral. A committed package-lock.json remains necessary before calling dependency installation reproducible.
- CI run `48453148592`: 5/5 Draft 2020-12 schema cases passed; 26/26 Node tests passed; workflow conclusion: success.
