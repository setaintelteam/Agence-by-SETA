# LIGHTSPEED Sprint 005 — Mechanical Intelligence Lab

**Status:** Inspection catalog, vehicle-specific worksheet generator, dependency notes, tests and JSON catalog committed.  
**Branch:** `research/human-canine-vitalistics-ark-online-001`  
**Execution boundary:** read-only documentation/data layer; no vehicle actuation or physical testing.

## Delivered

- `src/lightspeed/mechanical-catalog.mjs`: inspection slots for engine, transmission, transfer case, axles, suspension, steering, brakes, wheels/tires, body, electrical and safety systems.
- `createInspectionWorksheet(vehicleId)`: creates a separate unknown-by-default worksheet for either registered XJ.
- `getDependencyNotes(system)`: returns qualified conceptual interface notes, not a verified vehicle wiring or driveline diagram.
- `tests/lightspeed/mechanical-catalog.test.mjs`: covers catalog coverage, separate worksheets, unknown values, filtering and invalid identifiers.
- `specs/vehicle-intelligence/lightspeed/xj-mechanical-catalog.v1.json`: machine-readable inventory index.

## Evidence discipline

Every inspection record must retain the vehicle ID, component ID, status, value, unit, source, observation date and uncertainty when measured. Unknown remains unknown. Reported information is not promoted to observed or verified without evidence.

No year-specific factory fitment has been assumed for XJ-002. The registry does not infer engine displacement, transfer case, axle type, axle ratio, tire size, brake configuration or lift height. XJ-001's reported lift remains unverified.

## Next: Sprint 006 — Evidence Capture and Garage Interface Contract

1. Define a versioned inspection-record schema with provenance and validation.
2. Add safe photo/document evidence references without storing personal secrets.
3. Define local-first export/import and conflict handling.
4. Create an iPad-friendly read-only garage UI specification.
5. Add vehicle profile completeness indicators that distinguish unknown from failed inspection.
6. Define future read-only sensor ingestion and stale-data handling.

## Acceptance and limitations

- Inspection prompts do not imply installed components.
- Worksheets are separate per vehicle and default every slot to unknown.
- Dependency notes are conceptual and explicitly qualified.
- No torque specs, repair procedures, safety clearances or roadworthiness determinations are generated.
- Tests are committed but not reported as passed until run under the repository's Node.js 20+ test environment.
