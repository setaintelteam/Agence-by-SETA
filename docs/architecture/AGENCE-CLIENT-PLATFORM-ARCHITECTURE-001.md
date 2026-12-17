# Agence by SETA — Cross-Platform Client and Distribution Architecture 001

**Document ID:** AGENCE-CLIENT-PLATFORM-ARCHITECTURE-001  
**Version:** 1.0.0  
**Status:** Proposed architecture; implementation not established  
**Date:** 2026-12-16

## 1. Mission and scope

Deliver one coherent Agence product across iOS, iPadOS, macOS, Windows, Linux, and Android. Share product contracts, identity, task lifecycle, policy, synchronization, provenance, and release metadata while adapting presentation and system integrations to each operating system.

This is an architecture baseline, not evidence that clients, developer accounts, store listings, signing identities, or release pipelines already exist.

## 2. Product targets

| Target | Core experience | Distribution |
|---|---|---|
| iOS | Secure phone workspace, capture, notifications, task review | App Store; TestFlight prerelease |
| iPadOS | Full workspace, keyboard/trackpad, split view, Console and Atlas | App Store; TestFlight |
| macOS | Multi-window desktop, menu bar, files, developer/operations tools | Mac App Store and/or signed notarized direct distribution |
| Windows | Desktop workspace, notifications, file integration, updater | Microsoft Store and/or signed MSIX/direct installer |
| Linux | Desktop and developer workspace | Flatpak, AppImage, and/or Debian package |
| Android | Phone/tablet adaptive workspace, secure storage, notifications | Google Play internal/closed testing and production |

iOS and iPadOS may share a universal application target while retaining separate device-specific acceptance tests.

## 3. Architecture principles

1. One canonical product contract; platform-specific presentation and adapters.
2. Offline-capable workspace with explicit synchronization and conflict states.
3. Least privilege; sensitive actions require explicit authorization and confirmation.
4. No credentials, signing secrets, private keys, or personal content in source control.
5. Server-side authorization is authoritative; hiding a button is not access control.
6. Every release artifact traces to source commit, toolchain, tests, signer identity reference, and immutable artifact hash.
7. Build, test, sign, upload, review, publish, and rollout are separate states.
8. Upload success is not store approval or public release.
9. No platform compatibility claim without a tested OS/device matrix.
10. Accessibility, privacy, security, and store compliance are release gates.

## 4. Logical architecture

The system is composed of:
- **Agence Core:** task intake, planning, dispatch contracts, results, and audit evidence.
- **Console:** administration, policy, identity integration, observability, and approvals.
- **ATLAS:** simulation, repository/workflow coordination, and resource visualization.
- **Book-OS:** documentation, registry, retrieval, provenance, and archive interoperability.
- **Shared client domain:** accounts, workspaces, tasks, task graphs, documents, preferences, and notifications.
- **Typed client SDK:** versioned API clients, validation, retries, pagination, idempotency, and sync.
- **Platform adapters:** secure storage, notifications, files, share sheets, camera/document capture, deep links, accessibility, and background scheduling.
- **Service adapters:** independently authorized and tested connections to identity, storage, model, and automation providers.
- **Release system:** reproducible builds, tests, SBOM, checksums, provenance, signing, private uploads, human approval, rollout, monitoring, and rollback.

This is a logical model. It does not imply that every service exists or is production-ready.

## 5. Shared technology decision

Do not lock the framework before a time-boxed technical spike. Compare:
- Flutter multi-target client;
- shared TypeScript domain/API layer with native Apple and Android clients plus a desktop shell;
- any alternative that demonstrably supports all six targets.

Score accessibility, native integration, offline behavior, performance, package size, security, licensing, developer productivity, testability, and maintenance cost. Prototype the same vertical slice in the finalists: sign-in shell, Home, read-only task list/detail, offline cache, settings, and diagnostics consent. Record the selected stack and rejected alternatives in an ADR. No framework is selected by this document alone.

## 6. Platform requirements

