# SETA-CANINE-VITALISTICS-001 — Canine Vitalistics Mission Book

**Status:** L1–L2 research specification. No canine signal translator, calibrated aging simulator or lifespan-extending intervention is established.

## 1. Mission

Improve how humans understand dogs by recording behavior, sensory choices, context, function and health-related changes without pretending that an observation reveals a dog's exact thoughts. Use longitudinal, welfare-centered evidence to improve care and investigate healthy canine aging.

Dogs are participants whose welfare and voluntary engagement take priority. The system must never require a dog to wear a device or connect to the internet.

## 2. Canine book library

| Book ID | Title | Scope |
|---|---|---|
| DOG-BOOK-000 | Canine Welfare Constitution | Welfare, voluntary participation, privacy and safety |
| DOG-BOOK-001 | Canine Communication Atlas | Gaze, posture, vocalization, scent, choice and context |
| DOG-BOOK-002 | Sensory and Learning Systems | Olfaction, hearing, vision, touch, spatial learning |
| DOG-BOOK-003 | Behavior and Enrichment | Preference, play, rest, learning and environment |
| DOG-BOOK-004 | Canine Body Systems | Organ function, mobility and observable health |
| DOG-BOOK-005 | Canine Aging and Healthspan | Survival, function, disease and quality of life |
| DOG-BOOK-006 | Comparative Canine Longevity | Breed/population, size, environment and lifespan |
| DOG-BOOK-007 | Canine Research and Evidence | Study records, replication and evidence quality |

## 3. Observation is not interpretation

Canonical observation record:

`D=(ID,animal_ref,signal,behavior,context,time,method,source,uncertainty)`

Separate the observed event from possible interpretations:

- Observation: what was seen, heard or measured.
- Context: location category, activity, environment and preceding event, minimized to necessary detail.
- Hypothesis: possible explanation(s).
- Prediction: what should be observed if the hypothesis is useful.
- Test: safe, voluntary and repeatable method.
- Result: observed outcome and uncertainty.

A repeated behavior may have multiple explanations. Do not label a dog as communicating a particular message without controlled evidence.

## 4. Canine signal research

Research areas:
- scent investigation and discrimination;
- gaze, posture and orientation;
- vocal and non-vocal signals;
- social interaction and attachment behavior;
- spatial memory and navigation;
- quantity discrimination and learning;
- anticipation and routine recognition;
- activity, gait and mobility;
- sleep, rest and recovery;
- preference and voluntary choice.

The system does not assume dogs possess a hidden arithmetic language or online knowledge store. It tests narrower, observable hypotheses about information use and communication.

## 5. Canine healthspan state model

A vector of separately measured domains:

`X_D(t)=[mobility,sensory,cognitive_behavior,nutrition,organ_function,recovery,immune_indicators,quality_of_life]`

Each field requires a validated or clearly labeled exploratory measure. Do not combine incompatible measurements into an unqualified score.

## 6. Early change detection

For a measured behavior or function:

`delta_t = observation_t - baseline`

A standardized deviation may be calculated only when the measurement distribution and variability are adequately characterized:

`z_t = (observation_t - mean_baseline) / standard_deviation_baseline`

A deviation is a prompt for contextual review, not a diagnosis. Account for weather, route, age, motivation, schedule, measurement error and other plausible confounders. Persistent or concerning changes should be assessed by a veterinarian.

## 7. Welfare requirements

- Participation is voluntary.
- The dog can withdraw at any time.
- Use positive reinforcement and familiar, safe environments.
- No food/water deprivation, forced stress, aversive stimulation or exhaustion.
- No invasive measurements or experimental interventions in this initial program.
- Veterinary oversight for health-related research.
- Apply replacement, reduction and refinement where research animals are involved.
- Stop when distress, fatigue, discomfort or avoidance is observed.
- Keep household routines and precise locations private.

## 8. Canine longevity research

Study survival and function separately. Record species, breed/population, size, sex where scientifically relevant, age, health history, environment, study design, intervention, comparator, follow-up, cause-specific outcomes, adverse events, censoring, competing risks and uncertainty.

Compare populations carefully: breed, body size, genetics, care, environment and ascertainment can confound lifespan comparisons.

## 9. Acceptance criteria

- Observation and interpretation are separate.
- Signal definitions are reproducible.
- Context and confounders are recorded.
- Welfare checks are mandatory.
- No claim of language translation without independent predictive validation.
- No intervention claim without appropriate study evidence.
- Data are privacy-minimized and access-controlled.

## 10. Current status

The book architecture and observation model are specified. No validated canine communication decoder, live dog data feed, calibrated canine aging model or experimental longevity result is established.
