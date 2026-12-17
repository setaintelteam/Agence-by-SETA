# ATLAS Cross-Platform Recovery Qualification 001

**Status:** qualification plan and test evidence record  
**Version:** 1.0.0  
**Related:** [ATLAS Local Backup & Recovery 001](../architecture/ATLAS-LOCAL-BACKUP-RECOVERY-001.md)

## Test matrix

The automated target is the Node.js host runtime on:

| Host runner | Node.js 20 | Node.js 22 |
|---|---:|---:|
| Ubuntu latest | CI | CI |
| Windows latest | CI | CI |
| macOS latest | CI | CI |

The dedicated workflow runs the file-store and registry integration tests, followed by `npm run validate:atlas-projects`. The separate Agence web-platform workflow continues to run its Linux Node.js 20/22 matrix.

## Portability cases

- Temporary roots are allocated through Node.js `os.tmpdir()`.
- Directory and file paths are assembled with `node:path`, not hard-coded separators.
- The store creates missing parent directories recursively.
- The test suite includes nested directories, spaces, Unicode directory/file names, JSON content round-trip and backup restore.
- Restore and write-failure tests verify that the previous committed file remains readable and that temporary files are cleaned up after handled errors.
- Oversized and structurally invalid backups must fail before destination mutation.

These cases exercise the supported Node.js file APIs; they are not exhaustive filesystem certification.

## Operating-system considerations

- Use a local filesystem path for the live store. Network shares, synchronized folders, removable drives and virtualized mounts have not been qualified.
- Stop all writers before backup or restore. The adapter is single-process/single-writer.
- Windows paths may contain drive letters and backslashes. Pass paths through environment variables and Node's path APIs; do not manually concatenate separators.
- macOS and Linux shell examples commonly use `export ATLAS_PROJECT_STORE_PATH=/path/to/projects.json`.
- PowerShell commonly uses `$env:ATLAS_PROJECT_STORE_PATH = 'C:\path\to\projects.json'`.
- POSIX mode `0o600` is a restrictive file creation request on POSIX hosts; Windows access control is governed by ACLs and is not made equivalent by this mode argument.
- Case sensitivity, file locking, antivirus scanning, permissions and rename behavior can vary by volume and configuration.

## iPadOS and browser acceptance

iPadOS Safari is not a Node.js host for this local file-store adapter. The iPad acceptance target is the browser Console experience: layout, navigation, responsive behavior, accessibility, clear operator instructions and safe interaction with a separately hosted/local development service where available. Safari browser storage or file-picker behavior must not be represented as this Node filesystem store.

A human must still rehearse the Console experience on a physical iPad and confirm that the operator can identify the correct environment and backup/restore instructions. This repository CI cannot perform that physical-device acceptance.

## Evidence record

- Branch and exact head SHA: to be filled after implementation.
- Matrix workflow run: to be filled after final exact-head CI.
- Linux web-platform workflow: to be filled after final exact-head CI.
- Physical iPad/Safari review: open until performed by a human.
- External filesystem qualification: open; no network-share/removable-drive guarantee.

## Maturity boundary

Passing this matrix demonstrates that the tested code paths pass on the selected GitHub-hosted operating-system and Node.js combinations. It does not certify every supported filesystem, secure the backup, establish production durability, or replace manual device and recovery acceptance.
