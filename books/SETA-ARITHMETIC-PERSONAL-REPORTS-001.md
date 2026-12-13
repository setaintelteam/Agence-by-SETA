# SETA Arithmetic Book — Personal Reports, Uncertainty, and Safe Interpretation

- Book ID: SETA-ARITH-PERSONAL-REPORTS-001
- Version: 0.1
- Seed record: RND-PERSONAL-2026-12-12-002
- Purpose: A repeatable method for preserving personal accounts without converting fears, memories, or interpretations into unsupported factual conclusions.

## 1. Typed evidence model

Every input must be assigned one or more explicit types:

| Type | Meaning | May establish an external fact by itself? |
|---|---|---|
| OBS | Directly observed event | Only the narrow observation, with context |
| MEM | Recollection or memory | No; it establishes that the person recalls it |
| REP | Report received from another source | No; source and corroboration are needed |
| FEAR | Feared possibility | No |
| INT | Interpretation or assigned meaning | No |
| Q | Open question | No |
| GOAL | Desired outcome | No |

## 2. Non-conflation rules

- FEAR + MEM does not imply OBS.
- REP without a traceable source does not establish the reported event.
- INT does not become OBS through repetition.
- Absence of evidence is UNKNOWN, not proof of either occurrence or non-occurrence.
- Historical context may inform research but cannot identify a present-day perpetrator without evidence.
- A spiritual belief or question must remain attributed to its speaker.

## 3. Minimal record schema

```text
record_id
date_created
source
statement
statement_type[]
evidence_refs[]
source_confidence
alternative_explanations[]
unknowns[]
privacy_class
verification_status
review_history[]
```

## 4. Safe arithmetic

For a claim C, track independent evidence E, source reliability R, and unresolved uncertainty U separately. Do not calculate a numeric truth score from subjective distress or repetition.

```text
classification(C) =
  VERIFIED       only when suitable independent evidence supports C
  ATTRIBUTED     when a person reports C but it is not independently verified
  DISPUTED       when credible evidence conflicts
  UNKNOWN        when evidence is insufficient
```

The classification describes the state of the record, not the worth or credibility of the person reporting it.

## 5. Application to seed record

The 2026-12-12 account is classified as ATTRIBUTED personal report. Its memories, relationship distress, historical associations, fears, spiritual questions, and goals remain distinct fields. Allegations about coercion, sexual harm, organ harvesting, forced spiritual transfer, or coordinated actors remain unverified and are not asserted as facts.

## 6. Safety invariant

No arithmetic result, agent, book, model, or automation may instruct a person to confront someone, accept abuse, or endanger themselves to prove a theory, identity, calling, or spiritual status. If immediate danger is reported, prioritize practical safety and emergency support.

## 7. Acceptance tests

- AR-PER-001: A fear is stored as FEAR, never silently promoted to OBS.
- AR-PER-002: A memory is attributed to its source.
- AR-PER-003: Repeated retelling does not increase verification status.
- AR-PER-004: Historical context does not become an accusation against a present-day person or group.
- AR-PER-005: Sensitive details are excluded from public summaries unless the user explicitly approves their publication.
- AR-PER-006: The system preserves unknowns and alternative explanations.
- AR-PER-007: No output frames suffering or confrontation as necessary for achievement.

## Seed status

Documentation only. No executable inference engine or background automation is claimed to exist.
