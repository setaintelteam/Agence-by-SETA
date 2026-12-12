# SETA-1000 Empirical Parameter and Evidence Registry 001

**Status:** Schema and governance contract; no biological parameter values populated  
**Schema:** ../schemas/longevity-parameter-record-001.schema.json  
**Template:** SETA-1000-PARAMETER-REGISTRY-001.template.json

## Purpose

Create an auditable chain from a model input back to the evidence that supports it. The registry is designed to prevent synthetic values, assumptions, derived quantities, and empirical estimates from being silently mixed.

The initial registry is intentionally empty. No human, animal, tissue, age-specific, cancer, immune, regeneration, or longevity estimates are asserted by this sprint.

## Four value classes

- **empirical:** extracted from an identifiable source and bounded to its population, tissue/system, age range, geography, and measurement method.
- **synthetic_test_only:** fabricated solely to test software behavior. Never eligible for biological calibration or prediction.
- **assumption:** an explicit modeling choice without direct empirical support. It must be visible in every report that uses it.
- **derived:** calculated from other records. Its derivation and complete input-record lineage must be recorded.

## Status progression

draft → screened → extracted → reviewed → validated

Rejected or superseded records remain in the audit history. A record's status is not a quality score. “Validated” means only that the record passed the registry's defined checks for a specific use; it does not establish causal truth.

## Minimum provenance

Every record must specify:

1. Parameter definition and unit, including time basis where relevant.
2. Species, population, tissue/system, age range, geography, and sex/gender scope where reported.
3. Source title, creator, publication date, DOI or other persistent identifier, URL, access date, and license/data-use terms.
4. Extraction method, exact location in source, raw value preservation, and any conversion.
5. Uncertainty type and interval or an explicit statement that uncertainty was not reported.
6. Bias, limitations, conflicts of interest, and independent review decision.

Missing information must be recorded as unknown/null, not inferred.

## Use gates

- Synthetic test values may be used only in tests and demonstrations.
- Assumptions must be scenario-labeled and subjected to sensitivity analysis.
- Empirical values must match the model's target population and endpoint before use.
- Derived values must retain complete lineage to source records.
- No record may be used for human-relevant calibration merely because its schema validates.
- Cross-species transfer, tissue transfer, age extrapolation, and endpoint substitution require explicit justification and uncertainty; otherwise they are prohibited.
- A source's estimate is not automatically causal evidence or a treatment effect.

## Endpoint separation

Keep these as separate parameter families and outcome definitions:
- Cell alteration / mutation frequency
- Clonal expansion and clearance
- Pre-malignant lesion incidence
- Clinically diagnosed cancer incidence
- Cancer-specific mortality
- All-cause mortality
- Organ function and reserve
- Disability-free survival and quality of life

A cellular event cannot be relabeled as clinical cancer incidence. Cancer incidence cannot be relabeled as cancer mortality.

## Review checklist

A reviewer should ask:
- Does the source actually measure this parameter?
- Is the denominator and observation window clear?
- Is the target population comparable to the modeled population?
- Are competing risks, censoring, selection, missingness, and measurement error addressed?
- Is the estimate adjusted, crude, or model-derived?
- Are uncertainty intervals reported and correctly interpreted?
- Are the source terms compatible with the intended use?
- Can another reviewer reproduce the extraction?

## Falsification and audit

Keep rejected and superseded records. Record why they failed. Freeze registry versions used in any simulation report. A simulation must identify the exact registry version and record IDs, code version, model version, random seed, assumptions, and scenario definition.

## Scope boundary

This registry does not prove a 1,000-year human lifespan, recommend interventions, estimate individual risk, or authorize medical decisions. Its purpose is to make future research inputs traceable, reviewable, and rejectable when evidence is insufficient.
