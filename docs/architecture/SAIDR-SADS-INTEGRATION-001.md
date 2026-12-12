# SAIDR-SADS-INTEGRATION-001 — SETA Architecture and Interface Boundaries

**Version:** 0.1.0 (proposal)  
**Maturity:** L2 — logical architecture only  
**Systems:** SAIDR-001, SADS-001, Agence by SETA, ATLAS, SF-001, SETA Console

## 1. Architecture overview

SAIDR-001 produces structured animal-research observations and welfare states. SADS-001 produces equipment-health and handler-facing safety alerts. Both systems may publish permission-controlled records to SF-001 through versioned interfaces. Agence may analyze authorized records and prepare reports. ATLAS may run simulations using synthetic or de-identified data. The SETA Console presents records and requires human confirmation for consequential actions.

No integration grants an agent authority to dispatch an animal, control an animal-worn device, change training, or contact a third party without explicit human authorization.

## 2. Trust boundaries

- **Animal/handler boundary:** only the handler conducts and supervises sessions; animal withdrawal is respected.
- **Device boundary:** sensors and third-party APIs are untrusted inputs; validate freshness, units, identity, and calibration.
- **Agent boundary:** Agence agents are advisory and least-privileged.
- **Registry boundary:** SF-001 stores provenance and permissions; a record's presence does not prove its truth.
- **Simulation boundary:** ATLAS output is simulated, never real-world animal evidence.
- **Operator boundary:** human approvals are explicit, scoped, time-limited, and auditable.

## 3. Data flows

### Observation flow
1. Handler creates a session with an approved protocol.
2. Handler records direct observations and participation state.
3. Optional sensor data is attached with source and calibration metadata.
4. Validation checks schema, timestamps, units, and required welfare fields.
5. Authorized records are stored with provenance and access policy.
6. Agence may produce a draft analysis with references to source records.
7. Handler/reviewer accepts, corrects, or rejects the interpretation.

### Defensive alert flow
1. A device or authorized provider emits a measurement.
2. SADS validates source identity, freshness, units, and sensor health.
3. SADS creates an alert with uncertainty and limitations.
4. Console notifies the handler.
5. Handler chooses any response.
6. Outcome is recorded for later evaluation.

## 4. Proposed interface envelopes

### Observation envelope
Required fields: `schema_version`, `event_id`, `occurred_at_utc`, `animal_ref`, `handler_ref`, `protocol_ref`, `participation_state`, `direct_observation`, `evidence_class`, `provenance`, `access_policy`.

Optional fields: `environment_measurements`, `handler_interpretation`, `welfare_review`, `location_ref`, `attachments`.

### Alert envelope
Required fields: `schema_version`, `alert_id`, `created_at_utc`, `source_ref`, `alert_type`, `severity`, `confidence`, `limitations`, `recommended_handler_review`, `acknowledgement_state`, `provenance`.

Alert severity and confidence are separate. A high-severity alert can still have low confidence and must say so.

## 5. Proposed system responsibilities

| System | Owns | Does not own |
|---|---|---|
| SAIDR-001 | Research protocols and observation records | Safety actuation or autonomous dispatch |
| SADS-001 | Alerts, equipment status, recovery procedures | Animal training or threat engagement |
| SETA | Shared contracts, governance, identity, and policy | Unverified claims |
| Agence | Research coordination and advisory analysis | Independent authority to act |
| ATLAS | Synthetic simulation and scenario testing | Real-world evidence |
| SF-001 | Provenance, records, permissions, and audit references | Automatic truth certification |
| SETA Console | Human-facing review and approval | Autonomous consequential action |

## 6. Security requirements

- Least privilege and explicit scopes for every agent and integration.
- Encryption in transit and at rest where supported.
- No secrets in source control or observation payloads.
- Restricted location precision and default-off sharing.
- Audit access to identity and location records.
- Validate external data; defend against stale, malformed, replayed, and spoofed inputs.
- Separate test fixtures from live records.
- No production credentials or live device control in initial releases.

## 7. Agent permissions

Initial agent permissions are read-only over explicitly authorized, de-identified or pseudonymous records. Agents may classify, summarize, compare, and draft recommendations. They may not alter source observations, grant access, contact people, change device settings, issue animal commands, or perform external actions. Corrections are new, attributable records.

## 8. Failure behavior

Missing, stale, malformed, or unauthenticated inputs are rejected or marked unavailable. No sensor reading is treated as a safe-state guarantee. If the registry or network is unavailable, local handler instructions remain authoritative. Simulation failures cannot trigger real-world actions.

## 9. Acceptance criteria

- Data envelopes are versioned and schema-validated.
- Source observation and model interpretation remain separate.
- Agent access is read-only and scoped.
- Simulation data is labeled and segregated.
- Location privacy is enforced.
- Human confirmation gates consequential actions.
- Failure and stale-data cases have tests.
- No production integration is claimed until independently verified.
