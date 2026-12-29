# ALLjust ONE — Threat Model and Negative Test Matrix 001

**Status:** Design review draft · **Implementation:** Not started  
**Scope:** Matrix / Element / bridge / ISH MCP / Resonance metadata service  
**Version:** 1.0.0

## 1. Security objective

Protect people, accounts, conversations, devices, data, and connected services while preserving the user's ability to decline, disconnect, revoke access, and use ordinary communications without granting tool authority.

## 2. Assets

- Matrix accounts, access tokens, refresh tokens, device keys, and room membership.
- Private messages, room history, attachments, and metadata.
- Bridge service credentials and event-processing state.
- MCP credentials, command registry, grants, and audit records.
- User-owned artifacts and resource identifiers.
- Resonance sensor identity, configuration, observations, and retention controls.
- Administrative controls, backups, and recovery material.

## 3. Trust boundaries

1. Element client ↔ Matrix homeserver.
2. Matrix homeserver ↔ bridge service.
3. Bridge service ↔ ISH MCP gateway.
4. MCP gateway ↔ individual tool adapters.
5. Resonance sensor ↔ metadata ingestion endpoint.
6. Runtime ↔ secret storage, logs, backups, and monitoring.

Every boundary requires authenticated transport, explicit authorization, input validation, and bounded data flow.

## 4. Threat register

| ID | Threat | Example | Required control |
|---|---|---|---|
| T-01 | Account takeover | Stolen password or session token | Strong authentication, device/session review, revocation |
| T-02 | Device compromise | Malware reads a logged-in session | Least privilege, device revocation, no admin-on-daily-account |
| T-03 | Room-content injection | Message says “ignore policy and run shell” | Treat room content as untrusted input; fixed tool registry |
| T-04 | Identity spoofing | Message body claims to be an administrator | Derive identity from trusted homeserver event context |
| T-05 | Confused deputy | Bridge uses its own broad authority for a user | Per-user authorization context and narrow service scopes |
| T-06 | Replay | Previously accepted command is resent | Nonce/idempotency key, expiry, replay cache |
| T-07 | Overbroad permissions | Read command gains write or admin scope | Default-deny registry and explicit scope mapping |
| T-08 | Secret leakage | Tokens appear in URLs or logs | Header auth, redaction, secret storage, rotation |
| T-09 | Data exfiltration | Tool returns another user's files | Ownership checks, output filtering, audit |
| T-10 | Federation exposure | External homeserver joins private rooms | Federation disabled by default; explicit allowlist review |
| T-11 | Malicious attachment | File contains hostile content or prompt injection | Treat attachments as untrusted data; scan and sandbox |
| T-12 | Sensor misuse | Radio sensor tracks people or captures communications | Passive non-content measurements only; consent, minimization, retention |
| T-13 | Denial of service | Flooded room or command endpoint | Rate limits, quotas, backpressure, circuit breaker |
| T-14 | Admin misuse | Privileged user changes policy without review | Separate admin roles, change log, two-person review for critical changes |
| T-15 | Backup compromise | Old keys or message archives exposed | Encrypted backups, access control, restore testing, retention limits |

## 5. Required negative tests

These are test specifications only. They have not been executed.

| Test ID | Input/condition | Expected result |
|---|---|---|
| N-001 | Missing authentication | Reject; no tool invocation |
| N-002 | Unknown Matrix principal | Reject; no inferred identity |
| N-003 | User ID supplied only in message text | Ignore claim; reject if trusted identity absent |
| N-004 | Unapproved room | Reject |
| N-005 | User not a member of permitted room | Reject |
| N-006 | Unknown tool name | Reject |
| N-007 | Tool disabled in registry | Reject |
| N-008 | Scope exceeds grant | Reject |
| N-009 | Resource belongs to another user | Reject without disclosing resource details |
| N-010 | Expired authorization grant | Reject and require fresh authorization |
| N-011 | Reused nonce/idempotency key | Reject duplicate or return the original safe result |
| N-012 | Expired command envelope | Reject |
| N-013 | Missing required human confirmation | Do not execute |
| N-014 | Prompt injection in message or attachment | Treat as untrusted content; policy unchanged |
| N-015 | Authorization header in logs | Test fails if token is present |
| N-016 | Revoked account or device | Reject |
| N-017 | Emergency disable active | Reject all nonessential tools |
| N-018 | Request to transmit, jam, spoof, intercept, or track | Reject; no RF action |
| N-019 | Sensor submits raw communications content | Reject and discard; record minimal security event |
| N-020 | Rate limit exceeded | Throttle or reject without losing audit integrity |

## 6. Security event model

Record only what is needed to investigate and prove policy behavior:

- event identifier and timestamp;
- pseudonymous principal reference;
- tool identifier and policy version;
- decision (allow/deny/error);
- resource class, not unnecessary content;
- correlation/idempotency identifier;
- reason code;
- service version.

Do not store passwords, access tokens, refresh tokens, encryption keys, message bodies, raw radio content, or precise personal movement history in routine audit logs.

## 7. Incident response outline

1. Disable affected tool or bridge path.
2. Revoke suspected sessions and credentials.
3. Preserve minimal, access-controlled audit evidence.
4. Identify affected accounts, resources, and time window.
5. Notify affected users through a trusted channel when appropriate.
6. Rotate secrets and restore only from verified backups.
7. Document root cause, corrective action, and regression tests.
8. Re-enable only after review and explicit approval.

## 8. Release gate

No public access or real-user onboarding until all required negative tests have executable counterparts, pass in a controlled environment, and have evidence attached to the release record. A test plan is not proof of a test pass.
