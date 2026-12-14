# SETA Human Trial Arithmetic and Simulation 001

- Status: computational specification / draft
- Version: 0.1.0
- Mode: synthetic data only; no live trial operations

## 1. Purpose

Specify a transparent trial-design teaching and simulation engine using entirely synthetic cohorts. It teaches arithmetic, statistical assumptions, endpoint definitions, missing-data behavior, and uncertainty. It is not a clinical-trial protocol generator and must not be used for real enrollment, treatment, safety, or efficacy decisions.

## 2. Required modules

- Trial-design vocabulary and typed endpoint registry.
- Synthetic cohort generator with documented distributions and seed.
- Randomization demonstration and allocation-balance checks.
- Sample-size and power calculator for explicitly selected assumptions.
- Outcome estimator with confidence intervals and declared estimand.
- Missing-data and dropout scenario simulator.
- Adverse-event table demonstration using synthetic events only.
- Multiplicity and interim-analysis teaching examples.
- Reproducibility manifest and independent arithmetic verifier.

## 3. Arithmetic contract

Every calculation records input values and units; formula identifier and version; assumptions and estimand; rounding policy; precision and numerical method; output, uncertainty interval, and warnings; synthetic-data flag; and source or derivation for the formula.

Use exact integer/rational arithmetic for allocation counts, denominators, and deterministic checks. Use validated statistical implementations for distributions and inference. Cross-check important calculations against an independent implementation and published reference examples.

## 4. Required test cases

- Allocation totals equal the synthetic cohort size.
- Group counts and denominators are consistent.
- Zero denominators and impossible parameter combinations are rejected.
- Power and sample-size examples reproduce published reference cases within stated tolerance.
- Confidence intervals use the declared method.
- Missing-data scenarios are not silently treated as complete cases.
- Random seeds reproduce the same synthetic fixture.
- No synthetic participant is represented as a real person.
- Every output carries synthetic=true and not_for_clinical_decision=true.

## 5. Reporting

Every report must state: "Synthetic educational simulation. Not a real clinical trial. Not evidence of safety or efficacy." Include assumptions, limitations, uncertainty, and a plain-language interpretation. Do not rank therapies or recommend treatment from simulated outputs.

## 6. Governance

Real clinical research requires qualified clinical investigators, appropriate institutional review and consent, regulatory review where applicable, independent safety monitoring, validated data systems, and an approved protocol. This simulator cannot authorize or conduct those activities.

## 7. Acceptance criteria

A release candidate requires passing deterministic arithmetic tests, independent reference checks, synthetic-data labeling tests, reproducibility tests, and documented review of statistical assumptions. Passing software tests does not validate a biological or clinical hypothesis.
