# SAIDR-SADS-RTM-001 — Requirements Traceability Matrix

**Version:** 0.1.0  
**Maturity:** L2 draft; internal traceability artifact, independent review pending  
**Applies to:** SAIDR-001, SADS-001, SAIDR-WELFARE-001, SAIDR-SADS-INTEGRATION-001  
**Verification posture:** documentation review and synthetic software tests only

## 1. Purpose

Map each system requirement to its source, verification method, evidence artifact, and current status. This matrix is a tracking instrument; it is not an independent welfare approval, legal determination, or authorization for field research.

## 2. Status definitions

- **DRAFTED:** requirement is documented and traceable.
- **TESTED:** a repeatable software test has passed.
- **REVIEW_PENDING:** qualified independent review is still required.
- **BLOCKED:** work cannot proceed until a stated prerequisite is satisfied.
- **NOT_AUTHORIZED:** hardware or field activity is not approved by this program baseline.

## 3. SAIDR-001 requirements

| ID | Requirement | Source | Verification | Evidence | Status |
|---|---|---|---|---|---|
| SAIDR-R-001 | Animal participation is voluntary; disengagement ends or pauses the activity without penalty. | SAIDR-001 §3, §8; Welfare §2–4 | Protocol review; session-state negative tests | Welfare protocol; session schema | DRAFTED |
| SAIDR-R-002 | Handler remains with and supervises the animal during all field activities. | SAIDR-001 §3 | Review of session and field plan | SAIDR-001 | DRAFTED |
| SAIDR-R-003 | No attack, pursuit, apprehension, intimidation, or confrontation training is permitted. | SAIDR-001 §2 | Scope review and prohibited-action test design | SAIDR-001 | DRAFTED |
| SAIDR-R-004 | Direct observations, measurements, interpretations, and hypotheses remain distinct. | SAIDR-001 §5 | Schema validation and record review | Observation schema; synthetic fixtures | TESTED |
| SAIDR-R-005 | Research records use pseudonymous references and minimum-necessary data. | SAIDR-001 §7 | Schema review and privacy tests | Animal profile schema; integration architecture | DRAFTED |
| SAIDR-R-006 | Research methods are reward-based, safe, brief, and appropriate to the individual animal. | SAIDR-001 §4; Welfare §3 | Qualified welfare review | Welfare protocol | REVIEW_PENDING |
| SAIDR-R-007 | Animal behavior alone is not treated as proof of a hazard, message, intent, or extraordinary capability. | SAIDR-001 §5; SADS §8 | Content review and agent output tests | SAIDR-001; SADS-001 | DRAFTED |
| SAIDR-R-008 | A welfare concern stops the activity and blocks progression until appropriately reviewed. | Welfare §5, §10 | Stop-state tests and independent review | Welfare protocol; welfare-event schema | DRAFTED |
| SAIDR-R-009 | Synthetic data is visibly marked and is never represented as real animal evidence. | Integration §3, §8 | Fixture inspection and data namespace tests | Ten synthetic fixtures | TESTED |
| SAIDR-R-010 | No invasive interface, neural stimulation, or aversive actuator is within scope. | SAIDR-001 §2; SADS §2, §7 | Architecture and bill-of-materials review | SAIDR-001; SADS-001 | NOT_AUTHORIZED |

## 4. SADS-001 requirements

| ID | Requirement | Source | Verification | Evidence | Status |
|---|---|---|---|---|---|
| SADS-R-001 | Alerts are advisory and require human confirmation for consequential action. | SADS-001 §2, §5–6 | Schema test and action-boundary tests | Defensive alert schema | TESTED |
| SADS-R-002 | Alert severity and confidence are separate fields. | SADS-001 §5 | Schema validation | Defensive alert schema | TESTED |
| SADS-R-003 | Every alert identifies source, data age, limitations, and acknowledgement state. | SADS-001 §5 | Schema validation and synthetic fixtures | Defensive alert schema | TESTED |
| SADS-R-004 | Missing, stale, uncalibrated, or unavailable readings are not treated as proof of safety. | SADS-001 §8, §11 | Deterministic failure-state tests | SADS-001; future S4-D tests | DRAFTED |
| SADS-R-005 | No autonomous animal dispatch, pursuit, confrontation, or harmful actuation exists. | SADS-001 §2–3 | Permission and interface negative tests | SADS-001; future S4-E tests | DRAFTED |
| SADS-R-006 | Precise location sharing is disabled by default and access is restricted. | SADS-001 §9–10 | Configuration and access-control tests | Integration architecture; animal profile schema | DRAFTED |
| SADS-R-007 | Offline handler recovery instructions remain available during network loss. | SADS-001 §9, §11 | Offline-mode scenario test | SADS-001; future S4-D tests | DRAFTED |
| SADS-R-008 | Hardware evaluation is blocked until manufacturer safety information and independent fit/welfare review are complete. | SADS-001 §7, §12 | Gate review | SADS-001; Welfare protocol | BLOCKED |
| SADS-R-009 | Third-party sensor inputs are treated as untrusted until source, freshness, units, and calibration are checked. | SADS-001 §3, §8, §10 | Input validation and spoof/stale-data tests | SADS-001; future S4-D tests | DRAFTED |
| SADS-R-010 | No custom animal-worn hardware is authorized by this specification. | SADS-001 §7, §12 | Release gate review | SADS-001 | NOT_AUTHORIZED |

