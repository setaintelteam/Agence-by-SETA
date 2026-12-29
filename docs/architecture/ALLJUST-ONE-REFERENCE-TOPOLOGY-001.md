# ALLjust ONE — Reference Service Topology 001

**Status:** Proposed reference design · **Runtime:** Not implemented  
**Version:** 1.0.0 · **Cost target:** $0 for local-only design validation

## 1. Decision

The first demonstrator shall be local-only, private, and disposable. It shall use synthetic accounts and fixtures. No public domain, external federation, production users, real radio sensors, or paid hosting is required for the demonstrator.

## 2. Logical topology

```text
Human
  |
  v
Element client
  |
  | authenticated Matrix client-server API
  v
Matrix homeserver
  |
  | narrowly scoped event subscription / application service
  v
ALLjust ONE bridge
  |
  | authenticated MCP client request
  v
ISH MCP gateway
  |
  +--> ISH read-only tools
  |
  +--> Resonance metadata adapter (synthetic fixtures only)
  |
  +--> Audit / policy decision records
```

This is a logical diagram, not a claim that any component exists or is deployed.

## 3. Component responsibilities

| Component | Responsibility | Must not do |
|---|---|---|
| Element | Human-facing Matrix client | Hold broad service/admin authority |
| Matrix homeserver | Accounts, devices, rooms, event delivery | Decide ISH tool authorization |
| Bridge | Validate room/event context and translate approved requests | Treat message text as identity or policy |
| ISH MCP gateway | Authenticate MCP client, enforce registry and scopes | Expose arbitrary shell or unrestricted APIs |
| Tool adapter | Perform one narrow, documented operation | Expand privileges or infer consent |
| Resonance adapter | Read synthetic/authorized non-content metadata | Transmit, intercept, track, or control devices |
| Audit component | Record minimal security decisions | Store secrets or full private message bodies |

## 4. Suggested implementation choices — not yet selected

- Matrix homeserver: evaluate Synapse and Dendrite/continuwuity based on current maintenance, security posture, supported features, and operational burden at implementation time.
- Client: Element, using its documented supported login and device verification.
- Bridge: a small dedicated service with explicit allowlisted rooms and strict event parsing.
- MCP: official MCP SDK for the selected implementation language, with current protocol and authorization version verified at build time.
- Data store: begin with ephemeral local data or a documented small local database; do not introduce a distributed database until measured need exists.
- Secrets: local environment injection for disposable development only; production requires a managed secret store or equivalent protected deployment mechanism.

No vendor or framework is approved by this design. Confirm supported versions and security advisories before selection.

## 5. Network profiles

### Profile L — Local demonstrator
- Bind services to loopback or a private development network.
- Use synthetic accounts and fixtures.
- No federation.
- No public ingress.
- No real user content or credentials.
- No real sensor ingestion.

### Profile P — Private pilot (future approval required)
- Private ingress with TLS and documented operator ownership.
- Invitation-only registration.
- Explicitly allowlisted rooms and users.
- Backups, restore test, monitoring, incident contact, and retention policy.
- No public federation by default.
- Security review and user notice before onboarding.

### Profile E — External/federated service
Not in scope. Requires separate threat model, privacy/legal review, abuse response, moderation, federation policy, capacity plan, budget, and explicit approval.

## 6. Deployment boundary

A local demonstrator is not production. A successful login is not proof of security. A running homeserver is not proof that MCP tools are safely authorized. Each service has separate readiness gates.

## 7. Decision gates

1. Select homeserver only after feature and maintenance review.
2. Select bridge and MCP runtime after protocol/version review.
3. Confirm data flow and threat model.
4. Implement authentication and negative tests.
5. Verify local-only network isolation.
6. Conduct restore and credential-revocation drills.
7. Obtain explicit approval before any private pilot or spend.
