# iSeta Platform Architecture 001

**Status:** Proposed product architecture; no device OS, iOS app, or Store implementation is claimed.
**Owner:** Agence by SETA / SETA
**Related products:** SETA Intelligence, Swift SETA Arithmetic, TRINE, TRIKA, Fluidic GUI, Store, SETA OS

## 1. Product definition

iSeta is the user-facing device and software experience for a connected SETA ecosystem. It combines a coherent interface, personal intelligence, arithmetic services, discovery, communications, and a curated software marketplace.

The reference poster is a visual direction, not proof that the depicted features, security properties, hardware, or operating system already exist.

## 2. Product layers

| Layer | Responsibility | Delivery target |
|---|---|---|
| iSeta Experience | Home, search, assistant, connections, life tools, controls | iOS/iPadOS app and SETA device shell |
| SETA Intelligence | Assistant orchestration, retrieval, tools, model/provider routing | Shared service with offline-capable local functions |
| Swift SETA Arithmetic | Typed arithmetic APIs, exact numeric operations, balanced-ternary experiments | Swift package/library and portable reference implementation |
| TRINE | Balanced-ternary language and expression model | Versioned language specification, parser/runtime roadmap |
| TRIKA | Threefold policy/contract model | Versioned contract and policy interfaces |
| Fluidic GUI | Motion, layout, visual components, accessibility, adaptive interaction | SwiftUI-first design system with portable design tokens |
| SETA OS | Device software platform and system services | Separate operating-system edition for SETA-developed hardware |
| Store | App catalogue, distribution, updates, signing and review | Store service plus device-side client |
| Connectivity | IntraMesh/ExtraMesh concepts, networking and sync | Staged network services; security review required |

## 3. Product editions and platform boundary

### iSeta for iOS/iPadOS
A native application distributed under Apple's platform rules. It can provide the iSeta interface, SETA Intelligence client, arithmetic tools, account experiences, and Store discovery where permitted. It cannot replace Apple's boot chain, kernel, system UI, or become the underlying iOS operating system on ordinary iPhones/iPads.

### SETA OS for SETA devices
A separate software platform intended for hardware designed or approved by SETA. It requires a defined boot chain, supported hardware bill of materials, kernel/platform choice, device drivers, system services, update mechanism, recovery path, and security lifecycle.

### iSeta Desktop / companion software
A software edition for supported computers and development devices. It may share interface concepts and services, but must use platform-specific packaging, permissions, and hardware integration. Do not imply a universal binary or compatibility until tested.

## 4. SETA OS architecture options

Evaluate before selecting a foundation:
- Linux-based platform with a controlled system image and custom shell.
- Android Open Source Project-based platform where mobile application compatibility is a priority.
- Another licensed or open platform only after license, driver, security, and maintenance review.

Decision criteria: hardware support, boot integrity, updateability, security patch availability, application compatibility, power management, accessibility, maintainability, licensing, and total cost. A custom kernel is not a default requirement and should not be attempted without a clear technical advantage and sustained maintenance capacity.

## 5. Intelligence architecture

SETA Intelligence should be a replaceable orchestration layer rather than a hard dependency on one model vendor. Define:
- Provider/model adapters and explicit capability declarations.
- On-device/local functions versus remote service functions.
- User consent and permission scopes for tools, sensors, contacts, files, and network access.
- Data minimization, retention, export, deletion, and audit events.
- Offline fallback behavior and clear unavailable states.
- Safety controls for high-impact actions and external transactions.

No claim of autonomous intelligence, guaranteed privacy, end-to-end encryption, or unbreakable security is accepted without design evidence and independent testing.

## 6. Arithmetic integration

Swift SETA Arithmetic is a native library/API layer. Initial deliverables:
- Exact integer and rational operations where defined.
- Explicit overflow, rounding, precision, and error semantics.
- Balanced-ternary representation as a separate, testable numeric domain.
- Conversion boundaries between binary hardware/storage representations and SETA numeric types.
- Canonical test vectors and property-based tests.
- TRINE integration only through a versioned language/runtime contract.

Balanced ternary is a representation and computational model to specify and validate; it does not automatically make a device faster or eliminate conventional processor hardware.

## 7. Fluidic GUI system

Specify a reusable component system:
- Design tokens for color, typography, spacing, shape, motion, and depth.
- Responsive layouts for phone, tablet, desktop, and SETA devices.
- Reduced-motion, contrast, text scaling, keyboard, screen-reader, and switch-control support.
- Motion budgets and battery/performance constraints.
- State, navigation, error, offline, loading, and permission patterns.
- Localization and content scaling.

## 8. Store service boundaries

Store is the official SETA software catalogue and distribution service. It needs:
- Publisher/developer identity and account management.
- App metadata, categories, screenshots, version history, and compatibility declarations.
- Package signing and signature verification.
- Review, malware scanning, vulnerability handling, and takedown workflow.
- Staged rollout, rollback, revocation, and security update channels.
- Permissions manifest and privacy disclosures.
- Purchase/subscription records only after legal, tax, payment, refund, and consumer-support review.
- Developer terms, IP/licensing rules, and support policy.

For iOS, app distribution and payments must follow Apple's applicable rules and entitlements. SETA Store cannot be assumed to replace Apple's App Store on iOS. On SETA OS devices, Store can become the native distribution channel after platform security is established.

## 9. Identity and account model

Separate device-local profiles, SETA accounts, publisher accounts, and enterprise administrator identities. Define recovery, multi-factor authentication, session revocation, device enrollment, family/managed-device controls if needed, and account deletion. Never place credentials or signing keys in a client app or public repository.

## 10. Non-functional requirements

- Secure boot and signed updates on SETA OS hardware.
- Supported-device and security-patch lifecycle policy.
- Encryption at rest and in transit with documented key management.
- Least-privilege permissions and transparent indicators.
- Crash reporting with consent and data minimization.
- Accessibility and localization acceptance criteria.
- Performance, thermal, memory, battery, and network budgets.
- Reproducible builds and software bill of materials for releases.

## 11. Delivery phases

1. Product requirements, terminology, threat model, and platform decision record.
2. Swift Arithmetic package prototype and canonical tests.
3. Fluidic GUI design system and clickable/native UI prototype.
4. iOS/iPadOS companion application vertical slice.
5. SETA OS hardware target selection and bootable development image.
6. Device services, update/recovery, identity, and security hardening.
7. Store catalogue and signed package/update pipeline.
8. Pilot devices, compatibility matrix, security review, and release gates.

## 12. Acceptance gates

A feature is accepted only with a versioned specification, implementation evidence, tests on named targets, security/privacy review where applicable, documented limitations, and owner approval. Label all work as proposed, specified, prototyped, implemented, tested, or released.
