# SADS-001 — SREEK Animal Defensive Support System

**Program:** SREEK Forces  
**Version:** 0.1.0 (proposal)  
**Maturity:** L2 — architecture and requirements proposed; no hardware implementation or deployment claim  
**Parent program:** SAIDR-001  
**Posture:** prevention, detection, communication, avoidance, recovery, and continuity

## 1. Mission

Provide a handler-controlled safety and continuity layer for a one-handler/one-animal research partnership. SADS-001 helps identify measurable environmental hazards, maintain communications, support safe navigation, and recover a separated animal. It does not turn an animal into a defensive weapon or substitute for human judgment.

## 2. Design principles

- Welfare-first and non-invasive.
- Advisory alerts; human-confirmed actions.
- Fail-safe behavior when power, location, sensors, or communications fail.
- Minimal data collection and restricted location precision.
- No covert monitoring of unrelated people.
- No autonomous pursuit, confrontation, attack, apprehension, or dispatch.
- No shock, pain, aversive stimulation, or automatic correction.
- Existing commercial devices preferred for the first evaluation; custom hardware deferred.

## 3. System boundary

SADS-001 may receive:
- Handler-entered status and emergency contacts.
- Animal identity and recovery information authorized by the handler.
- Location data from a selected tracking device.
- Environmental measurements from identified sensors.
- Weather or route advisories from authorized data providers.
- Equipment battery and connectivity status.

SADS-001 may produce:
- Handler-facing alerts with source, timestamp, confidence, and limitations.
- Safe-route suggestions for handler review.
- Communications and recovery checklists.
- Equipment-health summaries.
- Incident records.

It must not issue commands to an animal, train an animal, activate a harmful device, or take external action without human authorization.

## 4. Subsystem register

| ID | Subsystem | Responsibility |
|---|---|---|
| SADS-CORE | Defensive controller | State, alert routing, and safe fallback |
| SADS-ID | Identity and recovery profile | Authorized animal identification and contact details |
| SADS-GPS | Location support | Handler-controlled location and recovery |
| SADS-ENV | Environmental safety | Measured conditions and source quality |
| SADS-COMM | Communications | Handler/emergency contact and fallback procedures |
| SADS-ALERT | Alert intelligence | Severity, uncertainty, acknowledgement, and escalation |
| SADS-NAV | Safe navigation | Avoidance and handler-reviewed route options |
| SADS-REC | Recovery | Lost/separated animal response checklist |
| SADS-DATA | Information security | Encryption, access, audit, and retention |
| SADS-POWER | Power management | Battery status, low-power warnings, safe shutdown |

## 5. Alert contract

Every alert contains:
- `alert_id`, `created_at_utc`, and `system_version`.
- `source_type`, `source_id`, and sensor calibration/health status where applicable.
- Measured value, unit, and timestamp when available.
- Severity and confidence as separate fields.
- Known limitations and possible false-positive causes.
- Recommended handler review action.
- Acknowledgement and resolution state.

An alert must never present an unverified inference as a confirmed hazard. Sensor failure or stale data must be visible and must not be interpreted as a safe condition.

## 6. Defensive response

1. Detect an alert or handler-reported concern.
2. Check source freshness, sensor health, and uncertainty.
3. Notify the handler using a clear, accessible message.
4. Offer non-confrontational options: stop, move away, seek shelter, contact assistance, or follow the recovery plan.
5. Require the handler to choose and confirm any action.
6. Record the outcome and any false alarm or missed detection.

## 7. Hardware requirements

Initial evaluation may consider a removable, lightweight, commercially available location tag and a handler-carried phone or tablet. No custom animal-worn electronics are authorized by this specification.

Any later wearable evaluation requires:
- Measured mass and fit assessment by a qualified professional.
- No restriction of gait, breathing, hearing, vision, or natural behavior.
- No pressure points, exposed conductive surfaces, sharp edges, snag hazards, or unsafe heat.
- Water and temperature ratings appropriate to documented use.
- Manual removal and immediate discontinuation if discomfort occurs.
- Battery and radio safety documentation from the manufacturer.
- Independent welfare review before field trials.

No neural interface, stimulation electrode, weapon, deterrent, or aversive actuator is within scope.

## 8. Environmental measurement

Candidate data sources include temperature, humidity, particulate matter, air-quality indicators, weather advisories, ambient noise levels, and route/terrain information. Each source must state units, calibration, sampling interval, data age, and known limitations.

Animal behavior is not a substitute for an environmental instrument. A behavioral change may prompt handler observation, but cannot alone establish the presence, identity, or cause of a hazard.

## 9. Communications and recovery

The handler maintains a current emergency contact list, veterinary contact details, animal identification information, and a locally accessible recovery plan. The application must clearly indicate when connectivity is unavailable. Offline instructions must remain available without a cloud connection.

Location sharing is off by default unless the handler explicitly enables it for a defined purpose. Share the least precise location sufficient for the task; apply time limits and access logs.

## 10. Security and privacy

- Encrypt data in transit and at rest where supported.
- Use role-based, least-privilege access.
- Keep secrets and credentials out of source control.
- Log access to sensitive location and identity records.
- Define retention and deletion behavior before collecting live data.
- Do not collect or identify bystanders.
- Do not provide public tracking links by default.
- Treat connected-device and third-party data as untrusted until validated.

## 11. Failure modes

| Failure | Required behavior |
|---|---|
| GPS unavailable | Show location unavailable; use handler's local recovery plan |
| Sensor stale or uncalibrated | Mark reading unreliable; do not claim safe conditions |
| Network lost | Show offline state; preserve local emergency instructions |
| Battery low | Alert handler; prioritize essential functions |
| False alarm | Allow acknowledgement and correction; retain audit history |
| Unauthorized access | Deny, log, and notify according to security policy |
| Application failure | No device-side action; handler uses independent safety plan |

## 12. Acceptance criteria

SADS-001 reaches L2 acceptance when:
1. Alert schema and severity semantics are versioned.
2. Failure states are explicit and fail-safe.
3. Human confirmation is required for consequential actions.
4. No harmful actuator or autonomous animal-control pathway exists.
5. Location privacy and access policies are defined.
6. Offline recovery instructions are documented.
7. Simulated test cases cover sensor failure, stale data, network loss, false alarms, and unauthorized access.
8. Hardware evaluation remains blocked until welfare and manufacturer safety review.

## 13. Maturity and limitations

This is a design specification only. No hardware has been selected, tested, certified, or deployed. GPS and environmental sensors have known limitations; the system cannot guarantee safety or replace direct supervision, emergency services, or veterinary care.
