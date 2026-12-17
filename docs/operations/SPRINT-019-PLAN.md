# Sprint 019 — XXXXXL Cross-Platform Agence Client and Store Distribution Program

**Sprint ID:** SPRINT-019  
**Opened:** 2026-12-16 (America/New_York)  
**Planned effort:** 120 focused engineering hours  
**Posture:** documentation-first; architecture, local prototypes, private testing only; no new spending  
**Status:** Plan recorded; implementation requires evidence.

## Mission

Plan and deliver the engineering foundation for Agence by SETA across iOS, iPadOS, macOS, Windows, Linux, and Android, including reproducible builds, platform-specific quality gates, signing, automated private-track uploads, store compliance, human release approval, production rollout, support, and rollback.

This is a 120-hour plan, not a claim that work has run continuously or that agents are executing in the background.

## Verified starting posture

- Canonical repository: setaintelteam/Agence-by-SETA, default branch main.
- Repository README describes an incremental engineering workspace; platform clients and production services must not be presumed implemented.
- Reuse Task Envelope, lifecycle, Console, Book-OS, and identity/policy contracts where valid.
- Current project posture: documentation first, preserve infrastructure, no new spending, no paid APIs, no production deployment, and no live external side effects without explicit approval.
- Store accounts, legal entity details, signing identities, app identifiers, and provider permissions are unknown until verified.
- Keep private media, personal records, secrets, API keys, certificates, and provisioning profiles out of Git history and build artifacts.

## Program outcomes

1. Reviewed cross-platform architecture and framework decision backed by prototypes.
2. Feature and compatibility matrix for all six targets.
3. Shared typed SDK, identity, task, sync, notification, file, and audit contracts.
4. Platform-specific UI/UX, security, accessibility, lifecycle, and offline requirements.
5. Reproducible build and test workflows for every platform.
6. Protected signing and artifact provenance design.
7. Automated uploads to private testing channels with explicit release approval.
8. Store listing, privacy, legal, review, rollout readiness checklists.
9. Support, incident response, rollback, key rotation, and release operations.
10. Evidence-backed maturity dashboard with blockers and owners.

## Workstream allocation — 120 hours

| Workstream | Hours | Priority |
|---|---:|---|
| A — Requirements, architecture, framework decision | 14 | P0 |
| B — Shared SDK, identity, sync, data contracts | 14 | P0 |
| C — iOS and iPadOS baseline | 12 | P0 |
| D — macOS baseline | 10 | P1 |
| E — Windows baseline | 10 | P1 |
| F — Linux baseline | 10 | P1 |
| G — Android baseline | 12 | P0 |
| H — CI, reproducible builds, quality matrix | 14 | P0 |
| I — Signing, store upload automation, compliance | 12 | P0 |
| J — Security, operations, handoff | 12 | P0 |
| **Total** | **120** | |

## Work packages and acceptance

### S19-A — Requirements, architecture, framework decision (14h, P0)
- Inventory current repository APIs, schemas, UI fragments, and maturity.
- Create feature matrix separating shared capabilities from OS-native behavior.
- Evaluate at least two stacks using prototypes: multi-target framework versus shared domain layer with native clients.
- Score accessibility, OS integration, offline behavior, performance, package size, security, maintenance, licensing, and CI support.
- Define vertical slice: sign-in shell, Home, read-only task list/detail, offline cache, settings, diagnostics consent.
- Record ADR with alternatives, prototype evidence, and unresolved risks.

**Acceptance:** reviewed requirements, platform matrix, prototype results, and explicit architecture decision.

### S19-B — Shared SDK and contracts (14h, P0)
- Reuse/version Task Envelope, lifecycle, identity, authorization, capability, approval, error, provenance, and audit contracts.
- Define typed clients for authentication, workspace, task list/detail, submission, cancellation, notifications, files, and sync.
- Specify pagination, timeout, retry/backoff, idempotency, cancellation, rate limits, and API compatibility.
- Define offline queue and conflict states; protect approvals and destructive actions from silent conflict resolution.
- Specify token refresh, logout, revocation, device registration, and secure storage abstraction.
- Add negative fixtures for missing identity, insufficient capability, expired session, replay, malformed data, and unsupported versions.

**Acceptance:** versioned contracts and fixtures validate; server authorization remains authoritative.

