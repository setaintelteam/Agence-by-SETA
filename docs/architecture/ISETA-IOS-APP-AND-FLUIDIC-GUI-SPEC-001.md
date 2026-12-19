# iSeta iOS App and Fluidic GUI Specification 001

**Status:** Proposed application specification
**Targets:** iPhone and iPad; macOS compatibility is a separate evaluation

## 1. Platform position

iSeta for iOS/iPadOS is an application distributed through permitted Apple channels. It does not replace iOS, install a new kernel, control the boot process, or provide unrestricted system-level privileges.

## 2. Core navigation inspired by the reference concept

- Home / Today.
- SETA Intelligence assistant.
- GLEAM search and discovery.
- SAIL browser entry point or approved web experience.
- Connections and people.
- Life / personal organization.
- Control / privacy and device settings.
- Store catalogue and owned apps, subject to iOS distribution rules.

The reference visual is an inspiration; labels, feature scope, and visual assets require product and accessibility review.

## 3. Initial release slice

1. Welcome, account sign-in, and privacy explanation.
2. Home dashboard with configurable cards.
3. SETA Intelligence chat interface using a provider adapter.
4. Swift SETA Arithmetic demonstration and test-vector viewer.
5. GLEAM search entry point.
6. Connections/contact integration only with explicit permission.
7. Settings, privacy controls, and account session management.
8. Store catalogue prototype showing app details and availability; no unsupported installation behavior.

## 4. Native implementation direction

Evaluate Swift and SwiftUI as the primary iOS implementation. Keep core arithmetic logic in a separately tested Swift package. Keep network services behind typed API clients and provider adapters. Avoid embedding server secrets in the app. Use platform-secure credential storage and system permission prompts.

## 5. Fluidic GUI design system

Define design tokens and components for:
- luminous/gradient surfaces without sacrificing text contrast;
- layered panels and fluid transitions;
- adaptive layout for compact and regular widths;
- keyboard, pointer, touch, VoiceOver, Dynamic Type, and reduced-motion support;
- loading, offline, error, empty, and permission states;
- light/dark appearance and user-controlled motion intensity.

The interface must remain legible and usable without animation or decorative effects.

## 6. Privacy and security

- Request only permissions needed for a feature at the moment it is used.
- Explain data flows before sending personal content to remote services.
- Provide clear account, history, export, and deletion controls.
- Use TLS and server-side authorization.
- Keep API keys, signing keys, and privileged credentials off-device.
- Do not claim end-to-end encryption unless the complete protocol, key handling, and threat model support that claim.

## 7. App Store readiness

Prepare privacy disclosures, age rating, content moderation, account deletion, support contact, intellectual-property review, accessibility checks, export compliance, and platform-policy review. Distribution, in-app purchases, external links, and alternative marketplace availability are subject to Apple's current rules and regional entitlements.

## 8. Test matrix

- Supported iPhone and iPad screen sizes.
- Current and minimum supported iOS/iPadOS versions (to be selected).
- VoiceOver, Dynamic Type, reduced motion, keyboard, and contrast.
- Poor connectivity, offline mode, timeout, retry, and provider outage.
- Authentication expiry, logout, revoked sessions, and deleted accounts.
- Arithmetic correctness against canonical test vectors.
- Data minimization and permission denial.
- Store catalogue compatibility and unavailable states.

## 9. Acceptance criteria

A release candidate requires passing automated tests, device testing on named models/OS versions, privacy review, accessibility review, security review, App Store compliance review, and owner approval. No release date is committed here.
