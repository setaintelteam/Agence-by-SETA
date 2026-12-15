# SVSIK Sprint 004 — Credential Lifecycle

**Branch:** `sprint/svsik-004-credential-lifecycle`  
**Mode:** Pure policy helper; synthetic fixtures; no production deployment.

## Delivered scope

- Explicit state-transition allowlist.
- Revoked and retired terminal states.
- Required actor reference, bounded reason, and valid timestamp.
- Revocation timestamp stamping.
- Structured audit-event output.
- Tests for allowed/denied transitions, terminal states, invalid event data, and immutability.

## Acceptance gates

- No implicit or undocumented state transitions.
- No reactivation of revoked or retired credentials.
- No mutation of the caller's original record.
- Production persistence and actor authorization remain separate, mandatory controls.

## Verification status

Changes are committed on the sprint branch. Automated execution and CI success remain unverified until the workflow completes.