### iOS
- Phone-first adaptive UI, safe areas, Dynamic Type, VoiceOver, dark/light appearance.
- Keychain-backed credentials; biometric unlock is local convenience, not server identity proof.
- APNs notifications with consent, categories, validated deep links, and token revocation.
- Supported background scheduling only; never promise continuous background execution.
- Contextual permission requests for camera, photos, files, contacts, microphone, and location.
- Privacy disclosures, privacy manifests and SDK review as applicable.
- Test permission denial, interrupted network, low storage, account deletion, and restore.

### iPadOS
- All iOS requirements plus multi-column workspace, split view, Stage Manager/window resizing where supported, external keyboard, trackpad, pointer, drag/drop, and orientation testing.
- Console, Atlas, and document workflows must adapt to compact and regular layouts.
- Validate multitasking interruptions and external display behavior where supported.

### macOS
- Native menus, shortcuts, multiple resizable windows, file importer/exporter, drag/drop, notifications, accessibility.
- Mac App Store sandbox/entitlement configuration separated from Developer ID direct distribution.
- Direct builds require hardened runtime, signing, notarization, and verification.
- Background helpers must be minimal, signed, separately reviewed, and user-authorized.

### Windows
- Define supported Windows versions and CPU architectures before release claims.
- Compare MSIX/Microsoft Store and direct installer delivery.
- Signed package identity, notifications, file associations, deep links, scaling, and accessible keyboard navigation.
- No unnecessary elevation, silent service installation, or security-setting changes.
- Test clean install, upgrade, repair, uninstall, proxy/offline behavior, and rollback.

### Linux
- Define initial distribution/version/architecture matrix.
- Evaluate Flatpak and AppImage; add Debian packages only with maintainable dependency and signing rules.
- Prefer portals and sandboxed permissions; document filesystem/network access.
- Validate Wayland/X11 as supported, desktop environments, scaling, accessibility, package upgrade, and uninstall.
- Publish checksums and signed repository metadata where applicable.

### Android
- Adaptive phone/tablet UI, TalkBack, font scaling, large-screen behavior, and supported API-level matrix.
- Android Keystore, FCM, notification channels, validated deep links, and compliant background work.
- Request runtime permissions only in context and when necessary.
- Play App Signing, upload-key recovery, Data safety disclosures, account deletion, and SDK inventory.
- Test API levels, OEM variations, low memory, offline mode, permission denial, restore, and update migration.

## 7. Application modules

1. Home / Workbench — assigned work, recent activity, saved views.
2. Agence Assistant — conversation and task creation with transparent tool permissions.
3. Task Center — queues, dependencies, lifecycle, approvals, cancellation, evidence.
4. Console — configuration, API status, audit views, workspace administration, policy.
5. ATLAS — simulation and workflow visualization with simulated resources clearly labeled.
6. Book-OS — documentation, books, registry, search, provenance, offline access.
7. TRINE / TRIKA utilities — only capabilities implemented and independently verified.
8. Notifications — privacy-aware alerts and validated actions.
9. Settings and privacy — sessions, permissions, export/deletion, diagnostics consent, accessibility.
10. Offline workspace — cached read-only content and queued actions with visible pending state.

A design or navigation item does not prove backend functionality.

## 8. Security and privacy baseline

- Reviewed OAuth/OIDC or equivalent identity integration; short-lived access tokens and refresh rotation where supported.
- Store device credentials only in OS secure storage. Never embed privileged server secrets in client binaries.
- Server-side capability authorization, rate limits, replay protection, idempotency, and bounded inputs.
- Encrypt sensitive data in transit and at rest; minimize local retention.
- Redact credentials, private content, and personal identifiers from logs and crash reports.
- Maintain software bill of materials, dependency pinning, vulnerability review, code signing, checksums, and provenance.
- Threat-model deep links, local IPC, file import, plugins, notifications, clipboard, and update channels.
- Provide session revocation, data export/deletion, and incident response.
- Minimize telemetry, disclose it, and provide consent controls where required.

