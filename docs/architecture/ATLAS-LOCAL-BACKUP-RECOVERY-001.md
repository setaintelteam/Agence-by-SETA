# ATLAS Local Backup & Recovery 001

**Status:** local development recovery utility; not a managed backup service  
**Version:** 1.0.0  
**Depends on:** ATLAS Local Project Persistence 001 and ATLAS Project Revision History 001

## Purpose

Provide an operator-controlled export and restore path for the optional local ATLAS project snapshot. The live project-store format remains `seta-atlas-project-store` version 1. Backup artifacts use a separate envelope so they can be validated before the destination is changed.

## Backup envelope

The serialized backup object contains exactly:

- `format`: `seta-atlas-project-backup`
- `version`: integer backup format version, initially 1
- `checksum`: lowercase hexadecimal SHA-256 digest
- `snapshot`: the complete versioned live-store snapshot

The checksum is SHA-256 over UTF-8 bytes of `JSON.stringify(snapshot)`. This canonicalization is intentionally tied to the current JSON object serialization produced by the store. A future serialization change must be versioned and tested.

The envelope is compact JSON. The restore input is bounded to the live-store maximum plus a small fixed envelope allowance. The embedded snapshot is independently checked against the live-store byte, project and history bounds.

## API

`FileAtlasProjectStore.createBackup()` loads and validates the current live store, computes the checksum, and returns the backup JSON text. It does not create a second file or choose a backup destination.

`FileAtlasProjectStore.restoreBackup(backupText)`:

1. Enforces input size and JSON parsing.
2. Rejects unknown envelope fields and unsupported format/version.
3. Validates the embedded snapshot against the existing strict store contract.
4. Recomputes and compares the SHA-256 digest.
5. Calls the existing `save()` path only after successful verification.
6. Returns restored project/history counts and the verified checksum.

The existing save path uses a unique same-directory temporary file and rename. If an observed write/rename error occurs, it attempts cleanup and reports a stable error. The operation remains single-process/single-writer; it is not a cross-process transaction.

## Operator procedure

- Create a backup from a valid local store.
- Write the returned text to a new, separately named file using exclusive creation and restrictive permissions.
- Copy the backup to storage separate from the device holding the live store; verify that the copy is readable.
- Before restore, stop other Console processes and make a separate copy of the current destination.
- Restore only after confirming the intended destination path and the backup's provenance.
- Re-open the store and compare expected project counts, IDs and revision history.
- Keep the pre-restore copy until the rehearsal is accepted.

See [ATLAS Local Backup & Recovery Runbook 001](../operations/ATLAS-LOCAL-BACKUP-RECOVERY-RUNBOOK-001.md) for example code and the rehearsal checklist.

## Security properties and limitations

- SHA-256 detects accidental corruption and content/checksum mismatch. It does not authenticate origin, establish authorship, or prevent an attacker from replacing both snapshot and digest.
- No digital signature, HMAC, encryption, key management, remote transfer, scheduled backup, retention policy or managed backup service exists.
- Backup files contain the same unencrypted project data as the live store; protect them accordingly.
- Restore overwrites the destination after validation. The caller must preserve a separate pre-restore copy.
- No fsync, directory sync, power-loss guarantee, cross-process locking, multi-host consistency, database transaction or recovery-time objective is claimed.
- This feature is not SF-001, an immutable ledger or production disaster recovery.

## Release gates

- [x] Versioned backup envelope and checksum validation.
- [x] Restore through the existing validated store commit path.
- [x] Failure-injection tests for open, partial write, close and rename.
- [x] Failed restore preservation test.
- [ ] Human-run iPad/Safari and supported-filesystem restore rehearsal.
- [ ] Independent backup retention and access-control policy.
- [ ] Security review before any hosted or multi-user use.

**Maturity boundary:** a tested local backup serialization and restore primitive is not a managed backup system or production recovery guarantee.


## Cross-platform qualification

Sprint 042 adds a dedicated CI matrix for Node.js 20 and 22 on GitHub-hosted Ubuntu, Windows and macOS runners. It exercises the local store and registry integration tests, including nested directories and Unicode/spaced paths, followed by ATLAS schema/service validation.

This is qualification of selected Node.js host environments, not certification of every filesystem or mount. iPadOS Safari is a browser/operator acceptance target and does not run this Node.js filesystem adapter locally. POSIX `0o600` creation mode is not equivalent to Windows ACL configuration. See [ATLAS Cross-Platform Recovery Qualification 001](../operations/ATLAS-CROSS-PLATFORM-RECOVERY-QUALIFICATION-001.md).
