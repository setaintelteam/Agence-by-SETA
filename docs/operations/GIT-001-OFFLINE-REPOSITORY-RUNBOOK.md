# GIT-001 — Offline Repository Backup and Recovery Runbook

- **Document ID:** GIT-001-RUNBOOK
- **Version:** 0.1.0
- **Status:** Implemented utility and test contract; local execution evidence pending
- **Target branch:** research/human-canine-vitalistics-ark-online-001

## 1. Purpose

Keep a portable, verifiable copy of a Git repository and enable restoration without contacting GitHub or any other remote service. This runbook supplements, rather than replaces, a complete working clone.

## 2. What remains available offline

With a complete local clone, Git can browse files, inspect history, create branches, commit, diff, merge locally, and run locally available tests without internet. A Git bundle can preserve reachable refs and commits as a portable backup. Neither a clone nor a bundle can push to GitHub, open a pull request, or retrieve commits that were never downloaded.

## 3. Create a local clone before an outage

Run on an authorized Mac/Linux/Windows workstation with Git installed and repository access available:

```sh
git clone https://github.com/setaintelteam/Agence-by-SETA.git
cd Agence-by-SETA
git switch research/human-canine-vitalistics-ark-online-001
git status --short --branch
```

Fetch any required branches/tags while online and confirm the expected commits are present. Do not assume a shallow clone contains the full history. For continuity, prefer a full clone unless storage constraints have been explicitly evaluated.

## 4. Work offline

Once the clone and required dependencies are present:

```sh
git status
git switch -c continuity/local-work-001
# edit files
git diff
git add <reviewed-paths>
git commit -m "continuity: preserve offline development work"
npm test
```

Use a local branch. Never rely on a push during an outage. Keep a record of the last known remote-tracking commit and local branch head.

## 5. Create and verify a portable Git bundle

From the repository root or another local path:

```sh
node scripts/continuity/git-bundle.mjs create . ./backups/agence-continuity.bundle
node scripts/continuity/git-bundle.mjs verify ./backups/agence-continuity.bundle
git bundle list-heads ./backups/agence-continuity.bundle
```

The utility:
- Includes all refs reachable from the local repository.
- Verifies the resulting bundle before reporting success.
- Refuses to overwrite an existing bundle.
- Does not fetch, push, or contact GitHub.
- Requires Git and Node.js 20 or later.

Store the bundle on a separate approved backup medium or authorized local backup server. A bundle stored only beside the working clone is not an independent backup. Protect backups as source code and review repository contents before copying them to removable media.

## 6. Restore to a new directory

```sh
node scripts/continuity/git-bundle.mjs clone ./backups/agence-continuity.bundle ./restored/Agence-by-SETA
cd ./restored/Agence-by-SETA
git branch --all
git log --oneline --decorate -20
git status --short --branch
npm test
```

The utility refuses to clone over an existing destination. Restore to a new, empty path and inspect the resulting refs and commit history before using it.

## 7. Reconnect after service returns

Reconnection is a deliberate review, not an automatic push:

1. Preserve the offline branch and create an additional backup.
2. Inspect local status, branches, commits, and diffs.
3. Confirm the canonical remote URL and expected branch.
4. Fetch from the authorized GitHub origin.
5. Compare the local branch with its upstream and inspect all divergence.
6. Resolve conflicts on a non-main working branch.
7. Run tests and review the complete diff.
8. Obtain explicit maintainer approval before any push or PR update.

For this project, preserve the existing constraints: work on `research/human-canine-vitalistics-ark-online-001`; keep PR #17 draft; do not merge; do not write to main; do not modify PR #15 or #16.

## 8. Backup security and recovery

- Use encrypted storage for backup media where appropriate.
- Limit access to authorized maintainers.
- Do not place access tokens, SSH private keys, API keys, passwords, or recovery codes in bundles, source files, or logs.
- Keep at least one backup separate from the workstation.
- Periodically restore a bundle into a clean directory and record the commit hash and test result.
- Verify that all required Git LFS objects, submodules, generated artifacts, package caches, and local-only files are backed up separately. A standard Git bundle does not embed Git LFS payloads or untracked files.

## 9. Scope and limitations

- The helper is a local backup/restore utility, not a Git hosting server or synchronization daemon.
- GitHub is not accessible during an internet outage unless an independent authorized upstream exists.
- A bundle contains Git objects and refs, not ignored/untracked files, secrets, local environment configuration, Git LFS payloads, or all submodule working trees.
- The utility does not encrypt bundles. Use an approved encrypted backup destination.
- Local test execution requires Node.js, Git, and any required dependencies already installed or cached.
- iPadOS can be a client for a local Git service, but this Node.js utility is intended to run on a supported Mac/Linux/Windows host with Git installed.

## 10. Verification evidence

The automated contract tests are in `tests/continuity/git-bundle.test.mjs`. The test suite must be run on a real host with Git installed. Until a run is recorded, implementation is committed but runtime verification remains pending.
