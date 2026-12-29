# ALLjust ONE — Operator Readiness Checklist 001

**Status:** Pre-implementation checklist · **Deployment:** Not authorized  
**Version:** 1.0.0

## 1. Governance and ownership

- [ ] Name a responsible service operator and backup operator.
- [ ] Define who may create, suspend, and revoke accounts.
- [ ] Define support and incident-reporting channels.
- [ ] Publish acceptable-use, privacy, retention, and moderation policies.
- [ ] Define a change-approval process for tools and permissions.

## 2. Infrastructure and versions

- [ ] Select a maintained Matrix homeserver after current security review.
- [ ] Confirm supported Element client versions.
- [ ] Select an MCP SDK/runtime and pin supported versions.
- [ ] Document operating system, hardware, network, and storage requirements.
- [ ] Confirm local/private network profile and firewall boundaries.
- [ ] Record a cost estimate; obtain explicit approval before spend.

## 3. Identity and security

- [ ] Close public registration; use controlled invitations.
- [ ] Create separate administrator and ordinary user accounts.
- [ ] Configure TLS for any non-loopback connection.
- [ ] Protect signing keys, database credentials, and service tokens.
- [ ] Configure device verification and session revocation.
- [ ] Keep Matrix and MCP credentials separate.
- [ ] Restrict bridge to allowlisted rooms.
- [ ] Confirm all unknown tools and scopes are denied.
- [ ] Configure emergency disable and credential rotation.

## 4. Privacy and records

- [ ] Complete data inventory and purpose limitation.
- [ ] Set message, event, log, backup, and observation retention periods.
- [ ] Minimize personal data in audit logs.
- [ ] Define export and deletion pathways.
- [ ] Document backup encryption and access.
- [ ] Test restore in an isolated environment.
- [ ] Publish user notices before onboarding.

## 5. Testing

- [ ] Validate JSON schemas with a standards-compliant validator.
- [ ] Run command parser tests.
- [ ] Run identity, room, scope, expiry, and replay negative tests.
- [ ] Test malicious room content and attachment handling.
- [ ] Test rate limits and oversized requests.
- [ ] Test token redaction and audit integrity.
- [ ] Test emergency stop and credential revocation.
- [ ] Record exact commit, environment, command, and test output.

## 6. Resonance-specific gates

- [ ] Confirm sensor ownership and operator authority.
- [ ] Confirm applicable spectrum and privacy requirements.
- [ ] Use synthetic data until approved.
- [ ] Prohibit communications content and personal tracking identifiers.
- [ ] Set coarse/no location as default.
- [ ] Document calibration, data quality, and retention.
- [ ] Verify no transmit, jam, spoof, intercept, or third-party-control operation exists.

## 7. Go/no-go

The operator must mark each item complete with evidence. Any unresolved identity, security, privacy, or legal item is a no-go. A completed checklist does not itself authorize deployment; the project owner must separately approve the deployment scope and budget.