## 9. Automated build and distribution

### Pipeline

Pull request → format/lint/type checks → unit and contract tests → platform build matrix → UI/accessibility/integration tests → dependency/secret/license scans → SBOM/checksums/provenance → signed candidate artifacts → private testing upload → human release approval → store submission/production rollout → monitoring/rollback.

Each artifact must carry source commit, workflow run, toolchain versions, artifact hash, test report, and signer identity reference. Never expose signing material in logs.

### Proposed GitHub Actions workflows

- ci-contracts: schema validation, type checks, unit tests, static analysis.
- ci-platform-matrix: builds/tests on macOS, Windows, Linux; Android build on supported Linux runners; Apple builds on macOS.
- release-candidate: versioned artifacts, SBOM, checksums, provenance, test reports.
- sign-and-notarize-apple: protected macOS signing/notarization.
- publish-testflight: approved iOS/iPadOS prerelease upload.
- publish-mac-store: Mac App Store submission.
- publish-google-play: Android upload to internal/closed testing.
- publish-microsoft-store: Windows submission through validated Partner Center integration.
- publish-linux: signed Flatpak/AppImage/DEB artifacts and metadata.
- promote-release: production promotion only after human approval.
- post-release-checks: install/update smoke tests, availability/crash signals, rollback readiness.

These are proposed workflow names. Verify current APIs, account permissions, and runner support before implementation. Separate workflows and grant least-privilege permissions.

### Apple prerequisites
Apple Developer Program membership, App Store Connect app records, bundle IDs, certificates, provisioning profiles, capabilities, and restricted App Store Connect API keys. Keep TestFlight, iOS/iPadOS store, Mac App Store, and Developer ID direct-distribution profiles distinct. Direct macOS distribution requires Developer ID signing and notarization.

### Google Play prerequisites
Play Console developer account, app record, package ID, upload key, restricted service account/API access. Prefer Play App Signing where eligible. Upload to internal/closed tracks first; production promotion is separate.

### Microsoft Store prerequisites
Partner Center account, product/package identity, publishing authorization, and a validated current submission API integration. Do not assume all submission/review steps are automatable.

### Linux prerequisites
Protected signing keys, published verification keys, checksums, SBOM, signed metadata, repository ownership, retention, and rotation procedures.

### Upload is not release
Automate uploads to TestFlight, Play internal/closed testing, and private desktop channels first. Store processing, policy review, legal agreements, age ratings, privacy declarations, export compliance, screenshots, and metadata can require human action. Public production rollout always requires explicit approval and store acceptance.

## 10. Versioning and release channels

Use semantic product versions with monotonically increasing per-store build numbers. Keep package identifiers, bundle IDs, and signing identities stable. Use alpha, beta, release-candidate, and stable channels; never reuse published build numbers. Every release includes notes, supported OS matrix, known issues, privacy changes, migration notes, and rollback instructions. Use staged rollout where available and define stop thresholds in advance.

## 11. Quality and acceptance matrix

| Area | Evidence required |
|---|---|
| Functional parity | Feature matrix and documented platform differences |
| Accessibility | Automated plus manual screen reader, keyboard, focus, scaling review |
| Security | Threat model, dependency/secret scans, permission review, secure-storage tests |
| Offline | Network-loss, queue, conflict, retry, recovery tests |
| Reliability | Startup, crash, update, recovery checks |
| Performance | Startup, memory, battery, network baselines |
| Privacy | Data inventory, disclosures, deletion/export verification |
| Distribution | Signed artifact, checksum, provenance, install/update/uninstall |
| Store readiness | Listing assets, legal text, ratings, privacy declarations |
| Operations | Support route, incident procedure, rollback and key rotation |

No platform reaches L4 without repeatable tests. No platform reaches L6 without release and operational evidence.

## 12. Synchronization model

