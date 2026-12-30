# MATRIX–ISH–RESONANCE SPRINT 001

**Status:** In progress · **Scope:** architecture and contracts only · **Spend:** $0 planned  
**Repository:** `setaintelteam/Agence-by-SETA`  
**Branch:** `research/human-canine-vitalistics-ark-online-001`  
**PR policy:** existing draft PR #17 only; no new PR

## Objective

Define ALLjust ONE as a human-controlled Matrix communications home, use Element as the client, establish an ISH MCP command surface, and specify a separate lawful radio/resonance metadata service.

## Work packages

| ID | Work package | Deliverable | Status |
|---|---|---|---|
| MRS-01 | Matrix / Element architecture | Homeserver, client, identity, federation, and bridge boundaries | Drafted |
| MRS-02 | ISH MCP command surface | Versioned default-deny command registry | Drafted |
| MRS-03 | Command envelope | Synthetic request fixture and identity trust rule | Drafted |
| MRS-04 | Security model | Threat model and authorization negative-test plan | Drafted |
| MRS-08 | Identity and login | Matrix account/device lifecycle and Matrix-to-MCP authorization boundary | Drafted |
| MRS-09 | Resonance data contract | Passive metadata schema, enrollment, privacy, and retention | Drafted |
| MRS-05 | Resonance boundary | Receive-only metadata concept; no RF transmission | Drafted |
| MRS-06 | Runtime selection | Choose homeserver and MCP implementation after review | Pending |
| MRS-10 | Reference topology | Local/private network profiles and component responsibilities | Drafted |
| MRS-11 | API/event contract | Command grammar, envelopes, validation, and idempotency | Drafted |
| MRS-12 | Operations runbook | Local startup, shutdown, incident response, backup/restore | Drafted |
| MRS-13 | Release gates | Evidence-based acceptance and phase completion matrix | Drafted |
| MRS-07 | Prototype | Local-only Matrix + Element + read-only MCP proof | Not authorized in this sprint |

## Artifacts

- `docs/onboarding/ALLJUST-ONE-USER-QUICKSTART-001.md`
- `docs/onboarding/ALLJUST-ONE-OPERATOR-READINESS-CHECKLIST-001.md`
- `schemas/ish/command-envelope-1.0.0.schema.json`
- `schemas/ish/command-result-1.0.0.schema.json`
- `schemas/ish/resonance-observation-1.0.0.schema.json`

- `docs/architecture/ALLJUST-ONE-REFERENCE-TOPOLOGY-001.md`
- `docs/architecture/ALLJUST-ONE-API-AND-EVENT-CONTRACT-001.md`
- `docs/operations/ALLJUST-ONE-LOCAL-OPERATIONS-RUNBOOK-001.md`
- `docs/operations/ALLJUST-ONE-RELEASE-AND-ACCEPTANCE-001.md`

- `docs/architecture/ALLJUST-ONE-IDENTITY-AND-AUTHORIZATION-001.md`
- `docs/security/ALLJUST-ONE-THREAT-MODEL-001.md`
- `docs/architecture/ALLJUST-ONE-RESONANCE-METADATA-CONTRACT-001.md`

- `docs/architecture/MATRIX-ISH-RESONANCE-SERVER-001.md`
- `specs/ish/mcp-command-registry-1.0.0.json`
- `examples/ish/mcp-command-envelope-example.json`

## Security and operating rules

- Element is a client; Matrix homeserver is the identity and messaging service.
- MCP is a separate tool interface; do not treat Matrix rooms as proof of authorization.
- Resolve the principal from a trusted authenticated session, never from message text alone.
- Default deny, least privilege, short-lived grants, idempotency, replay protection, audit trail, revocation, and emergency disable are required.
- Federation disabled by default for the initial private profile.
- Resonance begins with synthetic metadata and read-only observations. No transmission, jamming, spoofing, interception, or third-party device control.
- No secrets, personal identifiers, or real location history in fixtures.
- No source/runtime changes, server installation, deployment, spending, main writes, merge, new PR, or Make operations.

## Acceptance gates

1. Architecture and command registry reviewed.
2. Threat model includes compromised account/device, malicious room content, replay, confused-deputy, overbroad scopes, bridge spoofing, and data leakage.
3. Negative tests specified for unknown tool, unauthenticated principal, expired grant, wrong room, wrong resource, replayed command, and prohibited radio action.
4. Runtime implementation is a separately approved sprint with a named homeserver, MCP SDK/runtime, deployment owner, and operational budget.
5. No completion or test-pass claim until evidence is produced at the exact branch head.

## Execution record — 2026-12-29 (continued)

The command request/result and resonance observation JSON Schemas were added. The synthetic command envelope was aligned to the canonical registry shape. JSON syntax parsing succeeded for the registry, example, and all three schemas. User quickstart and operator readiness checklist were added. GitHub Actions returned no push workflow runs for the checked commit; no runtime tests were run.

The reference topology, API/event contract, local operations runbook, and release/acceptance matrix were added. The documents define a local-only synthetic demonstrator as the next implementation target. Runtime selection and implementation remain pending; no deployment or tests are claimed.

The identity/authorization contract, threat model with 20 negative-test cases, and passive resonance metadata contract were added to the existing branch. The documentation index was updated. These remain design artifacts; no test suite or runtime service was executed.

## Execution record — 2026-12-29

The architecture and initial command registry were added to the existing research branch. The synthetic command envelope and repository index are being added. This is documentation/specification progress only; no server has been installed, configured, or deployed.


## ISH documentation completion boost — 2026-12-30

- [x] Reconfirm ISH means **Intelligent Systems Hub** and the first target is the existing Agence Console.
- [x] Inspect the existing research-branch product definition, delivery plan, module registry, default-deny authorization policy, artifact schema, synthetic profile fixture and focused test file.
- [x] Inspect the ALLjust ONE / Matrix / ISH topology, API/event contract, identity/authorization contract, threat model, passive resonance metadata contract, local operations runbook and release matrix.
- [x] Add `docs/operations/ISH-INTELLIGENT-SYSTEMS-HUB-001-COMPLETION-RECORD.md` to consolidate artifact inventory, maturity, safety boundaries, exact-head validation status and remaining work.
- [x] Update the documentation index and master completion checklist.
- [ ] Normalize legacy “ISH Mod Menu” naming to “Intelligent Systems Hub” in the remaining product documents while preserving the authorized configuration/moderation scope.
- [ ] Execute schema validation and `tests/ish/ish.test.mjs` on the exact branch head; record command, environment, exit code and commit SHA.
- [ ] Resolve Console UI integration approach from existing repository conventions; runtime/UI implementation requires separate owner approval.
- [ ] Complete manual iPad/Safari keyboard, responsive and accessibility review before UI acceptance.

**Evidence boundary:** this work block consolidates existing documentation and adds a completion record. The current branch has not been tested in this work block. Existing authored tests are not test-pass evidence. ISH runtime, Console UI integration, Matrix/Element services, MCP gateway, authentication, durable audit, sensor adapter and deployment remain unimplemented or unauthorized. No new spend, Make operations, main-branch write, merge, deployment, package publication, new PR, or modification to PR #15/#16 occurred.

**PR posture:** existing draft PR #17 only; remain draft and unmerged.
