# SETA-1000 Simulation Lab 001 — Competing-Risk Prototype

**Status:** Implemented prototype specification; synthetic and unvalidated  
**Module:** `src/longevity/competing-risks.mjs`  
**Tests:** `tests/longevity/competing-risks.test.mjs`  
**Model ID:** `SETA-1000-SYNTHETIC-COMPETING-RISKS-001`

## Purpose

Provide a small, deterministic, testable arithmetic foundation for competing-risk survival calculations. The prototype separates cancer mortality from other mortality, conserves probability mass, supports reproducible seeded cohorts, and explicitly records right-censoring.

This is not a biological cancer model, clinical tool, actuarial forecast, or evidence that human lifespan can reach 1,000 years. Its hazards are user-supplied inputs. The test fixture values are arbitrary synthetic numbers selected only to exercise arithmetic.

## Mathematical contract

For constant cause-specific hazards `h_c` (cancer) and `h_o` (other causes), over interval length `dt`:

```
h_total = h_c + h_o
S(dt) = exp(-h_total * dt)
P(death in dt) = 1 - S(dt)
P(cancer death) = P(death) * h_c / h_total
P(other death) = P(death) * h_o / h_total
```

The required invariant is:

```
S(dt) + P(cancer death) + P(other death) = 1
```

For constant total hazard over `t` years:

```
S(t) = exp(-h_total * t)
```

The median of this mathematical exponential survival distribution is `ln(2)/h_total`. This is an identity of the assumed model, not a measured human median.

## Implemented capabilities

- Validates finite nonnegative cause-specific hazards and requires positive total hazard.
- Computes exact piecewise-constant competing-event probabilities.
- Computes exponential survival probability.
- Uses a deterministic seeded PRNG for repeatable test fixtures.
- Simulates a synthetic cohort with cause-specific death tallies.
- Treats individuals still alive at the maximum simulated age as right-censored.
- Checks cohort accounting: deaths plus censored equals cohort size.
- Labels all cohort output `synthetic_unvalidated`.

## Important limitations

- Hazards are constant over time and do not vary by age, tissue, sex, environment, health status, or intervention.
- Cancer is a cause-specific mortality category, not a cell-level cancer evolution process.
- No mutation, clonal selection, immune surveillance, tumour progression, metastasis, regeneration, organ reserve, or brain function is modeled.
- No human dataset has been used to estimate or validate parameters.
- A maximum age of 1,100 is only a numerical stress-test boundary.
- Simulation counts are not empirical observations.
- Seeded reproducibility is for software testing, not cryptographic security.

## Acceptance tests

The test suite checks:
1. Probability mass conservation.
2. Zero-interval behavior.
3. Exponential survival identity and 45-year half-life arithmetic.
4. Invalid hazard rejection.
5. Deterministic random sequences.
6. Cohort reproducibility and count conservation.
7. Invalid cohort bounds.

## Next modules

1. Age-varying baseline hazard interface, with parameters imported only from cited datasets.
2. Cancer incidence separate from cancer mortality.
3. Tissue-specific mutation and clonal expansion state transitions.
4. Immune surveillance and escape as uncertain competing processes.
5. Regeneration and stem-cell reserve trade-offs.
6. Organ function, cognition, environmental exposures, and disability-free survival.
7. Calibration, external validation, sensitivity analysis, and model comparison.

Each added module must include unit tests, uncertainty, provenance, and a falsification plan before it can contribute to a long-horizon scenario.
