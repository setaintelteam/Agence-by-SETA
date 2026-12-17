# ATLAS + Console Integration 001

**Status:** integration design and qualification contract  
**Related:** Sprint 040 PR #103 (local persistence/revision history), PR #104 (repository explorer), Sprint 041 issue #107.

## Purpose

Define the safe combined behavior when the ATLAS project catalogue, local project persistence, project revision history and repository metadata snapshot are presented in one Agence Console workspace.

## Component boundaries

### Project catalogue and revision history

- The project catalogue remains a bounded project metadata read model.
- Project persistence is enabled only when `ATLAS_PROJECT_STORE_PATH` is explicitly configured.
- Without that variable, the registry remains process-local memory.
- Project updates require an expected revision and are available only to trusted in-process development code in this maturity stage.
- Project history remains read-only over the Console HTTP interface.
- Local file storage is single-process/single-writer and does not establish SF-001 or production durability.

### Repository explorer

- Repository metadata is a checked-in imported snapshot.
- The snapshot is bounded and can be stale.
- Unknown capture time remains unknown; partial branch/tree samples must remain visibly truncated.
- Branch selection is metadata-only and does not retrieve another branch.
- Repository URLs and paths are inert display fields.
- No live GitHub API, token, file-content read, clone, repository write, build or deployment capability is introduced.

## Combined Console API surface

The integration candidate must preserve separate read-only route contracts:

- `GET /v1/atlas/projects`
- `GET /v1/atlas/projects/{project_id}`
- `GET /v1/atlas/projects/{project_id}/history`
- `GET /v1/atlas/repository-snapshot`

Each route must retain bounded response shape, strict query validation and stable error behavior. The gateway must not become a generic proxy or permit arbitrary URL/path access.

## Browser composition

The ATLAS workspace may relate projects to repository metadata through declared identifiers, but it must not imply that the repository is live or that a project record grants repository permissions.

The UI must distinguish:
- current in-memory/local project state;
- revision history snapshots;
- imported repository snapshot identity and capture provenance;
- truncated samples and unavailable data;
- operational health from production readiness.

A storage label such as `local-file` must not be rendered as `durable` or `production-ready`.

## Integration invariants

1. No source branch is force-updated to assemble the candidate.
2. Every shared file is reviewed semantically, not only for textual conflicts.
3. Existing project list/detail/history behavior is retained.
4. Repository snapshot remains GET-only and does not gain provider access.
5. Local persistence remains opt-in and fails closed on invalid configured state.
6. Project update revision conflicts remain deterministic.
7. Browser clients validate server responses before rendering.
8. Tests cover route composition, gateway allowlists, error cases, API contracts and UI states.

## Qualification gates

- Exact candidate SHA and branch provenance are recorded.
- Node.js 20 and 22 run focused tests and the complete repository test suite.
- ATLAS schema/domain/persistence/revision/repository-snapshot validators pass.
- Cross-platform filesystem limitations remain disclosed.
- iPad/Safari touch, keyboard and VoiceOver review is manually recorded.
- A passing branch candidate is not a production release and does not authorize a merge to `main`.

**Maturity boundary:** this integration joins local/test capabilities into a single review candidate; it does not create hosted multi-tenant persistence, a live GitHub integration, SF-001, or a production beta.
