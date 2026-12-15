# ISH-002 — Identity, Interfaces and Mesh Integration

**Product:** AGENCE by SETA / SREEK FORCES  
**Target:** iSH on iOS/iPadOS, with optional hosted services  
**Status:** Architecture specification; provider onboarding and runtime integrations pending  
**Supersedes:** No existing specification; extends ISH-EDITION-001

## 1. Scope and required components

ISH-002 makes the following first-class parts of the iSH edition:

1. **SETA Vera Key** — SETA's primary identity and cryptographic-key trust layer.
2. **ID.me** — optional external identity-provider connection.
3. **Login.gov** — optional external identity-provider connection.
4. **iSH ATLAS interface** — touch-friendly terminal interface for projects, repositories, compute/resource registries, simulations, and service status.
5. **iSH SETA Console interface** — touch-friendly terminal control surface for identity, permissions, APIs, agents, tasks, audit events, and service health.
6. **Intramesh** — private internal service and communication network.
7. **Extramesh** — controlled external connectivity and approved partner/provider gateways.

These are architecture requirements, not claims that the external providers or mesh services are already connected.

## 2. Identity architecture

### 2.1 SETA Vera Key

SETA Vera Key is the canonical SETA identity and key-management abstraction. It must support:

- A stable, opaque SETA subject identifier; do not use email address as the primary key.
- Public-key registration and key rotation.
- Challenge/response authentication with replay protection.
- Device/session registration and revocation.
- Scoped, short-lived access tokens issued by a trusted authorization service.
- Recovery and account-rebinding procedures with audit records.
- Optional passkey/WebAuthn support through a compatible browser or hosted identity broker.
- Explicit separation of authentication (who signed in) from authorization (what they may do).

Cryptographic signing must use a vetted, maintained implementation and standard algorithms. Do not invent a proprietary cipher or roll custom cryptography. Private keys must never be committed to Git, written to logs, or placed in the engine registry. iSH is not assumed to expose iOS Secure Enclave or Keychain APIs directly; secure hardware-backed key storage requires a native companion or trusted hosted broker. Until then, label local key storage as a constrained development mode and document its threat model.

### 2.2 External identity providers

ID.me and Login.gov are optional federated identity providers. Integrate only through each provider's currently supported, approved authorization protocol and registered application configuration. The preferred web flow is Authorization Code with PKCE where supported, with issuer, audience, nonce, state, redirect URI, signature, expiry, and token validation.

- Never request, proxy, collect, or store a user's ID.me or Login.gov password.
- Never scrape provider pages or automate credential entry.
- Never assume a successful external login grants SETA roles.
- Map only the minimum verified claims required for the specific use case.
- Obtain consent and disclose which provider is being used and what attributes are requested.
- Keep provider client secrets in a managed secret store, not in Git or iSH command history.
- Use separate client registrations and redirect URIs for development, staging, and production.
- Verify current provider terms, eligibility, technical documentation, and production approval before enabling a real connection.

External identity is an authentication signal. SETA Vera Key remains the internal subject and authorization boundary. Link/unlink operations require an authenticated SETA session, confirmation, collision handling, and an audit event.

### 2.3 Authorization and session policy

Use deny-by-default role and attribute-based authorization. Every API and mesh service must validate issuer, audience, expiry, scope, tenant/workspace, and session status. Use least privilege, short token lifetimes, refresh-token rotation where applicable, revocation, rate limits, and audit logging. High-impact actions require step-up authentication and explicit human approval.

Suggested scopes: `profile:read`, `books:read`, `atlas:read`, `atlas:write`, `console:read`, `console:admin`, `mesh:intra`, `mesh:extra`, `agents:run`, `ledger:write`. These are proposed names, not active grants.

## 3. iSH interface contract

The iSH experience is a terminal-first, touch-friendly interface. It should provide numbered menus, concise status panels, clear back/help commands, and copy/paste-safe output. Do not imply that iSH can render a native iOS application or access private iOS APIs.

Required interface areas:

- **Home:** AGENCE by SETA / SREEK FORCES banner, connection state, active identity, and quick navigation.
- **Identity:** Vera Key status, linked provider status, active session, device trust, and sign-out/revoke entry points.
- **ATLAS:** projects, repositories, simulations, resource inventory, service health, and documented launch links.
- **Console:** APIs, agents, tasks, permissions, audit events, and service health.
- **Intramesh:** internal service discovery, member-only channels, internal DNS/service names, and offline queue status.
- **Extramesh:** external gateways, approved integrations, provider connectivity, and egress policy.
- **Books / Arithmetic / Engines:** existing Book OS, SETA Arithmetic, TRINE/TRIKA, and intelligence registry.

All commands must remain useful in offline/read-only mode. Remote actions must display the target, required scope, and consequence before confirmation.

## 4. Intramesh and Extramesh

### Intramesh — private internal network

