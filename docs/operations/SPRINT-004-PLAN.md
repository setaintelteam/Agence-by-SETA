# Sprint 004 — SAIDR-001 and SADS-001 Foundation

**Sprint ID:** SPRINT-004  
**Planning status:** Proposed 2026-12-12  
**Proposed execution window:** 2027-01-07 through 2027-01-20 (two weeks)  
**Dependency:** Sprint 003 planned window ends 2027-01-06  
**Status:** Plan only; execution has not begun  
**Budget posture:** No new spending authorized

## Sprint goal

Turn the SAIDR-001 and SADS-001 documentation baseline into versioned, testable, software-only contracts and synthetic-data workflows. Preserve animal welfare, privacy, and human authority as release-blocking constraints.

## Workstreams

### S4-A — Requirements and welfare review (P0)
**Deliverables**
- Review SAIDR-001, SADS-001, and SAIDR-WELFARE-001 for consistency.
- Create a traceability matrix from requirements to tests and owners.
- Identify questions requiring veterinary, qualified behavior, legal, or ethics review.

**Acceptance**
- Every requirement has a unique ID, rationale, verification method, and status.
- No field or wearable test is authorized by documentation approval alone.
- Welfare stop conditions and voluntary participation remain mandatory.

### S4-B — Data contracts and synthetic fixtures (P0)
**Deliverables**
- JSON Schemas for animal profile, research session, observation, welfare event, and defensive alert.
- Synthetic positive and negative fixtures.
- Explicit schema versioning and privacy classifications.

**Acceptance**
- Schemas validate with the repository's pinned Draft 2020-12 validator.
- Invalid timestamps, missing provenance, invalid participation states, stale sensor metadata, and excess location precision are rejected or flagged.
- No real animal, handler, or location data appears in fixtures.

### S4-C — Software-only observation prototype (P1)
**Deliverables**
- Local session and observation recorder using synthetic fixtures.
- Separate direct observation from handler interpretation and model-generated analysis.
- Welfare state and stop-work checklist.

**Acceptance**
- Data can be created, validated, reviewed, and exported locally.
- Source observations are immutable; corrections are attributable new records.
- No external calls or physical device control.

### S4-D — Defensive alert and recovery logic (P1)
**Deliverables**
- Deterministic alert-state evaluator.
- Offline recovery checklist and communication-loss state.
- Synthetic scenarios for stale readings, missing GPS, low battery, network loss, false alarms, and sensor-health failure.

**Acceptance**
- Every alert exposes source, data age, uncertainty, and limitations.
- Unknown or stale readings never imply safe conditions.
- All consequential responses require handler confirmation.

### S4-E — Agent permission and security review (P1)
**Deliverables**
- Read-only agent permission matrix.
- Location access and retention policy.
- Negative tests for write, dispatch, external-contact, and animal-control attempts.

**Acceptance**
- Agents cannot modify source observations, change equipment settings, dispatch animals, or contact third parties.
- Sensitive location is restricted and sharing is off by default.
- Access events are attributable.

### S4-F — Sprint review and carryover (P2)
**Deliverables**
- Test evidence, unresolved issues, risk review, and updated documentation checklist.
- Recommendation for whether a later independent review is ready.

**Acceptance**
- No feature is marked implemented or tested without evidence.
- Hardware and field research remain gated.

## Cadence

| Period | Focus | Evidence |
|---|---|---|
| Days 1–3 | Requirements review and traceability | Reviewed matrix and open questions |
| Days 4–6 | Schemas and synthetic fixtures | Validator output and negative tests |
| Days 7–9 | Observation software prototype | Local test results and sample synthetic records |
| Days 10–11 | Defensive alerts and recovery | Deterministic scenario results |
| Days 12–13 | Agent security and privacy review | Permission tests and review findings |
| Day 14 | Sprint review | Accepted work, blockers, carryovers, and next recommendation |

## Guardrails

- No new spending, subscriptions, paid usage, or hardware purchases.
- No animal-worn prototype, live sensor deployment, or field trial.
- No autonomous animal dispatch, attack/pursuit/confrontation behavior, aversive control, or invasive interface.
- No live personal or precise location data in test fixtures.
- No external side effects or production integrations.
- No medical or behavioral diagnosis by software.
- No claims of validated animal communication from correlation or anecdotal observation.
- Human handler remains responsible for care and all field decisions.

## Definition of done

- [ ] S4-A requirements traceability and welfare review accepted.
- [ ] S4-B schemas and synthetic positive/negative fixtures pass validation.
- [ ] S4-C software-only observation prototype passes local tests.
- [ ] S4-D defensive alert and recovery scenarios pass deterministic tests.
- [ ] S4-E agent permission and location privacy tests pass.
- [ ] Security and welfare review findings recorded.
- [ ] Documentation checklist and execution log updated.
- [ ] Hardware and field work remain separately gated.

## Dependencies and blockers

- Sprint 003 outcomes may affect repository tooling and CI conventions.
- Veterinary/qualified behavior review is not yet obtained.
- Device vendors and hardware have not been selected.
- No identity/location service or durable SF-001 backend is certified.
- Hosted CI status must be verified before relying on it.

## Related documents

- [SAIDR-001](../../specs/sreek-forces/SAIDR-001.md)
- [SADS-001](../../specs/sreek-forces/SADS-001.md)
- [Welfare protocol](../governance/SAIDR-WELFARE-PROTOCOL-001.md)
- [Integration architecture](../architecture/SAIDR-SADS-INTEGRATION-001.md)
- [R&D roadmap](SAIDR-SADS-R&D-ROADMAP-001.md)
- [Documentation checklist](DOCUMENTATION-CHECKLIST.md)
