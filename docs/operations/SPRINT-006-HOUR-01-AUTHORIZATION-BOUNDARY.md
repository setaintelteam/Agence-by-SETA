# Sprint 006 — Hour 01: Authorization Parser and Input Boundary

Branch: sprint-006/12-hour-hardening  
Baseline: main at 04e5b09bda32f00626f45203151983bbc8cdd43b  
Status: Source and tests committed; execution evidence pending.

## Changes

- Corrected timestamp parser digit-pattern escaping so valid RFC 3339 timestamps can be recognized.
- Retained explicit calendar, clock, fractional-second, and UTC-offset bounds.
- Rejects whitespace-only principal IDs, issuers, operation IDs, resource IDs, modes, and trusted-issuer entries.
- Rejects empty, blank, or duplicate required capability lists.
- Clarified that an ALLOW result is a policy decision only and does not authorize execution.
- Added adversarial tests for fractional seconds, numeric offsets, impossible dates/times, blank identifiers, duplicate capabilities, malformed issuer configuration, and the no-dispatch boundary.

## Files

- src/authorization/evaluate-capabilities.mjs
- tests/authorization/evaluate-capabilities.test.mjs

## Verification

The test cases are committed but have not been executed in a local or hosted runner in this workstream. The existing Actions startup failure remains an external blocker. No pass count is claimed.

## Residual limitations

The evaluator consumes already-resolved trust evidence. It does not cryptographically verify issuer signatures, authenticate the principal, fetch current revocation state, persist decisions, or execute operations. Those are explicitly separated into later workstreams.