Intramesh is the private SETA network zone for trusted members, internal APIs, private repositories, internal knowledge services, and service-to-service communication. It requires authenticated identity, service identity, encrypted transport, explicit authorization, segmentation, and auditable discovery. Offline-first clients may cache only data explicitly marked cacheable, with expiry and revocation behavior.

### Extramesh — controlled external network

Extramesh is the boundary for the public internet, external identity providers, LLM providers, partner services, public repositories, and approved third-party APIs. All egress must pass through policy-controlled gateways with destination allowlists where practical, TLS verification, secret isolation, rate limits, data minimization, and request auditing. External content and model output are untrusted inputs.

### Mesh boundary rules

- Intramesh is not automatically reachable from Extramesh.
- No implicit trust based solely on network location.
- Use mutual service authentication for service-to-service links where supported.
- Explicitly classify data before crossing the boundary.
- Log security-relevant metadata without logging credentials or sensitive payloads.
- Provide a kill switch and revoke path for compromised devices, tokens, or connectors.
- Mesh names and endpoints are configuration, not hard-coded secrets.

## 5. Component interfaces

Every integration must expose a versioned contract with: service ID, owner, environment, base URL or local command, health endpoint, authentication method, required scopes, timeout, retry policy, data classification, provenance, and test status.

Suggested logical flow:

`iSH UI -> SETA Vera Key session -> SETA authorization -> Console/API gateway -> Intramesh services`

External identity and providers are reached through the Extramesh boundary:

`iSH UI -> Extramesh gateway -> ID.me / Login.gov / approved external provider`

Federated sign-in returns to the SETA identity broker, which maps the verified identity to a SETA subject and issues SETA-scoped authorization only after policy checks.

## 6. CLI command map

The implementation should expose these commands as the interface is built:

- `seta identity` — show identity status and supported sign-in methods.
- `seta identity providers` — show ID.me and Login.gov integration readiness.
- `seta atlas` — open ATLAS terminal dashboard.
- `seta console` — open SETA Console terminal dashboard.
- `seta intramesh` — show private mesh status and services.
- `seta extramesh` — show external gateway and egress status.
- `seta mesh` — combined mesh overview.

A status command must report `not_configured`, `configured_unverified`, `connected_test`, or `connected_production`; never infer connectivity from a registry entry.

## 7. Configuration and secrets

Configuration may contain provider names, public issuer metadata URLs, non-secret client IDs, local service names, and feature flags. It must not contain passwords, private keys, client secrets, refresh tokens, or bearer tokens. Load secrets at runtime from an approved secret manager or protected environment injection. Do not accept secrets as command-line arguments because process listings and shell history may expose them.

## 8. Threat model and safety

Threats include stolen devices, malicious packages, phishing, callback interception, token replay, account-linking attacks, compromised providers, malicious model output, mesh pivoting, and accidental data egress. Mitigations include PKCE/state/nonce, strict redirect validation, token audience checks, device/session revocation, least privilege, signed releases, dependency review, network segmentation, output validation, human approval, and security logging.

iSH limitations matter: it is a useful client and development shell, not a hardened identity appliance. Do not store high-value long-lived private keys in ordinary iSH files. For production identity, use a vetted hosted broker and/or native iOS companion with secure hardware-backed key storage.

## 9. Delivery phases and acceptance criteria

### Phase A — documented local interface
- [ ] CLI exposes identity, provider, ATLAS, Console, Intramesh, Extramesh, and mesh overview commands.
- [ ] Registry clearly labels all external connections as unconfigured until tested.
- [ ] Offline mode and read-only status work without credentials.

### Phase B — SETA Vera Key development
- [ ] Threat model and key lifecycle reviewed.
- [ ] Standard cryptographic library selected and pinned.
- [ ] Challenge/response, rotation, revocation, and recovery tests pass.
- [ ] No private key or token appears in repository, logs, or shell history.

### Phase C — federation test integrations
- [ ] ID.me and Login.gov application registrations completed by an authorized SETA operator.
- [ ] Current provider requirements and terms reviewed.
- [ ] Redirect, PKCE, state, nonce, issuer, audience, signature, expiry, and error cases tested.
- [ ] External identity maps to a SETA subject without automatic role escalation.

### Phase D — mesh and interfaces
- [ ] Intramesh/Extramesh gateways and network segmentation deployed in a test environment.
- [ ] ATLAS and Console dashboards show live health only when backed by authenticated service checks.
- [ ] Boundary, egress, revocation, offline-cache, and audit tests pass.

### Phase E — production readiness
- [ ] Independent security review and incident/recovery procedures completed.
- [ ] Provider production approval and operational ownership confirmed.
- [ ] Production monitoring, backups, key rotation, and rollback tested.

## 10. Current maturity statement

This document defines the required architecture. It does not establish an active SETA Vera Key service, ID.me or Login.gov registration, live ATLAS/Console endpoint, or deployed Intramesh/Extramesh network. Those remain future implementation and verification tasks.
