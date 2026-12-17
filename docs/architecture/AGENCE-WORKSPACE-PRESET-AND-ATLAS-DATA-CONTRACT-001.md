# Agence Workspace Preset & ATLAS Data Contract 001

**Status:** L2 contract baseline; Sprint 025 adds a local browser implementation of the workspace preset subset.

## Workspace preset envelope

- Format identifier: `agence.workspace-preset`
- Schema version: integer `1`
- Panel engine schema: `1.0.0`
- Required panel identifiers: `activity-flow`, `context-inspector`, `atlas-preview`
- Canvas bounds: 1200 × 760 logical units for this prototype version.
- Supported dock states: `float`, `left`, `right`, `top`, `bottom`, `center`.
- Supported visibility states: `visible`, `hidden`.
- Maximum preset name: 48 characters.
- Maximum import size: 128 KiB.
- Maximum saved presets: 20 per browser local-storage namespace.

The importer validates format, version, panel allowlist, complete panel set, unique IDs, numeric geometry, dock and visibility enums, title lengths, and file size before the panel engine receives a snapshot. Unknown panels, duplicate identifiers, incomplete snapshots, and out-of-bounds geometry are rejected. Import does not execute code or follow URLs.

## Local storage and portability

Presets are stored under `agence.workspace-presets.v1` in browser local storage. Storage is local to the browser profile/device and may be cleared by browser settings. JSON export/import is the explicit transfer mechanism between devices. This release has no account identity, cloud backup, remote synchronization, or cross-device automatic merge.

## ATLAS visualization boundary

The ATLAS preview is currently illustrative. A future ATLAS panel adapter should accept read-only, versioned data records with:
- a declared dataset identifier and schema version;
- units and coordinate/reference frame where relevant;
- provenance/source label and observation timestamp;
- explicit uncertainty/quality metadata where available;
- bounded arrays and numeric ranges;
- a display-only capability declaration.

The panel must not infer that a dataset is authoritative, execute imported content, mutate source records, or claim GPU/hardware execution. Any future live data source requires a separately reviewed connector, authorization model, provenance policy, and validation suite.

## Maturity

- Preset parser/store: L3 source; Sprint 025 automated tests provide L4 evidence only after CI passes on the final sprint head.
- Browser UI: L3 source; device usability and accessibility remain pending.
- ATLAS data adapter: L2 contract only; live data integration is not implemented.
