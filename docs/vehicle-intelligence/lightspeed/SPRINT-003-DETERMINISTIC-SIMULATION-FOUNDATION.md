# LIGHTSPEED Sprint 003 — Deterministic Simulation Foundation

**Status:** Initial source slice and test contract committed; local execution not yet verified in this environment.  
**Branch:** `research/human-canine-vitalistics-ark-online-001`  
**Scope:** Pure, deterministic, unit-explicit calculations for research and digital-twin scaffolding.

## Delivered source slice

`src/lightspeed/simulation-core.mjs` provides four pure calculators:
- kinetic energy (joules);
- aerodynamic drag (newtons);
- static displaced-water mass margin (kilograms);
- simplified, well-mixed cabin CO2 estimate (ppm).

`tests/lightspeed/simulation-core.test.mjs` covers nominal calculations, speed-squared drag behavior, a buoyancy arithmetic case, CO2 model behavior, and invalid inputs.

## Model limitations

- No model is vehicle-calibrated. XJ-001 and XJ-002 mass, drag coefficient, frontal area, tire data, and drivetrain data are unknown.
- The buoyancy function computes only a static mass difference. It does not model center of gravity, center of buoyancy, free-surface effects, waves, flooding, dynamic stability, watertight integrity, or safe flotation.
- The CO2 function is an ideal well-mixed approximation. It is not a sensor, alarm, ventilation controller, oxygen monitor, or life-support system.
- No oxygen-generation or oxygen-enrichment control is implemented.
- No actuator, engine, steering, braking, transmission, or marine propulsion control is implemented.
- Outputs are not safety limits, engineering certification, or permission to test a vehicle at speed or in water.

## Next implementation layers

1. Add versioned vehicle/component records with source and confidence metadata.
2. Add deterministic scenario input validation and output provenance.
3. Add uncertainty ranges and sensitivity reporting.
4. Add independently reviewed stability models before any amphibious physical prototype proposal.
5. Add sensor ingestion as read-only, with calibration, timestamps, stale-data detection and fault states.
6. Build an offline-first iPad garage interface after data contracts stabilize.

## Acceptance

- Pure functions have explicit SI units in names and arguments.
- Invalid and non-finite inputs fail closed.
- Tests cover nominal, boundary and invalid-input behavior.
- No function claims physical validation or certified safety.
- Simulation outputs remain separate from physical sensor readings.

**Maturity:** source implementation exists for a small calculation slice; tests are committed but have not been run in this work session. Do not claim test pass until CI or a reproducible local run supplies evidence.
