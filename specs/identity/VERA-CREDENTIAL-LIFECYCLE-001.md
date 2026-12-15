# VERA Credential Lifecycle — 001

**Status:** Test-only policy helper.

## State transitions

| Current state | Permitted next states |
|---|---|
| pending | active, suspended, revoked |
| active | suspended, revoked, retired |
| suspended | active, revoked, retired |
| revoked | none |
| retired | none |

Revoked and retired are terminal. Re-enrollment creates a new credential record; it does not reactivate a revoked or retired credential.

## Audit event

Each accepted transition returns an event containing credential ID, prior and new status, actor reference, bounded reason, and timestamp. The helper returns data only; a production service must persist the event atomically with the state change and protect the audit trail from alteration.

## Security boundary

This helper does not authenticate or authorize the actor, provide quorum approval, persist state, prevent concurrent updates, or establish legal identity. Production use requires server-side authorization, separation of duties for sensitive transitions, optimistic concurrency or transactional storage, immutable audit retention, alerting, and independent review. No secrets or identity documents belong in these records.
