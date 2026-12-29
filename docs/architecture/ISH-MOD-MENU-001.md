# ISH Mod Menu 001 — Ethical Control Surface

**Project:** Agence by SETA  
**Working product name:** ISH Mod Menu  
**Record:** ISH-MM-001 · Version 1.0.0 · 2026-12-29  
**Status:** Proposed specification; implementation and deployment not established  
**Maturity:** L2 — interface and policy contracts specified  
**Branch:** research/human-canine-vitalistics-ark-online-001

## 1. Purpose

ISH is a modular, artifact-driven control surface for configuring, inspecting, and moderating supported RPG and eSports experiences. It is designed for legitimate server owners, tournament administrators, community moderators, accessibility operators, and players using explicitly permitted customization.

The term “RPGeSportEthicals” is treated as a working ethics framework for role-playing games and eSports. Its formal name and any governing rules remain to be confirmed by the project owner.

“Mod menu” means an authorized configuration and moderation interface. It does not mean an exploit menu, cheat loader, anti-cheat bypass, account compromise tool, or unauthorized manipulation of a third-party game.

## 2. Product principles

1. **Consent and authority:** every action is scoped to a documented role, game/server, tournament, and permission.
2. **Fair play:** no concealed advantage, unauthorized automation, aim assistance, wall visibility, matchmaking manipulation, or anti-cheat evasion.
3. **Transparency:** display what a setting changes, who can change it, and whether it affects competitive integrity.
4. **Reversibility:** changes are versioned, previewable, and reversible where the underlying platform permits.
5. **Evidence:** decisions and moderation actions produce append-only audit artifacts without collecting unnecessary personal data.
6. **Platform compliance:** integrations must use documented APIs and respect game, platform, tournament, and community rules.
7. **Accessibility:** accessibility settings are distinguished from competitive gameplay modifications and must be disclosed where required.
8. **Artifact-first:** configuration, policy, moderation cases, releases, and test results are versioned artifacts, not undocumented runtime state.

## 3. Menu domains

- **Overview:** environment, active profile, policy status, release/version, and recent audit events.
- **Profiles:** named configuration bundles with schema validation, provenance, and diff/rollback.
- **Server controls:** authorized server-side rules, rotations, approved plugins, and community settings.
- **Moderation:** report intake, evidence references, warnings, timeouts, appeals, and reason codes.
- **Tournament operations:** published rulesets, match administration, dispute intake, and integrity checks.
- **Accessibility:** permitted input, display, caption, and comfort preferences.
- **Integrity:** policy checks, prohibited-feature detection, configuration review, and exportable compliance reports.
- **Artifacts:** manifests, signed release metadata, configuration snapshots, moderation records, and validation reports.
- **Administration:** role assignment, permission review, policy versions, and emergency disable controls.

## 4. Authorization model

Use deny-by-default permissions. A proposed permission tuple is:

`principal × role × resource × action × scope × expiry`

Every state-changing action must pass:
- authenticated principal;
- active role and explicit scope;
- policy decision;
- input/schema validation;
- confirmation for high-impact actions;
- idempotency or duplicate-action protection;
- audit record creation;
- post-action result verification.

A menu item being visible does not itself grant authority. Client-side checks are presentation only; enforcement belongs at the trusted service boundary.

## 5. Artifact model

Every artifact has a stable ID, schema version, owner/scope, creation time, provenance, content digest, policy version, and lifecycle state. Sensitive evidence is referenced by opaque ID and access policy rather than copied into public logs.

Required artifact families:
- `ish.profile`
- `ish.policy`
- `ish.permission-grant`
- `ish.moderation-case`
- `ish.tournament-ruleset`
- `ish.release-manifest`
- `ish.audit-event`
- `ish.validation-report`

Artifacts are drafts until validated and approved. A successful save is not proof that a game integration accepted or applied the artifact.

## 6. Safety and prohibited scope

The project will not implement:
- cheats, aimbots, ESP/wallhacks, recoil automation, hidden macros, or unauthorized gameplay automation;
- anti-cheat bypass, stealth injection, memory tampering, credential theft, account/session hijacking, or DRM circumvention;
- unauthorized moderation against users or communities outside the operator’s scope;
- covert surveillance, doxxing, or collection of private player data unrelated to a documented moderation need.

If a game or tournament does not provide a permitted integration surface, ISH remains a local documentation/configuration tool and does not attempt to bypass that limitation.

## 7. Component architecture

The initial component boundaries are:
- `ISHMenuShell`: navigation, environment banner, responsive layout, and accessible focus handling.
- `ISHModuleRegistry`: allowlisted modules and capability metadata.
- `ISHProfileEditor`: validated profile editing, preview, diff, and rollback request.
- `ISHPolicyGate`: policy evaluation contract; trusted enforcement is server-side.
- `ISHModerationDesk`: case queue, reason codes, evidence references, appeals, and outcomes.
- `ISHArtifactVault`: artifact index, provenance, version history, and export.
- `ISHAuditTimeline`: immutable event presentation and integrity verification status.

The repository currently has no confirmed ISH frontend framework. These are framework-neutral component contracts, not implemented UI components.

## 8. Initial acceptance criteria

- Unknown module IDs and unknown actions are rejected.
- Every write action requires a valid scoped permission.
- Invalid or unsupported artifact versions are rejected with deterministic errors.
- Profile preview does not mutate active configuration.
- Rollback creates a new version rather than erasing history.
- Moderation actions require reason codes and support appeal states.
- Audit events omit secrets and unnecessary personal data.
- Competitive-integrity prohibited capabilities are absent from the module registry.
- Documentation clearly distinguishes simulated, implemented, tested, integrated, and deployed status.

## 9. Open decisions

- Confirm the intended expansion or meaning of “ISH.”
- Confirm the exact “RPGeSportEthicals” framework and source rules.
- **First product surface selected:** Agence Console.
- Select the first target game/platform and its documented, permitted extension/API surface; this remains open.
- Select the UI framework only after inspecting the existing Console stack and agreeing the integration boundary; this remains open.

## 10. Current status

This record establishes a proposed product and control contract only. No game integration, moderation authority, live menu, anti-cheat compatibility, tournament approval, or production deployment is claimed.


## Owner decision — 2026-12-29

ISH expansion confirmed as **Intelligent Systems Hub**. The first product surface is **Agence Console**. The initial delivery remains contract-first: repository documentation, JSON artifacts, synthetic fixtures, and test contracts. Runtime source and UI work require a separately approved implementation step. The existing Console API remains unchanged by ISH.
