# BEON Evidence Arithmetic — Specification v1.0

**Status:** Proposed documentation standard  
**Version:** 1.0  
**Date:** 2026-12-12

## 1. Purpose

Evidence Arithmetic is a disciplined method for organizing observations and reasoning. It does not make uncertain claims true by assigning numbers. Its purpose is to expose what is known, what is reported, what remains uncertain, and what evidence would change a conclusion.

## 2. Core record model

Every record should contain:

| Field | Meaning |
|---|---|
| record_id | Stable unique identifier |
| created_at | Record creation timestamp, with timezone |
| author_or_source | Person or system providing the account; minimize identifying detail |
| subject | Neutral description of the event or object |
| observation | Directly observed or measured details |
| recollection | Details remembered but not independently captured |
| interpretation | Meaning or explanation proposed by the reporter |
| evidence_items | References to originals, measurements, or source records |
| provenance | How each evidence item was obtained and handled |
| unknowns | Missing, ambiguous, or unverified details |
| alternatives | Plausible explanations that remain open |
| confidence_note | Plain-language confidence and its basis |
| review_status | Unreviewed, in review, corroborated, disputed, or corrected |
| safety_privacy | Handling limits and sensitive-data restrictions |
| revision_history | Append-only record of changes and corrections |

## 3. Evidence classes

Use these labels consistently:

- **O — Observation:** directly seen, heard, or measured by the recorder.
- **R — Recollection:** remembered account, not contemporaneously captured.
- **A — Artifact:** photograph, video, document, physical sample, or machine output.
- **T — Testimony:** account supplied by another person.
- **I — Interpretation:** explanation or meaning assigned to observations.
- **H — Hypothesis:** testable possibility, not an established finding.
- **V — Verified finding:** a claim supported by suitable, independently reviewable evidence.

A single record may contain several classes. Do not collapse them into one narrative.

## 4. Arithmetic discipline

Evidence may be counted, compared, timestamped, measured, and cross-referenced. A numerical score must never be presented as objective probability unless a validated statistical model and suitable data justify that interpretation.

Recommended qualitative confidence labels:

- **Unassessed:** insufficient review to estimate confidence.
- **Low:** substantial ambiguity or weak support.
- **Moderate:** some corroboration, with important limitations.
- **High:** multiple independent, relevant sources support the narrow claim.
- **Established for this record:** the stated criterion was met; scope and limitations must still be shown.

Confidence applies to a specific claim, not to an entire person or narrative.

## 5. Provenance and preservation

- Keep original files unchanged.
- Create working copies for annotation, cropping, enhancement, or redaction.
- Record source, capture time if known, transfer time, and each custody change.
- Preserve metadata when lawful and appropriate; do not publish sensitive metadata.
- Use cryptographic hashes when available to detect later file changes. A matching hash establishes file integrity relative to the hashed copy, not the truth of the file's contents.
- Mark missing originals and unreviewed media explicitly.

## 6. Comparison protocol

1. State the narrow question being tested.
2. Identify the baseline and comparison items.
3. List stable identifying features and variable features.
4. Record measurement method, conditions, and limitations.
5. Compare without assuming identity, substitution, tampering, or intent.
6. Record alternative explanations.
7. Ask an independent reviewer to reproduce the comparison where practical.
8. Update the conclusion only with a dated revision.

## 7. Prohibited reasoning shortcuts

- Treating sequence or coincidence as proof of causation.
- Treating a feeling, dream, symbol, autocorrect result, or resemblance as proof of an external message.
- Treating missing evidence as proof that an event did or did not happen.
- Inferring identity or intent from ambiguous images or incomplete records.
- Treating repetition of a claim as independent corroboration.
- Treating a confidence score as a substitute for evidence.

## 8. Acceptance tests

A compliant record must pass all of these:

- Observation and interpretation are visibly separate.
- Unknowns are stated rather than silently filled.
- Each artifact has a source and review status.
- The conclusion is no broader than the evidence supports.
- Sensitive details are minimized before public release.
- A correction can be added without erasing the original record.
- A second reviewer can understand how the conclusion was reached.

## 9. Future implementation

Potential software modules: record validator, provenance ledger, hash manifest, comparison worksheet, revision log, privacy scrubber, and reviewer checklist. These remain proposed modules until implemented and tested.
