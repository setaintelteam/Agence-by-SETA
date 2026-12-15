# Sprint 015 — Execution log

**Status:** IN PROGRESS — documentation and local recovery qualification  
**Mode:** TEST_ONLY  
**Spending:** none authorized or incurred  
**Planned effort:** 40 hours across the continuation programme  
**Verified cumulative engineering hours:** not measured; no elapsed-hour claim is made by these entries

## Work block 1 — contributor setup and validation guide

- Added `docs/operations/LOCAL-DEVELOPMENT-AND-VALIDATION.md` in draft PR #40.
- Updated documentation checklist and README index in PR #40.
- Recorded that Node.js >=20 is required, direct Ajv dependencies are pinned, and the genuine npm lockfile remains absent.
- No local npm commands were run; the repository checkout was not mounted in that work session.
- PR #40: https://github.com/setaintelteam/Agence-by-SETA/pull/40. Its initial head had no check runs when inspected.

## Work block 2 — checkpoint file-operation fault injection

### Baseline inspected

- Main baseline at start of this work block: `5f94543d02faba89a9c6f49fee6e0ca765fe7f31`.
- Implementation: `src/books/task-engine-persistence.mjs`.
- Existing tests: `tests/task-engine-persistence.test.mjs`.
- Aggregate validation includes `npm run validate:task-graph`; Book-OS Validation workflow runs `npm run validate:all` on changes under `src/**` or `tests/**`.
- Existing implementation used a single `writeFileSync` operation, which did not expose distinct create/write/close failure seams for deterministic injection.

### Changes submitted in this work block

- Refactored checkpoint writing to use exclusive temporary-file creation (`openSync` with `wx` and mode `0600`), complete-buffer writes, explicit close, and same-directory atomic rename.
- Added injectable filesystem operation overrides for deterministic fault testing.
- Expanded persistence tests to inject and verify temporary-file creation, partial write, close, rename, and interrupted-replacement failures.
- Each negative case asserts that the previously committed checkpoint remains byte-for-byte unchanged and no temporary file remains.
- Updated `docs/architecture/PERSISTENT-TASK-EXECUTION-001.md` to describe the tested write sequence and its limits.
- No fsync or power-loss durability claim was added; this remains a local single-writer test adapter.

### Verification status

- Hosted verification completed successfully for exact PR head `6cd511d27015467b8f008b0278ec2f69b41550f0`.
- GitHub Actions: [Book-OS Validation run #187](https://github.com/setaintelteam/Agence-by-SETA/actions/runs/49417589592), run ID `49417589592`; job `Book-OS, model, skill and core validation` completed with conclusion `success`.
- The workflow's aggregate validation step completed successfully; configured command: `npm run validate:all`. Node setup, package manifest preflight, and pinned JSON Schema validator installation also succeeded.
- This is hosted CI evidence only. No local Node/npm command was run in this session, and it does not prove clean `npm ci` reproducibility.
- The genuine `package-lock.json` remains absent. A repository contents lookup returned 404; generating and verifying it still requires an authorized Node.js >=20 checkout.


- Source and test changes were submitted to branch `sprint-015/checkpoint-fault-injection`.
- No local Node/npm command was run in this session; the repository checkout is not mounted in the execution container.
- Hosted CI is the next verification gate. Do not mark the tests as passed until the exact PR head's workflow result is observed.

### Blockers and next tasks

1. Inspect PR checks for the exact fault-injection commit; fix any failing test or workflow result.
2. Keep the genuine npm lockfile task open until an authorized Node.js >=20 checkout can generate and verify it.
3. After the checkpoint tests pass, design crash/recovery qualification for platform-specific durability, backup/restore, and single-writer assumptions without implying a durable SF-001 backend.

No hours are added to the cumulative 40-hour ledger without measured execution evidence.
