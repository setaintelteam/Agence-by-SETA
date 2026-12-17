# Agence by SETA — Fluidic GUI Interaction Contract 001

**Version:** 0.1.0  
**Status:** Proposed contract (L2)  
**Date:** 2026-12-16

## 1. Purpose

Define predictable, accessible, state-driven interactions for the Agence web workspace. “Fluidic” means the workspace adapts its presentation and exposes relevant controls as context changes; it does not mean panels move unpredictably or an AI model directly controls the browser.

## 2. Workspace model

A Workspace contains workspace_id, schema_version, revision, layout_profile, ordered panel descriptors, selected object reference, active route, user preferences, saved_at and source (local, synchronized or default).

A Panel contains panel_id, panel_type, title, semantic description, order and bounded dimensions, collapsed/expanded state, data source reference and freshness, allowed interactions, focus restoration key and version.

Persist layout and non-sensitive preferences by default. Do not persist credentials, private prompts, personal records or privileged capability grants in workspace JSON.

## 3. State machines

Workspace lifecycle: loading → ready, empty, offline or error.

Panel lifecycle: loading → ready, stale, empty, unavailable or error.

Action lifecycle: proposed → awaiting_confirmation → submitted → accepted → running → succeeded, failed, cancelled or needs_attention.

Not every action uses every state. The server task lifecycle remains authoritative and must not be redefined here.

## 4. Fluidic layout behavior

- Support add, remove, reorder, resize, collapse, pin and restore where permitted.
- Provide explicit layout-edit mode on touch devices to avoid accidental drags.
- Use visible drag handles; do not require drag-only operation.
- Provide move-to menus and keyboard alternatives.
- Snap to a documented grid and clamp dimensions to viewport limits.
- Prevent overlap from obscuring primary controls or focus.
- Preserve reading order independent of visual position.
- Restore focus after panel movement or close.
- Offer undo for reversible layout changes.
- Save locally first; synchronization is a separate capability.
- If layout migration fails, recover to a safe default without deleting the prior saved copy.

## 5. Context and intent proposal

A context snapshot may include active workspace, route, selected object IDs, declared object types, panel state and explicit user intent. It must not include unrelated browser history, keystrokes, clipboard contents, microphone/camera streams or inferred sensitive traits.

An intent proposal includes proposal_id, context_revision, plain-language interpretation, affected objects, ordered steps, action identifiers, required capabilities, expected outcome, risk/reversibility, uncertainty, confirmation mode, expiry and cancellation behavior.

Reject stale proposals when context_revision no longer matches. Re-resolve authorization on the server at execution time. Model-generated proposals are untrusted and must pass schema validation and policy checks.

## 6. Confirmation policy

No confirmation: local navigation, opening a read-only panel, changing a local layout preference.

Explicit confirmation: creating external resources, sending messages, publishing, deleting, changing permissions, account/security changes, financial actions, live task execution or sharing data externally.

For high-impact actions show the target, exact operation, scope, irreversible effects and account/workspace identity. Confirmation must be a deliberate user action, not inferred from conversational agreement alone.

## 7. Accessibility

- All actions keyboard reachable and operable.
- Focus visible, logical and restored after layout changes.
- Semantic HTML and accessible names for panels, tabs, dialogs and status.
- Announce asynchronous state changes without flooding live regions.
- Respect prefers-reduced-motion and provide an in-app motion setting.
- Support zoom, text resizing, high contrast and color-independent status.
- Provide non-gesture alternatives for drag, pinch and spatial actions.
- Avoid focus traps except in modal dialogs; provide clear escape behavior.

## 8. Error and recovery states

Every data panel defines loading, empty, stale, offline, permission-denied, unavailable, error and retry behavior as applicable. Errors must not expose stack traces, tokens or secrets.

Queued actions must be visible and bounded. Do not automatically queue or replay approvals, permission changes, deletion, external publication, financial operations or live execution. Conflicts require review, not silent last-write-wins.

## 9. Security boundaries

The GUI can hide or disable controls for usability but cannot authorize operations. The server validates identity, capability, scope, input, idempotency and current object revision. Imported workspace files and deep links are untrusted. Never execute arbitrary code embedded in panel metadata.

## 10. Acceptance tests

- Keyboard-only create, move, resize, collapse, restore and close.
- Touch layout-edit mode and non-drag alternatives.
- Focus remains predictable after panel reflow.
- Reduced-motion mode removes nonessential motion.
- Stale intent proposal is rejected after context changes.
- Unauthorized action is rejected server-side even if client UI is manipulated.
- Offline layout editing does not enqueue privileged actions.
- Malformed workspace import fails safely and preserves prior workspace.
