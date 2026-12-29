# ISH Mod Menu 001 — Component and Artifact Delivery Plan

**Status:** Planning baseline only · **Maturity:** L1–L2 · **Spend:** $0 planned  
**Parent:** [ISH Mod Menu 001](../architecture/ISH-MOD-MENU-001.md)

## Repository identity

- Canonical repository: `setaintelteam/Agence-by-SETA`
- Product area: ISH — authorized RPG/eSports configuration and moderation
- Proposed package/workspace name: `@seta/ish-mod-menu` (reserved name; not published)
- Proposed component namespace: `ISH*`
- Proposed artifact namespace: `ish.*`
- Initial delivery: docs + machine-readable contracts + synthetic fixtures + tests

## Proposed component composition

```text
ISHMenuShell
├── ISHEnvironmentBanner
├── ISHNavigation
├── ISHModuleRegistry
├── ISHOverview
├── ISHProfiles
│   ├── ISHProfileEditor
│   ├── ISHProfileDiff
│   └── ISHRollbackRequest
├── ISHModerationDesk
│   ├── ISHCaseQueue
│   ├── ISHEvidenceReference
│   ├── ISHDecisionPanel
│   └── ISHAppealPanel
├── ISHTournamentDesk
├── ISHAccessibilitySettings
├── ISHIntegrityCenter
├── ISHArtifactVault
└── ISHAuditTimeline
```

This is a component map, not source code or a claim that these components exist.

## Artifact composition

| Artifact | Purpose | Initial lifecycle |
|---|---|---|
| Profile | Allowed configuration snapshot | draft → validated → approved |
| Policy | Rule and capability allowlist | draft → validated → approved |
| Permission grant | Scoped role/action grant | draft → approved → active → retired |
| Moderation case | Report, evidence references, decision, appeal | draft → validated → closed |
| Tournament ruleset | Published event rules and version | draft → approved → active → retired |
| Release manifest | Package files, versions, hashes, approvals | draft → validated → approved |
| Audit event | Who did what, under which scope and policy | append-only |
| Validation report | Schema, policy, and test outcomes | generated evidence |

## Delivery sequence

### Phase 0 — Definition and repository baseline
- Confirm ISH expansion, product owner, and first target environment.
- Confirm the intended meaning and authoritative rules of RPGeSportEthicals.
- Inspect current Console UI stack and contribution conventions.
- Preserve the existing branch-only, no-main, no-merge, no-new-spend posture.

### Phase 1 — Contract foundation
- Add JSON Schemas for profiles, permissions, policies, moderation cases, and audit events.
- Add synthetic examples with no real player data.
- Add deterministic validators and negative tests.
- Define artifact canonicalization, digest calculation, and versioning rules.
- Define permission evaluation and audit-event contracts.

### Phase 2 — Component prototype
- Implement the shell and navigation in the existing approved UI stack.
- Connect only to synthetic fixtures and local/test data.
- Add keyboard navigation, screen-reader labels, responsive iPad layouts, and visible environment state.
- Ensure preview is read-only and all mutations require explicit confirmation.

### Phase 3 — Controlled integration
- Select one game/server platform with a documented and permitted API.
- Build a read-only adapter first.
- Obtain platform/operator approval before any write-capable adapter.
- Add integration tests and a rollback rehearsal.

### Phase 4 — Release qualification
- Run schema validation, unit tests, accessibility review, security review, and exact-head CI.
- Publish a signed release manifest only after approvals and reproducible build evidence.
- Keep production status disabled until operational ownership and incident response are documented.

## Evidence and maturity gates

| Gate | Required evidence |
|---|---|
| G0 Definition | Owner-approved terminology, target platform, and policy source |
| G1 Contracts | Schemas, examples, validators, negative tests |
| G2 Prototype | Source implementation, screenshots, keyboard/accessibility test record |
| G3 Integration | Permitted API documentation, operator authorization, integration tests |
| G4 Release | Exact commit, CI evidence, security/accessibility review, signed manifest |
| G5 Operations | Monitoring, support owner, rollback and incident procedures |

## Prestige and presentation standard

“Prestige” is expressed through quality rather than unsupported claims:
- restrained premium visual system, strong typography, deliberate spacing, and clear hierarchy;
- named releases, versioned artifacts, changelog, provenance, and traceable approvals;
- polished operator documentation and a concise public capability statement;
- transparent maturity labels and verifiable test evidence;
- accessible iPad-first interaction and no deceptive “certified/official” badges.

No awards, endorsements, official game partnerships, tournament approvals, or security certifications are implied.

## Exit criteria for the first implementation sprint

- terminology and target platform confirmed;
- artifact schemas and fixtures reviewed;
- module registry allowlist tested;
- permission gate tests cover allow, deny, expired grant, wrong scope, and unknown action;
- all moderation actions emit synthetic audit records;
- no prohibited cheat or bypass capability exists in the registry;
- CI evidence recorded at the exact branch head.

## Not included

No new repository is needed: ISH belongs inside the existing Agence-by-SETA monorepo as a separately namespaced product area. No package publication, production game connection, paid service, deployment, or live moderation is authorized by this plan.


## 2026-12-29 execution record — Console target selected

**Owner direction:** ISH = Intelligent Systems Hub; initial target = Agence Console.

### Contract artifacts established
- `specs/ish/mod-menu-artifact-model-1.0.0.json`
- `specs/ish/module-registry-1.0.0.json`
- `specs/ish/authorization-policy-1.0.0.json`
- `examples/ish/profile-draft-example.json`
- `tests/ish/ish.test.mjs`

### Current delivery boundary
- Documentation and machine-readable contracts only.
- Existing Console runtime and server routes remain unchanged.
- No ISH runtime modules or UI components are claimed.
- No authentication, durable storage, game API, live moderation, or external actions.
- Automated tests have been authored but not executed in this work session; L4 is not claimed.
- No main-branch write, merge, deployment, paid infrastructure, or new pull request.

### Next authorized sequence
1. Review the artifact envelope, module registry, and authorization policy.
2. Execute `npm test` in the existing repository CI context and record exact-head evidence.
3. Resolve UI framework and Console integration approach from existing project conventions.
4. Obtain explicit approval for runtime source implementation before adding routes or UI.
5. Keep all future writes on the existing research branch and existing draft PR #17; do not create a duplicate PR.

### Acceptance status
| Requirement | Status |
|---|---|
| Console selected as first target | Complete — owner-directed |
| ISH expansion set to Intelligent Systems Hub | Complete — owner-directed |
| Artifact envelope defined | Specified |
| Module allowlist defined | Specified |
| Default-deny policy defined | Specified |
| Synthetic artifact fixture | Added |
| Contract tests | Added; execution pending |
| Console runtime integration | Not started |
| UI implementation | Not started |
| Authentication and trusted enforcement | Not started |
| Production release | Not authorized |
