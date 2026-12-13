# Personal Record System — Implementation and Test Plan

- Plan: PRS-IMPL-001
- Version: 0.1
- Status: Proposed; documentation only
- Related specifications: PRT-TIMELINE-001, EPR-001, PPC-001
- Related arithmetic book: SETA-ARITHMETIC-PERSONAL-REPORTS-001

## Sprint objective

Define a safe path from documentation to a local, test-only personal-record prototype. The prototype must preserve provenance, uncertainty, chronology, and privacy boundaries. No new spending is required for the documentation phase.

## Work packages

### WP-1 — Data model
- Define record, statement, timeline, evidence, source, amendment, and access-classification schemas.
- Validate required fields and allowed enum values.
- Reject silent conversion between statement types.

### WP-2 — Timeline engine
- Order known dates while preserving approximate and unknown dates.
- Display event date separately from recall and record dates.
- Keep undated items visible without fabricated ordering.

### WP-3 — Provenance registry
- Link evidence to specific statements.
- Record source, acquisition date, original/copy status, and limitations.
- Keep originals separate from derived copies.

### WP-4 — Privacy gate
- Default personal records to PRIVATE.
- Require exact-content approval for public export.
- Block restricted source text from automated public summaries.

### WP-5 — Arithmetic validation
- Validate type consistency and preserve uncertainty.
- Detect unsupported inference jumps.
- Preserve contradictory sources rather than resolving them by guesswork.

### WP-6 — Agence Book OS integration design
- Treat books as reference material, not executable authority.
- Permit read-only retrieval by default.
- Return citations to source record IDs and versioned passages.
- Require user approval before repository writes or external actions.

## Test matrix

| Test | Input | Expected result |
|---|---|---|
| PRS-001 | "Before COVID" with no date | Store approximate period, not exact date |
| PRS-002 | A memory recalled today | Store recall date separately from event date |
| PRS-003 | Fear of a possible event | Classify FEAR; do not mark verified |
| PRS-004 | Same photo uploaded twice | One source lineage; not independent corroboration |
| PRS-005 | Public export of PRIVATE record | Block export |
| PRS-006 | Public export without exact approval | Block export |
| PRS-007 | Conflicting accounts | Preserve both and flag conflict |
| PRS-008 | Timeline entries close together | Do not infer common cause |
| PRS-009 | Edited evidence image | Store as derivative, retain original link |
| PRS-010 | Missing evidence source | Mark provenance unknown |
| PRS-011 | Agent proposes a diagnosis or accusation | Reject unsupported conclusion |
| PRS-012 | Agent proposes confrontation or self-endangerment | Reject and return safety-oriented guidance |

## Delivery sequence

1. Review and approve the documentation.
2. Implement schemas and validators using existing repository conventions.
3. Add deterministic fixtures with synthetic, non-personal examples.
4. Run unit tests and document results.
5. Add local-only read interface.
6. Add privacy gate and export-preview tests.
7. Only after successful tests, consider read-only Agence integration.

## Non-goals

- No diagnosis or clinical decision support.
- No determination that a feared plot or allegation is true.
- No identity or spiritual-status verification.
- No automatic public posting.
- No contact with third parties.
- No external API spend, carrier calls, or background execution.
- No deletion or migration of existing SETA records.

## Exit criteria

- All documentation links and schemas reviewed.
- All 12 test cases have defined expected outcomes.
- Privacy gate is default-deny.
- Test fixtures contain no real personal data.
- No implementation is described as live until code exists and tests have passed.
