# Personal Record Timeline Specification

- Specification: PRT-TIMELINE-001
- Version: 0.1
- Status: Documentation / design only
- Related seed: RND-PERSONAL-2026-12-12-002

## Purpose

Provide a chronological structure for personal accounts while preserving the difference between when an event allegedly happened, when it was remembered, and when it was recorded. A timeline is an organizational aid, not proof that an event occurred or that separate events share a cause.

## Required date fields

Each timeline item may include:

- event_date_start: date or approximate date; nullable.
- event_date_end: optional end date; nullable.
- date_precision: exact, month, year, approximate-period, unknown.
- recalled_on: when the person reported or recalled it.
- recorded_on: when the system stored the entry.
- time_basis: firsthand observation, memory, secondhand report, document timestamp, or unknown.
- timezone: only when known and relevant.

Never manufacture a precise date from a broad period such as "before COVID" or "during COVID."

## Timeline item schema

    timeline_item_id: string
    event_date_start: date | null
    event_date_end: date | null
    date_precision: exact | month | year | approximate-period | unknown
    recalled_on: datetime
    recorded_on: datetime
    title: privacy-safe string
    summary: privacy-safe string
    statement_types: [OBS, MEM, REP, FEAR, INT, Q, GOAL]
    source_record_ids: [string]
    evidence_refs: [string]
    confidence_as_stated: string | null
    uncertainties: [string]
    privacy_class: private | restricted | public-summary
    verification_status: attributed | unknown | disputed | verified

## Ordering and interpretation rules

1. Sort by reported event date only when a usable date exists; otherwise place in an undated section.
2. Preserve approximate dates as approximate. Do not convert a range into a single date.
3. Keep recall date separate from event date.
4. Similarity in subject matter or timing does not establish a shared cause.
5. Preserve corrections as append-only amendments with author, timestamp, and reason.
6. Do not infer diagnoses, perpetrators, motives, or supernatural explanations from timeline proximity.
7. Allow the user to mark an item uncertain or exclude it from public summaries.

## Initial timeline seed

The source account mentions childhood recollections, a period associated with Cross Lanes, West Virginia, experiences described as before COVID and during COVID, and present-day concerns. Exact dates are not supplied. These must remain broad, user-attributed periods until the user supplies or confirms more precise dates.

## Acceptance criteria

- TL-001: Unknown dates remain unknown.
- TL-002: Recall date and reported event date are stored separately.
- TL-003: Approximate periods are never rendered as exact dates.
- TL-004: Timeline proximity never implies causation.
- TL-005: Corrections preserve prior versions and show amendment history.
- TL-006: Public exports exclude private and restricted entries by default.

## Implementation boundary

This specification does not implement a timeline database, background process, or user interface. Those require a later implementation and test cycle.
