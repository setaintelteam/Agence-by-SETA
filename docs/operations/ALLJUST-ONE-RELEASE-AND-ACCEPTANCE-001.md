# ALLjust ONE — Release and Acceptance Matrix 001

**Status:** Draft release gate · **Current release:** Documentation baseline only  
**Version:** 1.0.0

## 1. Release principle

A project phase is complete only when its deliverables exist, the required tests have actually run, evidence is retained, and known limitations are disclosed. Documentation, implementation, test pass, and deployment are separate states.

## 2. Phase gates

| Phase | Deliverable | Exit evidence | Current status |
|---|---|---|---|
| A — Architecture | System boundaries and topology | Reviewed architecture documents | Drafted |
| B — Identity/security | Login, trust, authorization, threat model | Approved policy and negative-test plan | Drafted |
| C — Contracts | Command envelopes and data contracts | Schemas and fixtures validated | Partially drafted; schemas pending |
| D — Local prototype | Homeserver, Element login, bridge, read-only MCP | Reproducible local run and logs | Not started |
| E — Security validation | Automated negative tests | Test report and review | Not started |
| F — Private pilot | Controlled user onboarding and operations | Explicit approval, budget, monitoring, backup/restore evidence | Not authorized |
| G — Resonance integration | Authorized passive metadata adapter | Ownership, privacy, calibration, and test evidence | Not started |

## 3. Acceptance checklist

### Architecture
- [ ] Element, Matrix, bridge, MCP, tools, and sensor adapter responsibilities are separate.
- [ ] Matrix rooms are not treated as authorization.
- [ ] Network profiles and federation defaults are documented.
- [ ] Component versions and support status are reviewed at implementation time.

### Identity and access
- [ ] Registration is controlled.
- [ ] Device verification and revocation are tested.
- [ ] Matrix and MCP credentials are separate.
- [ ] Unknown users, rooms, devices, tools, and scopes fail closed.
- [ ] Human confirmation is required for high-impact actions.

### Command safety
- [ ] Fixed grammar only; no arbitrary shell or URL execution.
- [ ] Replay and idempotency controls are tested.
- [ ] Tool registry defaults to deny.
- [ ] Results are bounded and sensitive data is redacted.
- [ ] Audit trail records decisions without storing secrets.

### Resonance privacy
- [ ] Synthetic fixtures are distinguishable from real observations.
- [ ] Sensor ownership and operator authority are documented.
- [ ] No communications content or personal tracking identifiers are accepted.
- [ ] Location is absent or coarse by default.
- [ ] Retention, export, and deletion rules are implemented and tested.
- [ ] No transmission, jamming, spoofing, interception, or third-party control endpoints exist.

### Operations
- [ ] Local startup and shutdown are reproducible.
- [ ] Emergency stop and credential revocation are tested.
- [ ] Backups are encrypted and restore is tested.
- [ ] Monitoring and incident ownership are defined.
- [ ] No secrets are committed to the repository.
- [ ] Costs and operational responsibilities are approved before a pilot.

## 4. Current completion statement

The current project baseline consists of architecture, command registry, synthetic envelope, identity and authorization contract, threat model, resonance metadata contract, topology, API/event contract, operations runbook, and release gates. These are documentation deliverables only.

No Matrix homeserver, Element login, bridge, MCP server, sensor adapter, production credential, or deployment has been created by these documents. No runtime tests are claimed as passed.

## 5. Definition of “project complete”

For a local demonstrator, all Phase D and E evidence must exist and pass. For a private pilot, Phase F must also be approved and complete. For any real resonance data, Phase G must be complete with applicable authorization and privacy review.

A project must not be labelled production-ready merely because the documentation baseline is complete.
