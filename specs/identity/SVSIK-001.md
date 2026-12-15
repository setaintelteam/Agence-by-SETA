# SVSIK-001 — SETA VERA Independent Identity & Key Protocol

**Status:** L1 requirements baseline; test-only  
**Version:** 0.1.0-draft  
**Owner:** SREEK FORCES / SETA VERA  
**Parent systems:** ATLAS, Agence-by-SETA, SF-001  
**Branch:** sprint/svsik-001-foundation

## 1. Purpose

SVSIK-001 defines an independently operated authentication and account-continuity layer for SREEK FORCES. ID.me, Login.gov, and other identity providers may be used as optional external identity-proofing integrations when their terms, eligibility rules, and technical interfaces permit. They are not the sole means of authenticating an already enrolled member.

The protocol must preserve service continuity when an external provider is unavailable, changes its service, or ends an integration. It must not claim that a locally issued credential independently proves a person's civil or government identity.

## 2. Security and trust boundaries

Separate these concepts and records:

1. **Authentication:** evidence that a claimant controls an enrolled credential.
2. **Identity proofing:** evidence that a person is who they claim to be, performed by an approved proofing process.
3. **Authorization:** a policy decision about what an authenticated account may do.
4. **Membership status:** an organizational record, not a cryptographic identity.
5. **Eligibility:** age, residency, safeguarding, employment, or program requirements assessed under separate lawful procedures.

A VERA credential proves control of a cryptographic key bound to an account. It does not by itself prove legal name, age, state residency, employment eligibility, foster-care status, or criminal history.

## 3. Design principles

- External-provider independence for routine authentication after enrollment.
- No single external identity provider is a system-wide availability dependency.
- Phishing-resistant authentication using WebAuthn/passkeys where supported.
- Private keys remain under member control or in approved hardware-backed key storage.
- No plaintext private keys, recovery secrets, API tokens, or identity documents in source control, logs, analytics, or SF-001.
- Least privilege, explicit authorization, short-lived sessions, rate limits, and auditable events.
- Recovery is deliberately harder than routine login and resistant to social engineering.
- Cryptographic agility: algorithms and key formats can be migrated without changing the member's stable internal identifier.
- Offline recovery materials must be optional, user-controlled, and clearly explained.
- Accessibility and a documented non-smartphone pathway.
- Minors use a distinct safeguarded enrollment and account model; no assumption that adult identity providers can proof minors.

## 4. Logical components

- **Identity Broker:** normalizes external identity-provider assertions; never stores provider passwords.
- **VERA Credential Registry:** stores public credential material, credential status, key identifiers, and lifecycle metadata only.
- **Authentication Service:** verifies challenges and signatures and issues short-lived sessions.
- **Authorization Policy Engine:** evaluates roles, permissions, age-appropriate access, and contextual policy.
- **Recovery Service:** coordinates documented recovery proofs and threshold approvals.
- **Audit Service:** records security events without recording secrets or unnecessary personal data.
- **Provider Adapter Interface:** isolates ID.me, Login.gov, and future providers behind replaceable adapters.
- **Key Lifecycle Service:** enrollment, rotation, suspension, revocation, and replacement.

## 5. Authentication pathways

### A. External identity provider

An external provider may supply an assertion or proofing result. The adapter validates issuer, audience, signature, nonce, expiry, and requested assurance attributes. Only the minimum required claims are retained, with provenance and expiry.

### B. Independent VERA credential

An enrolled member authenticates with a WebAuthn/passkey credential or approved hardware security key. The server sends a fresh, single-use challenge. The client signs through the authenticator. The server validates the response, origin, relying-party ID, challenge, signature, user-presence/user-verification flags, and credential status.

This pathway authenticates control of an enrolled account credential. It is not a substitute for initial identity proofing where a program or law requires proofing.

### C. Recovery

Recovery requires a separately documented policy and evidence appropriate to the account's assurance level. Higher-risk accounts require multiple independent approvals and a delay with notifications to existing channels. Recovery must revoke or rotate compromised credentials and invalidate active sessions. No support agent may ask for a member's private key or recovery secret.

## 6. Cryptographic baseline

