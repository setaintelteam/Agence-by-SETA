# SETA iSH + Book-OS Checkpoint Closeout 001

**Date:** 2026-12-30  
**Branch:** `research/human-canine-vitalistics-ark-online-001`  
**Scope:** Documentation, inventories, mappings, and test contracts only  
**Change boundary:** No `main` writes, no merge, no edits to PR #15 or #16, no Make operations, no new spending.

## Purpose

Establish a single evidence-based checkpoint register for the iSH iPad development environment, Intelligent Systems Hub (ISH), ARK Online / Book-OS, and their shared SETA research foundations. This register distinguishes repository artifacts from device validation, working runtime behavior, hosted services, and production readiness.

## Baseline verified before this document

- The target research branch existed at commit `d14c9df2f8aa70fc33b7240b264fe6fed870ff1a`.
- PR #17 was open, draft, and unmerged at inspection.
- `docs/architecture/ARK-ONLINE-001.md` describes ARK Online as an L2 architecture specification and explicitly does not claim a hosted service, persistent database, public API, authentication service, or production deployment.
- `src/ark-online/command-engine.mjs` contains a local command parser and deterministic arithmetic functions.
- `src/ark-online/book-index.mjs` contains an in-memory read-oriented book index; PUSH returns a draft descriptor and does not persist.
- `src/ark-online/markdown-retrieval.mjs` contains bounded local Markdown retrieval with path validation.
- `books/README.md` records A01–A04 as draft work and A05–A10 as planned/specification-stage work.
- `tests/ish/ish.test.mjs` contains contract tests for artifact schemas, module registry constraints, prohibited capabilities, and default-deny authorization policy.
- The package manifest declares Node.js >=20 and an `npm test` command. The existence of test files is not evidence that the current branch head passed CI.
- No iPad filesystem or installed iSH app was inspected in this repository check.

## Checkpoint register

Status vocabulary:
- **PRESENT** — repository artifact was located.
- **PARTIAL** — a foundation exists, but acceptance conditions are incomplete.
- **NOT VERIFIED** — requires a device, clean-checkout, or hosted-run observation.
- **BLOCKED** — a dependency or required implementation is absent.
- **PLANNED** — not yet implemented.

| ID | Area | Checkpoint | Status | Acceptance evidence |
|---|---|---|---|---|
| IOSH-001 | iSH | iSH installed and opens on target iPad | NOT VERIFIED | User-device confirmation and version note |
| IOSH-002 | iSH | Shell workspace and directory map | NOT VERIFIED | Reproducible setup transcript and tree |
| IOSH-003 | iSH | Git access to target branch | NOT VERIFIED | Clone/fetch/status transcript from iSH |
| IOSH-004 | iSH | Python and Node tool availability | NOT VERIFIED | Version outputs; do not assume package compatibility |
| IOSH-005 | iSH | Dependency install/reproducibility | BLOCKED | Compatible install procedure, pinned dependencies, clean reinstall evidence |
| IOSH-006 | iSH | Offline docs and local test entrypoints | PARTIAL | Checked-in docs/scripts plus offline execution evidence |
| IOSH-007 | iSH | Backup and restore | PLANNED | Backup manifest, restore drill, integrity comparison |
| ISH-001 | ISH | Architecture and product boundaries | PRESENT | ISH architecture and delivery-plan documents |
| ISH-002 | ISH | Module registry | PRESENT | `specs/ish/module-registry-1.0.0.json` |
| ISH-003 | ISH | Artifact schema and synthetic fixture | PRESENT | Schema and example fixture |
| ISH-004 | ISH | Default-deny authorization contract | PRESENT | Authorization policy and tests |
| ISH-005 | ISH | Test suite authored | PRESENT | `tests/ish/ish.test.mjs`; execution still requires CI evidence |
| ISH-006 | ISH | Actual ISH runtime and navigation | BLOCKED | No `src/ish` runtime was found in inspected tree |
| ISH-007 | ISH | Overview, Integrity, Artifact modules | PLANNED | Implemented modules and UI tests |
| ISH-008 | ISH | Authenticated server-side authorization | PLANNED | Threat model, server policy enforcement, negative tests |
| ISH-009 | ISH | Persistent audit history | PLANNED | Append-only event store and integrity/recovery tests |
| BOK-001 | Book-OS | ARK architecture and maturity statement | PRESENT | `docs/architecture/ARK-ONLINE-001.md` |
| BOK-002 | Book-OS | Local command parser and arithmetic | PARTIAL | `src/ark-online/command-engine.mjs` plus focused tests |
| BOK-003 | Book-OS | In-memory book index | PARTIAL | `src/ark-online/book-index.mjs`; no persistence |
| BOK-004 | Book-OS | Bounded Markdown retrieval | PARTIAL | `src/ark-online/markdown-retrieval.mjs`; runtime tests required |
| BOK-005 | Book-OS | Book catalogue and volume drafts | PARTIAL | `books/README.md`; A01–A04 draft/review gates remain |
| BOK-006 | Book-OS | Reader UI and keyboard navigation | PLANNED | Accessible local reader with iPad acceptance test |
| BOK-007 | Book-OS | Persistent storage and version history | PLANNED | Storage adapter, migrations, append-only revision tests |
| BOK-008 | Book-OS | Search indexing and source citations | PARTIAL | In-memory find exists; durable index and citation checks remain |
| BOK-009 | Book-OS | Export/import package | PLANNED | Deterministic round-trip tests and integrity manifest |
| BOK-010 | Book-OS | Offline/online sync and conflict resolution | PLANNED | Offline queue, conflict fixtures, no-silent-overwrite tests |
| BOK-011 | Book-OS | Identity, roles, privacy and audit | PLANNED | Security review and enforced access tests |
| INT-001 | Integration | iSH launches local Book-OS workflows | NOT VERIFIED | End-to-end iPad shell-to-reader test |
| INT-002 | Integration | TRINE/TRIKA arithmetic compatibility | PARTIAL | Explicit adapters, canonical vectors and compatibility tests |
| INT-003 | Integration | Vitalistics book separation and evidence provenance | PARTIAL | Human/canine scopes, source grade and privacy tests |
| INT-004 | Integration | FVC-001 hardware claims remain maturity-labelled | PRESENT | Architecture documents distinguish proposal/simulation from physical prototype |
| REL-001 | Release | Exact-head CI for all changed scopes | NOT VERIFIED | Successful workflow run for exact commit SHA |
| REL-002 | Release | Clean checkout and reproducible dependency install | NOT VERIFIED | Fresh runner transcript with pinned dependencies |
| REL-003 | Release | Backup/restore and regression acceptance | PLANNED | Successful restore drill and regression suite |

