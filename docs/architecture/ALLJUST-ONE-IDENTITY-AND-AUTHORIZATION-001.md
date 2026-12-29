# ALLjust ONE — Identity and Authorization Contract 001

**Status:** Proposed contract · **Implementation:** Not started  
**System:** ALLjust ONE / Matrix / Element / ISH MCP  
**Version:** 1.0.0

## 1. Purpose

Define how a person signs in to the ALLjust ONE Matrix space, how Element represents that session, and how an ISH MCP command is authorized without confusing chat membership with permission to operate tools.

The governing principle is human agency: a person may communicate without granting the system authority to act for them.

## 2. System identities

| Identity | Meaning | Trust source |
|---|---|---|
| Human principal | The person using ALLjust ONE | Authenticated Matrix account plus verified session |
| Matrix account | Homeserver account such as `@operator:alljust.one` | Homeserver authentication |
| Matrix device | A specific Element client installation | Homeserver device/session record and device verification |
| Bridge service | A narrowly scoped service connecting Matrix events to ISH | Dedicated service credential and deployment identity |
| MCP client | The authorized client requesting an ISH tool | MCP transport authentication |
| MCP server | ISH tool endpoint | Server-held identity and policy configuration |
| Resonance sensor | An authorized passive measurement source | Explicit owner/operator enrollment and sensor identity |

Names and example domains are placeholders. No production domain, account, credential, or identity is allocated by this document.

## 3. Login and session path

1. The user opens Element and selects the configured ALLjust ONE homeserver.
2. The user authenticates with the homeserver's supported login flow.
3. The homeserver issues a session associated with a Matrix device.
4. Element stores and uses session credentials according to its supported secure-storage behavior.
5. The user verifies trusted devices and encryption keys before treating a device as trusted.
6. The bridge receives events only from explicitly configured rooms and only after authenticating to the homeserver.
7. A command is treated as a request, not as authorization. ISH independently evaluates the authenticated principal, tool policy, resource scope, consent, and command envelope.

Matrix access tokens are credentials. They must not be copied into room messages, logs, URLs, screenshots, or MCP command bodies. Clients should use the Authorization bearer header rather than query-string tokens where supported. See the [Matrix Client-Server API](https://spec.matrix.org/latest/client-server-api/).

## 4. Registration and account lifecycle

Initial private profile requirements:

- Disable public/open registration.
- Create accounts by administrator invitation or a documented controlled process.
- Require unique accounts; do not share founder/admin credentials.
- Use strong authentication supported by the selected homeserver.
- Record each active device and provide a documented logout/revocation procedure.
- Provide a recovery process that does not silently bypass identity verification.
- Keep emergency administrator access separate from ordinary user accounts.
- Document account suspension, deletion, export, and retention behavior before onboarding real users.

## 5. Device trust and encrypted rooms

- Use end-to-end encrypted rooms for private conversations where supported by the selected clients and homeserver.
- Verify devices using the Matrix-supported verification process.
- A room invite, display name, avatar, or message claim is not proof of identity.
- A newly added or unverified device receives no elevated ISH authority.
- The bridge must not attempt to defeat, bypass, or silently weaken end-to-end encryption.
- If the bridge cannot lawfully and technically receive an authorized event, the command path remains unavailable. Do not work around encryption.

## 6. Matrix-to-ISH authorization boundary

The bridge must create a server-side authenticated context from the homeserver event and its own trusted service session. It must not accept a claimed Matrix user ID supplied only in message text or arbitrary JSON.

For each command, ISH must validate:

- authenticated principal and account state;
- source room and allowed room membership;
- command/tool identifier against the versioned registry;
- explicit scope and resource ownership;
- consent for the specific operation where required;
- expiry, nonce/idempotency key, and replay status;
- rate limits and risk classification;
- policy version and emergency-disable state.

Matrix credentials and MCP credentials are separate. Do not forward a Matrix access token as an MCP bearer token. Use a dedicated MCP authorization flow and narrowly scoped credentials. For HTTP-based MCP transports, implement the current MCP authorization specification when authorization is enabled: [MCP Authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization).

## 7. Human confirmation tiers

| Tier | Operation | Required behavior |
|---|---|---|
| 0 | Help, status, public documentation | Read-only; no extra confirmation |
| 1 | Read a user's own authorized metadata | Explicit user scope; audit access |
| 2 | Create or modify a personal artifact | Preview and confirm before write |
| 3 | Invite users, change access, export/delete data | Step-up authentication and explicit confirmation |
| 4 | Administrative, external, financial, physical, or radio action | Disabled until separately designed, reviewed, and approved |

A user may cancel. Silence, ambiguous language, joking, quoted content, or room consensus never counts as consent.

## 8. Token and secret handling

- No credentials in Git, fixtures, issue comments, logs, telemetry, or room history.
- Store secrets in an approved secret manager or protected runtime environment.
- Never log full access or refresh tokens.
- Redact authorization headers and sensitive request fields.
- Rotate and revoke credentials after suspected exposure.
- Use separate credentials per environment and service.
- Do not persist long-lived bearer tokens in browser local storage as a design shortcut.

## 9. Required failure behavior

Fail closed if the principal, room, device state, scope, consent, token, policy, or replay status cannot be verified. Return a short non-sensitive explanation and a correlation identifier; do not expose secrets or internal policy data.

## 10. Acceptance criteria

- [ ] Registration is closed or invitation-controlled in the selected deployment profile.
- [ ] Element login is bound to a unique Matrix account and device.
- [ ] Device verification and session revocation procedures are documented.
- [ ] Matrix identity is derived from trusted homeserver context, never message text.
- [ ] Matrix and MCP credentials are distinct.
- [ ] Room membership alone cannot authorize an MCP tool.
- [ ] Each command is checked against tool, resource, scope, consent, expiry, and replay policy.
- [ ] High-impact actions require step-up authentication and explicit confirmation.
- [ ] Logs redact tokens and sensitive message content.
- [ ] Unauthorized or ambiguous requests fail closed.

## 11. Non-goals

This contract does not implement login, register accounts, deploy a homeserver, create credentials, enable federation, or authorize any real command. Those activities require a separately approved implementation sprint.