Use established, reviewed cryptographic standards through maintained libraries and supported platform APIs. Do not invent a production cipher, signature scheme, KDF, random-number generator, or key exchange.

- WebAuthn/passkeys for phishing-resistant authentication.
- NIST FIPS 203 ML-KEM for post-quantum key establishment where supported by a vetted implementation and protocol profile.
- NIST FIPS 204 ML-DSA and/or FIPS 205 SLH-DSA for post-quantum signature research and future integration after interoperability and operational review.
- Existing approved TLS and authenticated-encryption profiles for transport and data protection.
- Hardware-backed key storage where available.
- Versioned algorithm identifiers and explicit migration/deprecation policy.

ML-KEM is a key-encapsulation mechanism, not a digital signature or login method. ML-DSA and SLH-DSA are signature standards. Their use in SVSIK requires protocol design, library qualification, interoperability testing, and security review; listing them here does not mean they are implemented.

## 7. SETA arithmetic research boundary

TRINE, TRIKA, and SETA VERA may define canonical identifiers, deterministic encodings, ledger invariants, audit proofs, and formal verification tools. Balanced-ternary representation does not itself provide cryptographic security.

Any proposed SETA-native cryptographic primitive remains research-only until:
- a precise public specification exists;
- independent cryptographers review the construction;
- known-answer and adversarial test suites exist;
- side-channel and implementation risks are assessed;
- public cryptanalysis has had adequate time;
- a migration and rollback plan exists.

No custom SETA primitive may replace standardized cryptography in production authentication during this protocol's initial releases.

## 8. Credential lifecycle

1. Create account and complete the applicable proofing/eligibility process.
2. Generate a key pair in the member's authenticator or approved hardware.
3. Register the public credential through a fresh, bound challenge.
4. Bind credential metadata to an internal random account identifier.
5. Offer a second authenticator and recovery setup.
6. Support credential addition, rotation, suspension, revocation, and deletion under policy.
7. Notify members of security-sensitive changes.
8. Preserve only the minimum audit evidence needed for security and compliance.

## 9. Recovery and continuity

- Provide at least two independent authentication methods for eligible adult accounts.
- Offer user-held recovery codes generated with a cryptographically secure random generator; show them once and store only a verifier or protected representation.
- High-assurance recovery uses multiple independent factors and, where appropriate, a multi-person approval quorum.
- Recovery approvers must not be able to unilaterally change their own credentials or bypass separation of duties.
- Add a cooling-off period, alerts, and session revocation for high-risk recovery.
- Maintain offline runbooks and encrypted backups of non-secret configuration and public verification material.
- Test recovery regularly in a non-production environment.
- Do not create a universal master key or hidden administrator bypass.

## 10. Privacy and safeguarding

- Store identity-proofing claims separately from authentication credentials and ordinary workforce profiles.
- Minimize retention and restrict access to proofing data.
- Do not put foster-care, juvenile-justice, criminal-history, or child-protection records into the credential registry.
- Do not use membership credentials as a public identifier.
- Apply distinct child/teen account controls, guardian or authorized-agency workflows where legally required, and independent safeguarding review.
- No automated adverse decision about employment, program access, or discipline based solely on a cryptographic score or risk flag.

## 11. Threat model

The design must address phishing, credential theft, malicious insiders, provider outage or termination, replay, session theft, account enumeration, SIM swap, recovery fraud, supply-chain compromise, compromised endpoints, denial of service, key loss, coercion, and data breach.

Out of scope for this draft: proving immunity to all attacks, replacing government identity documents, bypassing lawful eligibility requirements, or guaranteeing identity continuity when all member-held credentials and recovery materials are lost.

## 12. Release gates

- **L1:** requirements and trust boundaries documented.
- **L2:** protocol, threat model, data schemas, recovery rules, and interface contracts reviewed.
- **L3:** test-only implementation with no real member data or production secrets.
- **L4:** reproducible automated tests, negative tests, and security checks pass.
- **L5:** independent security review, privacy review, accessibility review, and operational recovery exercise pass.
- **L6:** separately approved production release with incident response and monitoring.

No production launch is authorized by this document.
