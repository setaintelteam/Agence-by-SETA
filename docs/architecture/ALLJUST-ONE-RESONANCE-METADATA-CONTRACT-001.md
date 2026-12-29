# ALLjust ONE — Resonance Metadata Service Contract 001

**Status:** Proposed data contract · **Implementation:** Not started  
**Version:** 1.0.0

## 1. Purpose

Define a lawful, privacy-preserving metadata service for authorized radio-environment observations. “Radio tower” and “resonance server” are project concepts, not permission to control infrastructure or inspect private communications.

The initial service is a passive metadata registry and observation API. It does not transmit, jam, spoof, intercept, decode, or control radio equipment.

## 2. Allowed initial functions

- Register a sensor owned or explicitly administered by the operator.
- Report synthetic test observations.
- Record coarse signal/environment measurements that do not contain communications content.
- Query the health and status of an enrolled sensor.
- Aggregate observations for environmental or infrastructure planning.
- Export a user's own authorized sensor records.

## 3. Prohibited functions

- Radio transmission, jamming, interference, spoofing, or impersonation.
- Interception, decoding, recording, or analysis of private communications content.
- Collection of device identifiers or persistent identifiers to track people.
- Covert location tracking or movement reconstruction.
- Control of third-party towers, routers, handsets, vehicles, or other equipment.
- Collection from a sensor without ownership, operator authorization, and applicable legal approval.

Any future transmit-capable or infrastructure-control proposal is outside this contract and requires a separate legal, safety, engineering, and authorization review.

## 4. Observation record

Proposed logical fields:

| Field | Type | Rule |
|---|---|---|
| observation_id | opaque string | Unique, non-semantic identifier |
| sensor_id | opaque string | Enrolled sensor reference |
| observed_at | timestamp | UTC; precision minimized where practical |
| band_label | controlled string | Broad band label only; no private payload |
| measurement_type | enum | e.g. signal_strength, noise_floor, channel_occupancy_estimate |
| measurement_value | number | Unit and calibration metadata required |
| measurement_unit | string | Explicit unit |
| quality_flag | enum | valid, estimated, incomplete, invalid |
| location_cell | optional coarse cell | Omit by default; never expose precise home/person location |
| calibration_ref | optional string | Traceable calibration record |
| provenance | object | Sensor firmware, method, and authorization reference |
| retention_class | enum | Short-lived, aggregate, or user-exported |

No message payload, voice, packet content, subscriber identity, MAC address, IMEI, or personal identifier is permitted in the initial schema.

## 5. Sensor enrollment

Before accepting observations, the service must verify:

- the sensor is owned or operated by the enrolling party;
- the operator has authority to collect the proposed measurements;
- the sensor's capabilities and firmware are documented;
- data minimization and retention settings are configured;
- the sensor credential is unique, revocable, and scoped to that sensor;
- the observation method does not capture communications content or identify people.

Synthetic fixtures must be clearly marked and must never be mixed with real observations without an explicit source label.

## 6. API surface — proposed only

| Operation | Access | Initial state |
|---|---|---|
| `resonance.status` | Read | Proposed |
| `resonance.sensors.list_own` | Read own sensors | Disabled pending implementation |
| `resonance.observations.list_own` | Read own observations | Disabled pending implementation |
| `resonance.observations.aggregate` | Read aggregate data | Disabled pending privacy review |
| `resonance.sensor.enroll` | Write | Disabled |
| `resonance.sensor.revoke` | Write | Disabled |
| RF transmit/control | Prohibited | Not part of system |

Every query must enforce ownership and scope. An administrator's ability to operate the service does not imply permission to view unrelated personal records.

## 7. Privacy and retention

- Collect the minimum data needed for the stated environmental purpose.
- Default to coarse location or no location.
- Keep raw measurements only for a documented short period when necessary.
- Prefer aggregated results for trend analysis.
- Provide export and deletion pathways for user-owned sensor data.
- Keep access logs free of payloads and unnecessary precise location.
- Document any legal basis and required approvals before real-world collection.
- Do not claim that “receive-only” automatically makes a collection lawful; authorization, privacy, and spectrum rules still apply.

## 8. MCP integration

ISH exposes only registry-approved read-only resonance tools in the initial phase. The MCP server must authenticate the caller, verify sensor/data ownership, enforce query bounds, and return provenance and quality flags. Matrix room membership is not a substitute for sensor ownership or MCP authorization.

## 9. Synthetic fixture example

```json
{
  "schema_version": "1.0.0",
  "fixture": true,
  "observation_id": "synthetic-observation-0001",
  "sensor_id": "synthetic-sensor-0001",
  "observed_at": "2026-01-01T00:00:00Z",
  "band_label": "example-band",
  "measurement_type": "noise_floor",
  "measurement_value": -95.0,
  "measurement_unit": "dBm",
  "quality_flag": "estimated",
  "location_cell": null,
  "provenance": {
    "source": "synthetic-fixture",
    "authorization_ref": "fixture-only"
  },
  "retention_class": "short-lived"
}
```

The example is synthetic and does not describe a real sensor or measurement.

## 10. Acceptance criteria

- [ ] Schema rejects communication payloads and personal tracking identifiers.
- [ ] Sensor enrollment requires an authorization record.
- [ ] Sensor credentials are unique and revocable.
- [ ] Ownership is enforced on every read and write.
- [ ] Location is absent or coarse by default.
- [ ] Retention and deletion rules are defined.
- [ ] Synthetic and real observations are distinguishable.
- [ ] No transmit, jam, spoof, intercept, or device-control endpoint exists.
- [ ] Security negative tests pass before any real sensor is connected.

## 11. Non-goals

This document does not authorize radio operation, spectrum use, surveillance, collection from third-party infrastructure, deployment, or purchase of hardware.
