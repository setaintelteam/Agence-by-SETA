# Agence by SETA — Fluidic Intelligence 300X Architecture 001

**Document ID:** AGENCE-FLUIDIC-INTELLIGENCE-300X-ARCHITECTURE-001  
**Version:** 0.1.0  
**Status:** Proposed architecture (L2 target; not implemented by this document)  
**Date:** 2026-12-16

## 1. Mission

Evolve Agence by SETA into a coherent, responsive, context-aware web workspace across iPadOS, iOS, macOS, Windows, Linux, Android and modern browsers. Preserve the existing repository's service, task, authorization, provenance, arithmetic, Console and cross-platform contracts.

“300X” is a program name and ambition, not a measured performance claim. Improvements require a recorded baseline and reproducible tests.

## 2. Constraints and non-goals

- Do not replace existing Node.js services or task-envelope lifecycle.
- Do not create a parallel product or duplicate the Client Domain/API Contract.
- Do not claim a hosted Console UI, live agent orchestration, remote storage, GPU execution or platform release until implemented and verified.
- No new paid services, subscriptions, hosted compute or developer accounts in this sprint.
- No credentials, tokens, private keys, personal data or signing material in source control.
- No production deployment, live task dispatch, destructive action or public store submission.
- The GUI is an orchestration and visualization surface; server-side authorization remains authoritative.

## 3. Product principles

1. One product with adaptive presentations: shared domain contracts and design language; layout adapts to viewport and input.
2. State-driven intelligence: GUI changes derive from explicit application state, user intent, permission state and validated tool results.
3. User agency: proactive suggestions are allowed; consequential actions require review and explicit confirmation.
4. Truthful status: distinguish concept, mock, local implementation, tested integration and production operation.
5. Progressive enhancement: semantic HTML and accessible 2D controls remain usable without WebGPU, WebGL or network.
6. Offline clarity: show cache freshness, queued state, conflicts and unavailable capabilities; never silently replay high-impact operations.
7. Measured performance: record input latency, rendering, startup, memory, battery and network use.
8. Privacy by default: minimize telemetry and cached sensitive content; diagnostics are redacted and opt-in.

## 4. Logical layers

### Experience layer
Responsive web shell, navigation, workspace composition, accessible components, keyboard/trackpad/touch/pen interactions, command palette, notifications and local preferences.

### Fluidic GUI intelligence layer
Context resolver, intent-to-action proposal engine, layout recommendation engine, object/action registry, interaction state machine, workspace persistence adapter and explainability surface. It may propose actions but cannot grant permissions or bypass server policy.

### Visualization layer
Design tokens, 2D charts/diagrams, Canvas, optional WebGL2/WebGPU renderers, 3D scene adapters, animation scheduler and device capability detection.

### Agence application domain
Reuse the existing Client Domain/API Contract, task envelope, task lifecycle, Console API, operation/capability registry, provenance contracts and Book-OS interfaces. Extend through versioned additive changes and architecture decisions.

### Service and platform adapters
Existing Node.js services remain authoritative. Browser storage is untrusted cache only. Native capabilities are progressively enhanced through browser APIs or future platform adapters.

## 5. Core workspaces

- Command Center: overview, recent projects, activity, status and navigation.
- Intelligence Center: assistant conversations, agent proposals, task plans, approvals and evidence.
- Fluidic Workspace: movable/resizable panels, saved layouts, contextual object inspection and connected views.
- ATLAS: scientific and computational visualization; simulation output clearly labeled.
- Development: repositories, build/test status, change review and documentation.
- Knowledge: documents, registries, provenance and search.
- Arithmetic: verified SETA arithmetic and TRINE/TRIKA inspection tools.
- Vitalistics: research and information views subject to separate privacy and safety requirements.
- Settings: sessions, privacy, permissions, accessibility, appearance, device capabilities and offline cache.

Navigation must reflect actual availability and maturity. A placeholder is labeled planned or unavailable.

## 6. GUI intelligence model

Every interactive object declares a stable ID and type, display label, semantic description, allowed read actions, proposed write actions, required capability identifiers, state and revision, provenance, loading/stale/offline/error states, accessible name and keyboard behavior.

