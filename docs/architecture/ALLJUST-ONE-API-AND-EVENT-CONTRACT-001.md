# ALLjust ONE — API and Event Contract 001

**Status:** Proposed interface contract · **Runtime:** Not implemented  
**Version:** 1.0.0

## 1. Purpose

Define a narrow interface between Matrix events, the ALLjust ONE bridge, and ISH MCP. This contract is designed to prevent room content from becoming executable authority.

## 2. Canonical command envelope

The canonical request shape follows `specs/ish/mcp-command-registry-1.0.0.json` and is validated by `schemas/ish/command-envelope-1.0.0.schema.json`.

```json
{
  "schema_version": "1.0.0",
  "command_id": "cmd-synthetic-0001",
  "idempotency_key": "idem-synthetic-0001",
  "tool": "ish.status",
  "arguments": {},
  "issued_at": "2026-12-29T12:00:00-05:00",
  "expires_at": "2026-12-29T12:01:00-05:00",
  "request_context": {
    "matrix_user_id": "@synthetic.operator:alljustone.invalid",
    "room_id": "!synthetic-room:alljustone.invalid",
    "resource": "ish://system/status",
    "scope": "ish:status:read"
  }
}
```

The Matrix user and room fields are request context, not proof of identity. The server derives the authenticated principal from trusted homeserver/bridge authentication and checks the grant independently. The sample identity and room are synthetic placeholders.

## 3. Required validation sequence

1. Authenticate the bridge to the homeserver using its dedicated service identity.
2. Verify the event originated from an allowlisted room.
3. Resolve the sender from trusted homeserver event metadata.
4. Reject edits, redactions, unsupported event types, and malformed payloads unless separately designed.
5. Parse a fixed command grammar; do not interpret free-form text as code.
6. Match the tool against the versioned ISH registry.
7. Verify the user's current grant and resource ownership.
8. Check expiry, idempotency, rate limit, and emergency-disable state.
9. Require explicit confirmation for any action above read-only tier.
10. Call MCP with a dedicated MCP identity and minimum required scope.
11. Return a bounded result to the originating user/room.
12. Record a minimal audit decision.

Any failure stops processing before tool invocation.

## 4. Initial command grammar

Examples of user-facing requests:

- `!ish help`
- `!ish status`
- `!ish modules list`
- `!ish artifact validate <artifact-reference>`
- `!resonance status`

The parser must reject unknown verbs, additional executable fragments, URL injection, path traversal, shell metacharacter execution, and attempts to supply a different principal or scope. Artifact references are opaque identifiers resolved through ownership checks; they are not filesystem paths.

## 5. Result envelope

```json
{
  "schema_version": "1.0.0",
  "request_id": "opaque-unique-id",
  "status": "success",
  "tool": "ish.help",
  "result": {
    "message": "Synthetic demonstration response."
  },
  "provenance": {
    "service": "ish-mcp",
    "policy_version": "1.0.0"
  },
  "fixture": true
}
```

Allowed status values: `success`, `denied`, `invalid_request`, `temporarily_unavailable`, `error`. Error output must not disclose tokens, stack traces, internal hostnames, private resource existence, or policy secrets.

## 6. Event processing

- Process each event at most once where feasible, using durable idempotency state.
- A duplicate event must not repeat a write operation.
- Maintain a bounded queue and reject or defer excess requests safely.
- Do not execute commands from historical backfill unless separately authorized.
- Do not treat quoted messages, forwarded content, or attachments as commands.
- Replies should be sent to the originating room only when policy allows; private tool results should be returned in a private conversation.

## 7. Initial command availability

| Command | Capability | Initial policy |
|---|---|---|
| `ish.help` | Help text | Read-only |
| `ish.status` | Service status | Read-only |
| `ish.modules.list` | List public/authorized module metadata | Read-only |
| `ish.artifact.validate` | Validate user-owned artifact by opaque reference | Read-only; ownership required |
| `resonance.status` | Synthetic adapter status | Read-only |
| `resonance.observations.list` | Read own synthetic observations | Disabled until implementation and tests |
| `ish.audit.query` | Query security records | Disabled; admin-only design required |

No shell, arbitrary URL fetch, account administration, permission granting, radio control, or third-party device operation is exposed.

## 8. Versioning and compatibility

- Version the request and result envelopes independently from the MCP protocol version.
- Reject unknown major versions.
- Ignore no required security field.
- Additive optional fields may be introduced in a minor version.
- Maintain fixtures and compatibility tests for every supported version.
- Never silently broaden an existing tool's permissions.

## 9. Acceptance criteria

- [ ] JSON schema exists for request and result envelopes.
- [ ] Parser accepts only documented command grammar.
- [ ] Identity cannot be set by user-supplied message content.
- [ ] Tool names are registry allowlisted.
- [ ] Unknown fields and malformed values are handled safely.
- [ ] Replay and duplicate events do not repeat actions.
- [ ] Result size and content are bounded.
- [ ] Error messages redact secrets and private resource existence.
- [ ] Every denial path is covered by automated tests.
