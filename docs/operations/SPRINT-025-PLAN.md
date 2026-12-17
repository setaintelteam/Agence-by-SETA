# Sprint 025 — Fluidic Layout Presets & Exchange XXXXXL Plan

**Branch:** `sprint/025-fluidic-layout-presets`  
**Base commit:** `d6b7ba04513103e1867c65a8c18a060f872fa9c1` (Sprint 024 final head)  
**Budget:** No new spending, paid services, hosting, or runtime dependencies.

## Mission
Turn the touch-first Fluidic Workspace into a configurable local workspace. Users can save named arrangements, restore them, and move layouts between browsers/devices through explicit JSON export/import. Establish a read-only, data-only contract for future ATLAS visualization panels.

## Workstreams
1. **Versioned preset contract:** define `agence.workspace-preset` schema version 1, stable panel identifiers, bounded geometry, known dock/visibility states, and a complete panel-set requirement.
2. **Local preset library:** store up to 20 named presets in browser local storage. Replacing a same-name preset is deterministic. Storage is per browser/device and is not account sync.
3. **Export and import:** export a user-selected preset as JSON; import through a file picker. Enforce a 128 KB limit, schema/version checks, fixed panel allowlist, duplicate rejection, geometry bounds, and safe error reporting. Imported data is data only; never execute it.
4. **Restore and recovery:** apply a validated preset through the existing panel engine; preserve a starter layout reset; keep current in-memory arrangement until an import is fully validated.
5. **ATLAS panel contract:** document a future read-only data payload boundary; current ATLAS preview remains illustrative and does not claim a live data or GPU connection.
6. **Accessibility and responsive validation:** labels, keyboard-accessible controls, focus restoration, and automated checks for export/import/preset behavior.
7. **Documentation and CI:** update operations records, docs index, package scripts, and branch workflow.

## Safety boundaries
- No network requests, account identity, remote sync, agent dispatch, plugin execution, shell execution, or backend storage.
- Local storage can be cleared by the browser or user; exported files are user-controlled backups.
- Import validation is strict and uses an allowlist; imported JSON cannot introduce panel types, code, URLs, or commands.
- ATLAS payloads are read-only illustrative contracts only. No live scientific data or hardware rendering is claimed.

## Acceptance criteria
- [x] Versioned preset parser/serializer and local store with tests.
- [x] Save, select, restore, delete, export and import controls in the workspace.
- [x] Reset-to-starter recovery path.
- [x] ATLAS read-only data contract documented.
- [x] Validation wired into package scripts and branch CI.
- [x] GitHub Actions passed against implementation head; final docs-only commit receives a final run.
- [ ] Manual iPad Safari and desktop-browser testing recorded separately.
