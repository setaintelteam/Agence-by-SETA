# SETA OS Device Software Specification 001

**Status:** Proposed; hardware target and platform foundation not selected
**Product family:** iSeta / SETA-developed devices

## 1. Objective

Define the installable, bootable software platform for devices developed by SETA. SETA OS is distinct from the iSeta application that runs on iOS/iPadOS and from the Agence by GPT product.

## 2. Device classes to evaluate

| Class | Initial software target | Key dependencies |
|---|---|---|
| Handheld / phone-like device | SETA OS mobile image | SoC support, modem, radio certifications, power, camera, sensors |
| Tablet / slate | SETA OS tablet image | Touch/display, stylus, keyboard, accessibility |
| Desktop / workstation | SETA OS desktop image | CPU/GPU drivers, storage, peripherals, secure boot |
| Embedded / specialized device | Purpose-built image | Exact board support package and constrained update/recovery |

These are planning categories, not a commitment that all classes will launch together.

## 3. Platform selection record required

Before development, compare Linux-based and AOSP-based foundations against:
- target SoC and vendor BSP availability;
- bootloader and secure-boot support;
- modem, Wi-Fi, Bluetooth, camera, audio, display, and GPU drivers;
- patch cadence and upstream maintenance;
- application compatibility requirements;
- license obligations and third-party notices;
- device certification and regulatory needs;
- build reproducibility, update/recovery, and long-term support cost.

No platform choice is made by this specification.

## 4. Logical system layers

1. Hardware abstraction and board support.
2. Bootloader, verified boot, and recovery environment.
3. Kernel and core runtime.
4. Device services: power, connectivity, storage, audio, display, camera, input.
5. Identity, permissions, key storage, and update agent.
6. SETA Intelligence service and model/provider adapters.
7. Swift SETA Arithmetic runtime/library.
8. Fluidic GUI shell, accessibility services, and application framework.
9. Store client, package manager, and signed update mechanism.
10. User applications and developer APIs.

## 5. Release and update design

- Every release has a unique version, build identifier, target hardware list, and signed manifest.
- Verify package and metadata signatures before installation.
- Support staged rollout, pause, rollback, and emergency revocation.
- Maintain a tested recovery image and documented recovery procedure.
- Separate security updates from feature releases where feasible.
- Publish support dates and end-of-life policy.
- Never silently downgrade security protections.

## 6. Device security baseline

- Hardware-backed key storage where available.
- Verified boot and signed system partitions.
- Per-app sandboxing and least-privilege permissions.
- Secure inter-process communication.
- Encrypted user data and documented key recovery/deletion behavior.
- Security logging with privacy limits.
- Vulnerability intake and coordinated disclosure process.
- Reproducible release artifacts and software bill of materials.
- Independent penetration testing before general availability.

## 7. Developer and application compatibility

Define versioned SDK/API levels, app lifecycle, permissions, storage access, networking, notifications, accessibility, background execution, and package format. Compatibility claims require a tested device/OS/app matrix.

## 8. SETA-specific services

### Swift SETA Arithmetic
A native library with exact semantics, documented numeric types, conversion rules, and tests. Hardware acceleration is an optional future research path, not a launch dependency.

### TRINE and TRIKA
Integrate through stable language and policy APIs. Keep language runtime and policy enforcement versioned, auditable, and independently testable.

### SETA Intelligence
Support local deterministic functions and optional remote model providers. Expose clear network/offline state, consent, data controls, and tool permissions.

### Fluidic GUI
Provide system-level navigation and reusable controls while preserving accessibility, responsiveness, battery limits, and platform conventions.

### Store
Install only signed packages from trusted sources; validate compatibility, permissions, publisher identity, and update channels.

## 9. Engineering milestones

- M0: target user stories, hardware requirements, platform comparison.
- M1: select reference development board and platform foundation.
- M2: bootable development image and reproducible build.
- M3: device input/display/network/power bring-up.
- M4: security, identity, update, and recovery baseline.
- M5: Fluidic GUI shell and Swift Arithmetic integration.
- M6: SETA Intelligence and Store client prototypes.
- M7: pilot hardware validation and external security review.
- M8: release candidate, support policy, and manufacturing readiness.

## 10. Explicit exclusions

This document does not establish that SETA has selected hardware, a kernel, a chipset, drivers, manufacturing partners, certifications, a production boot image, or a secure update service. It does not claim compatibility with every PC, phone, or tablet.
