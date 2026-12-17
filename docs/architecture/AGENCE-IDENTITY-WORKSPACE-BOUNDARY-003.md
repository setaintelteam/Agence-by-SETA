# Agence Identity & Workspace Boundary 003

**Status:** architecture decision; no production identity implementation  
**Applies to:** Agence web, SETA Console, ATLAS, Intelligence and future SF-001 adapters

## Decision

The browser is an untrusted presentation client. Authentication, session validation, workspace membership, authorization and audit decisions must be enforced server-side. Hiding a navigation item or disabling a button is not an access-control mechanism.

## Principal model

A future authenticated request resolves to a server-verified principal:

- `principal_id`: opaque stable subject from a trusted identity provider.
- `session_id`: server-managed session identifier; never accepted as a client-supplied identity assertion.
- `workspace_memberships`: server-resolved membership records.
- `capabilities`: server-evaluated, scoped permissions for a specific action and resource.
- `authentication_context`: provider and assurance metadata needed for policy; avoid retaining raw identity documents.

The current web shell has no sign-in, sessions or authenticated principal. The existing Console API remains loopback-only and does not become authenticated merely because a future web UI has a login screen.

## Workspace authorization

Every future read and write must authorize the tuple:

`principal × workspace × resource × operation`

Default deny. Missing, stale, malformed or unavailable policy data denies the operation. Workspace IDs supplied by a browser are selectors, not proof of membership. Resource ownership does not itself grant authorization.

Cross-workspace access requires an explicit policy decision and audit record. Administrative capabilities must be separate from ordinary project membership. Service-to-service calls require their own workload identity and scoped credentials.

## Session and browser controls

Before a hosted beta:

- Select and configure a supported identity provider; do not invent a home-grown password or cryptographic protocol.
- Prefer server-managed sessions with Secure, HttpOnly, SameSite cookies.
- Rotate session identifiers after authentication and privilege changes; provide revocation and expiry.
- Protect state-changing requests with CSRF defenses and strict origin validation.
- Apply rate limits, request size limits, bounded timeouts and safe error responses.
- Use CSP, HSTS (HTTPS only), secure headers and a reviewed dependency/supply-chain process.
- Never store access tokens, refresh tokens, passwords, recovery codes or provider secrets in browser localStorage/sessionStorage or repository files.
- Redact credentials, personal data and session identifiers from logs.

## Audit model

Record security-relevant decisions with a correlation ID, actor principal reference, workspace/resource reference, operation, decision, policy version and timestamp. Do not log raw credentials, identity documents, full session cookies or unnecessary sensitive attributes. Audit storage and retention must be separately designed and qualified.

## Release gates

1. Identity provider and session architecture approved.
2. Workspace and resource authorization matrix tested for allow and deny paths.
3. Cross-workspace isolation tests pass.
4. CSRF, origin, cookie, session rotation and revocation tests pass.
5. Rate-limit and request-bound tests pass.
6. Audit redaction and retention reviewed.
7. Threat model and independent security review complete.
8. Backup, incident response and account recovery operationally tested.

Until all gates pass, the product is a local/demo development environment, not a multi-user hosted service.
