# Sprint 015 — Execution log

**Status:** IN PROGRESS — documentation and reproducibility instructions  
**Mode:** TEST_ONLY  
**Spending:** none authorized or incurred  
**Planned effort:** 40 hours across the continuation programme  
**Verified cumulative engineering hours:** not measured; no elapsed-hour claim is made by this entry

## Work block — repository baseline and contributor validation guide

### Baseline inspected

- Default branch: `main`.
- Main HEAD at inspection: `5f94543d02faba89a9c6f49fee6e0ca765fe7f31`.
- Repository permissions reported by GitHub: push and pull-request creation available.
- Pull request #39 remains open and draft; it documents the latest current-main CI evidence and explicitly retains the missing-lockfile blocker.
- The current main root contains `package.json` but no `package-lock.json`.
- `package.json` requires Node.js >=20, uses ESM, pins direct development dependencies `ajv@8.17.1` and `ajv-formats@3.0.1`, and defines `npm test` and `npm run validate:all`.
- The latest main commit records successful Task Envelope Tests and Registry and Authorization Tests runs. These are hosted workflow results, not evidence of a clean npm install.

### Delivered in this work block

- Added `docs/operations/LOCAL-DEVELOPMENT-AND-VALIDATION.md` with prerequisites, checkout checks, honest install/lockfile policy, focused and aggregate validation commands, PR evidence requirements, and current limitations.
- Updated the documentation checklist to mark contributor setup and one-command validation instructions as documented, while retaining the clean-install/lockfile acceptance gate as open.
- This work is documentation-only; no source code, dependency manifest, production configuration, or external service was changed.

### Verification

- Repository metadata, branch list, open pull requests, recent commits, current Actions runs, package manifest, documentation checklist, and Sprint 014 execution log were inspected through GitHub.
- No local Node/npm command was executed in this work block because the repository working tree is not mounted in the execution container.
- No test pass is claimed for this documentation-only change. Hosted CI for the resulting PR must be inspected before any CI statement is updated.

### Blockers and next task

1. Generate a genuine `package-lock.json` using npm in an authorized Node.js >=20 repository checkout; review it and migrate the CI install to `npm ci` only after it is committed.
2. Obtain a supported checkout/execution environment so `npm run validate:all` can be run locally and results can be captured.
3. Continue to the highest-priority unchecked task only after the lockfile/reproducibility gate is resolved or a precise environment blocker is recorded.

No hours are added to the cumulative 40-hour ledger without measured execution evidence.
