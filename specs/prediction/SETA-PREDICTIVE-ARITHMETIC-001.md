# SETA Predictive Arithmetic (SETA-PA) v1.0
Status: proposed research and engineering specification
Repository workstream: ARK Online / Vitalistics
Safety posture: prediction support only; no autonomous high-impact decisions

## 1. Purpose

SETA-PA is a common mathematical and record-keeping framework for forecasting measurable outcomes across Earth systems and, where explicitly authorized, an individual reader's own activities. It does not promise to predict everything or to know a person's private thoughts. It produces bounded, time-stamped forecasts with explicit uncertainty, evidence, scope, expiry and evaluation.

The same core arithmetic may be applied to different domains, but each domain requires its own validated model, data contract and safety review. A single universal model is not assumed.

## 2. Forecast object

Every forecast MUST be represented as a versioned record with at least:

- forecast_id, model_id, model_version and method_version
- target_variable, target_population_or_system and geographic_or_context_scope
- issue_time, forecast_horizon, valid_time_window and expiry_time
- point_estimate where meaningful, predictive_interval and/or probability_distribution
- probability for a clearly defined event, when applicable
- input_source_ids, observation_cutoff and data_quality_flags
- assumptions, known limitations, missingness and uncertainty decomposition
- calibration_status, baseline_model and validation_dataset_version
- privacy_classification, reader_or_group_scope and authorization_basis
- outcome_status, observed_outcome_source and scoring_status after resolution

A forecast without a defined target, horizon, scope and evaluation rule is not a testable forecast.

## 3. Core prediction arithmetic

Let X_t be authorized observations available at time t, C be declared context, M_v be a versioned model, and Y_(t+h) be a future measurable outcome.

The forecast is:

P(Y_(t+h) | X_t, C, M_v)

For numeric targets, return a predictive distribution or interval, not just a point estimate. For event targets, return a probability between 0 and 1. For scenarios, state the assumptions that distinguish each scenario.

A forecast record may include:
- point estimate: E[Y | X_t, C, M_v]
- interval: [q_alpha/2, q_1-alpha/2]
- event probability: P(A | X_t, C, M_v)
- uncertainty components: measurement, sampling, model, parameter and scenario uncertainty

These are definitions for the framework, not claims that any particular model is accurate.

## 4. Arithmetic operation registry

Initial allow-listed operations:

- BASELINE(series, horizon): persistence or seasonal-naive reference forecast
- TREND(series, window): estimate a declared trend with uncertainty
- RATE(delta, elapsed_time): rate with explicit units
- PROBABILITY(event_count, eligible_count): proportion only when sampling assumptions are declared
- INTERVAL(distribution, coverage): predictive interval
- CALIBRATE(predictions, outcomes): reliability and calibration assessment
- SCORE(predictions, outcomes, metric): proper scoring and error metrics
- COMPARE(model_a, model_b, held_out_data): paired out-of-sample comparison
- DRIFT(reference_window, current_window): detect input or outcome distribution changes
- EXPIRE(forecast_id): mark a forecast no longer current

Every operation MUST declare input types, units, preconditions, output types, failure states and reproducibility metadata. No arbitrary code execution or silent unit coercion.

## 5. Validation and accuracy

Accuracy is domain-, target- and horizon-specific. No global accuracy score is permitted.

Minimum evaluation requirements:
1. Establish a simple baseline before evaluating a complex model.
2. Use chronological or otherwise leakage-resistant train/validation/test separation.
3. Preserve the observation cutoff so future information cannot enter historical forecasts.
4. Report calibration as well as discrimination/error.
5. Use suitable proper scoring rules, such as Brier score for probabilistic binary events and log score where distributions support it; use MAE/RMSE only where appropriate for numeric targets.
6. Compare performance by horizon, geography, subgroup and data-quality tier where ethically and statistically justified.
7. Publish uncertainty, sample size, confidence intervals and failure cases.
8. Revalidate after model, source, population or environment changes.
9. Retain failed forecasts for audit; never silently rewrite history.

A model is not validated because it passes software tests, agrees with another model, or produces plausible narratives.

## 6. Domain architecture

SETA-PA uses separate model packages connected through common forecast records:

