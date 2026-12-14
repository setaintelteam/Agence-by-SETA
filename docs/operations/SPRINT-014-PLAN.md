# Sprint 014 — Evidence-backed task lifecycle and reproducible engineering

**Status:** PLANNED / IN PROGRESS  
**Mode:** TEST_ONLY; documentation and repository changes only  
**Budget:** no new spending  
**Execution window:** 40 planned engineering hours; elapsed time is recorded only when supported by actual work logs  
**Primary objective:** turn SF-MASTER-001 from a governance document into an auditable, deterministic task lifecycle without claiming capabilities that have not been implemented or tested.

## Sprint outcome

A synthetic task should be traceable from registration through validation, bounded test execution, evidence collection, independent review, acceptance, and ledger reconciliation. Only tasks with complete acceptance receipts may enter the accepted count. Existing Make scenarios remain inactive and are treated as external references until separately inventoried and reviewed.

## Starting evidence and constraints

- package.json declares Node >=20, ESM, node --test, Ajv 8.17.1 and ajv-formats 3.0.1.
- The repository's Sprint 013 record says a genuine package-lock.json and clean npm ci proof were not yet established. Do not fabricate a lockfile or change CI install behavior without a real supported runtime and clean-install test.
- Existing npm scripts include task-envelope, operation-registry, developer-agent registry, task-graph, proof-record, computation-replay, and book-manifest validators.
- GitHub search did not return code excerpts for the anticipated validator filenames in this pass. Fetch known paths directly and inspect the current tree before editing; do not assume a source path or implementation exists.
- No execution runtime was available through the GitHub file connector in this pass. A GitHub commit is not equivalent to a local test run.
- No live integrations, Make activation, production deployment, external writes, secrets, credentials, or personal health data are in scope.

## Work packages (40 planned hours)

| ID | Planned hours | Work package | Exit evidence |
|---|---:|---|---|
| S14-A | 8 | Repository baseline and reproducible install | Runtime versions, lockfile status, clean-install result or precise blocker; CI unchanged until proven |
| S14-B | 10 | SF-MASTER task schema and fixtures | Versioned schema; valid/invalid fixtures; deterministic validation command |
| S14-C | 7 | Dependency, duplicate and lifecycle rules | Missing-dependency, cycle, duplicate, invalid-transition tests |
| S14-D | 7 | Acceptance receipt and ledger reconciliation | Receipt verifier rejects incomplete evidence; accepted count derived only from verified unique receipts |
| S14-E | 5 | Synthetic TEST_ONLY end-to-end task | One fully traceable synthetic task with no live side effects |
| S14-F | 3 | SF-001 and sprint handoff | Persistence qualification gaps, exact evidence links, blockers and next sprint plan |

## Acceptance criteria

1. The task record schema is versioned and has positive and negative fixtures.
2. Task IDs are stable and distinct from GitHub issue numbers, commit SHAs, workflow IDs, Make scenario IDs, and document names.
3. Every dependency resolves; cycles and duplicate identities are rejected or explicitly reconciled.
4. State transitions are validated. ACCEPTED requires implementation evidence, passing test evidence, review evidence, and an immutable acceptance receipt.
5. The ledger is reproducible from committed source records; proposed, blocked, deferred, duplicate, and incomplete tasks do not count as accepted.
6. One synthetic TEST_ONLY task completes the entire lifecycle without network calls, production credentials, live automations, or external side effects.
7. Clean-install and CI claims cite the exact runtime, command, commit, and workflow run. If no runtime is available, mark the work BLOCKED rather than simulate a pass.
8. SF-001 is not described as database-grade or durable until the selected backend passes the repository's qualification plan.

## Required negative tests

- Missing required fields and malformed identifiers.
- Duplicate task ID and duplicate semantic identity.
- Unknown dependency and dependency cycle.
- Illegal state transition and premature acceptance.
- Missing implementation reference, test evidence, review evidence, or acceptance receipt.
- Receipt references a nonexistent task or mismatched task digest.
- Replayed receipt and duplicate acceptance counting.
- Test-only task attempts to request a live capability.
- Registry totals disagree with source records.

## Work order

1. Inspect repository files and existing validators before adding parallel mechanisms.
2. Confirm whether a supported Node >=20 runtime is available. Generate a lockfile only with npm itself in that runtime; verify npm ci from a clean state.
3. Implement the smallest compatible schema and fixture set using the existing Ajv dependency and conventions.
4. Add validators/tests for dependencies, duplicates, transitions, and acceptance receipts.
5. Add deterministic ledger reconciliation and a synthetic TEST_ONLY lifecycle.
6. Run focused tests and the full suite only where an actual runtime exists; otherwise preserve exact blocked status.
7. Update execution log with commits, commands, raw outcomes, workflow URLs and unresolved gaps.

## Evidence ledger

| Evidence | Current status |
|---|---|
| SF-MASTER-001 governance standard | Committed in prior sprint |
| Sprint 014 plan | This document |
| Machine-readable task schema | Not yet implemented or verified |
| Dependency/cycle/duplicate validator | Not yet implemented or verified |
| Acceptance receipt verifier | Not yet implemented or verified |
| Synthetic lifecycle | Not yet run |
| Genuine npm lockfile / clean npm ci | Not yet verified |
| Full test suite | Not run in this sprint pass |
| SF-001 durability qualification | Not established |

## Definition of done

Sprint 014 is complete only when the acceptance criteria are supported by committed artifacts and reproducible test evidence. Otherwise publish a partial completion report listing each verified result and each blocker. Do not convert planned hours into elapsed hours, or documents and issues into accepted-task counts.