## Required work sequence

### Phase A — iPad/iSH environment verification
1. Confirm iSH app and version on the user's iPad.
2. Record shell, architecture and package-manager limitations before choosing dependencies.
3. Verify Git access to the existing research branch without writing to `main`.
4. Record available Python/Node versions; do not assume native Node 20+ support in iSH.
5. Choose a supported execution split: iSH for portable shell/Python/documentation workflows; a compatible external or hosted CI runner for Node tests when iSH cannot supply Node 20+.
6. Produce a reproducible setup and backup/restore guide only after observed commands succeed.

### Phase B — Book-OS local foundation
1. Run existing ARK command, index, and retrieval tests in a clean checkout.
2. Add missing negative tests for traversal, symlinks, byte/line limits, malformed commands, unit mismatch, duplicate book IDs and unknown references.
3. Complete reader/catalogue navigation as a local, read-only experience.
4. Preserve PUSH as draft-only until authentication, authorization, persistence and audit are independently implemented.
5. Build export/import only with deterministic content hashes and round-trip tests.

### Phase C — ISH foundation
1. Keep the first modules limited to Overview, Integrity and Artifacts.
2. Implement a minimal read-only local shell before adding remote integrations.
3. Enforce authorization on the server or trusted host, never only in client UI.
4. Add audit records and negative security tests before enabling writes.
5. Keep prohibited game-cheat, bypass, stealth-injection or unauthorized access capabilities excluded.

### Phase D — Integration and release
1. Integrate only through versioned contracts.
2. Keep human and canine data scopes separate.
3. Label synthetic, inferred, source-backed, experimentally measured and clinically validated evidence distinctly.
4. Run focused and full suites on a clean checkout.
5. Record exact tested SHA, workflow URL, runtime versions, command, test counts and failures.
6. Do not call a checkpoint complete on the basis of authored documentation alone.

## Immediate acceptance commands

Run these only in an environment that satisfies the repository's declared Node.js engine and dependency requirements:

```sh
node --version
npm --version
npm install --ignore-scripts --no-audit --no-fund
node --test tests/ark-online/*.test.mjs
node --test tests/ish/ish.test.mjs
npm test
```

If the iSH environment cannot provide a supported Node.js runtime, record that as an environment limitation and run the Node test suite in the repository's supported CI environment. Do not report an unexecuted command as passed.

## Change and safety controls

- Documentation, inventories, mappings and test contracts only for this checkpoint.
- Existing research branch only.
- No main-branch writes, no merge, no PR #15/#16 edits.
- PR #17 remains draft unless the owner separately requests a status change.
- No Make operations, paid services, hosting, hardware purchases or new spending.
- No real health, canine, patient, genetic or other personal records in fixtures.
- Synthetic fixtures must be labelled synthetic.
- No biological efficacy, clinical, longevity or hardware performance claims without appropriate independent evidence.

## Closeout rule

A checkpoint may be marked **COMPLETE** only when its acceptance evidence is attached or linked and the exact revision tested is recorded. Until then, retain PARTIAL, NOT VERIFIED, BLOCKED or PLANNED as appropriate.
