# Vitalistics Research Record 001

**Status:** Draft data contract (L2).  
**Schema:** `schemas/vitalistics/research-record/1.0.0.schema.json`  
**Data posture:** synthetic, public aggregate, published reference, or environmental sample only.

## Purpose

Define a typed record for a quantity used in Vitalistics worksheets and research simulations. The record preserves units, time basis, evidence class, evidence level, method, uncertainty, context, provenance, and limitations so a derived number cannot be detached from its assumptions.

## Evidence separation

- `observed_measurement`: a measurement with a declared method and source.
- `curated_reference`: a value transcribed from a cited reference source.
- `model_assumption`: an explicit model input, not an observation.
- `derived_quantity`: a calculated value whose inputs and formula must be traceable.
- `simulation_output`: output from a bounded computational model.
- `hypothesis`: a proposed explanation or expected relationship.

Evidence level uses the Vitalistics ladder E0–E6: idea, formalized, computed, calibrated, validated, replicated, and translation review. Schema validity is not scientific validation.

## Required measurement context

Every record requires:
- subject/system class;
- variable and numeric value;
- unit and time basis;
- evidence class and evidence level;
- method;
- uncertainty status;
- population/system and conditions;
- source kind and reference;
- recording time and recorder;
- at least one limitation.

A missing unit or time basis is invalid. Incompatible dimensions must be rejected by a later arithmetic validator rather than silently converted.

## Privacy boundary

The schema excludes private personal-record subject classes. Public repository fixtures must contain synthetic examples or appropriately licensed public references/aggregates. Do not commit personal medical records, identifiers, private recordings, or member-level health information.

## Validation

Run `npm run validate:vitalistics-records`; included in `npm run validate:all`. The current validator covers one synthetic positive fixture and negative fixtures for a missing unit and a disallowed private-record class.

## Limitations

This contract does not validate biological plausibility, calibration, clinical relevance, causal inference, or model performance. It does not authorize diagnosis, prognosis, treatment, dosing, or human/animal intervention. Any future real-world application requires independent scientific and domain review.