Every queued mutation records operation ID, schema version, creation time, actor/device reference, required capability, and idempotency key. Display pending, synced, conflicted, rejected, and expired states. Never silently resolve conflicts involving permissions, approvals, administrative settings, or destructive actions. Offline mode cannot bypass server authorization or manufacture approval.

## 13. Rollout sequence

1. Contract and architecture spike: framework, identity, sync, security.
2. Vertical slice: sign-in shell, Home, read-only task list/detail, offline cache.
3. Apple phone/tablet and desktop prototypes; validate native integrations and accessibility.
4. Android and Windows/Linux packaging prototypes; resolve gaps.
5. Console/ATLAS/Book-OS integration with simulation/read-only defaults.
6. Private alpha builds and device matrix/security review.
7. TestFlight, Play internal testing, and private desktop channels.
8. Store compliance and human-reviewed submissions.
9. Controlled public release, staged rollout, monitoring, support, rollback.

## 14. Open decisions

- Final shared UI framework and runtime.
- Minimum OS versions and supported hardware matrix.
- macOS Mac App Store versus direct distribution at launch.
- Windows Store-only versus Store plus direct installer.
- Initial Linux distributions and package formats.
- Identity provider, account lifecycle, backend availability, data residency, and sync conflict policy.
- Telemetry/crash provider, if any.
- App names, bundle IDs, package IDs, store ownership, legal entity/account readiness.
- Developer memberships, signing hardware/runner costs, and other costs. No purchase is authorized.

## 15. Initial maturity

| Deliverable | Initial maturity | Exit evidence |
|---|---:|---|
| Cross-platform requirements | L1 | Approved feature/OS matrix |
| Shared client architecture | L2 target | Reviewed ADR and contracts |
| Each native client | L0 | Source, build, platform tests |
| Store accounts/listings | Unknown / L0 | Owner-confirmed accounts and app records |
| Automated package builds | L0 | Reproducible CI artifacts |
| Signing/notarization | L0 | Verified signed artifacts |
| Test-channel upload | L0 | Provider result and install evidence |
| Public release | L0 | Accepted listing and public install evidence |

## 16. Definition of done

- [ ] Six platform requirements and supported OS matrices approved.
- [ ] Framework decision recorded from comparative prototypes.
- [ ] Shared API/identity/sync/security contracts versioned.
- [ ] Platform adapters and accessibility criteria documented.
- [ ] CI builds each supported target with pinned toolchains.
- [ ] Tests, SBOM, checksums, and provenance accompany candidates.
- [ ] Signing credentials stored outside source and rotation/recovery tested.
- [ ] Private testing uploads succeed and install/update is verified.
- [ ] Store metadata, privacy disclosures, legal text, and review assets complete.
- [ ] Human approval gates and rollback are tested.
- [ ] Platform maturity updated only with exact evidence.

## 17. Related repository contracts

- [Agence reference architecture](AGENCE-REFERENCE-ARCHITECTURE-001.md)
- [Task Envelope 001](../../specs/agence/SETA-TASK-ENVELOPE-001.md)
- [Task Lifecycle 001](../../specs/agence/SETA-TASK-LIFECYCLE-001.md)
- [Identity and authorization trust model](../governance/IDENTITY-AUTHORIZATION-TRUST-MODEL-001.md)
- [Threat Model 001](../governance/THREAT-MODEL-001.md)
- [Safe execution and maturity gates](../governance/SAFE-EXECUTION-AND-MATURITY.md)

## 18. Official implementation references

- Apple Developer Program: https://developer.apple.com/programs/
- App Store Connect API: https://developer.apple.com/documentation/appstoreconnectapi
- TestFlight: https://developer.apple.com/testflight/
- Google Play Console: https://play.google.com/console/about/
- Google Play Developer API: https://developers.google.com/android-publisher
- Microsoft Partner Center: https://learn.microsoft.com/en-us/windows/apps/publish/
- GitHub Actions: https://docs.github.com/actions

Re-check official requirements at implementation time and record the validation date and API version.
