# SETA-1000 Sprint 004 — Evidence and Parameter Registry

**Branch:** research/seta-1000-evidence-registry-v1  
**Posture:** documentation-first; no new spending; no clinical use

## Objective

Create the provenance and review infrastructure required before adding empirical age-, tissue-, cancer-, immune-, or regeneration-related parameters.

## Deliverables

- Versioned JSON Schema for parameter records.
- Empty registry template; no fabricated human values.
- Evidence-class taxonomy: empirical, synthetic_test_only, assumption, derived.
- Status lifecycle and independent review gates.
- Data dictionary and endpoint-separation rules.
- Execution log and documentation index update.

## Acceptance gates

- Unknown values remain null/unknown, never guessed.
- Synthetic fixtures cannot be accepted for empirical calibration.
- Every empirical record has source, target context, extraction method, uncertainty, licensing terms, and review status.
- Cross-species, cross-tissue, age extrapolation, and endpoint substitutions are explicit and justified.
- Simulation reports can pin an immutable registry version and record IDs.

## Next sprint candidates

1. Add schema validation tests and registry linting.
2. Add immutable registry snapshot manifests and content hashes.
3. Create a source-screening workflow for open, appropriately licensed datasets.
4. Build age/tissue parameter interfaces that refuse missing or mismatched inputs.
5. Design external-validation and calibration report templates.

## Stop conditions

Do not purchase datasets, run paid inference, populate unverified clinical parameters, issue clinical recommendations, or deploy health-system integrations. Do not claim that a simulation proves extreme longevity.
