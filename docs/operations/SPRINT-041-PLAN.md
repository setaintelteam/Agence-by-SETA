# Sprint 041 — ATLAS Complete Repository Index & Safe File Preview

## Objective
Replace Sprint 040's bounded sample with a complete imported branch/tree index and provide a tightly bounded preview capability for explicitly indexed text files.

## Source capture
- Repository: `setaintelteam/Agence-by-SETA`.
- Source commit: `2d41a424be2de0ee1c49ce6c7a151c5dd2c2628a`.
- Verified root tree SHA: `21f67e154b46928b75a44487c1eac7b84b6b7023`.
- Branch listing retrieved in two pages (100 + 27): 127 branch records.
- Recursive tree response: 516 entries; source response marked `truncated=false`.
- Five text previews imported at the same source commit: README.md, package.json, docs/README.md, src/atlas/catalog.mjs, web/api-client.mjs.
- Each preview is capped at 12,000 UTF-8 bytes; longer source content is marked truncated. Capture timestamp was not supplied and remains null.

## Deliverables
1. Upgrade the imported snapshot contract to v1.1.0 with all 127 branches and 516 tree entries.
2. Add complete inventory validation, including exactly one default branch, unique branch names, unique safe tree paths, source-complete counts and preview-to-tree SHA consistency.
3. Add `GET /v1/atlas/file-preview?path=<exact-path>`; only five explicitly indexed text files are eligible.
4. Reject missing, duplicate, unknown or additional query parameters; return 404 for any non-catalogued path.
5. Add browser API client validation and bounded preview rendering.
6. Add branch pagination (10 per page), tree pagination (20 per page), and repository-path search.
7. Add server, gateway, client and contract regression tests.
8. Document provenance, data boundaries and future refresh requirements.

## Security and capability boundaries
- The application uses a checked-in imported snapshot. The connected GitHub integration was used during authoring to fetch the source metadata and selected text.
- No GitHub token or provider SDK is added to the app. There is no live GitHub API connection in Agence.
- The preview route is an exact-path allowlist over static checked-in text, not an arbitrary file reader.
- No binary previews, arbitrary path reads, branch-specific tree fetches, clone, repository writes, build, deployment, external execution or durable storage.
- Preview responses are capped at 12,000 UTF-8 bytes. The full tree index is metadata only.
- $0 new spend; no merge or deployment.

## Acceptance criteria
- [ ] Snapshot contract v1.1.0 validates all 127 branch records and all 516 tree entries.
- [ ] Source completeness and provenance are explicit.
- [ ] Branch and tree pagination controls are keyboard-accessible and display page counts.
- [ ] Search filters the entire imported tree, not just the current page.
- [ ] Exactly five indexed text previews are available and individually bounded.
- [ ] Unknown paths, duplicate path parameters and extra query parameters are rejected.
- [ ] Node 20 and 22 focused tests and full repository suite pass on the exact final commit.
- [ ] Manual iPad/Safari layout, keyboard and VoiceOver review remains a separate pre-merge task.

## Follow-on
A future live refresh workflow must be designed separately with least-privilege GitHub Actions permissions, authenticated server-side fetching, branch/tree pagination, source freshness, cache invalidation, audit records and human review. This sprint does not implement that provider connection.
