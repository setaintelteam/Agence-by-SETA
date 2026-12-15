# SCI-001 — Intelligence Evidence and Analytic Standard

**Status:** Proposed method baseline — L1  
**Purpose:** Make every material SCI judgment traceable, calibrated, and correctable.

## 1. Evidence categories

Label every statement as one of:

- **Observed:** directly recorded in a source or measurement.
- **Corroborated:** independently supported by multiple suitable sources.
- **Inferred:** reasoned conclusion drawn from evidence.
- **Hypothesis:** plausible explanation requiring further testing.
- **Forecast:** time-bounded statement about a future outcome.
- **Unknown:** information not available or not reliably established.
- **Disputed:** material evidence or interpretation conflicts.

Do not silently promote a hypothesis to a fact or a forecast to an observed event.

## 2. Source provenance and authorization

Each source record must identify its source class, origin/reference, collection or receipt date, rights/authorization basis, sensitivity, reliability rationale, and known limitations. Permitted initial source classes are public, licensed, consented, partner-authorized, owned-system, and synthetic. "Unknown" or "unauthorized" is not an acceptable basis for ingestion into an operational workflow.

A source reliability assessment concerns the source's history and access to the information; information credibility concerns the specific claim. Keep these judgments separate.

## 3. Confidence and probability

- **Confidence** describes the strength and completeness of the evidence and analytic reasoning.
- **Probability** estimates the likelihood of a defined future event or proposition.

A high-confidence assessment can conclude that an event is unlikely. A high probability estimate can still have low confidence when evidence is weak. Never use a confidence label as a substitute for a probability estimate.

Use a documented scale and explain the rationale. Avoid false precision. If a probability cannot be responsibly estimated, state that it is not estimated.

## 4. Alternative hypotheses

For material judgments:
1. State the primary explanation.
2. Identify plausible alternatives.
3. Record evidence that would support or weaken each.
4. Seek disconfirming evidence.
5. Record the strongest unresolved counterargument.

An anomaly, lack of public reporting, a quiet period, or a mismatch in records does not by itself establish concealment, malicious intent, or coordination.

## 5. Forecast discipline

Every forecast needs a defined outcome, probability or probability range, deadline, scope, assumptions, evidence snapshot, owner, and resolution criteria. Preserve the original forecast; later corrections must be additive and timestamped. Evaluate forecasts using a declared scoring method and report calibration over a meaningful sample rather than cherry-picked successes.

## 6. Risk and warning

Separate likelihood, consequence, exposure, vulnerability, and confidence. Risk ratings must state the rationale, time horizon, affected system, and uncertainty. Avoid unsupported numerical scores. Warnings should be proportionate, actionable, and routed to an accountable recipient.

## 7. Publication and correction

Material reports require peer review appropriate to the subject. Public claims must be checked for factual accuracy, privacy, defamation risk, copyright, and safety. Publish corrections with dates and affected versions. Preserve a record of significant errors and lessons learned.

## 8. Simulation evidence

A simulation result must identify model version, source data, assumptions, parameter ranges, validation dataset, baseline comparison, uncertainty, and known failure modes. Label outputs as synthetic, exploratory, calibrated, or externally validated. Do not claim a simulation is equivalent to a real-world trial without strong independent evidence.

## 9. Quality checklist

- [ ] Question and decision context are explicit.
- [ ] Sources have provenance and an authorization basis.
- [ ] Facts are separated from judgments.
- [ ] Confidence and probability are not conflated.
- [ ] Alternatives and disconfirming evidence are recorded.
- [ ] Time horizon and review date are present.
- [ ] Limitations and missing information are visible.
- [ ] Sensitive data is minimized and properly protected.
- [ ] Human review is recorded for material judgments.
- [ ] Corrections and forecast outcomes can be traced.
