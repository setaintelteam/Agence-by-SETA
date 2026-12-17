# ATLAS Controlled Change & Approval Runbook 001

**Status:** future-operations procedure; not executable against the current read-only service.
**Version:** 1.0.0
**Related:** [Workspace Security & Controlled Operations 001](../architecture/ATLAS-WORKSPACE-SECURITY-AND-OPERATIONS-001.md).

## Important current-state notice

The current ATLAS project service supports read-only listing and inspection. This runbook is a design rehearsal for a future authorized write service. Do not interpret it as permission or instructions to mutate a live workspace. Do not use it to bypass the current API boundary.

## Before a change is proposed

- Confirm the environment and workspace identifier from an authoritative Console context.
- Confirm that the requested action is in the approved capability catalogue.
- Confirm the project/resource ID and current revision.
- Identify whether the change is reversible and its risk tier.
- Prepare a concise rationale and expected result.
- Do not include credentials, secrets, or unrelated personal data in the proposal.

## Future controlled-change checklist

1. Create a draft request with a unique request ID.
2. Validate the request against a versioned schema; reject unknown fields.
3. Canonicalize the request and calculate its digest.
4. Resolve the authenticated principal from a trusted issuer; ignore client-provided role/owner/verification booleans.
5. Verify current workspace membership and project scope.
6. Evaluate the server-side policy for the exact action, resource, environment, and risk tier.
7. Obtain a separate approver for R2 or higher where policy requires it.
8. Bind approval to the exact digest, workspace, resource, action, environment, policy version, and expiry.
9. Immediately before commit, recheck identity, membership, policy, approval, expiry, revocation, resource revision, and digest.
10. Commit once using an idempotency key and optimistic revision check.
11. Record an audit event and return a correlation ID.
12. If the outcome is unknown, reconcile authoritative state before retrying.

## Stop conditions

Stop and leave the resource unchanged if:
- the identity or membership source is unavailable or stale;
- the workspace, resource, action, or environment is ambiguous;
- policy evaluation fails or returns an unknown decision;
- approval is missing, expired, revoked, self-approved where separation is required, or bound to another digest;
- the resource revision changed after review;
- the idempotency key is reused with a different request digest;
- a prior operation may have succeeded but its outcome is unknown;
- audit persistence fails or secrets are exposed in logs.

## Recovery and incident handling

- Preserve the request, policy version, approval reference, and correlation ID.
- Do not retry a potentially consequential operation until the outcome is reconciled.
- If unauthorized access is suspected, suspend the affected principal/session through the trusted identity system and preserve relevant audit evidence.
- If an approval or policy defect is suspected, disable the affected capability at the policy boundary; do not rely on hiding the UI.
- Record the incident, impact, affected resources, containment action, evidence references, and follow-up owner.
- Restore only under the separately reviewed backup/recovery procedure with explicit destination confirmation and a verified pre-restore copy.

## Operator evidence record

For a future rehearsal, record:
- request ID and canonical digest;
- workspace/resource/action/environment;
- requester and approver principal references;
- policy version and decision;
- prior and resulting resource revision;
- idempotency and correlation references;
- audit event reference;
- test environment and outcome.

Never record raw credentials or access tokens. Synthetic test evidence must be labelled synthetic and must not be presented as real user authorization.

## Current acceptance state

- [x] Current API remains read-only.
- [x] No production write route is introduced by this runbook.
- [ ] Identity and membership verification implemented.
- [ ] Policy evaluation implemented and tested.
- [ ] Approval lifecycle implemented and tested.
- [ ] Audit event persistence and redaction qualified.
- [ ] Write transaction, concurrency, idempotency and recovery qualified.
- [ ] Independent security review and release authorization complete.