### S19-C — iOS and iPadOS (12h, P0)
- Document bundle strategy and adaptive phone/tablet layouts.
- Set minimum OS versions only after framework/SDK support is confirmed.
- Specify Keychain, local authentication, APNs, deep links, background tasks, permissions, document access, and account deletion.
- Define split view, Stage Manager, keyboard, trackpad, pointer, external display, and orientation acceptance.
- Define VoiceOver, Dynamic Type, contrast, reduced motion, and touch-target tests.
- Specify TestFlight groups, build numbering, export compliance, privacy manifests/labels, screenshots, review notes.
- Build signed development artifact only if authorized credentials and runner access exist.

**Acceptance:** platform checklists and prototype/build evidence; no public availability claim.

### S19-D — macOS (10h, P1)
- Specify desktop windows, menus, shortcuts, files, drag/drop, notifications, accessibility, updates.
- Compare Mac App Store sandbox/entitlements with Developer ID direct distribution.
- Define channel-specific entitlements and release profiles.
- Specify hardened runtime, signing, notarization, stapling, and verification.
- Review helper-process boundaries and user authorization.
- Add clean install, upgrade, first launch, permissions, and uninstall tests.

**Acceptance:** channel ADR, entitlement map, signing/notarization procedure, build verification criteria.

### S19-E — Windows (10h, P1)
- Define supported Windows editions/versions and CPU architectures.
- Compare MSIX/Store with direct installer.
- Specify package identity, signing, updates, notifications, file associations, deep links, and per-user install.
- Require least privilege and transparent permissions; prohibit silent service installation.
- Test install, upgrade, repair, uninstall, proxy/offline behavior, rollback.
- Document Partner Center account, package submission, and API prerequisites.

**Acceptance:** package matrix, signing/installer design, update/rollback acceptance, private package proof.

### S19-F — Linux (10h, P1)
- Choose initial supported distribution/version/architecture matrix.
- Compare Flatpak, AppImage, and Debian packages.
- Define Wayland/X11, portals, filesystem permissions, notifications, accessibility.
- Define package signing, checksums, SBOM, metadata, key rotation.
- Test installation, upgrade, uninstall, sandbox permissions, desktop environments.
- Avoid universal Linux compatibility claims.

**Acceptance:** supported matrix, package decision, signed artifact design, install/update evidence.

### S19-G — Android (12h, P0)
- Define phone/tablet layouts, supported API levels, architectures.
- Specify Android Keystore, FCM, notification channels, deep links, background/foreground-service restrictions.
- Define contextual permission prompts and Data safety disclosures.
- Specify Play App Signing, upload key custody/recovery, package identity, version codes, internal/closed tracks.
- Define account deletion, data export, privacy policy, SDK inventory.
- Test TalkBack, font scaling, large screens, offline/low-memory, permission denial, OEM variations, update migration.

**Acceptance:** Android requirements, signed AAB build design, private-track upload plan, test matrix.

### S19-H — CI and reproducible builds (14h, P0)
- Create least-privilege GitHub Actions workflows for contracts, platform builds, tests, candidates, and post-release checks.
- Use supported runner OS images; Apple build/sign tasks require macOS runners.
- Pin toolchains/dependencies and use lockfiles/clean installs.
- Produce SBOM, checksums, provenance, test reports, immutable release manifest.
- Add accessibility, static analysis, dependency/license/vulnerability, and secret scanning.
- Protect release environments with required reviewers and restricted triggers.
- Document concurrency, cancellation, timeouts, retries, and artifact retention.

**Acceptance:** workflows pass on exact commits; artifacts trace to source and toolchain.

### S19-I — Signing, store upload automation, compliance (12h, P0)
- Inventory account owner, legal entity, bundle/package IDs, store records, certificates, API keys, signing keys, and roles; unknown until owner-verified.
- Design App Store Connect uploads for TestFlight and store submission, with distinct iOS/iPadOS and macOS configurations.
- Design Google Play Developer API uploads to internal/closed tracks; production promotion separately gated.
- Design Microsoft Partner Center publishing only after validating current API and permissions.
- Design signed Linux artifacts and repository metadata.
- Store credentials only in protected environments/secrets; never source, logs, or app bundles.
- Add expiry monitoring, rotation, revocation, recovery, least-privilege access.
- Document metadata, screenshots, privacy, ratings, export compliance, licensing, review notes.

