# SETA iSH iPad Environment Verification 001

**Status:** Device-side verification checklist; no iPad state is claimed by this document.  
**Target:** iSH on iPadOS, connected to the existing Agence-by-SETA research branch.  
**Branch:** `research/human-canine-vitalistics-ark-online-001`  
**Scope:** Documentation only. No source/runtime changes, no main writes, no merge, no PR #15/#16 changes, no Make operations, no new spending.

## 1. Objective

Establish what the actual iPad iSH environment can support before selecting an installation path. The repository's `package.json` declares Node.js >=20. Do not assume that the iSH Alpine userland, its available packages, or its filesystem supports the repository's Node test environment.

Use iSH for the shell, Git, portable scripts, Markdown and JSON work where supported. Use the existing GitHub Actions runner for Node-based tests if the iPad environment cannot provide the declared runtime. This split is acceptable and must be recorded accurately.

## 2. Before opening the shell

On the iPad, confirm manually:
- iSH is installed and opens successfully.
- iPadOS and iSH versions are recorded.
- Available free storage is sufficient for a repository checkout and working files.
- The user can reach GitHub through their normal network/browser connection.
- No private keys, access tokens, passwords, health records or personal datasets will be pasted into a shared transcript or committed to the repository.

Do not share screenshots containing credentials, private notifications, account identifiers or unrelated personal information.

## 3. Read-only environment discovery

Run these commands individually in iSH. They inspect the environment and do not install packages or change repository files.

```sh
date -u
uname -a
cat /etc/os-release
printf 'shell=%s\n' "$SHELL"
pwd
df -h .
command -v git || true
command -v python3 || true
command -v python || true
command -v node || true
command -v npm || true
command -v apk || true
git --version 2>/dev/null || true
python3 --version 2>/dev/null || true
node --version 2>/dev/null || true
npm --version 2>/dev/null || true
```

Record the actual output, with private details removed. If a command is unavailable, record **not installed** rather than treating it as a failure of the whole iSH environment.

Do not run a package upgrade or install Node/Python packages until the OS release, architecture, package availability, storage and user approval are understood. Do not add untrusted repositories or download unofficial binaries.

## 4. Workspace and Git verification

After confirming Git is available and the user has chosen an approved authentication method, use a dedicated workspace. Prefer a read-only checkout/fetch workflow until a separate write procedure is approved.

Example workspace commands:

```sh
mkdir -p "$HOME/seta-work"
cd "$HOME/seta-work"
git clone https://github.com/setaintelteam/Agence-by-SETA.git
cd Agence-by-SETA
git status --short --branch
git remote -v
git fetch origin
git branch --list
git log -1 --oneline
```

The public repository URL is suitable for a public read-only clone. Do not embed a token in a URL, shell history, script, or screenshot. If authentication is required for private/write operations, use an approved credential flow and keep the credential outside the repository and transcripts.

Check out the existing research branch only after confirming the remote branch exists:

```sh
git switch --track origin/research/human-canine-vitalistics-ark-online-001
git status --short --branch
git rev-parse HEAD
```

If the branch is already present locally, inspect it before switching. Do not create a replacement branch, push, open another pull request, merge, or write to `main`.

## 5. Runtime decision

Repository requirement: Node.js >=20.

- If `node --version` reports a supported version and the platform can execute it reliably, record the exact version and continue only after confirming package compatibility.
- If Node is absent or below the declared engine, do not bypass the engine requirement or substitute an unverified binary.
- If npm is unavailable, record it.
- If no lockfile is committed, do not claim a lockfile-reproducible install. Inspect repository metadata and follow the package manager policy before installing dependencies.
- Python availability does not replace the Node requirement for the existing ARK test suite.

A compatible hosted CI runner is the fallback for Node tests. The existing `.github/workflows/ark-online-tests.yml` uses Node 22 and runs the ARK tests when relevant source/test/workflow paths change; documentation-only commits do not match those path filters. A manual workflow dispatch may be considered by the repository owner, but no dispatch is performed by this guide.

## 6. Local read-only smoke checks

Once the repository is checked out, the following checks do not modify tracked files:

```sh
git status --short --branch
git rev-parse HEAD
test -f package.json && echo "package manifest present"
test -d src/ark-online && echo "ARK source directory present"
test -d tests/ark-online && echo "ARK tests directory present"
test -d tests/ish && echo "ISH tests directory present"
```

Do not run `npm install`, `npm ci`, tests, or scripts until the runtime and dependency conditions have been reviewed. Test execution belongs in the exact-head verification record.

## 7. Backup and recovery principles

Until a restore drill has been performed, mark backup/restore **NOT VERIFIED**.

- Keep the original checkout untouched when testing a new setup.
- Preserve a copy of user-authored notes outside the repository.
- Do not include credentials or private records in repository backups.
- Before any future write workflow, record branch, exact SHA, clean/dirty status and remote.
- A successful archive creation is not proof of a successful restore; restore into a separate directory and compare file inventory and hashes.
- Do not delete the original working directory until the restored copy has been verified.

## 8. Evidence capture sheet

Complete only with observed device output.

| Field | Observation |
|---|---|
| Verification date/time (UTC) | Not recorded |
| iPad model / iPadOS version | Not recorded |
| iSH app version | Not recorded |
| iSH OS release / architecture | Not recorded |
| Available storage | Not recorded |
| Git available / version | Not recorded |
| Python available / version | Not recorded |
| Node available / version | Not recorded |
| npm available / version | Not recorded |
| Repository clone successful | Not verified |
| Research branch checkout successful | Not verified |
| Exact checked-out SHA | Not recorded |
| Clean working tree | Not verified |
| Backup/restore drill | Not verified |
| Limitations / errors | Not recorded |

## 9. Acceptance gates

| Gate | Pass condition |
|---|---|
| IPAD-01 App readiness | iSH opens; app and OS versions recorded |
| IPAD-02 Shell discovery | OS, architecture, storage and available tools recorded |
| IPAD-03 Git access | Public repository clone and remote fetch succeed |
| IPAD-04 Branch integrity | Existing research branch checked out; exact SHA recorded; no new branch created |
| IPAD-05 Runtime decision | Node >=20 availability established or CI fallback selected |
| IPAD-06 Workspace integrity | Git status clean and no credentials or private records in tracked files |
| IPAD-07 Recovery | Separate restore drill succeeds and integrity comparison is recorded |

No gate is complete until its evidence is recorded. The current status of all device-dependent gates is **NOT VERIFIED**.

## 10. Safety and change controls

- This document does not authorize source changes, package installation, branch pushes, deployment or external actions.
- No main writes, no merge, no PR #15/#16 edits, no duplicate PR, no Make operations and no new spending.
- Do not commit device identifiers, private IP addresses, credentials, personal health information or real human/canine records.
- Keep synthetic test fixtures clearly labelled.
- Do not claim iSH compatibility, app completion, successful tests or recovery readiness without direct evidence.

## 11. Next decision

After the read-only discovery output is available, decide whether iSH can serve as the primary shell workspace, a documentation-only companion, or both. Choose dependencies only after this evidence is reviewed. The Node test suite remains assigned to a supported Node 22 CI runner unless the iPad environment independently demonstrates compatibility.
