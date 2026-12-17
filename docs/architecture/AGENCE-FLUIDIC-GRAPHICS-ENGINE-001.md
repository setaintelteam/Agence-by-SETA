# Agence by SETA — Fluidic Graphics Engine 001

**Version:** 0.1.0  
**Status:** Proposed architecture (L2)  
**Date:** 2026-12-16

## 1. Purpose

Define a high-quality, efficient and accessible visual system for Agence. The target aesthetic is a hybrid of enterprise clarity and spatial computing: deep neutral surfaces, restrained luminous accents, clear typography, layered panels, meaningful motion and optional scientific 2D/3D views.

Visual polish must improve comprehension, not obscure controls or reduce performance.

## 2. Progressive rendering strategy

1. Semantic HTML and CSS provide the complete essential interface.
2. SVG and Canvas 2D provide diagrams, charts, lightweight effects and broad fallback.
3. WebGL2 is an optional acceleration path for supported visualizations.
4. WebGPU is an optional enhancement after feature detection and validation.
5. A 3D library such as Three.js may be evaluated for ATLAS scenes; it is not mandatory until a measured prototype justifies it.

Never require WebGPU for navigation, forms, task review, authorization, documentation or essential workflows. Feature detection is capability-based, not OS-name based.

## 3. Design tokens

Define semantic tokens rather than hardcoded colors: surface/base, elevated and overlay; text/primary, secondary and muted; border/subtle and strong; accent/primary and secondary; status/success, warning, danger and info; focus/ring and selection/highlight.

Provide light and dark themes, contrast-checked states, density modes and high-contrast support. Luminous cyan/blue is an accent, not the sole status indicator. Typography, spacing, radius, elevation, z-index, motion duration and easing are tokenized.

## 4. Motion principles

- Motion communicates cause, hierarchy and continuity.
- Prefer transform/opacity animation; avoid expensive layout animation.
- Respect reduced-motion settings at OS and application levels.
- Stop offscreen animation and pause when the tab is hidden.
- Use bounded particle counts and deterministic fallbacks.
- Avoid continuous decorative animation in dense workspaces.
- Never animate critical status in a way that delays comprehension.

## 5. Visualization catalogue

- Command: status, workload, event timelines and task graphs.
- Knowledge: provenance paths, dependency graphs and document relations.
- Arithmetic: number lines, balanced-ternary representations and computation traces.
- ATLAS: 2D/3D scientific models and clearly labeled simulations.
- Agent: agent/task states, dependencies and event flow; do not imply autonomous activity without live evidence.
- Fluidic fields: abstract data-field views only when backed by defined data and explanatory legends.

Every visualization has a textual equivalent, legend, units, source/provenance, empty state and accessibility alternative where applicable.

## 6. Performance and fallback

Establish budgets after baseline profiling: initial route bundle, lazy-loaded visualization chunks, GPU memory, CPU time, active animation loops, frame-time p50/p95 on reference devices, scene object/particle limits, network transfer, cache size and battery impact.

Fallback order: WebGPU → WebGL2 → Canvas/SVG → static semantic view. Renderer failure must not break the application shell. Provide a diagnostics view for renderer selection and failure reason without exposing sensitive system data.

## 7. Device adaptation

- Phones: single-column, compact panels and direct manipulation.
- Tablets: multi-column layouts, split views and touch-friendly resizing.
- Desktop: dense workspaces, keyboard shortcuts, pointer precision and resizable browser panels.
- Low-power/low-memory: reduce effects, resolution, particle count and background activity.
- Orientation and external-display changes: reflow without losing state.

## 8. Security and privacy

Treat visualization input as data, never executable code. Sanitize labels and imported content. Avoid arbitrary HTML or shader source from untrusted inputs. Do not send private content to third-party rendering or analytics services. Pin graphics libraries and review licenses, advisories and transitive dependencies before adoption.

## 9. Acceptance criteria

- Essential workflows work with GPU rendering disabled.
- Reduced-motion and high-contrast modes are tested.
- 2D/3D visualizations have accessible textual alternatives.
- GPU/context loss returns to a functional fallback.
- Performance is measured on a declared device/browser matrix.
- No unbounded loops, particles, listeners or memory growth.
- Dependency and license review is recorded before adding a renderer.
- Visual states do not misrepresent mock, simulated or offline data as live.
