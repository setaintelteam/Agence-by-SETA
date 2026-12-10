# SREEK OS-001 — Virtual Desktop and Session Architecture

**Status:** Draft architecture baseline (L1-L2).
**Purpose:** Specify a managed virtual desktop experience without claiming that physical hardware or a production operating system has been provisioned.

## 1. System boundary

SREEK OS is currently a proposed virtual desktop/session environment. A desktop profile, session record, or Make scenario is not proof of a running remote computer. The system must distinguish a simulated session from a connected desktop runtime and from a physical host.

## 2. Logical components

- **Session Gateway:** receives authenticated session requests and validates the requested profile.
- **Identity and policy:** checks member identity, device/session permissions, and approval requirements.
- **Session Controller:** creates, observes, pauses, resumes, and closes session state.
- **Virtual Resource Manager:** tracks logical CPU, memory, storage, network, and display budgets without asserting physical allocation.
- **Desktop Runtime Adapter:** future boundary to an explicitly provisioned desktop host or supported remote-desktop service.
- **Input Gateway:** normalizes keyboard, touch, trackpad, pointer, and accessibility events.
- **Display Gateway:** transports or simulates desktop frames and reports resolution, frame rate, and latency evidence.
- **Audit Ledger:** records session lifecycle, resource requests, authorization decisions, and adapter outcomes.

## 3. Session lifecycle

Requested → Validated → Allocated (logical) → Starting → Ready → Active → Paused/Closing → Closed/Failed.

Every transition must have a timestamp, actor/system, reason, and evidence reference. A test session must be visibly labelled TEST and isolated from production identities and data.

## 4. iPad-first interaction requirements

- Support touch, external keyboard, mouse, and trackpad input paths.
- Keep essential session controls reachable on a tablet display.
- Provide clear connection state, input focus, and session identity.
- Distinguish local-device controls from remote-session controls.
- Preserve accessible text sizing and non-gesture alternatives.

## 5. Security requirements

- Authenticate every session request.
- Bind sessions to a principal, device/session identifier, and expiry.
- Isolate session storage and credentials.
- Never put secrets in Make payloads, logs, or Git.
- Enforce idle timeout, explicit close, revocation, and audit retention.
- Do not expose an unauthenticated desktop gateway.

## 6. Runtime and resource claims

The initial implementation may simulate session state and resource accounting. Physical CPU/GPU/memory, persistent disk, network reachability, remote display, and interactive latency must be independently verified through a real adapter before being claimed.

No VPS, physical host, GPU, or paid desktop service is selected or provisioned by this specification.

## 7. Initial implementation sequence

1. Define session request and response schemas.
2. Implement test-only session lifecycle state transitions.
3. Add policy and audit events.
4. Build an iPad-friendly session status/control view.
5. Add a runtime adapter only after its host, security model, and cost are approved.
6. Run end-to-end connectivity, isolation, latency, and recovery tests.

## 8. Open decisions

- Desktop runtime/provider and licensing.
- Remote display protocol and transport.
- Identity issuer and device binding.
- Resource quota model and cost controls.
- Session persistence and recovery.
- Whether the initial product is a simulator, a thin client, or both.

This specification does not claim a production desktop runtime.
