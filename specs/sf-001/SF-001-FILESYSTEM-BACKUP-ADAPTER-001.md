# SF-001 Filesystem Backup Adapter and Isolated Restore Engine — 001

**Status:** L3 reference filesystem adapter with automated tests; not connected to a live SF-001 database and not durability-certified.  
**Build:** SPRINT-006 / Build 007  
**Branch:** `sprint-006/sf001-storage-restore-engine`

## 1. Objective

Implement an executable local-filesystem reference path around the Build 006 manifest contract:

1. accept a caller-supplied, already-consistent snapshot as a set of named byte artifacts;
2. export it into a new backup bundle using a staging directory;
3. independently enumerate the stored directory and reject missing or unlisted files;
4. verify every listed artifact's byte length and SHA-256 digest;
5. restore only into a new, absent directory;
6. verify the staged restore before making the target visible;
7. exercise interrupted-restore cleanup and overwrite refusal.

This is a reference adapter and drill harness. It is not an SF-001 storage engine, live database snapshotter, distributed object store, or production disaster-recovery service.

## 2. Source and API

Implementation: `src/sf-001/filesystem-backup-adapter.mjs`  
Tests: `tests/sf-001/filesystem-backup-adapter.test.mjs`

- `exportFilesystemBackup({ backupRoot, backupId, createdAt, source, checkpoint, artifacts })`
  - accepts non-empty `Uint8Array` artifacts with unique safe relative POSIX paths;
  - rejects traversal, absolute paths, drive prefixes, backslashes, NULs, duplicates, and the reserved `manifest.json` path;
  - computes byte counts and SHA-256 digests, creates the Build 006 manifest, writes artifacts and manifest into a private staging directory, then renames the completed directory to the requested backup ID;
  - refuses an already-existing backup ID.
- `inspectFilesystemBackup(bundlePath)`
  - verifies the manifest;
  - independently enumerates all filesystem entries;
  - rejects symlinks, special files, missing artifacts, and unlisted files;
  - verifies each artifact's exact byte count and digest.
- `restoreFilesystemBackupToNewTarget({ bundlePath, targetPath, onArtifactWritten })`
  - fully inspects the source bundle before creating a target;
  - refuses any target that already exists and any target located inside the source backup bundle; replacement is deliberately unsupported;
  - writes to a sibling staging directory, verifies the staged artifact inventory and bytes, and renames the completed directory into place;
  - removes the staging directory after ordinary caught errors;
  - exposes an optional progress/fault-injection callback for deterministic interruption drills.

The restored directory contains the manifest-listed snapshot artifacts; the source backup manifest remains in the backup bundle.

## 3. Safety invariants

- Artifact paths are relative, normalized POSIX paths and cannot escape the bundle root.
- Bundle roots and artifacts are checked with `lstat`; symbolic links and special filesystem objects are rejected.
- The manifest is written after the artifact files and is required for a bundle to pass inspection.
- Bundle inventory is compared against an independent recursive directory listing; unlisted extra files are not silently ignored.
- No existing backup ID or restore target is intentionally overwritten.
- A restore target cannot be placed inside the source backup bundle, preventing a restore from invalidating the source inventory.
- A restore target becomes visible only after the staged copy has passed byte and inventory checks.
- The adapter never performs destructive replacement.
- A caller must provide a consistent snapshot. The adapter does not pause writers, establish a database transaction, or prove that the supplied artifacts belong to one logical checkpoint.

## 4. Test coverage

The test suite covers:
- successful export and independent verification;
- duplicate, unsafe, reserved, and non-byte artifact rejection;
- backup-ID collision refusal;
- independent detection of missing and unlisted files;
- artifact tampering and symbolic-link rejection;
- isolated new-target restore and overwrite refusal;
- simulated mid-restore interruption with staging cleanup and no visible target;
- rejection of an invalid source bundle before target creation.

The interruption test throws through the adapter's test hook. It is not a physical power-loss, kernel crash, filesystem corruption, or hardware-failure test.

## 5. Filesystem and concurrency limitations

This adapter is intentionally single-writer and local-filesystem oriented:
- it does not provide a cross-process lock or distributed coordination;
- it does not protect against a hostile process racing filesystem paths between checks and writes;
- same-filesystem directory rename is used as the visibility boundary, but filesystem and operating-system semantics vary;
- file contents are synced through file handles, but parent-directory metadata is not explicitly fsynced;
- an abrupt process or machine failure may leave a `.staging-*` or `.restore-*` directory requiring operator inspection;
- no automated orphan-staging cleanup is performed;
- no backup retention, encryption-at-rest, key management, signed manifest, remote replication, immutable object lock, or restore-point scheduling is included.

SHA-256 detects byte changes relative to the manifest but does not authenticate who created the manifest. This adapter must not be described as tamper-proof or production-durable.

## 6. Qualification still required

Before connecting this adapter to a real SF-001 backend:
1. define a database-native consistent snapshot/export interface;
2. prove checkpoint/ledger-head agreement with the exported data;
3. add cross-process locking and race-safe target reservation;
4. add parent-directory durability handling and crash-recovery scavenging;
5. define encryption, signed provenance, key rotation, access control, and retention;
6. run process-kill and host-reboot fault drills on each supported filesystem;
7. run repeated restore and application-level semantic checks;
8. measure actual recovery-point and recovery-time results;
9. complete security review and CI execution from a clean checkout.

## 7. Permitted status statement

“SF-001 has a tested local filesystem reference adapter for manifest-backed artifact export, independent inventory verification, and isolated new-target restore. It is not integrated with a live database and is not certified for production durability or disaster recovery.”

Do not claim that SF-001 is backed up, production recoverable, encrypted, replicated, or protected against physical power loss on the basis of this build.
