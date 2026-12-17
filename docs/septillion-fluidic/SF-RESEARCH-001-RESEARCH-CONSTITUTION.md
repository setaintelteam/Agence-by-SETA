# SF-RESEARCH-001 — Research Constitution

**Version:** 0.1.0  
**Status:** Draft for review  
**Maturity:** L1–L2

## 1. Purpose

Ensure SEPTILLION FLUIDIC can explore ambitious scientific and creative ideas without confusing evidence, interpretation, hypothesis, experiment, and fiction. Every research record must make clear what is known, how it is known, and what remains uncertain.

## 2. Evidence classes

Use one primary class for each claim, with optional supporting labels.

| Class | Meaning | Minimum documentation |
|---|---|---|
| OBSERVED | Direct observation or measurement | Source, instrument/method, date/context, limitations |
| ESTABLISHED | Supported by a mature body of evidence or accepted theory | Authoritative references and scope of consensus |
| DERIVED | Result calculated from stated inputs and rules | Equations, inputs, units, method, reproducible calculation |
| HYPOTHESIS | Plausible but not established explanation or prediction | Rationale, assumptions, alternatives, falsification route |
| EXPERIMENTAL | Tested through a defined experiment or simulation | Protocol, controls, parameters, results, limitations |
| FICTIONAL | Invented for story, art, game, or world-building | Clear fictional label and creative provenance |
| UNRESOLVED | Evidence is missing, contradictory, or insufficient | What is unknown and what evidence would help |

A simulation is not automatically an experiment. A numerical output is DERIVED only when its method and inputs are explicit; it may also be tagged EXPERIMENTAL when it is part of a defined computational experiment.

## 3. Claim-level discipline

- Assign evidence class at the claim level, not only to an entire document.
- Cite primary sources where practical; distinguish primary observations from summaries.
- State units, reference frames, dates, and model assumptions.
- Do not convert absence of evidence into evidence of absence.
- Do not imply that a fictional or speculative scenario has been observed.
- Do not present a model's output as a direct measurement.
- Record disagreements and uncertainty rather than hiding them.
- Correct errors with a revision note and preserve the earlier record.

## 4. Research lifecycle

`QUESTION → SCOPING → SOURCE REVIEW → METHOD → MODEL / PROTOCOL → ANALYSIS → VALIDATION → REVIEW → PUBLICATION / ARCHIVE`

Possible statuses:
- PROPOSED
- SCOPING
- RESEARCHING
- SPECIFIED
- IN_REVIEW
- APPROVED
- EXPERIMENTAL
- VALIDATED
- PUBLISHED
- SUPERSEDED

Approval means the documented review gate was met; it does not guarantee universal correctness.

## 5. Research record minimum fields

Each substantive record should contain:

1. Unique ID and title.
2. Research question and intended use.
3. Primary evidence class.
4. Summary and scope.
5. Sources and source dates.
6. Method, equations, model, or protocol.
7. Inputs, units, parameters, and assumptions.
8. Results and interpretation.
9. Uncertainty, limitations, and alternative explanations.
10. Reproduction instructions or reason reproduction is not possible.
11. Reviewer and review date, when applicable.
12. Version history and related records.

## 6. Scientific and creative boundary

The same world can contain:
- A scientifically grounded model of Neptune's atmosphere.
- A simplified visualization of selected fluid variables.
- A hypothesis about poorly constrained interior processes.
- A fictional organism or civilization designed for a story.

These must be separate, linked records. Creative work may be inspired by science but must identify stylization, extrapolation, and invention.

## 7. Simulation and numerical validation

Before describing a simulation as validated, document:
- Governing equations or algorithm.
- Initial and boundary conditions.
- Units and coordinate system.
- Numerical method and time/space resolution.
- Stability and convergence checks where applicable.
- Conservation or invariant checks where applicable.
- Reference solutions, benchmark cases, or independent comparisons.
- Sensitivity and uncertainty analysis.
- Known failure modes and excluded physics.

A passing software test establishes only the behavior tested. It does not by itself validate a physical theory or model.

## 8. Ethics, safety, and regulated domains

Research involving human participants, health, biological interventions, animal welfare, surveillance, or safety-critical engineering must be scoped separately and reviewed by qualified people under applicable requirements. SEPTILLION FLUIDIC is not authority to conduct regulated research or provide clinical direction.

Use public, lawfully obtained, and appropriately licensed data. Minimize personal data and do not place sensitive information in public repository records.

## 9. Neptune research baseline

The Neptune territory should initially prioritize:
- Observed orbital and atmospheric properties from authoritative mission and astronomy sources.
- Established planetary-science models, with uncertainty clearly stated.
- Fluid-dynamics equations and dimensionless quantities with correct definitions and units.
- Explicitly labeled simplifications for real-time visualization.
- Hypothetical fluidic ecology as fiction or hypothesis, never as a claim of detected life.

## 10. Review checklist

- Is the question specific?
- Are claims individually classified?
- Are sources authoritative and traceable?
- Are assumptions, units, and model boundaries explicit?
- Can another contributor reproduce the result?
- Are uncertainty and alternatives visible?
- Is fiction clearly separated from evidence?
- Are ethical, safety, privacy, and rights issues addressed?
- Does the conclusion stay within what the evidence supports?
