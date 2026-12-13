# Evidence and Provenance Registry Specification

- Specification: EPR-001
- Version: 0.1
- Status: Documentation / design only
- Related seed: RND-PERSONAL-2026-12-12-002

## Purpose

Track what supports a statement, where it came from, and what it can and cannot establish. The registry must never turn a person's recollection, fear, or interpretation into an independently verified event.

## Evidence classes

| Class | Description | Default interpretation |
|---|---|---|
| Firsthand observation | What the source says they directly saw, heard, or experienced | Supports only the narrowly described observation |
| Personal recollection | A remembered event or period | Attributed memory; details may be incomplete |
| Secondhand report | Information received from another person | Requires source attribution and corroboration |
| Original artifact | Photo, video, audio, message, or document | Requires authenticity, date, context, and chain-of-custody review |
| External reference | Independently accessible record or publication | Evaluate source authority, relevance, and date |
| Interpretation | Meaning or explanation assigned to information | Not evidence of the explanation by itself |

## Evidence record schema

    evidence_id: string
    source_record_id: string
    evidence_class: string
    description: string
    originator: string | null
    created_at: datetime | null
    obtained_at: datetime | null
    original_or_copy: original | copy | unknown
    integrity_check: not_checked | checked | failed | not_applicable
    custody_notes: string | null
    supports_statement_ids: [string]
    limitations: [string]
    privacy_class: private | restricted | public-summary
    review_status: unreviewed | reviewed | disputed | excluded

## Provenance requirements

- Preserve the original file unchanged when lawful and safe to do so.
- Record who supplied an item, when it was received, and whether it is an original or copy.
- Do not infer capture date from upload date.
- Do not infer identity, location, intent, or context from an image or clip without adequate basis.
- Keep edited, annotated, compressed, and converted derivatives separate from originals.
- Do not expose private evidence links in public records.
- A cryptographic hash may help detect later file changes; it does not prove that the depicted event happened or that metadata is truthful.

## Claim-to-evidence mapping

Each claim must link to zero or more evidence records and state:
- exactly which part of the claim the evidence supports;
- what it does not establish;
- known gaps or conflicting evidence;
- whether the source is independent of other cited sources.

Multiple copies of the same original source are not independent corroboration.

## Acceptance criteria

- EP-001: Every evidence item has source and acquisition provenance or an explicit unknown.
- EP-002: Original and derivative files are distinguishable.
- EP-003: Upload time is not substituted for event time.
- EP-004: Evidence is mapped to specific statements, not entire narratives by default.
- EP-005: Repeated copies do not count as independent corroboration.
- EP-006: Integrity checks are described narrowly and never represented as proof of truth.

## Implementation boundary

This is a specification only. No evidence files were uploaded, inspected, or independently authenticated as part of this sprint.