The context resolver may use active workspace, selected object, route, explicit user intent, declared capabilities and recent user-approved activity. It must not infer sensitive attributes or inspect unrelated content.

An intent proposal contains interpreted goal, affected objects, proposed steps, expected effects, permissions required, risks, reversibility, uncertainty and confirmation requirement. A proposal is not execution authority.

## 7. Interaction modes

- Touch: tap, long-press, drag, pinch and pan; provide alternatives for essential gestures.
- Pointer/trackpad: hover is supplemental; provide explicit drag handles and precise targets.
- Keyboard: complete navigation, command palette, focus management, shortcuts and cancel.
- Screen reader: semantic landmarks, headings, live-region announcements and meaningful object descriptions.
- Pen: optional annotation and selection; never a dependency.
- Spatial/3D: optional enhancement; essential information remains available in accessible 2D.

## 8. Cross-platform adaptation

Use responsive breakpoints based on viewport and input capabilities, not OS-name assumptions. Support narrow phone, large phone, tablet portrait/landscape, compact desktop and wide desktop. Adapt density, panel arrangement, navigation, target size and keyboard behavior. Test iPad Safari and touch-first Android browsers as well as desktop browsers.

Responsive web, PWA installation, offline caching and native packaging are separate capabilities with separate compatibility tests.

## 9. Security and governance

- Server-side capability checks for every protected operation.
- No privileged API secrets in browser bundles or local storage.
- Treat local storage, IndexedDB, URL parameters, imported files, extensions and cached responses as untrusted.
- Validate service-bound inputs; apply CSRF protection where cookie sessions are used.
- Restrict cross-origin access; define CSP and safe rendering practices.
- Redact prompts, personal content, tokens and secrets from logs.
- Require explicit confirmation for destructive, external, financial, identity, permission or live-execution actions.
- Record authorized consequential decisions with data minimization.
- Provide cancellation and recovery for long-running tasks.

## 10. Performance targets

Targets are hypotheses until measured:
- First meaningful content: target <=2.5 seconds on a representative device/network.
- Common local interactions: target p95 <=100 ms from input to visible response.
- Animation: stable 60 FPS target on supported devices; 120 FPS is opportunistic.
- Establish initial bundle, GPU memory, CPU, cache and battery budgets after profiling.
- No unbounded particles, event queues, caches or animation loops.
- Reduced-motion, low-power, low-memory and unsupported-GPU modes are release requirements.

Record baseline, device/browser/OS, network profile, dataset, measurement tool, median/p95, memory and battery impact. Do not claim 200X or 300X without comparative evidence.

## 11. Delivery stages

1. Audit and architecture decisions.
2. Design tokens and accessible component foundation.
3. Read-only responsive web shell and route structure.
4. Workspace state model and fluid panel prototype.
5. Context/intent proposal contract and mock adapter.
6. Visualization primitives and capability-gated graphics.
7. Integration with existing API contracts.
8. Offline/read-only behavior and synchronization safeguards.
9. Security, accessibility, performance and cross-browser testing.
10. Beta readiness review and controlled release plan.

## 12. Acceptance gates

- Architecture reconciled with existing platform and API contracts.
- No duplicate task lifecycle, identity, authorization or service authority.
- UI actions have documented state transitions and error/empty/offline states.
- Keyboard and screen-reader access for every essential workflow.
- Graphics degrade gracefully without WebGPU/WebGL.
- Permission checks are server-authoritative.
- Performance claims have reproducible measurements.
- Build and tests pass in documented environments.
- Release maturity and known gaps are explicit.

## 13. Related contracts

- [Cross-platform client and distribution architecture](AGENCE-CLIENT-PLATFORM-ARCHITECTURE-001.md)
- [Client Domain and API Contract](AGENCE-CLIENT-DOMAIN-API-CONTRACT-001.md)
- [Agence reference architecture](AGENCE-REFERENCE-ARCHITECTURE-001.md)
- [Identity and authorization trust model](../governance/IDENTITY-AUTHORIZATION-TRUST-MODEL-001.md)
- [Safe execution and maturity gates](../governance/SAFE-EXECUTION-AND-MATURITY.md)
- [Threat Model 001](../governance/THREAT-MODEL-001.md)
