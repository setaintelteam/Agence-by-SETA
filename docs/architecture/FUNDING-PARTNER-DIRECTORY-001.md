# Funding Partner Directory 001

**Status:** L3 schema, synthetic fixture, validator and focused tests authored; hosted verification pending.

## Purpose

Maintain a source-backed directory of organizations that may be relevant to SETA funding, research, manufacturing, education, or technical partnerships. A directory entry is not an endorsement, commitment, active relationship, or confirmation of eligibility.

## Record model

Each record identifies an organization, its broad type and geography, capability/focus tags, relationship status, contact-permission state, evidence, review date and next action.

Personal contact details are intentionally excluded. Use official organization pages and public contact pages as source references. Do not place private email addresses, phone numbers, home addresses, personal identifiers, or sensitive personal data in this registry.

## Relationship and permission states

- `DISCOVERED`: an organization is recorded for research only.
- `PROSPECT`: a potential fit has been assessed, but no outreach is implied.
- `INTRO_REQUESTED`: a permissioned introduction has been requested.
- `ENGAGED`: an authorized conversation is underway.
- `ACTIVE`: an authorized, current relationship is evidenced.
- `INACTIVE`: no current activity is asserted.
- `DECLINED`: the organization has declined participation.

Contact permission is independent of relationship status:
- `NONE`: no outreach permission recorded.
- `PUBLIC_CHANNEL_ONLY`: use only the organization's public inquiry channel; this is not permission for private or repeated outreach.
- `AUTHORIZED`: explicit written permission is evidenced in the record.
- `DECLINED` / `WITHDRAWN`: do not initiate or continue outreach under this record.

## Validation invariants

- Partner IDs are unique.
- URLs and evidence timestamps are schema-validated.
- `AUTHORIZED` requires at least one `WRITTEN_PERMISSION` evidence item.
- `ACTIVE` requires `AUTHORIZED`.
- `DECLINED` or `WITHDRAWN` permission cannot coexist with `INTRO_REQUESTED`, `ENGAGED`, or `ACTIVE`.
- Unknown or unverified relationships remain explicitly non-active.

## Evidence quality

Evidence entries record type, source URL, timestamp and a short factual summary. A public organization page supports organization identity or public capability statements; it does not prove interest in SETA. Written permission must be recorded only when an actual written authorization exists. Synthetic fixtures must never be copied into a live partner register as real leads.

## Safety and operational limits

The schema is a record-quality control, not a CRM, consent-management platform, legal determination, or outreach authorization engine. A human owner must inspect the source and permission before any communication. This sprint does not send messages, collect personal contact information, or assert that any partner has agreed to work with SETA.
