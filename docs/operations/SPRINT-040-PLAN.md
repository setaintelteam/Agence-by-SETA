# Sprint 040 — ATLAS Repository Explorer

## Objective
Extend the ATLAS project catalogue into a responsive, read-only repository explorer with explicit provenance and strict separation between imported metadata and live provider operations.

## Scope
1. Add a versioned repository snapshot module containing repository identity, commit/tree SHAs, a bounded branch sample and a bounded recursive tree sample.
2. Record snapshot provenance, unknown capture time, partial-list flags and the observed entry counts.
3. Expose the snapshot through `GET /v1/atlas/repository-snapshot` with no query parameters and no mutation routes.
4. Validate repository identity, SHA formats, unique branch names, safe relative paths, tree item types, counts and disabled capabilities in the browser contract.
5. Add a same-origin GET-only API client method and gateway allowlist.
6. Extend ATLAS UI with project-to-repository references, branch metadata selection, path filtering, snapshot identity and truncation disclosures.
7. Add server, gateway, contract and client regression tests.
8. Document refresh/import boundaries and future provider-adapter requirements.

## Snapshot provenance
The initial snapshot was read through the connected GitHub integration from `setaintelteam/Agence-by-SETA`, anchored to commit `2d41a424be2de0ee1c49ce6c7a151c5dd2c2628a`. The repository tree response reported 516 entries and was not truncated at source. The checked-in UI fixture intentionally includes only a bounded subset. The branch listing request returned 100 records; the UI fixture includes a small named subset. The verified root tree SHA is `21f67e154b46928b75a44487c1eac7b84b6b7023`. The source did not provide a trustworthy capture timestamp, so `captured_at` is null rather than fabricated.

## Safety boundaries
- $0 new spend; preserve the existing repository architecture.
- Application route is a checked-in imported snapshot, not a live GitHub API connection.
- No GitHub token, credential, secret or provider SDK is added to browser code.
- No file-content endpoint, clone, write, build, deploy or external execution.
- Branch selection changes displayed metadata only; it does not fetch a different branch tree.
- Snapshot entries and project references are descriptive metadata, not authorization or proof of runtime maturity.
- Draft PR only; do not merge, deploy or release in this sprint.

## Acceptance criteria
- [ ] Snapshot module and endpoint are versioned and deterministic.
- [ ] Provenance, unknown timestamp and partial-snapshot status are visible.
- [ ] Contract rejects unsafe paths, malformed SHAs, duplicates and enabled mutation capabilities.
- [ ] Browser client and loopback gateway expose only the new GET route.
- [ ] ATLAS view supports project filtering, branch metadata selection and path filtering.
- [ ] Node 20 and 22 focused tests and full repository suite pass on the exact final commit.
- [ ] Manual iPad/Safari visual, keyboard and VoiceOver review is recorded separately before merge.

## Next stage
A separate, explicitly authorized provider-adapter design can evaluate a server-side GitHub integration with least-privilege permissions, secret handling, rate limits, pagination, cache invalidation and audit controls. It must not be implied by this imported snapshot.
