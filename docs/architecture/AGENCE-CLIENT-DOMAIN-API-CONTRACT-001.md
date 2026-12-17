# Agence Client Domain and API Contract 001

**Version:** 1.0.0  
**Status:** Draft contract (L2)  
**Scope:** Platform-neutral client read models and transport behavior.

## 1. Purpose

Define stable client-facing domain objects shared by iOS, iPadOS, macOS, Windows, Linux and Android. This complements, and does not replace, SETA Task Envelope 001 and Task Lifecycle 001.

The task envelope is a command/request contract. The client domain is a read-model and synchronization contract. A task summary is not execution authority and does not authorize a command.

## 2. Domain objects

### WorkspaceSnapshot
A point-in-time view containing contract_version, workspace_id, display_name, revision, generated_at, bounded tasks, next_cursor and optional capability hints. Cached snapshots are untrusted, may be stale, and never grant permissions.

### TaskSummary
A safe list projection containing task_id, task_type, title, state, mode, created_at, updated_at, revision and optional requires_attention. The authoritative state set is defined in Task Lifecycle 001; do not duplicate or expand its state machine here.

### ApiError
A normalized error containing stable code, safe user-facing message, retryable hint, optional correlation_id and bounded field_errors. Never expose stack traces, access tokens, secrets, raw provider payloads or private prompts.

### ClientCapabilities
Optional server-provided presentation hints only. Every command must be independently authenticated and authorized server-side.

## 3. Transport behavior

- Use HTTPS for network APIs and explicit contract versions.
- Use stable opaque identifiers; clients must not infer meaning from IDs.
- Use RFC 3339 timestamps.
- Bound pagination and collection sizes; server controls maximum page size.
- Use request correlation IDs without personal content.
- Use ETags or opaque revisions for cache validation where available.
- Treat 401 as invalid/refresh-required session; 403 as not permitted; 404 as unavailable/not found; 409 as conflict; 429 as rate limited; 5xx as service failure.
- Retry only safe/idempotent requests automatically, with bounded exponential backoff and jitter.
- Mutations require idempotency keys and server support.
- Do not automatically retry authorization failures or validation errors.
- Tolerate unknown optional fields; reject invalid required fields.
- Do not log request bodies by default.

No live endpoint, identity provider or server implementation is implied.

## 4. Offline/cache model

Each cache record includes workspace ID, server revision, fetch time, contract version and freshness state. Freshness states: fresh, stale, offline, invalidated.

Queued-operation states: pending, syncing, synced, conflict, rejected, expired, retryable_failure.

Never queue or replay privilege changes, approvals, account deletion, destructive actions, financial actions or other high-impact operations for automatic execution. Revalidate authorization on the server for each operation. Logout/account switch stops pending operations and clears sensitive cached material under the retention policy.

## 5. Security boundaries

- OS secure storage protects credentials; ordinary preferences/cache are not secret storage.
- Never embed privileged API keys in client binaries.
- Server authorization is authoritative; capability flags, hidden controls, local biometrics and cached roles are not authorization.
- Deep links and imported files are untrusted input and require validation and bounds.
- Redact secrets and personal content from logs, telemetry and crash reports.
- Specify cache encryption and purge behavior per platform before storing account-bearing data.
- Prevent cross-account cache disclosure on logout/account switch.

## 6. UX/accessibility

Provide loading, empty, stale, offline, error, retry and permission-denied states. Preserve semantic labels, logical focus, keyboard navigation, screen-reader announcements and text scaling. Respect reduced motion and appearance preferences. Never communicate critical status through color alone or hide critical errors in transient notifications.

## 7. Compatibility

Major version for breaking changes; minor for additive compatible fields; patch for non-behavioral clarification. Clients declare supported versions. Unknown required enum values fail safely; unknown optional fields may be ignored. Test migrations against retained offline snapshots.

## 8. Required fixture cases

Positive: empty workspace, multiple task states, paginated workspace, omitted optional capabilities.

Negative: unsupported contract version, invalid task state, malformed timestamp, oversized strings/lists, duplicate task IDs, missing workspace identity, invalid cursor type.

## 9. Open decisions

API base path, identity issuer, session protocol, pagination maximum/cursor expiry, revision semantics, cache retention/encryption, telemetry provider. These remain open pending implementation and review.
