# SETA-1000 Cell-Clone Toy Model 001

**Status:** Synthetic educational prototype; not biologically validated  
**Module:** `src/longevity/cellular-cancer-toy.mjs`  
**Tests:** `tests/longevity/cellular-cancer-toy.test.mjs`  
**Model ID:** `SETA-1000-CELL-CLONE-TOY-001`

## Objective

Introduce an auditable arithmetic sandbox for abstract cell-state transitions. It tracks normal, altered, and malignant-labeled cell counts; stochastic transformation; competing altered-cell clearance and progression; malignant-labeled cell birth; and malignant-labeled cell clearance.

This is a software-mechanics experiment, not a representation of validated human tissue biology. Every rate and probability is an arbitrary user-supplied or synthetic parameter until supported by a named, reviewed dataset and independently validated.

## State model

At each discrete step the model:

1. Samples normal-to-altered state transitions using a per-step probability.
2. Applies competing altered-cell clearance and progression hazards.
3. Samples malignant-labeled cell births subject to a hard total-cell capacity.
4. Samples malignant-labeled cell clearance.
5. Records state counts and checks non-negativity and capacity invariants.

For competing altered-cell hazards (h_c) (clearance) and (h_e) (escape/progression), over one model time unit:

```
p_event = 1 - exp(-(h_c + h_e))
p_progression = p_event * h_e / (h_c + h_e)
p_clearance = p_event * h_c / (h_c + h_e)
```

The implementation samples event occurrence and then allocates events by the hazard ratio. This is an abstract stochastic transition rule, not an empirically established mechanism.

## Critical distinctions

- **Transformation:** a modeled cell changes its abstract state.
- **Clone establishment:** at least one malignant-labeled cell is present in the simulation.
- **Clinical cancer incidence:** not computed; output is explicitly `null`.
- **Cancer mortality:** not computed; output is explicitly `null`.
- **Human lifespan:** not computed or inferred.

A cell clone is not automatically a tumour, a diagnosis, a cancer case, or a cause of death. The model cannot prove or disprove a 1,000-year human lifespan.

## Inputs and provenance

The API requires explicit numeric transition parameters. The software validates ranges and count bounds, but validation of syntax is not validation of biology. Do not insert human estimates without a citation, population/tissue definition, measurement window, uncertainty interval, and data-use review.

All outputs carry `evidenceClass: synthetic_unvalidated`. The seeded pseudo-random generator is for repeatable software tests only, not cryptographic use.

## Invariants and tests

- Counts are integers and never negative.
- Total cell count never exceeds the configured capacity.
- Same seed and inputs produce identical output.
- Probability inputs are constrained to [0, 1].
- Clinical incidence and mortality remain uncomputed.
- Edge cases cover zero transformation and clearance without progression.

## Known omissions

No tissue architecture, mutation spectrum, DNA repair, epigenetics, cell-cycle regulation, spatial competition, tumour microenvironment, vascularization, metastasis, organ function, immune-cell subtypes, immune exhaustion, senescence, stem-cell niche, exposure history, or clinical diagnostic criteria are represented. No treatment or intervention effect is modeled.

## Next validation gates

1. Replace arbitrary inputs only with traceable empirical parameter records.
2. Add tissue-specific and age-specific parameter schemas without filling unknown values with guesses.
3. Separate initiation, clonal expansion, pre-malignancy, clinical diagnosis, progression, and cause-specific mortality as distinct endpoints.
4. Add sensitivity and uncertainty analysis before comparing scenarios.
5. Require independent external validation and falsification criteria before any output is described as predictive.
6. Link cancer outcomes to organ function and disability-free survival only after those modules are separately specified and validated.
