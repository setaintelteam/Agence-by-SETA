# Agence Offline Sync and Cache Safety 001

**Version:** 1.0.0  
**Status:** Contract proposal (L2)  
**Applies to:** iOS, iPadOS, macOS, Windows, Linux and Android.

## 1. Authority model
The server remains authoritative for identity, permissions, task state and mutation outcomes. A cached record is an untrusted presentation snapshot, not a grant of access. A local biometric check may unlock local credentials but does not authorize a server operation.

## 2. Read-cache states
| State | Meaning | Client behavior |
|---|---|---|
| fresh | Cache validated against current server revision/ETag | Display with last-checked context |
| stale | Previously valid snapshot beyond freshness window | Display with stale label; refresh when online |
| offline | No network; cached snapshot available | Display read-only cached content and offline banner |
| invalidated | Revision, account, schema or policy invalidates snapshot | Do not display protected content; fetch again |

Freshness duration is a product/API policy decision and must be configurable, not inferred from local wall-clock alone.

## 3. Queued operation states
pending → syncing → synced. Alternative outcomes: conflict, rejected, expired, retryable_failure.

- pending: locally staged, not accepted by server.
- syncing: request in flight; duplicate submissions prevented by stable operation ID/idempotency key.
- synced: server acknowledged the operation and returned authoritative state.
- conflict: server revision changed; user or domain-specific resolver required.
- rejected: server denied or validation failed; do not retry without a changed request/authorization.
- expired: operation exceeded its expiry or authorization context.
- retryable_failure: transient transport/service failure; bounded retry policy applies only when operation is safe and idempotent.

## 4. Prohibited automatic replay
Never queue or automatically replay approvals, permission changes, role changes, account deletion, financial transfers, destructive actions, credential changes or other high-impact operations. The client must require a fresh online authorization and explicit confirmation for such operations.

## 5. Logout and account switching
1. Stop new requests for the departing account and cancel in-flight work where possible.
2. Mark that account's queued operations as suspended; never replay them under another account.
3. Clear session tokens from OS secure storage and invalidate in-memory credential material.
4. Purge account-scoped sensitive cache according to the retention policy; public non-sensitive assets may remain.
5. Switch the active account namespace before loading any new content.
6. Require fresh authentication and server authorization before protected data is shown.
7. Emit a privacy-safe audit event without tokens, message bodies or personal content.

## 6. Conflict and retry rules
- Use server revisions/ETags; do not use client timestamps as the sole conflict authority.
- Retry only safe/idempotent requests, with bounded exponential backoff, jitter and a maximum attempt/age limit.
- Honor server rate-limit guidance; never retry 401/403/validation errors automatically.
- Mutations require server-supported idempotency keys and authoritative result reconciliation.
- A conflict is not silently overwritten; preserve both revisions for explicit resolution where policy permits.

## 7. Required test scenarios
- Network lost before request, during request and after server commit but before response.
- Duplicate request with the same idempotency key.
- Stale revision and concurrent update conflict.
- Session expiry while offline and on reconnect.
- Logout with pending queue; account A → account B switch; confirm no A content appears in B.
- Schema version change while cached snapshot exists.
- Device clock skew and stale cache.
- Storage unavailable, full or corrupted.
- OS secure-storage lock/unlock and reinstall behavior.
- Rate limit, 5xx and permanent 4xx handling.

## 8. Open decisions
Cache TTL, retention periods, encryption-at-rest implementation, queue durability, server idempotency guarantees, revision semantics and account recovery behavior require product/security review and concrete backend contracts. This document does not claim these controls are implemented.
