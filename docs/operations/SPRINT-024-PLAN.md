# Sprint 024 — Touch-First Fluidic Workspace XXXXXL Plan

**Branch:** `sprint/024-touch-fluidic-workspace`  
**Base:** `sprint/023-fluidic-panel-engine`  
**Budget:** No new spending, runtime dependencies, paid services or hosting.

## Mission

Connect the Sprint 023 deterministic panel engine to the Agence web prototype and deliver a usable local interaction surface for touch, pointer and keyboard users. This is the first visible workspace interaction layer; it remains a browser-only prototype.

## Workstreams

1. **Workspace route:** show a dedicated Fluidic Workspace canvas when the matching navigation item or route is selected; keep the Command Center intact.
2. **Pointer and touch:** drag floating panels by their headers and resize them from a dedicated corner handle using Pointer Events and coordinate scaling.
3. **Keyboard operation:** focusable panel headers support arrow-key movement; Shift+Arrow uses a larger step. Visible buttons provide directional movement and resizing without dragging.
4. **Docking:** expose floating, left, right, top, bottom and center states. Docked panels require an explicit return-to-floating transition before geometry controls become active.
5. **Visibility:** panels can be hidden and restored through an external hidden-panel control tray.
6. **Responsive presentation:** maintain a usable minimum canvas width with horizontal scrolling on narrow screens; retain touch targets, focus indicators and reduced-motion support.
7. **Verification:** add static regression tests for pointer, keyboard, responsive and local-only boundaries; run the web, panel-engine and workspace suites in GitHub Actions.

## Interaction contract

- Panel identity and geometry remain owned by `createPanelEngine`; the UI does not duplicate layout state.
- Pointer deltas are translated from rendered canvas coordinates into the engine's 1200 × 760 logical workspace.
- Floating panels can be moved/resized. Docked panels use their declared dock presentation and expose an explicit undock action.
- Keyboard arrow keys move the focused floating panel by 24 logical units; Shift+Arrow moves by 80.
- Button controls move by 32 units and resize by 36 units.
- Hidden panels remain recoverable from the hidden-panel tray.
- Layout state is in memory only and is reset on page reload.

## Safety and maturity boundary

No API requests, account persistence, remote synchronization, agent task dispatch, shell execution, plugins, WebGL/WebGPU rendering or ATLAS data connection are introduced. ATLAS preview content remains illustrative. Pointer and keyboard behavior is covered by source-level regression checks; real-device browser, screen-reader, touch ergonomics and performance validation still require manual testing.

## Acceptance criteria

- [x] New branch isolated from `main` and Sprint 023.
- [x] Fluidic Workspace route and dedicated canvas.
- [x] Pointer drag and resize handlers wired to the panel engine.
- [x] Keyboard movement and button alternatives.
- [x] Dock/undock and hide/restore controls.
- [x] Narrow viewport scrolling and reduced-motion styling.
- [x] Dedicated automated source regression tests.
- [ ] Final GitHub Actions run completes successfully against the final branch head.
- [ ] Manual validation on iPad Safari, Android, desktop browsers and assistive technology.

## Next milestone

Sprint 025 should add a workspace layout preset library and explicit export/import of versioned snapshots as user-controlled files. Persistent account sync must wait for an authenticated storage contract and explicit consent.
