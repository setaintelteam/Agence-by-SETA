# Sprint 042 — ATLAS Secure Snapshot Refresh & Repository Intelligence

## Objective
Add deterministic intelligence for comparing complete, imported ATLAS repository snapshots and recording a minimal audit summary. Establish the safe operator-initiated refresh architecture without introducing an unreviewed live GitHub integration.

## Starting point
- Parent: Sprint 041 branch `sprint-041/atlas-complete-index-preview`.
- Parent PR: #105, open and draft at sprint start.
- Parent head: `5000644b619190848ffe4aaf820473aa81b1d598`.
- Sprint issue: #111.
- New branch: `sprint-042/atlas-secure-snapshot-intelligence`.

## Deliverables
1. Deterministic comparison of branch inventories and tree inventories.
2. Completeness checks: count parity, source truncation flags, unique identities and exactly one default branch.
3. Provenance checks for repository identity and full commit/tree SHA shape.
4. Sorted added, removed, changed and unchanged paths/branches.
5. Explicit-time, allowlisted, bounded audit summary; never infer capture time or copy credentials/raw payloads.
6. Tests for unchanged, changed, added, removed, malformed, incomplete, duplicate and cross-repository snapshots.
7. Operator refresh architecture and operational failure/recovery guidance.

## Security decision
This sprint does not add a GitHub token, app-side live provider connection, browser secret, workflow dispatch UI, automatic refresh, repository write permission, or enabled GitHub Actions workflow. A later refresh implementation must be separately reviewed for token source, exact permissions, pagination, rate limits, source commit consistency, atomic publication, concurrency, audit retention and operator approval. The current connector-assisted authoring workflow is not an application runtime capability.

## Acceptance
- [x] Comparison rejects incomplete or truncated snapshots before emitting a diff.
- [x] Comparison is deterministic and output ordering is stable.
- [x] Audit timestamps are caller-supplied UTC values; no invented freshness.
- [x] Audit schema is bounded and excludes credentials and arbitrary source payloads.
- [x] Regression tests cover both normal and adversarial cases.
- [x] Existing test suite and CI qualify the exact final head — workflow #49962342847, exact SHA `a6676cd168e4926bcb44321c07af0e4a46ed1181`, Node.js 20 and 22 passed focused web and full repository tests.
- [ ] No merge, deployment or new spend.
- [ ] Manual iPad/Safari, keyboard and VoiceOver review remains outstanding.
