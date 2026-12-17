# Sprint 042 — ATLAS Cross-Platform Recovery Qualification

**Branch:** `sprint-042/atlas-cross-platform-recovery-qualification`  
**Parent:** Sprint 041 `sprint-041/atlas-snapshot-integrity-recovery` (PR #108)  
**Budget:** $0 new paid infrastructure; hosted CI uses the repository's existing GitHub Actions allowance.  
**Execution posture:** qualification/test-only; no merge, deployment, release, remote exposure or task dispatch.

## Mission

Qualify the local ATLAS file-store and backup/restore primitives across Windows, macOS and Linux with Node.js 20 and 22. Expand portable-path and malformed-backup coverage, document OS-specific operator considerations, and distinguish host-side file persistence from iPadOS browser acceptance.

## Work packages

1. Add a dedicated GitHub Actions matrix for Windows, macOS and Linux on Node.js 20 and 22.
2. Run the file-store and registry persistence integration tests on each matrix cell.
3. Run the existing ATLAS schema/service validation on each matrix cell.
4. Test nested directories, spaces, Unicode paths, backup/restore, size limits and structurally invalid but correctly checksummed snapshots.
5. Document supported host operating systems, path handling, permission caveats and manual recovery rehearsal.
6. Explicitly define iPadOS Safari as a browser/operator acceptance target, not a supported Node.js local filesystem host.
7. Update the documentation index, completion checklist and CI path filters.
8. Capture exact-head hosted CI evidence; distinguish unexecuted human acceptance from automated tests.

## Acceptance criteria

- [ ] GitHub Actions matrix runs on `ubuntu-latest`, `windows-latest`, and `macos-latest` with Node.js 20 and 22.
- [ ] Focused file-store and persistence integration tests pass in all six matrix cells.
- [ ] ATLAS schema/service validation passes in all six matrix cells.
- [ ] Unicode/spaced paths and nested directory creation round-trip on all three operating systems.
- [ ] Oversized and structurally invalid backups are rejected without changing the destination.
- [ ] Existing Linux/Node 20+22 web-platform CI remains green.
- [ ] Operator documentation explains path/environment syntax and file permission differences.
- [ ] iPadOS Safari limitations are accurately stated; no unsupported local filesystem capability is claimed.
- [ ] Exact final branch head and all hosted workflow results are recorded.

## Scope boundaries

- This tests Node.js file APIs on Windows, macOS and Linux CI runners. It does not establish compatibility with every filesystem, network share, removable drive, cloud-sync folder, antivirus configuration or power-loss scenario.
- iPadOS Safari is a browser acceptance target for the Console experience; it does not run this Node.js file-store adapter locally.
- POSIX mode bits such as `0o600` do not provide equivalent Windows ACL semantics.
- No fsync guarantee, cross-process locking, encryption, signed backups, managed retention, remote backup, scheduler, production recovery SLA, database transaction or SF-001 durability is added.
- GitHub-hosted runner consumption is limited to the new test matrix; no paid third-party infrastructure or service is introduced.
- No merge, release, deployment, production enablement or task dispatch.
