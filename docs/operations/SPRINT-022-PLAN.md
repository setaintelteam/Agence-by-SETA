# Sprint 022 — Fluidic Web Experience & Interactive Command Center

**Status:** Active implementation sprint  
**Date:** 2026-12-16  
**Branch:** sprint/022-fluidic-web-experience  
**Base:** sprint/021-fluidic-intelligence-300x  
**Scope:** Working browser prototype; full program remains staged  
**Visual direction:** Hybrid enterprise + spatial computing  
**Budget:** No new paid services or runtime dependencies.

## Mission

Build the first real, runnable Agence browser experience while preserving the existing Console API and service boundaries. The first vertical slice is a responsive Command Center with local-only interactions and synthetic data.

## Workstreams

### S22-A — Web shell and design system
Implement semantic app shell, responsive navigation, hybrid visual identity, theme tokens, reduced-motion support, focus states and tablet/desktop/mobile layouts.

### S22-B — Interactive Command Center
Implement overview metrics, synthetic activity chart with period controls, sample task table, local demo-task creation and clear prototype labels.

### S22-C — Fluidic interaction foundation
Implement command palette, keyboard shortcuts, contextual navigation, responsive mobile drawer, modal lifecycle, focus behavior and browser-local appearance preference.

### S22-D — Safe local development
Add dependency-free Node static server bound to 127.0.0.1, GET/HEAD-only behavior, path traversal checks, CSP and safe response headers. Keep the existing Console API unchanged and separate.

### S22-E — Automated validation
Add structural Node tests and syntax checks. Validate local server behavior without exposing it to a network. Browser/device and screen-reader tests remain manual release gates.

### S22-F — Documentation and integration
Document prototype boundaries, local run instructions, known limitations, acceptance evidence and next sprint backlog. Index new documents in root and docs README.

## Architecture choices

- Use semantic HTML, CSS and native browser JavaScript for the first spike; no framework or runtime dependency added.
- Keep visualizations on SVG/CSS initially; WebGL2/WebGPU remains optional and deferred until a measured use case justifies it.
- Synthetic data only; no API, authentication, live agent or task dispatch connection.
- Browser localStorage is used only for the appearance preference.
- New demo tasks remain in memory for the current page session.
- Local server binds to loopback and does not proxy to Console.
- No production deployment or PWA claim.

## Acceptance criteria

- [x] Prototype has a Node.js 20+ loopback-only run command and no npm install.
- [x] Responsive CSS layouts are defined for phone, tablet and desktop viewport sizes (device validation remains pending).
- [x] Navigation, theme, command palette, chart period controls and demo task modal are implemented.
- [x] Keyboard shortcuts, Escape dismissal and dialog focus wrapping are implemented.
- [x] Reduced-motion and visible focus styles are implemented.
- [x] Synthetic/demo boundary is visible and repeated in documentation.
- [x] Static server rejects unsupported methods and traversal attempts; CI smoke test covers these responses.
- [x] No new runtime dependencies; existing Console service is unchanged.
- [ ] Node tests, syntax checks and existing validation suite pass.
- [ ] Browser/device, accessibility and performance evidence is recorded before maturity upgrade.

## Deferred

- Real identity and API session.
- Live Console/API data integration.
- Agent planning, orchestration and external tool execution.
- Persistent synchronized workspaces and offline queue.
- Drag/resize panel engine.
- WebGL2/WebGPU and 3D scene rendering.
- PWA service worker and install prompts.
- Native iOS, iPadOS, macOS, Windows, Linux and Android packaging.
- Production hosting, store submissions and public release.

## Next sprint direction

Implement the reusable panel/layout engine, object registry, context snapshot and intent proposal interface. Keep proposals read-only and mock-backed until server-side capability authorization and approval contracts are integrated.
