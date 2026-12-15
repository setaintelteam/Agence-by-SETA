# SVSIK-001 Threat Model — Draft 0.1

**Status:** L1 draft; test-only  
**Scope:** SREEK FORCES independent authentication and recovery

## Assets

- Member account identifiers and credential bindings.
- Public keys and credential status metadata.
- Session tokens and authorization decisions.
- Recovery-code verifiers and recovery approval records.
- Minimal external identity-provider assertions and provenance.
- Audit records and security configuration.

Private keys, raw recovery codes, passwords, provider secrets, and identity documents are not assets that the service should collect or store in ordinary application databases.

## Trust boundaries

1. Member device/authenticator to authentication service.
2. External identity provider to provider adapter.
3. Authentication service to authorization engine.
4. Recovery requester to recovery reviewers.
5. Application services to credential registry and audit service.
6. Administrators and deployment pipeline to production configuration.

## Adversaries and failure scenarios

| Threat | Required control |
|---|---|
| Phishing or fake login origin | WebAuthn origin and RP-ID binding; no password-only fallback for privileged accounts |
| Replay of an old assertion | Fresh, single-use, expiring challenge bound to session and origin |
| Stolen session | Short session lifetime, rotation, revocation, risk-based reauthentication |
| Lost or stolen device | Revoke credential; use independent recovery; notify member |
| Recovery social engineering | Multi-party review for sensitive accounts, delay, alerts, separation of duties |
| External provider outage | Independent VERA authentication for previously enrolled accounts |
| Provider contract termination | Replaceable adapter; export minimal provenance; no provider-specific primary key |
| Malicious insider | Least privilege, dual control, immutable/append-only audit export, reviewed admin actions |
| Registry compromise | Minimize stored data; public keys only; integrity monitoring; restore-tested backups |
| Supply-chain compromise | Pinned dependencies, provenance, code review, reproducible builds where feasible |
| Denial of service | Rate limits, abuse detection, backups, documented degraded mode |
| Quantum-capable adversary | Crypto-agility plan and migration to vetted post-quantum standards |
| Compromised member endpoint | Clear limits: endpoint compromise can defeat local credential protections; recovery and revocation required |

## Abuse cases and safeguards

- A staff member must not be able to silently replace a member's recovery email or credential.
- A recovery quorum must not be satisfiable by one person or one compromised role.
- A provider outage must not trigger bulk account lockout.
- An identity-proofing failure must not be misrepresented as a failed authentication credential.
- A member must be able to challenge an account restriction through an independent human review path.
- Minors' accounts and records must not share adult default permissions or messaging rules.

## Security invariants

1. No server-side plaintext private key storage.
2. No reusable authentication challenge.
3. No successful login from an untrusted origin.
4. No credential accepted after revocation.
5. No recovery action without an auditable policy decision.
6. No single administrator can both request and approve high-risk recovery.
7. Provider adapters cannot issue authorization decisions directly.
8. Credential possession is never treated as proof of age, residency, or legal identity.
9. No production secret or personal identity data in Git.
10. Every cryptographic algorithm is explicitly versioned and replaceable.

## Residual risks

A compromised device, coercion, malicious recovery collusion, software supply-chain compromise, implementation bugs, and denial of service remain possible. The protocol reduces specific risks; it does not make the system unhackable.

## Required reviews before production

- Independent application security and cryptographic review.
- Privacy impact assessment and data-retention review.
- Accessibility and account-recovery usability review.
- Child safeguarding review for youth pathways.
- Legal review of identity proofing, employment, residency, and program eligibility.
- Incident-response and disaster-recovery exercise.
