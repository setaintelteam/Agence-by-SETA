# Sprint 023 — Fluidic Panel Engine XXXXXL Plan

**Branch:** `sprint/023-fluidic-panel-engine`  
**Base:** `sprint/022-fluidic-web-experience`  
**Mode:** Documentation-first, dependency-free, local-only  
**Budget:** No new spending; no paid services or infrastructure.

## Mission

Establish the deterministic client-side layout foundation for Agence by SETA's Fluidic Workspace. Give every panel a stable identity and explicit geometry/state transitions so future workspace interactions can be tested before any remote persistence, agent control, or ATLAS rendering is connected.

## Workstreams

1. **Panel registry:** stable lowercase IDs, bounded workspace dimensions, title metadata, defensive reads and duplicate rejection.
2. **Geometry transitions:** bounded move/resize for floating panels; explicit dock/undock transitions; minimum sizes.
3. **Workspace state:** visible/hidden state, deterministic z-order, versioned snapshots and controlled restore.
4. **Safety boundary:** pure in-memory module; no DOM mutation, network, localStorage, task dispatch, shell, plugin, or agent authority.
5. **Verification:** Node test coverage for geometry bounds, invalid inputs, identity, dock restrictions, visibility, z-order, snapshot round trips and defensive copies.
6. **Documentation:** API behavior, limits, next integration boundary and accurate maturity claims.

## API contract

The module exports `createPanelEngine({ width, height, panels })`. The returned engine exposes `register`, `move`, `resize`, `dock`, `setVisibility`, `bringToFront`, `get`, `snapshot`, and `restore`.

Panel IDs are stable slugs. Floating geometry is clamped to the workspace bounds; docked panels reject direct move/resize until explicitly undocked. Snapshots are versioned as `1.0.0` and contain deterministic ID-sorted panel records. The engine is in-memory only; callers must not interpret snapshots as durable storage or proof of authorization.

## Acceptance criteria

- [x] No new runtime dependency or paid infrastructure.
- [x] Stable IDs, duplicate detection and defensive state copies.
- [x] Bounded move/resize with minimum dimensions.
- [x] Dock, undock, visibility and z-order transitions.
- [x] Versioned snapshot and restore contract.
- [x] Tests cover valid and invalid transitions.
- [ ] Execute the full repository validation suite in GitHub Actions.
- [ ] Visual drag/resize handles and pointer/touch interaction remain a later integration milestone.
- [ ] iPad Safari, Android, macOS, Windows, Linux, screen-reader and performance testing remain outstanding.

## Explicit non-goals

No hosted application, production persistence, remote workspace sync, real agent orchestration, live task dispatch, WebGL/WebGPU scene, native app wrapper, app-store upload, or permission grant is created by this sprint. ATLAS remains a future consumer of the panel framework, not an active rendering integration.

## Next milestone

Sprint 024 can integrate pointer/touch accessible panel controls into the web shell, with keyboard alternatives and automated interaction tests. Any saved layout must remain local demo state until an authenticated, user-approved persistence contract exists.
