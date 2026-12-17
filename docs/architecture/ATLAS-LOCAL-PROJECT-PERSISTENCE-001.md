# ATLAS Local Project Persistence 001

**Status:** local reference adapter; not production persistence  
**Version:** 1.0.0  
**Depends on:** ATLAS Read-only Project Service 001

## Purpose

Define a restart-surviving, single-process local development store for ATLAS project records. The adapter is an optional local capability and is not enabled as a production default. It is not SF-001, a database service, a multi-user store, or an immutable ledger.

## Snapshot envelope

The file uses a versioned JSON envelope:

- `format`: `seta-atlas-project-store`
- `version`: integer format version, initially 1
- `projects`: bounded project records matching ATLAS Project 1.0.0
- `history`: bounded creation/update revision snapshots

The adapter rejects unknown top-level, project and event fields; duplicate project IDs; invalid timestamps/statuses/revisions; orphan history; mismatched event snapshots; malformed JSON; and oversized files. The initial bounds are 5,000 projects, 20,000 history events and 8 MiB per snapshot.

## Commit protocol

1. Validate the complete snapshot in memory.
2. Serialize the full bounded snapshot.
3. Create the parent directory if needed.
4. Create a unique same-directory temporary file with exclusive creation and restrictive mode.
5. Write the complete payload and close the file.
6. Rename the temporary file over the destination.
7. On an observed exception, attempt to close and remove the temporary file and return a stable store error.

This protocol is a local single-writer reference. It does not claim fsync, directory sync, power-loss durability, universal atomic replacement, cross-process locking, stale-writer fencing, backup, restore, or distributed consistency. A process crash or platform-specific filesystem behavior may leave temporary files or produce outcomes not covered by exception-injection tests.

## Security and privacy

- The adapter must only be pointed at a user-controlled local development path.
- Do not place credentials, access tokens, task envelopes, authorization decisions, personal data or secrets in project metadata.
- The file is not encrypted and filesystem permissions are not a substitute for application authorization.
- Do not expose the file path through a browser API.
- No remote network binding or public file serving is permitted.
- A future hosted service must add authenticated principals, workspace authorization, tenant isolation, concurrency control, encryption/key management, operational backups and tested recovery.

## Migration policy

Future format changes require a new explicit version, a deterministic migration function, immutable source backup, migration preview, idempotence tests, and rollback evidence. Unknown future versions fail closed; they are never silently rewritten.

## Release gates

- [x] Integrate the adapter with the project registry behind explicit local configuration (Sprint 040; opt-in only).
- [x] Add project update semantics with expected-revision conflict checks (in-process only; no HTTP mutation route).
- [x] Persist creation/update revision snapshots and expose bounded read-only history queries (Sprint 040).
- [ ] Test write interruption, rename failure, malformed/corrupt snapshots and restart reload.
- [ ] Qualify behavior on supported operating systems/filesystems.
- [x] Define checksummed backup/restore primitives and operator recovery procedure (Sprint 041; local-only; not a managed backup service).
- [ ] Complete workspace authentication and authorization before hosted or multi-user use.

**Maturity boundary:** restart-surviving local files are not proof of durable database semantics or SF-001 readiness.
