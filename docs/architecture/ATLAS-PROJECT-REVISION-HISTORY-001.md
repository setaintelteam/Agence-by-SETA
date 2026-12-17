# ATLAS Project Revision History 001

**Status:** local development capability; not production authorization or durable database semantics  
**Version:** 1.0.0  
**Depends on:** ATLAS Project Service 001 and ATLAS Local Project Persistence 001

## Registry configuration

The Console registry accepts an injected store implementing synchronous `load()` and `save(snapshot)`. Without a store, it remains process-local memory. The local startup entrypoint enables the file adapter only when `ATLAS_PROJECT_STORE_PATH` is explicitly set. The web development launcher uses the same opt-in environment variable. Both servers remain bound to loopback.

If the configured store cannot be read or has an unsupported/invalid snapshot, startup fails closed. It must not silently start with an empty registry and overwrite existing project data.

## Project updates

The registry exposes a domain-level update operation requiring a positive `expectedRevision`. A stale revision returns `REVISION_CONFLICT`; omitted or invalid revision returns `EXPECTED_REVISION_REQUIRED`. Only allowlisted mutable fields are accepted. Project ID, creation timestamp and revision are system-managed.

The registry prepares a complete next snapshot and asks the store to commit it before changing its in-memory maps. A failed store commit leaves the current in-memory project state unchanged. This is a single-process, single-writer behavior; it is not a cross-process compare-and-swap or distributed transaction.

## Revision events

Creation creates revision 1. Each successful update increments the revision and appends a full project snapshot event. History queries return newest revisions first, with a bounded page size (1–100) and an exclusive `before_revision` cursor. Project history is exposed through read-only:

- `GET /v1/atlas/projects/{project_id}/history`
- Optional unique query parameters: `limit` and `before_revision`

No HTTP create/update/delete route is added in this milestone. The browser gateway remains GET/HEAD-only. The update operation is available to trusted in-process development code only; authentication and workspace authorization remain prerequisites before exposing writes.

## Storage reporting

The health and project APIs distinguish `ephemeral-memory` from `local-file`, but always report `durable: false` / `atlas_durable: false` and `production_ready: false`. This avoids implying that a local file is SF-001 or a production database.

## Security and operational constraints

- Use only a local user-controlled path; never place the store under the public static web root.
- Do not put credentials, personal data, task envelopes or authorization decisions in project records.
- File contents are unencrypted. Filesystem access controls remain the operator's responsibility.
- Single-process writes only. Do not run multiple Console processes against the same file.
- No fsync, directory sync, power-loss guarantee, locking, backup/restore or multi-host behavior is claimed.
- A failed or malformed store prevents startup; recovery requires operator inspection and a separately preserved backup.
- No remote binding, repository clone/build/deploy, task dispatch or agent execution is enabled.

## Example local opt-in

```sh
ATLAS_PROJECT_STORE_PATH="$HOME/.local/share/agence/atlas-projects.json" npm run console:dev
```

Unset the variable to use the default ephemeral-memory registry. The path above is an example; the operator chooses and protects the actual file location.

## Next gates

1. Human-run iPad/Safari and supported-filesystem restore rehearsal.
2. Cross-platform filesystem qualification beyond the current hosted Linux CI.
3. Multi-process exclusion or a database with transactional concurrency semantics.
4. Authenticated principals, workspace ownership, tenant isolation and audit policy.
5. Only then consider controlled project mutation APIs and hosted storage.

**Maturity boundary:** restart-surviving local file snapshots are a development convenience, not a database durability, ledger immutability or SF-001 readiness claim.