- Earth systems: weather/climate, hydrology, geology, ecosystems, biodiversity and hazards. Use authoritative observation sources and clearly bounded spatial/time scales.
- Infrastructure and public systems: energy, transport, supply chains and service reliability. Distinguish forecasts from operational instructions.
- Human population and society: aggregate, lawful, privacy-preserving forecasts; do not infer individual identity or behavior from aggregate patterns.
- Human personal activity: optional, user-directed forecasts based on data the reader deliberately connects or enters, such as their own calendar commitments or chosen routines. Show source, uncertainty and controllable assumptions. Do not covertly monitor, infer intimate traits, or predict another person's private activities.
- Animal behavior: welfare-led, observational research with consent/oversight as applicable. Treat behavioral signals as observations; do not assume language, intention or arithmetic ability.
- Biology and Vitalistics: research hypotheses and model outputs only until independently validated. No clinical, veterinary or biological intervention decisions may be automated by this framework.

A shared schema does not make evidence transferable across domains. Each package needs its own baseline, validation and review.

## 7. Per-reader security and privacy

The reader is the primary authority for their personal prediction space.

Required controls:
- Default-deny access; explicit opt-in for each connected source and purpose.
- Separate public Earth/system forecasts from private reader forecasts.
- Tenant- and reader-scoped identifiers; authorization checked on every read, search, export, update and derived result.
- No cross-reader joins or model training on private reader data without separate, informed opt-in.
- Data minimization, purpose limitation, retention limits, deletion/export pathways and access logs.
- Encryption in transit and at rest when a persistent service is implemented.
- Least-privilege service identities, key rotation, secure recovery and incident response.
- Redact personal data from logs, analytics, examples and public books.
- Aggregate sharing only with disclosure-risk review; use privacy-preserving methods where appropriate and document their limitations.
- Never expose one reader's forecast, calendar, location, routine or source records to another reader by search, cache, identifier guessing or model output.

Personal activity prediction must be transparent and user-controlled. It must not be used for covert employee, partner, family-member or public surveillance, eligibility decisions, targeted manipulation or punitive scoring.

## 8. Human factors and decision boundaries

Present forecasts as decision support, not certainty. Show what is known, unknown, assumed, stale or missing. Let the reader correct inputs, set exclusions, pause collection and delete personal sources. High-impact decisions require human review and applicable professional, legal and ethical safeguards.

The system MUST NOT autonomously make medical, veterinary, employment, credit, insurance, housing, law-enforcement or other high-impact decisions from predictions.

## 9. ARK Online integration

Canonical content remains in versioned books and records. Each forecast links to:
- source records and provenance
- operation-registry entries
- model card and validation report
- assumptions and uncertainty notes
- prior forecast versions and resolved outcomes

Initial implementation sequence:
1. Define forecast-record JSON Schema and synthetic fixtures.
2. Add deterministic arithmetic operations with units and explicit failure states.
3. Build a file-backed read-only forecast/book index.
4. Add historical backtesting harness with leakage tests and baselines.
5. Add privacy classification and reader-scope authorization tests.
6. Add draft-only forecast creation and review workflow.
7. Only later consider persistent multi-reader service after threat modelling and security review.

No online personal-data service, authentication system, live Earth data feed, predictive model or deployment is claimed by this specification.

## 10. Initial acceptance criteria

- Every forecast has target, scope, horizon, issue time, expiry, evidence and uncertainty.
- Forecasts can be reproduced from versioned inputs and operations.
- Baselines and leakage-resistant evaluation are mandatory.
- Calibration and error are reported separately.
- Unknown, stale, missing and out-of-scope inputs cause explicit warnings or refusal to forecast.
- Reader-scoped access tests demonstrate that reader A cannot retrieve reader B's records or forecasts.
- Public and private datasets remain separated.
- Synthetic examples are clearly labelled and never represented as real observations.
- No claim of universal prediction or guaranteed personal-activity accuracy is made.

## 11. Open research questions

- Which target variables are sufficiently observable and stable to forecast?
- What is the minimum useful forecast horizon for each domain?
- How should correlated uncertainties and cascading events be represented?
- Which calibration methods remain reliable under distribution shift?
- How can personal forecasts remain useful without collecting excessive data?
- What threat model and privacy guarantees are appropriate for reader-owned forecasts?
- Which forecasts should be withheld because the evidence is too weak or the potential harm too high?

## 12. Status

This document specifies a proposed framework. It is not a validated universal predictor, a deployed service, a source of real-time forecasts, or proof of predictive accuracy. All future claims must be labelled proposed, implemented, tested, validated or deployed with supporting evidence.
