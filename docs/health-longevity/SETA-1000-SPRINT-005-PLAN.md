# Sprint 005 Plan — Evidence Validation Engine

## Objective
Build a deterministic, dependency-free validation layer that screens registry records before research use.

## Work
1. Add explicit endpoint context to the parameter-record schema.
2. Implement required-field, provenance, uncertainty, review, duplicate-ID, and target-context checks.
3. Fail closed on unknown or mismatched species, tissue/system, age range, or endpoint.
4. Prevent synthetic test-only values from calibration.
5. Emit machine-readable reports and stable warnings for assumptions and derived values.
6. Add regression tests and update the research index.

## Acceptance gates
- Synthetic fixtures pass ordinary structural checks but fail calibration requests.
- Empirical records without a persistent identifier or URL are rejected.
- Incomplete independent review cannot grant calibration eligibility.
- Exact target-context mismatches are reported separately.
- Duplicate record IDs invalidate a registry.
- Reports are deterministic for identical inputs.
- No biological values, paid dependencies, external datasets, or clinical recommendations are introduced.

## Verification
Tests are authored for Node's built-in test runner. Execution and hosted CI must be separately confirmed; authored tests are not reported as passing until actually run.
