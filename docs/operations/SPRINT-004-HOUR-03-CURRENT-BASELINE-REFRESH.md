# Sprint 004 — Hour 3: Current-Baseline Refresh

**Working branch:** `sprint-004/active-execution-current`  
**Base at branch creation:** `4b1aae9e03b3a642e7abf02b1742832c91d48480`  
**Status:** Hardening and CI configuration committed; Actions startup failure unresolved.

## Why the branch was refreshed

The earlier `sprint-003/active-execution` line was 122 commits behind `main` when compared. It was not merged. Sprint 004 was first cut from a then-current `main` snapshot, but `main` continued receiving commits during the work. This refreshed branch was created from the latest observed `main` head at that time so current repository files and tests are preserved.

The repository continued to advance during this checkpoint. The branch must be compared with the live `main` head again before any PR or merge; no rebase or merge was attempted.

## Changes on this branch

- Corrected the RFC 3339 timestamp regex in the capability evaluator. The contemporaneous `main` version had double-escaped regex tokens; this branch uses the intended digit and decimal-point escapes.
- Added strict calendar validation and fail-closed handling for invalid timestamps.
- Rejects blank principal, operation, and resource identifiers.
- Rejects unsupported modes, blank capabilities, and duplicate required capabilities.
- Added a separate adversarial test file so existing capability-evaluator tests are retained.
- Upgraded Ajv to 8.20.0 and added the reproducible npm lockfile.
- Updated the established `task-envelope-tests.yml` workflow in place: immutable action pins, branch push coverage, npm ci, blocking audit, schema and registry validation, and all Node tests.

## CI status

GitHub still attaches pushes to the deleted `BuildFailed` workflow record (ID `447797433`) and reports `startup_failure` with zero jobs. The same deleted workflow record is attached to runs on `main`, so the failure is repository-wide rather than specific to this branch's workflow file.

No green run has executed the new tests. The repository's Actions configuration or runner service requires administrator inspection. Do not merge based on the previous branch's green run.

## Boundaries

- `main` was not modified by this branch's changes.
- No PR or merge was created.
- No production deployment, Make activation, GPU provisioning, or infrastructure spending occurred.
