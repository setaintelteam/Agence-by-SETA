# Sprint 006 — Hour 07: Task-Envelope Authorization Integration

Status: Adapter and focused tests committed; execution evidence pending.

## Changes

- Added a pure adapter from validated task envelopes to the capability evaluator.
- Requires the envelope actor principal ID to match a separately resolved trusted principal.
- Resolves operation identity and required capabilities from an enabled registry entry, not from caller claims.
- Rejects requested capabilities that are not registered for the operation.
- Requires the resolved resource type to be within the registry entry's resource scope.
- Preserves explicit envelope DENY.
- Does not treat envelope APPROVED fields as proof and does not permit live execution.
- Added tests for successful test-mode evaluation, principal mismatch, unregistered capability, out-of-scope resource, explicit deny, live-mode approval bypass, and malformed envelope rejection.

## Trust and execution boundary

The adapter accepts trusted principal, registry, resource, grant, and issuer data as arguments. It does not fetch or authenticate those records. Its caller must resolve them from authoritative services. The adapter returns a policy decision only and does not dispatch tasks.

## Verification

Seven integration tests are committed. Hosted Actions remains blocked before job creation, so no passing test result is claimed.
