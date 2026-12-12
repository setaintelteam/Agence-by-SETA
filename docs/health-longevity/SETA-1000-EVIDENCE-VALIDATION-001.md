# SETA-1000 Evidence Validation Engine 001

## Purpose
Validate registry record completeness, provenance, uncertainty bounds, review state, and exact target-context compatibility before a record enters a research workflow. This is a deterministic software gate, not a scientific peer review and not a clinical validation system.

## Use
`validateParameterRecord(record, options)` checks one record. `validateRegistry(registry, options)` checks all records, duplicate IDs, and emits a stable machine-readable report. Set `options.targetContext` to the exact requested values for species, tissueOrSystem, ageRange, and endpoint. Missing or unequal context fails closed.

For a calibration screening pass, set `options.forCalibration: true`. Eligibility is true only for an error-free empirical record with validated status, explicit calibration acceptance, and documented independent review. The validator does not itself establish that the underlying evidence is correct.

## Non-negotiable controls
- `synthetic_test_only` records are rejected when calibration is requested and can never receive calibration eligibility.
- Empirical records require a recognized source type, a persistent identifier or URL, and a source location for extraction.
- Uncertainty bounds are checked for internal ordering; missing or unreported uncertainty is not silently converted into certainty.
- Species, tissue/system, age range, and endpoint must match the target exactly. Unknown context is not treated as a match.
- Assumptions and derived values retain warnings identifying them as non-empirical.
- Duplicate record identifiers invalidate the registry report.

## Endpoint discipline
The endpoint field must distinguish the quantity being measured (for example, cellular transition, lesion incidence, clinical cancer incidence, cancer-specific mortality, all-cause mortality, organ function, disability-free survival, or quality of life). These are not interchangeable.

## Limitations
This implementation checks a focused set of registry contracts in Node.js without third-party dependencies. It is not a complete JSON Schema 2020-12 implementation; the schema remains the canonical structural specification. It does not resolve citations, verify licenses, judge study quality, estimate biological parameters, or establish causality. A green report means only that the encoded checks passed.

All fixtures are synthetic software tests. No human biological parameter values are added. No clinical use, dosing, treatment selection, or lifespan prediction is supported.
