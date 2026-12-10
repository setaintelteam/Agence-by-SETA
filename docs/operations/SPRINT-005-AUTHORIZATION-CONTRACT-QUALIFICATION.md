# Sprint 005 — Authorization Contract Qualification

**Branch:** `sprint-005/active-execution`  
**Base:** `b44560add27029f326ad3915b8f41a1b49c0adb0`  
**Status:** Source hardening, adversarial tests, dependency alignment, and CI path coverage committed. Runtime validation remains pending.

## Critical defect found

The current-main capability evaluator contained a double-escaped regular expression for RFC 3339 timestamps. In JavaScript regex literals, the pattern matched literal backslash-plus-d characters rather than timestamp digits. As a result, valid timestamps could be rejected before authorization evaluation.

The defect was corrected on this branch with the intended digit and decimal-point escapes. The evaluator retains calendar validation and timezone-bound checks.

## Policy hardening

The evaluator now also rejects:
- whitespace-only principal IDs and issuer values;
- whitespace-only operation IDs;
- whitespace-only resource type or resource IDs;
- empty, whitespace-only, or duplicate required capabilities;
- unknown execution modes, even when a caller-supplied operation lists them.

The evaluator remains a pure function over already-resolved trust evidence. It does not authenticate principals, verify signatures, retrieve authoritative grants, or execute operations.

## New adversarial test coverage

Added `tests/authorization/rfc3339-policy-boundaries.test.mjs` for:
- valid UTC timestamps;
- fractional seconds and timezone offsets;
- leap-year acceptance and invalid leap-day rejection;
- invalid timezone offsets;
- year zero and invalid clock values;
- blank identity and issuer values;
- blank operation and resource identifiers;
- duplicate and blank capabilities;
- unsupported execution modes.

Existing authorization tests and the current-main grant-schema validation cases are retained.

## Dependency and CI changes

- Updated Ajv from 8.17.1 to 8.20.0 in `package.json`.
- Updated the authorization CI install step to use Ajv 8.20.0.
- Pinned checkout and setup-node actions to immutable commit SHAs.
- Added capability-grant schema and fixture paths to the authorization workflow's pull-request path filters.

The repository does not currently have a committed npm lockfile on the current-main baseline. Dependency installation in this workflow remains an explicit version-pinned install rather than a lockfile-based `npm ci`.

## Validation status

An isolated V8 harness exercised the exact timestamp-validation logic against nine cases (valid UTC, fractional seconds with offset, leap day, invalid leap day, invalid offset hour/minute, year zero, invalid clock, and non-RFC3339 input): 9/9 passed. This is a focused parser check, not execution of the repository's Node test suite. The GitHub Actions startup issue previously observed on this repository remains unresolved, and the full test suite has not run. Do not merge solely on the basis of source inspection or this isolated check.

## Operational boundaries

No changes to `main`; no PR or merge; no deployment, Make activation, GPU provisioning, or infrastructure spending.
