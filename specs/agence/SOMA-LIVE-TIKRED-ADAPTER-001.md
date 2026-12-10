# SOMA-LIVE Tik.red Adapter 001

**Status:** Specified / local prototype pending tests / not connected to Tik.red  
**Owner:** Agence / SomaSync Intelligence  
**Purpose:** Define a lawful, privacy-preserving boundary for platform research and any future authorized live-event integration.

## Decision

Agence will not view, capture, record, download, scrape, or analyze Tik.red live audiovisual streams through an undocumented or unauthorized mechanism. No private-room access, account automation, bypassing access controls, or collection of explicit media is permitted.

The first adapter is a **metadata and research connector**. It stores public policy/documentation references and accepts synthetic fixtures. A live event provider may be connected only after written authorization from Tik.red (or a platform-approved provider), documented scopes, legal/privacy review, and a tested data-processing agreement.

## Evidence boundary

A platform's public statements are evidence of what the platform claims, not independent proof that its controls work. Every observation must include:
- source URL and document title;
- retrieval/review timestamp;
- source type (official policy, official API documentation, authorized provider, or synthetic fixture);
- exact permitted fields and purpose;
- reviewer and review status;
- retention/deletion rule.

## Permitted initial inputs

- Public platform policy, privacy, safety, and developer documentation.
- Manually authored platform feature observations that do not reproduce intimate content or identify private users.
- Synthetic live-event fixtures.
- Aggregate, non-identifying metrics from a future authorized provider, only within its written license and purpose limits.

## Prohibited inputs and processing

- Stream video/audio bytes, screenshots of explicit material, or recordings.
- Private-room content, private messages, or private account data.
- Scraped performer profiles, audience identities, chat logs, or individual behavioral histories.
- Biometric inference, emotion/pleasure inference, identity recognition, or sexual-behavior profiling.
- Any child data or any attempt to involve minors in adult-content research.
- Re-identification, ranking identifiable performers, or optimizing compulsive engagement/spending.

## API boundary

Initial API surface is an internal research contract, not a public internet service:

- `GET /v1/soma/platforms/tikred/profile` — reviewed, non-sensitive platform profile.
- `GET /v1/soma/platforms/tikred/sources` — source register and review status.
- `POST /v1/soma/platforms/tikred/events` — synthetic fixtures only until provider authorization is recorded.
- `GET /v1/soma/platforms/tikred/events/{event_id}` — normalized, non-identifying event metadata.
- `GET /v1/soma/platforms/tikred/status` — authorization and connector status.

The event endpoint must reject events unless the configured source is explicitly marked `synthetic` or `authorized_provider`. Production provider events require signed webhook verification, replay protection, idempotency, scope allowlisting, and audit records. Do not accept media URLs or media payloads.

## Normalized event model

Required fields:
- `event_id`: stable event identifier;
- `source_mode`: `synthetic` or `authorized_provider`;
- `event_type`: allowlisted non-sensitive event category;
- `occurred_at`: RFC 3339 timestamp;
- `aggregate`: optional non-identifying numeric aggregate;
- `provenance_id`: source record reference;
- `review_status`: `pending`, `approved`, or `rejected`.

Do not include usernames, account IDs, chat text, message contents, stream URLs, media bytes, precise viewer identities, or inferred sexual attributes.

## SETA integration

- **TRINE:** deterministic counts, sequence ordering, and arithmetic only after semantics and overflow behavior are specified.
- **TRIKA:** `SUPPORTED`, `UNKNOWN`, `CONTRADICTED`; absence of evidence remains UNKNOWN.
- **SERI-001:** aggregate ratios must include denominator, epsilon, confidence, version, and provenance.
- **SF-001:** append-only provenance events; do not place raw personal data in the ledger.
- **SCA-001:** represent permitted, voluntarily supplied or synthetic action events; never infer intimate meaning from live pixels or movements.
- **SYNC-001:** offline queue with idempotency, retry/backoff, dead-letter handling, and human review.

## Release gates

1. Legal review of Tik.red terms, platform rights, applicable adult-content and privacy law.
2. Written platform/provider authorization for any live event interface.
3. Data protection impact assessment and data minimization review.
4. Security review: authentication, webhook signatures, replay protection, rate limits, secrets handling.
5. Tests for denied unauthorized sources, rejected media payloads, schema validation, idempotency, retention, and deletion.
6. Independent SOMA-GUARD approval.
7. Only then may a provider adapter be enabled by an explicit feature flag.

## Current status

- Public-document research: started.
- Tik.red live-feed authorization: **not established**.
- Official Tik.red developer API: **not verified**.
- Live audiovisual access: **disabled**.
- Synthetic event adapter: **specified; implementation/tests pending**.
- Production deployment: **not approved**.

## Research references

- Tik.red official Terms (French-language page; reviewed 2026-12-10): https://fr.tik.red/terms . The published terms prohibit automated means including robots, crawlers, and data-mining tools to download, monitor, or use site data/content. They also describe live broadcasts, moderation, computer-vision alerts, and recommendation behavior. This is a direct platform restriction; no automated Tik.red collection is authorized by this project.
- Tik.red official site and any additional policies must be reviewed directly and their exact URLs/version dates recorded before any integration decision.
- For comparison only, TikTok's public developer guidelines describe app review for authorized API/SDK integrations; they do not grant Tik.red access or establish a Tik.red API: https://developers.tiktok.com/docs/en/our-guidelines-developer-guidelines
- TikTok developer terms govern only TikTok developer services: https://www.tiktok.com/legal/page/global/tik-tok-developer-terms-of-service/en

This specification is an engineering proposal, not legal advice or evidence of platform permission.