**Acceptance:** dry-run validation and private testing upload evidence where authorized accounts exist; public release is separately approved.

### S19-J — Security, operations, handoff (12h, P0)
- Threat-model local storage, deep links, IPC, plugins, notifications, file import, update channels, tokens.
- Test authorization bypass, replay, insecure logging, tampered packages, dependency compromise, downgrade.
- Define privacy-minimized crash/availability signals and consent controls.
- Define release freeze, staged rollout, incident severity, support, rollback, hotfix, takedown.
- Define data deletion/export and device revocation runbooks.
- Reconcile index, checklist, maturity table, and execution log.
- Run supported tests and record exact commit, runner, workflow, logs, and artifacts.

**Acceptance:** security/operations review complete; known gaps assigned; evidence-backed handoff.

## Delivery cadence

| Block | Hours | Milestone |
|---|---:|---|
| 1 | 1–14 | Architecture and framework decision |
| 2 | 15–28 | Shared contracts and SDK boundary |
| 3 | 29–50 | Apple platforms and macOS |
| 4 | 51–70 | Windows and Linux |
| 5 | 71–82 | Android |
| 6 | 83–96 | CI and reproducible builds |
| 7 | 97–108 | Signing, upload, compliance |
| 8 | 109–120 | Security, release operations, handoff |

Hours are planning estimates, not elapsed work or background execution.

## Developer-agent role plan

- Sprint architect / technical lead: scope, dependencies, ADR, integration decisions.
- Product/accessibility analyst: platform requirements and parity matrix.
- Shared SDK/contracts engineer: typed APIs, schemas, auth, sync, fixtures.
- Apple platform engineer: iOS/iPadOS/macOS, build, signing, review.
- Windows engineer: package identity, MSIX, signing, Store workflow.
- Linux engineer: package matrix, sandboxing, signing, desktop integration.
- Android engineer: adaptive UI, Keystore, Play packaging, test track.
- CI/release engineer: runners, provenance, SBOM, artifact pipeline, store adapters.
- Security/privacy reviewer: threat model, permissions, credentials, data lifecycle.
- QA/evidence recorder: device matrix, accessibility, tests, workflow evidence, maturity.

Parallelize independent documentation/prototype tasks. Shared files and release configuration need one coordinating owner. These are planned roles, not claims of active agents.

## Dependency graph

1. Requirements and framework spike precede client implementation.
2. Shared contracts precede real service integration.
3. Identity and secure storage precede account/session features.
4. Build reproducibility precedes release automation.
5. Store accounts and app identities precede authenticated uploads.
6. Signing and private testing precede production submission.
7. Privacy/security/accessibility acceptance precedes public rollout.
8. Support and rollback readiness precede stable release.

## Definition of done

- [ ] Architecture reviewed and framework ADR approved.
- [ ] Six platform feature and OS support matrices completed.
- [ ] Shared contracts, SDK, offline and sync policies validated.
- [ ] All six platform prototypes build and test.
- [ ] Accessibility, security, privacy, lifecycle test plans exist.
- [ ] Reproducible CI workflows and release manifests implemented.
- [ ] SBOM, checksums, provenance, dependency review accompany candidates.
- [ ] Signing credentials protected; rotation/recovery documented.
- [ ] TestFlight and Play internal upload flows verified where authorized.
- [ ] Microsoft Store and Linux publishing validated against current requirements.
- [ ] Store metadata and compliance checklist complete.
- [ ] Human approval, staged rollout, rollback, support tested.
- [ ] Index, checklist, execution log, and maturity evidence updated.

## Guardrails

No new spending, paid subscriptions/APIs, rented compute, developer account purchase, production deployment, public store submission, external write, or live automation is authorized. Do not assume store accounts. Do not commit secrets, personal data, private videos, signing keys, or certificates. A documented architecture is not an implemented app. Upload success is not store approval. Preserve existing infrastructure and test-only controls. Stop on unclear ownership, licensing, privacy, security, permissions, or destructive operations.

## Related documents

- [Cross-platform client and distribution architecture](../architecture/AGENCE-CLIENT-PLATFORM-ARCHITECTURE-001.md)
- [Agence reference architecture](../architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md)
- [Sprint 013 plan](SPRINT-013-PLAN.md)
- [Documentation completion checklist](DOCUMENTATION-CHECKLIST.md)
