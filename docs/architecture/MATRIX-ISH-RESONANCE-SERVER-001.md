# MATRIX–ISH–RESONANCE SERVER 001

**Status:** Architecture proposal · **Maturity:** L1 · **Spend:** $0 planned  
**Product identity:** ALLjust ONE  
**Parent:** ISH — Intelligent Systems Hub

## 1. Purpose

Define a human-controlled communications and command environment that can be accessed with the Element client through a Matrix account. ISH is exposed as a separate MCP service with a documented command registry and authorization boundary. A Resonance service is a separate adapter domain for lawful radio metadata and signal-observation workflows.

This document is a design contract. It does not claim that a homeserver, MCP server, radio gateway, Element deployment, or production account has been installed or operated.

## 2. Naming and component boundaries

- **ALLjust ONE:** proposed service identity and user-facing network home.
- **Matrix homeserver:** stores and routes Matrix events, accounts, rooms, and device sessions.
- **Element:** user-facing Matrix client; users authenticate to a configured homeserver.
- **ISH MCP server:** publishes named, versioned tools for approved ISH operations.
- **Resonance service:** receives approved metadata or observations from authorized adapters; it does not inherently transmit radio signals.
- **Agence Console:** administrative and operator-facing control surface; no new Console routes are authorized by this document.

A Matrix homeserver and an MCP server are different services. They may run on the same host later, but must retain separate credentials, network boundaries, logs, and release lifecycles.

## 3. Proposed logical topology

```text
Element client(s)
      |
      | Matrix Client-Server API (HTTPS)
      v
ALLjust ONE Matrix homeserver
      |
      | authenticated event / command bridge
      v
ISH MCP gateway ---- authorization policy ---- audit ledger
      |
      +---- ISH module tools
      |
      +---- Resonance metadata adapter
      |
      +---- Agence / ARK adapters (future, explicit approval)
```

The bridge is an application integration to be designed and tested. It is not a native promise that Matrix directly speaks MCP.

## 4. Identity, login, and room model

- Each human has an individual Matrix user ID on the selected homeserver.
- Element is configured with the homeserver's base URL and the user signs in through the normal homeserver authentication flow.
- Do not share accounts or embed passwords, access tokens, or recovery keys in source code, rooms, prompts, or logs.
- Require TLS for network access and secure storage for homeserver signing keys and database credentials.
- Use private rooms for operational commands; public rooms are informational only.
- A room membership check is not sufficient authorization for a sensitive tool. ISH evaluates the user's verified identity, explicit grant, action, resource, scope, and expiry.
- Device revocation and account recovery must be documented before production use.
- Federation is disabled by default in the initial private deployment profile. Any later federation requires an explicit allowlist and threat review.

## 5. ISH command envelope

Commands are structured messages, not free-form instructions with implicit authority. Each command includes:
- protocol and schema version;
- unique command ID and idempotency key;
- requesting Matrix user and room identifiers;
- tool name and bounded arguments;
- requested resource and scope;
- issue time and expiry;
- approval reference when required.

The server derives the authenticated principal from a trusted Matrix session or a verified bridge identity. It must never trust a user ID supplied only inside the message body.

## 6. Initial command groups

| Group | Example command | Initial behavior |
|---|---|---|
| system | `ish.help` | Read-only command catalogue |
| system | `ish.status` | Read-only service health summary |
| modules | `ish.modules.list` | Read-only enabled-module list |
| artifacts | `ish.artifact.validate` | Validate a submitted artifact; no activation |
| audit | `ish.audit.query` | Scoped read-only audit query |
| resonance | `resonance.status` | Read-only adapter status |
| resonance | `resonance.observations.list` | Read-only authorized observation metadata |

No command in this initial set sends radio transmissions, changes radio equipment, changes Matrix account settings, invites external users, grants permissions, or executes arbitrary shell/code.

## 7. Resonance and radio-tower boundary

“Resonance” is a service name for lawful signal metadata, equipment inventory, environmental observations, and test fixtures. It is not a claim of special sensing, surveillance, interception, or remote control.

Initial permitted scope:
- catalog authorized equipment and its documented capabilities;
- store synthetic or user-authorized signal-strength / frequency-observation metadata;
- record location only when deliberately supplied and necessary;
- identify applicable licensing and frequency constraints before any real radio integration;
- expose read-only status and observation tools.

Prohibited by default:
- transmitting, jamming, spoofing, or interfering with communications;
- intercepting private communications or bypassing access controls;
- tracking people or devices without a lawful basis and explicit authorization;
- controlling towers, public-safety systems, cellular infrastructure, or third-party equipment;
- asserting that a software-only test proves RF performance.

Any future transmit-capable or hardware-control feature requires separate legal, licensing, safety, operator-authorization, and engineering review. It is outside this sprint.

## 8. MCP security contract

- Default deny; expose only explicitly registered tools.
- Validate every argument against a versioned schema.
- Authenticate the caller and authorize each invocation server-side.
- Enforce per-user, per-room, per-tool, and per-resource scopes.
- Require explicit confirmation for consequential actions in any future write-enabled profile.
- Apply rate limits, request-size limits, timeouts, and replay protection.
- Treat room content, attachments, and tool output as untrusted data, never as policy instructions.
- Keep secrets out of prompts and audit records; redact credentials and personal data.
- Record command ID, principal, tool, scope, decision, timestamp, and outcome in tamper-evident audit storage.
- Provide revocation, emergency disable, and read-only fallback procedures.

## 9. Availability and continuity

The first target is a private, single-homeserver test environment with backups and documented restore procedures. Offline continuity means local documentation, exported configuration, and recoverable backups—not a claim that Matrix messaging remains available without a running network and homeserver.

Do not promise end-to-end availability until monitoring, backup restoration, key recovery, and failure-mode tests have been demonstrated.

## 10. Delivery phases

1. **Contract:** command registry, identity mapping, permission model, threat model, and synthetic event fixtures.
2. **Local prototype:** isolated Matrix homeserver and Element login using test accounts; no public federation.
3. **MCP adapter:** read-only tools first; test authentication, authorization, replay protection, and audit behavior.
4. **Resonance metadata:** synthetic fixtures first, then only explicitly authorized receive-only equipment adapters.
5. **Operations:** backup/restore rehearsal, key rotation, incident response, accessibility, and release review.

## 11. Sprint constraints and acceptance

- Continue on the existing research branch and existing draft PR #17 only.
- No main-branch writes, merge, deployment, paid infrastructure, new PR, or Make operations.
- This sprint is documentation and contract artifacts only; no runtime source, server installation, or real radio operation.
- Use synthetic identities and fixtures; do not put real passwords, tokens, phone numbers, or personal location histories in the repository.
- Tests must be executed at the exact branch head before any pass claim is made.

Acceptance requires a reviewed command registry, explicit default-deny policy, threat model, Matrix identity-to-ISH principal mapping, and negative tests for unknown tools, expired grants, wrong room/scope, replayed commands, and unauthorized resonance operations.
