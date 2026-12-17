# Sprint 041 — ATLAS source reconciliation register

**Tracking issue:** [#107](https://github.com/setaintelteam/Agence-by-SETA/issues/107)  
**Integration candidate:** [PR #109](https://github.com/setaintelteam/Agence-by-SETA/pull/109)  
**Status:** source inventory refreshed; combined implementation not yet assembled.

## Source branch topology

Sprint 041 now has two feature chains, not merely two sibling PRs:

| Chain | PR | Branch | Recorded head | Parent |
|---|---:|---|---|---|
| Repository explorer | #104 | `sprint-040/atlas-repository-explorer` | `6d1e895cef24e829bb5b4b0689a407e43bc06a44` | Sprint 039 catalogue/workspace |
| Complete index + safe preview | #105 | `sprint-041/atlas-complete-index-preview` | `5000644b619190848ffe4aaf820473aa81b1d598` | PR #104 head |
| Opt-in persistence + revision history | #103 | `sprint-040/atlas-opt-in-persistence-revisions` | `c6a542008e7fc99f64a51d775bbedb7bf70fb6c5` | Sprint 039 persistence foundation |
| Snapshot integrity + recovery | #108 | `sprint-041/atlas-snapshot-integrity-recovery` | `c16e67d927c62b38b26589c71049acbdf0645b7e` | PR #103 head |

PR #105 extends the repository-explorer chain; PR #108 extends the persistence chain. Their passing checks qualify their own source heads only. The integration candidate must include both complete chains, not only PR #103 and #104.

## Current source inventory

### Repository index and preview chain (#104 → #105)
- Imported repository inventory: 127 branch records and 516 tree entries, tied to source commit `2d41a424be2de0ee1c49ce6c7a151c5dd2c2628a`.
- Preview endpoint: `GET /v1/atlas/file-preview?path=<exact-path>`.
- Preview allowlist: `README.md`, `package.json`, `docs/README.md`, `src/atlas/catalog.mjs`, `web/api-client.mjs`.
- Preview cap: 12,000 UTF-8 bytes; truncation must remain explicit.
- No live GitHub API in the Agence app, credentials, arbitrary file reader, clone, repository write or deployment.

### Persistence and recovery chain (#103 → #108)
- Local persistence remains explicitly opt-in through `ATLAS_PROJECT_STORE_PATH`; memory remains the default.
- Expected-revision checks and read-only history remain required.
- Backup envelope uses canonical JSON SHA-256 integrity verification before restore.
- Restore must preserve the prior destination on validation/write failure.
- SHA-256 detects mismatch but does not authenticate origin if an attacker can replace both payload and digest.
- Backups are unencrypted; no HMAC/signature, cross-process lock, fsync guarantee, remote backup, SF-001 semantics or production recovery SLA.

## Reconciliation surface

The original 11 overlapping paths remain the first review set:

- `.github/workflows/agence-web-platform.yml`
- `console/README.md`
- `docs/README.md`
- `src/console/server.mjs`
- `src/web/dev-server.mjs`
- `tests/console/server.test.mjs`
- `tests/web-dev-server.test.mjs`
- `tests/web-platform.test.mjs`
- `web/api-client.mjs`
- `web/app.mjs`
- `web/contracts.mjs`

PR #105 additionally changes `src/atlas/repository-snapshot.mjs` and those same server, gateway, browser, contract, test and workflow surfaces. PR #108 additionally changes `src/atlas/file-project-store.mjs`, its tests, persistence/revision architecture docs, runbook and CI filters.

Every overlapping implementation path requires semantic reconciliation. Preserve the full route set:
- `GET /v1/atlas/projects`
- `GET /v1/atlas/projects/{project_id}`
- `GET /v1/atlas/projects/{project_id}/history`
- `GET /v1/atlas/repository-snapshot`
- `GET /v1/atlas/file-preview?path=<exact-path>`

The gateway remains loopback-only and allowlisted. Preview paths are exact allowlist values, not arbitrary filesystem paths or URLs.

## Evidence ledger

| Candidate | Evidence | What it establishes |
|---|---|---|
| PR #103 head `c6a5420…` | Node 20/22 web checks, Task Envelope, Registry/Authorization checks reported passing | Persistence/revision branch only |
| PR #104 head `6d1e895…` | Node 20/22 web checks and Task Envelope reported passing | Repository explorer branch only |
| PR #105 final head `5000644…` | Web checks passed on implementation candidate `763fe69…`; final execution-log-only head requires exact-head revalidation | Complete index/preview implementation; final-head evidence gap remains |
| PR #108 head `c16e67d…` | Node 20/22 push and PR workflows reported passing; 240-test suite per version | Persistence + recovery chain only |
| PR #109 head `2ae422d…` | Node 20/22 bootstrap workflow passed | Planning/bootstrap only; no combined feature source |

## Next execution gates

1. Fetch and freeze the exact source heads again before assembly.
2. Compare the full source files and tests at each chain head against the shared ancestor.
3. Produce a path-by-path decision table: source of truth, retained behavior, merged tests and unresolved risk.
4. Assemble the four source workstreams into one isolated tree without rewriting any source branch.
5. Run focused and full tests on Node 20 and 22 on the exact combined SHA.
6. Run the final-head workflow again after any source or workflow edit.
7. Complete iPad Safari touch, keyboard, VoiceOver and responsive acceptance separately.

No merge, deployment, release, tag, credential addition, live provider connection, external dispatch or new spending is authorized by this register.