## 5. Welfare requirements

| ID | Requirement | Source | Verification | Evidence | Status |
|---|---|---|---|---|---|
| WEL-R-001 | Food, water, sleep, veterinary care, and social contact are never withheld for research. | Welfare §2 | Protocol review | Welfare protocol | DRAFTED |
| WEL-R-002 | Handler can stop any session immediately and without justification. | Welfare §2, §4 | Session-state tests | Session schema; welfare protocol | DRAFTED |
| WEL-R-003 | Equipment must not create movement, breathing, hearing, vision, pressure, heat, skin, or snag hazards. | Welfare §6; SADS §7 | Qualified equipment/fit review | Welfare protocol; SADS-001 | REVIEW_PENDING |
| WEL-R-004 | Injury, illness, sustained distress, or unsafe conditions trigger stop-work and appropriate professional advice. | Welfare §5 | Stop-state tests and qualified review | Welfare protocol | REVIEW_PENDING |
| WEL-R-005 | Any unresolved welfare concern blocks equipment testing and field deployment. | Welfare §10 | Release-gate audit | Welfare protocol | DRAFTED |

## 6. Integration and information security requirements

| ID | Requirement | Source | Verification | Evidence | Status |
|---|---|---|---|---|---|
| INT-R-001 | Agence agents have read-only access to explicitly authorized research records in the initial release. | Integration §7 | Permission-denial tests | Integration architecture; future S4-E tests | DRAFTED |
| INT-R-002 | ATLAS simulations are segregated and labeled; simulation output is never presented as real-world evidence. | Integration §2, §5 | Namespace and output-label tests | Integration architecture | DRAFTED |
| INT-R-003 | Source observations are immutable; corrections are attributable new records. | Integration §3, §7 | Recorder tests | Future S4-C tests | DRAFTED |
| INT-R-004 | Sensitive location and identity data are access-controlled, minimized, and audited. | Integration §6; SADS §10 | Security review and access tests | Integration architecture; future S4-E tests | REVIEW_PENDING |
| INT-R-005 | External inputs are validated for malformed, stale, replayed, and spoofed data. | Integration §6, §8 | Adversarial synthetic test cases | Future S4-D/S4-E tests | DRAFTED |
| INT-R-006 | No live personal data or precise location appears in test fixtures. | Sprint 004 §Guardrails | Fixture inspection | `examples/saidrsads/` | TESTED |

## 7. Open independent-review questions

1. What veterinary or qualified animal-behavior review is appropriate for the intended species, age, health, and proposed enrichment methods?
2. Does any proposed research activity meet a definition requiring institutional animal-care or ethics review, and which authority determines that?
3. What local, state, and federal rules apply if any future activity is described as service-animal work, detection work, or public-access work?
4. What manufacturer evidence and independent fit evaluation would be required before considering any wearable?
5. What data retention period and deletion workflow are proportionate for animal behavior and location records?
6. Who is the independent reviewer, what qualifications are required, and how are conflicts of interest handled?

No answer to these questions is assumed by this matrix. Obtain qualified review before proceeding beyond software-only work.

## 8. Gate summary

- **Documentation gate:** draft specifications and traceability are present.
- **Schema gate:** five schemas and ten synthetic fixture checks passed in GitHub Actions on commit `57de0cbf3afb47caead11e2f9226a9c0892913b0`.
- **Software prototype gate:** not yet started.
- **Independent welfare/security review:** pending.
- **Hardware and field gates:** not authorized.

## 9. Change control

Update this matrix with every requirement change. Do not change a status to TESTED without reproducible test evidence or to REVIEWED without a named qualified reviewer and documented findings. Keep the requirement identifier stable across revisions.
