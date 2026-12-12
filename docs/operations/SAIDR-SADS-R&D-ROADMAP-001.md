# SAIDR-SADS-R&D-ROADMAP-001 — Research and Delivery Plan

**Version:** 0.1.0 (proposal)  
**Maturity:** L2 planning baseline  
**Budget posture:** no new spending authorized  
**Initial execution posture:** documentation and software-only test mode

## 1. Goal

Deliver a reviewable, welfare-first specification and a testable software foundation for SAIDR-001 and SADS-001. Physical hardware and field deployment remain gated by later independent review and explicit authorization.

## 2. Work packages

| Work package | Deliverable | Exit evidence |
|---|---|---|
| WP0 Governance | Scope, non-goals, welfare, privacy, authority | Approved documents and review record |
| WP1 Data contracts | Observation, alert, animal profile, session schemas | Positive/negative schema fixtures |
| WP2 Research UX | Session log and welfare checklist prototype | Local tests with synthetic fixtures |
| WP3 Defensive logic | Alert classification and offline recovery workflow | Deterministic tests for stale/missing data |
| WP4 Agent boundaries | Read-only agent role and permission matrix | Tests rejecting write/dispatch permissions |
| WP5 Simulation | ATLAS synthetic scenarios | Clearly labeled simulation reports |
| WP6 Independent review | Welfare, security, and technical assessment | Signed review findings and resolved blockers |
| WP7 Hardware evaluation | Commercial device comparison only after approval | Manufacturer documents and welfare fit review |
| WP8 Controlled field evaluation | Handler-supervised low-risk testing | Approved protocol, consent, adverse-event plan, results |

## 3. Recommended sequence

### Sprint A — Documentation foundation
- Commit SAIDR-001 and SADS-001 specifications.
- Commit welfare protocol and integration boundaries.
- Publish roadmap and requirements traceability.
- Review naming, scope, and non-goals.

### Sprint B — Schemas and synthetic fixtures
- Define JSON Schema contracts for animal profile, observation, session, welfare event, and defensive alert.
- Add valid and invalid fixtures.
- Add validation to the repository's existing aggregate test command only after inspecting its conventions.
- Do not include real animal data in fixtures.

### Sprint C — Software-only prototype
- Build a local session recorder and review interface.
- Implement alert state logic against synthetic sensor inputs.
- Add offline recovery checklist.
- Add access-control and location-redaction tests.

### Sprint D — Independent review
- Veterinary/qualified behavior review of welfare and equipment requirements.
- Security review of identity, location, and agent permissions.
- Technical review of sensor limitations and alert semantics.
- Resolve blockers before hardware selection.

### Sprint E — Optional equipment evaluation
- Compare existing commercial products without purchasing.
- Document mass, fit, materials, battery, radio, water/temperature ratings, privacy terms, and vendor support.
- Obtain independent fit/welfare review before any animal-worn trial.

### Sprint F — Controlled field evaluation
- Requires separate written authorization, reviewed protocol, veterinary/ethics determination where applicable, and adverse-event process.
- Handler remains with the animal.
- Begin only with familiar, safe, voluntary activities.
- Stop on any welfare concern.

## 4. Release gates

- **Gate 0 — Documentation:** coherent scope and non-goals; welfare policy approved.
- **Gate 1 — Data safety:** schemas, privacy rules, and test fixtures pass.
- **Gate 2 — Software:** synthetic-data tests pass; agents remain read-only.
- **Gate 3 — Independent review:** welfare, security, and technical blockers resolved.
- **Gate 4 — Hardware review:** device documentation and fit assessment approved.
- **Gate 5 — Field authorization:** written protocol and human supervision in place.

Passing a software gate does not authorize the next physical-world gate automatically.

## 5. Success metrics

- 100% of observation records include evidence class and provenance.
- 100% of sessions include participation state and welfare review.
- 0 autonomous animal-dispatch or aversive-control pathways.
- 100% of external agent operations are read-only in initial releases.
- 100% of alerts expose source, data age, uncertainty, and limitations.
- All known failure modes have deterministic tests.
- No precise location is shared without explicit permission.

These are design targets; they are not claims of achieved performance.

## 6. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Overinterpretation of behavior | Separate observation, interpretation, and hypothesis |
| Animal stress or injury | Voluntary participation, stop rules, independent welfare review |
| False or missed alerts | Sensor calibration, uncertainty, failure-state tests |
| Location exposure | Data minimization, restricted precision, access audit |
| Agent overreach | Read-only scopes and explicit human approval |
| Simulation mistaken for evidence | Separate synthetic namespace and labels |
| Vendor/device limitations | Manufacturer documentation and no unsupported safety claims |
| Scope expansion | Change control and explicit acceptance gates |

## 7. Current status

All work packages are proposed. No hardware is selected, no animal-worn prototype is authorized, no field trial is approved, and no production service exists. The first sprint should remain documentation and synthetic-data architecture.
