# Sprint 039 — ATLAS Project Catalogue & Integrated Workspace

**Tracking:** [Issue #98](https://github.com/setaintelteam/Agence-by-SETA/issues/98)  
**Branch:** `sprint-039/atlas-project-catalogue-workspace`  
**Budget:** $0 new spend  
**Mode:** Synthetic catalogue, local development and read-only API.

## Mission

Advance ATLAS from a static placeholder to a versioned project catalogue surfaced in the Agence web workspace, while making repository-operation maturity explicit.

## Work packages

1. Define the ATLAS catalogue v1.0.0 in a checked-in source module with stable IDs, descriptions, maturity, status, repository metadata and capability flags.
2. Expose the catalogue through `GET /v1/atlas/projects`; reject unsupported query parameters.
3. Add a browser-side contract guard and same-origin GET client method.
4. Integrate ATLAS into the web app with catalogue version/coverage summary, search and repository-reference details.
5. Add server, client-contract and gateway tests.
6. Update API docs, execution log, documentation index and Node 20/22 CI branch/path coverage.

## Acceptance criteria

- Catalogue response identifies version 1.0.0, synthetic source and `live_repository_connection: false`.
- Every project has a unique stable ID and explicit repository metadata.
- All repository API, clone, build, deploy and external-execution flags are false.
- Gateway exposes only the read-only catalogue route; unsupported query parameters fail closed.
- Browser contract rejects unsafe capability claims and duplicate/malformed entries.
- ATLAS view supports search and discloses that repository metadata is not a live connection.
- Node 20/22 focused web tests and full repository suite pass on the exact PR head.

## Boundaries

No GitHub API connection, repository mutation, clone, build, deployment, external execution, authentication claim, durable SF-001 claim, merge or release. Manual iPad/Safari review remains a human gate.
