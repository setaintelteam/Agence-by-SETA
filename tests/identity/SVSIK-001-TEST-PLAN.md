# SVSIK-001 Test Plan — Sprint 001

**Status:** Planned; no production authentication  
**Test data:** Synthetic accounts and synthetic credentials only

## Test objectives

Verify protocol boundaries, safe failure behavior, provider independence, and credential lifecycle before any real integration.

## Test suites

### Schema validation
- Accept a valid public credential record.
- Reject unknown properties.
- Reject malformed credential and account references.
- Reject empty or oversized public-key values.
- Reject unsupported algorithms and lifecycle states.
- Confirm test fixtures contain no private-key or recovery-secret fields.

### Challenge-response behavior
- Accept a valid response to a fresh challenge.
- Reject an expired challenge.
- Reject a replayed challenge.
- Reject a challenge bound to a different origin or relying-party ID.
- Reject a signature from a revoked credential.
- Reject malformed and truncated authenticator responses.

### Provider independence
- Simulate ID.me adapter unavailable.
- Simulate Login.gov adapter unavailable.
- Confirm a previously enrolled synthetic VERA credential can still authenticate.
- Confirm provider outage does not silently lower assurance or bypass proofing requirements for new enrollment.
- Confirm provider assertions are validated for issuer, audience, nonce, signature, and expiry before use.

### Recovery
- Reject recovery with insufficient approvals.
- Reject duplicate approval from the same reviewer.
- Reject an approver attempting to approve their own request.
- Verify cooling-off period and notifications for high-risk recovery.
- Verify compromised credential revocation and session invalidation.
- Verify no recovery API returns raw recovery secrets.

### Privacy and audit
- Confirm secrets are redacted from logs.
- Confirm audit events omit unnecessary personal data.
- Confirm identity-proofing provenance is separate from credential records.
- Confirm child, foster-care, and justice-involved attributes are not placed in the credential registry.

### Resilience
- Restore a test registry backup.
- Rotate test signing keys.
- Revoke a test credential while sessions are active.
- Exercise documented degraded mode with external providers unavailable.

## Release gates

No L3 implementation begins until the schema and protocol contracts are reviewed. No L4 claim is made until automated tests run reproducibly in CI. No L5 or L6 claim is made without independent security review, privacy review, safeguarding review, and recovery exercise.

## Out of scope

- Live ID.me or Login.gov integration.
- Real member enrollment.
- Production private-key generation or storage.
- Real payment, employment, or eligibility decisions.
- Custom cryptographic primitive implementation.
