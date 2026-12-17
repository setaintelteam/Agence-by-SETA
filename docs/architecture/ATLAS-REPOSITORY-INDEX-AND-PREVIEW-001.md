# ATLAS Repository Index and Preview Contract 001

## Purpose
Define a complete imported repository metadata index and a narrow text-preview interface for the Agence ATLAS workspace.

## Snapshot v1.1.0
- Repository: `setaintelteam/Agence-by-SETA`.
- Source commit: `2d41a424be2de0ee1c49ce6c7a151c5dd2c2628a`.
- Root tree: `21f67e154b46928b75a44487c1eac7b84b6b7023`.
- Branch inventory: 127 records across two source pages.
- Recursive tree inventory: 516 records, source response complete.
- `captured_at=null` means the source did not supply a capture timestamp; consumers must not infer freshness.

## Inventory semantics
- `observed_count` and `items_included` equal the complete branch list length.
- `total_entries` and `items_included` equal the complete tree list length.
- `truncated=false` is valid only when the source response was not truncated and every returned item is included.
- Each branch has a unique name, full commit SHA and default-branch marker. Exactly one branch is marked default.
- Each tree path is unique, relative, normalized and traversal-free. Each entry has type, mode and full object SHA; blobs may include byte size.

## File preview contract
Endpoint: `GET /v1/atlas/file-preview?path=<exact-path>`

Only these exact paths are currently eligible:
- `README.md`
- `package.json`
- `docs/README.md`
- `src/atlas/catalog.mjs`
- `web/api-client.mjs`

Each preview includes path, blob SHA, source commit, UTF-8 text content type, configured byte limit, returned byte count and truncation flag. The byte limit is 12,000 UTF-8 bytes per preview.

### Request validation
- Exactly one `path` parameter is required.
- Duplicate `path` parameters and any additional parameter are rejected with HTTP 400.
- A path not present in the explicit preview catalogue returns HTTP 404.
- The preview API does not accept refs, branches, file-system paths, URLs, wildcards or arbitrary file names.

## Security posture
- Static imported content only; no arbitrary filesystem or repository reads.
- No provider credential or live GitHub API client in the browser or Console.
- No binary preview, writes, clone, build, deploy or external execution.
- The preview capability does not imply general repository file-content access.
- The application remains a local-development surface and is not production authenticated.

## User interface
- Branches: 10 records per page.
- Tree entries: 20 records per page.
- Search filters all imported tree entries before pagination.
- Preview buttons appear only for allowlisted text files.
- Page controls expose accessible labels and disabled states.

## Refresh requirements
Any future live refresh workflow requires a separately reviewed design for least-privilege token permissions, pagination completeness, rate limits, cache freshness, source commit consistency, auditability and explicit operator initiation.
