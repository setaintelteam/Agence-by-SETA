# Sprint 041 — Unified ATLAS + Console Integration Qualification

**Tracking:** [Issue #107](https://github.com/setaintelteam/Agence-by-SETA/issues/107)  
**Candidate branch:** `sprint-041/unified-atlas-console-integration`  
**Shared integration ancestor:** `c730af576e47c74515441a7ca6bd218a4b5945ec`  
**Budget:** $0 new spend. No new paid infrastructure or runtime dependency.

## Mission

Produce one isolated, reviewable beta integration candidate containing both Sprint 040 ATLAS workstreams:

1. Opt-in local project persistence and revision history (PR #103).
2. Read-only repository metadata explorer (PR #104).

The individual PRs have passing checks, but the two branches are divergent siblings. This sprint must not describe their separate green checks as evidence that the combined product works.

## Baseline and branch topology

| Workstream | Branch | Recorded final head | PR |
|---|---|---|---|
| Local persistence + revision history | `sprint-040/atlas-opt-in-persistence-revisions` | `c6a542008e7fc99f64a51d775bbedb7bf70fb6c5` | #103 |
| Repository explorer | `sprint-040/atlas-repository-explorer` | `6d1e895cef24e829bb5b4b0689a407e43bc06a44` | #104 |
| Shared ancestor | — | `c730af576e47c74515441a7ca6bd218a4b5945ec` | — |

Both branches descend from the same ancestor but have independent changes. The integration candidate starts from that common ancestor; neither source branch is modified by this sprint.

## Known overlap and reconciliation register

The initial comparison identifies these shared paths requiring line-level review:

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

Do not resolve an overlap by blindly taking either branch's file. Preserve both independently tested behaviors, retain existing API/error semantics, and record each decision in the integration ledger. Inspect full file contents and tests before editing.

## Work packages

### WP-01 — Baseline and provenance
- Freeze source PR heads and shared ancestor in the execution log.
- Confirm PR state, mergeability and exact-head workflow evidence.
- Record the changed-file overlap matrix and identify any path not safe to combine automatically.

### WP-02 — Server and gateway reconciliation
- Combine the repository snapshot GET route with project history GET route.
- Preserve strict query allowlists and loopback-only gateway behavior.
- Verify route matching, malformed path handling, encoded project identifiers and invalid query rejection.
- Keep repository metadata inert; never fetch snapshot URLs or paths.

### WP-03 — Browser and workspace reconciliation
- Preserve project catalogue, revision history and repository explorer read models.
- Reconcile API client methods and response contract validators without widening privileges.
- Preserve accessible loading, empty, stale-snapshot, truncation and error states.
- Branch metadata selection remains local display selection, not live branch fetch.

### WP-04 — Persistence and safety
- Keep local file persistence explicitly opt-in via `ATLAS_PROJECT_STORE_PATH`.
- Keep default registry ephemeral in-memory.
- Retain fail-closed invalid-snapshot behavior and expected-revision conflict semantics.
- Continue reporting `durable: false` and `production_ready: false`.
- Do not claim SF-001, multi-process safety, encryption, backup/restore, authentication or tenant isolation.

### WP-05 — Combined qualification
- Run focused ATLAS tests and repository snapshot tests.
- Run Console API, gateway and browser workspace tests.
- Run the complete repository suite on Node.js 20 and 22.
- Run the repository's schema/package validation commands.
- Record workflow URLs and exact candidate SHA only after completion.
- Any source change after a passing run requires a new exact-head run.

### WP-06 — Human acceptance
- Record iPad Safari portrait and landscape behavior.
- Check touch target sizing, scroll containment, keyboard navigation, visible focus and VoiceOver labels/announcements.
- Treat this as a separate manual acceptance gate; CI cannot certify it.

## Acceptance criteria

- [ ] One exact candidate commit contains both feature sets.
- [ ] Every overlapping file has a documented reconciliation decision.
- [ ] Console exposes both read-only routes without broadening the gateway.
- [ ] Browser contracts validate both response types.
- [ ] Project persistence remains opt-in and explicitly non-production.
- [ ] Repository explorer clearly discloses imported snapshot provenance, unknown capture time and truncation.
- [ ] Node.js 20 and 22 focused and full repository suites pass on the exact candidate SHA.
- [ ] Manual iPad/Safari accessibility acceptance is recorded.
- [ ] Candidate is reviewed as a whole before any merge decision.

## Explicit exclusions

No merge to `main`, production deployment, release, tag, history rewrite, live GitHub provider integration, credential storage, repository write, clone/build/deploy, task dispatch, external agent execution, or new paid infrastructure. No changes to the source PR branches. No assertion of production readiness.

**Sprint posture:** isolated branch, TEST_ONLY/local qualification, $0 new spend. Any 40-hour estimate is a planning ceiling, not elapsed work.


## Expanded Sprint 041 scope — four-workstream integration

The source inventory now includes two chained feature lines:
- Repository explorer PR #104 followed by complete index and safe preview PR #105.
- Persistence/revision PR #103 followed by snapshot integrity and recovery PR #108.

The integration target is therefore the full #104 → #105 chain plus the full #103 → #108 chain. PR #105 is based on PR #104; PR #108 is based on PR #103. Their exact heads, feature boundaries, test evidence and known limitations are recorded in [the Sprint 041 reconciliation register](SPRINT-041-RECONCILIATION-REGISTER.md).

The original eleven overlapping paths remain the first semantic review set. Additional integration review must cover the file-preview endpoint, repository snapshot expansion, local backup/restore module, persistence store behavior, tests, documentation and workflow path filters.

**Updated acceptance:** one combined candidate must retain all five read-only ATLAS GET surfaces (project list, project detail, history, repository snapshot and exact-allowlist file preview), local opt-in persistence, revision conflict checks, backup/restore integrity validation, and the explicit security/maturity boundaries. No individual source PR's CI is evidence for this combined candidate.
