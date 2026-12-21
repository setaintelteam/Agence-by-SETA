# ATLAS Snapshot Intelligence and Refresh Safety 001

## Status
Implemented local comparison and audit-summary primitives. Live refresh remains a design-only future capability.

## Snapshot comparison
`compareAtlasSnapshots(previous, next)` accepts two imported snapshot objects for the same repository. It requires full-length commit and tree SHA strings, complete branch and tree inventory counts, non-truncated source flags, unique identities and exactly one default branch per snapshot.

The comparison returns sorted lists of added, removed, changed and unchanged branch names and tree paths. Branch changes are based on commit SHA/default marker. Tree changes are based on type, mode, object SHA and optional size. The algorithm is deterministic and performs no network or filesystem access.

This comparison does not cryptographically verify Git object contents, prove that the supplied tree SHA corresponds to the inventory, establish source freshness, or establish that either snapshot came from GitHub. Those require trusted capture and verification stages.

## Audit summary
`createAtlasRefreshAudit(comparison, { recordedAt, outcome })` creates a small allowlisted record containing repository identity, commit/tree identifiers, outcome and aggregate change counts. The timestamp must be explicitly supplied as UTC ISO-8601 with milliseconds. Snapshot `captured_at` is not replaced or inferred.

The record does not include tokens, raw API responses, file contents, user data or arbitrary metadata and is capped at 4096 serialized characters.

## Safe future refresh architecture
1. Operator explicitly starts a refresh from an authenticated administrative surface.
2. A server-side workflow obtains a short-lived credential from an approved secret store; never expose it to browser code or logs.
3. Fetch repository metadata read-only. Paginate branches; obtain a recursive tree for a single captured commit SHA; reject truncated or inconsistent results.
4. Fetch the commit/tree relationship and verify the returned root tree SHA against the commit object.
5. Build a candidate snapshot in isolated temporary storage. Validate all schema, path, count and provenance invariants before publication.
6. Publish atomically only after validation; preserve the last-known-good snapshot on every failure.
7. Record an audit event with actor, request ID, timestamps, source commit/tree, result and aggregate counts. Do not record secrets or raw file contents.
8. Serialize refreshes or use compare-and-swap to prevent concurrent stale overwrites. Apply rate-limit backoff and bounded retries.
9. Require a human review of changed paths and preview allowlist changes before promotion.

## Permission posture
A future GitHub Actions implementation should begin with repository-level `contents: read` only. A workflow that commits refreshed snapshots would require an explicit separate approval and narrowly scoped `contents: write`, protected branch rules, concurrency controls and reviewable diffs. No such workflow is introduced or enabled by this sprint.

## Failure recovery
- Authentication/permission failure: abort; retain last-known-good snapshot; never fall back to broader permissions.
- Pagination or truncation: mark capture incomplete; do not compare or publish.
- Commit/tree mismatch: reject candidate and preserve prior snapshot.
- Rate limit/transient provider failure: bounded retry with backoff; no partial publication.
- Schema/path/duplicate failure: quarantine candidate metadata, emit a redacted rejection audit, require operator review.
- Concurrent refresh: reject stale writer or serialize; never last-write-wins blindly.
- Audit write failure: do not report refresh as fully successful; surface partial outcome and preserve source evidence for reconciliation.

## Capability boundary
The current Agence app remains static/local for this feature. The connected GitHub integration used by the development workflow is not embedded into the application. No browser credentials, provider SDK, live refresh, repository writes, cloning, build, deployment or external execution are added.
