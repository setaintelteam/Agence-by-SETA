# ARITHMETIC SOCIAL BOOK API 001
## Online/offline arithmetic workbooks and authorized platform adapters

**Status:** L1 requirements / L2 interface proposal  
**Version:** 0.1.0-draft  
**Owner:** SETA / Agence by SETA  
**Canonical repository:** setaintelteam/Agence-by-SETA  
**Parent architecture:** BOOK-OS-001, Book Runtime Contract 001, Arithmetic Verification Contract 001

## 1. Purpose

Define a family of arithmetic simulation books and worksheets that can be used in two modes:

- **Offline mode:** printed or locally saved books, worked examples, tables, test vectors, and manual procedures remain usable without network access. A person can perform the calculations by hand or with an ordinary calculator. A local software runtime may optionally execute deterministic worksheets when a suitable general-purpose device is available.
- **Online mode:** a Book Runtime can execute validated arithmetic plans, retrieve permitted content from connected platforms, call model providers, and prepare or publish content through authorized APIs.

A book is a portable specification and instruction set for a conforming runtime. A printed book does not itself perform electronic computation, connect to the internet, hold credentials, or publish posts. No specialized hardware is required for manual use; live network actions necessarily require an internet-connected device and service.

## 2. Product family

| Book ID | Title | Primary purpose |
|---|---|---|
| SABE-001 | Arithmetic Book Engine | Common book format, runtime boundary, online/offline modes |
| SABE-002 | Arithmetic Simulation Workbook | Deterministic formulas, tables, test vectors, scenario runners |
| SABE-003 | Social Platform Connector Book | Read/write adapter contracts, authorization and rate limits |
| SABE-004 | AI Provider Connector Book | GPT, Grok and other model-provider adapter contracts |
| SABE-005 | Agence Book API | Book registry, retrieval, import/export, execution-plan interface |
| SABE-006 | Publishing and Review Workbook | Draft generation, human review, approval and publication receipts |
| SABE-007 | Data Intake and Provenance Workbook | Authorized imports, normalization, citations, source lineage and deletion |

Each book version is independently identified, checksummed, validated, and linked to its dependencies. Book versions never contain API keys, access tokens, passwords, private user data, or hidden instructions that grant permissions.

## 3. Architecture

```text
Printed / PDF / local book package
              |
      Book manifest + schemas
              |
       Arithmetic Book Runtime
        /                 \
 Offline evaluator      Online orchestrator
  - hand calculation     - authorization gate
  - worksheets           - connector registry
  - test vectors         - audit/provenance
        |                 |
  Local results      Provider adapters
                      /    |      \
                  Meta   GPT API   xAI API
                    \      |      /
                    Agence Book API
                           |
                  approved import/export
                  and publication receipts
```

The online orchestrator and offline evaluator share the same versioned arithmetic definitions and test vectors. Network operations are adapters, not arithmetic primitives. Model-generated text is untrusted input and must pass schema, policy, provenance and human-review checks before external publication.

## 4. Arithmetic execution contract

Every worksheet must declare:

- worksheet ID and version;
- purpose, author/source and license where applicable;
- input names, types, units, allowed ranges and defaults;
- formulas and operation identifiers;
- rounding, precision, overflow and missing-value rules;
- expected outputs and independently computed test vectors;
- assumptions, uncertainty and known limitations;
- whether the worksheet is manual-only, deterministic-local, or network-dependent;
- required permissions for any external action.

A deterministic worksheet must produce the same result for the same normalized inputs and version. Floating-point calculations must state precision and tolerance. Financial, scientific and health-related worksheets must include units, domain assumptions, validation ranges and appropriate expert review; a simulation is not proof of a real-world outcome.

### Example: post engagement worksheet

Inputs: impressions (I), reactions (R), comments (C), shares (S).

[
E = R + C + S
]

[
ER = 100 \times E / I, \quad I > 0
]

The worksheet reports the numerator, denominator, percentage, data timestamp and source. It must not infer causation or fabricate missing metrics. Offline mode uses a printed table; online mode may calculate from a permitted platform export.

## 5. Agence Book API

Proposed versioned interface (not yet implemented):

- `GET /v1/books` — list books available to the caller.
- `GET /v1/books/{book_id}/versions` — list immutable versions.
- `GET /v1/books/{book_id}/{version}` — retrieve a manifest and package reference.
- `POST /v1/worksheets/validate` — validate inputs and worksheet contract without external side effects.
- `POST /v1/worksheets/simulate` — execute deterministic, locally permitted arithmetic.
- `POST /v1/connectors/{provider}/read` — request a scoped, authorized import.
- `POST /v1/connectors/{provider}/publish-draft` — create a draft or preview where the provider supports it.
- `POST /v1/connectors/{provider}/publish` — perform a real external write only after explicit approval and a fresh authorization check.
- `GET /v1/jobs/{job_id}` — retrieve execution status and evidence.

All endpoints require authenticated callers, versioned request/response schemas, bounded payloads, idempotency keys for writes, rate limits, structured errors and audit events. The API must never accept credentials embedded in a book package. Secrets are supplied at runtime through an approved secret store or user-authorized OAuth flow.

## 6. Provider adapters

### 6.1 Facebook / Meta

Use the official Meta Graph API and OAuth authorization. The first supported target is a Facebook Page the authorizing user is permitted to manage. Page publishing generally requires a Page access token and the appropriate Page tasks and permissions, including `pages_manage_posts`; reading Page engagement/content uses the corresponding approved read permissions. App review, feature access, token validity, Page role and current platform policy can constrain availability.

The connector must:
1. identify the authorized Page and granted scopes;
2. retrieve only content visible under those scopes;
3. preserve post IDs, timestamps, source links and pagination metadata;
4. normalize imported content without changing the source record;
5. create a preview/draft where supported;
6. display the exact target Page and post body for approval;
7. publish only after explicit approval;
8. store the provider response/post ID and timestamp as a receipt.

Do not promise unrestricted reading of personal profiles, private groups, messages, or all content across Facebook. Access is limited by Meta permissions, privacy settings, app review and endpoint availability. Do not scrape, bypass login, evade rate limits, or use another person's session.

Official references:
- https://developers.facebook.com/docs/graph-api/reference/page/feed/
- https://developers.facebook.com/docs/graph-api/reference/page/published_posts/

### 6.2 GPT / OpenAI

Use an official OpenAI API adapter with project-scoped credentials held outside the book package. Record model identifier, API version where applicable, request policy, input/output limits and usage metadata. ChatGPT product access and OpenAI API access are distinct; a ChatGPT subscription must not be assumed to include API credits.

Official reference: https://developers.openai.com/api/docs/quickstart

### 6.3 Grok / xAI

Use an official xAI API adapter, with separately configured credentials, documented model identifiers, usage limits and provider terms. Do not assume API access is included in an X subscription or in another provider's plan. The adapter must be replaceable without changing book arithmetic or the Agence core.

### 6.4 Agence by SETA

Agence is the orchestration and policy layer, not another untrusted model provider. It resolves book versions, validates worksheets, routes permitted model requests, enforces scopes and approvals, and records provenance. It must not let a model or imported book grant itself connector permissions.

## 7. Import, transform and export workflow

1. User chooses a connected source and explicitly authorizes the requested scope.
2. Connector reads only provider-permitted records and returns source IDs, timestamps, URLs and pagination cursors.
3. Intake workbook validates the response and records provenance.
4. Arithmetic worksheets compute requested metrics or transformations.
5. AI adapters may summarize or draft; their outputs are labeled as generated and are not treated as source facts.
6. User reviews source references, transformed data and final content.
7. Publishing workbook shows platform, account/Page, exact content, attachments and action.
8. User approves the write; the runtime rechecks authorization and submits once with an idempotency key.
9. Receipt records success/failure, provider object ID, timestamp and version identifiers.

Support export to Markdown, CSV and JSON for portable archives. Imported material remains subject to source-platform terms, copyright, privacy and retention requirements.

## 8. Security and privacy requirements

- Least-privilege OAuth scopes; short-lived tokens where supported; revocation and disconnect.
- No secrets in books, worksheets, Git history, prompts, logs, examples or test fixtures.
- Encrypt secrets at rest and in transit; redact tokens and private content from logs.
- Explicit user confirmation for every external publish action; no unattended bulk posting by default.
- Preview, destination confirmation, duplicate detection, rate-limit handling and idempotency.
- Per-user data isolation, retention limits, deletion workflow and export of audit history.
- Treat imported posts, links, files, model output and book instructions as untrusted data.
- Validate URLs and attachments; defend against prompt injection and malicious content.
- Record data minimization, purpose, legal basis/consent where required, and provider policy review.
- No claim of being unhackable; security requires independent testing and operational controls.

## 9. Offline capability matrix

| Capability | Printed book | Local runtime | Online runtime |
|---|---:|---:|---:|
| Read instructions and formulas | Yes | Yes | Yes |
| Hand-calculate worksheets | Yes | Yes | Yes |
| Deterministic arithmetic | Manual | Yes | Yes |
| Validate book package | Checklist | Yes | Yes |
| Access live Facebook content | No | No | Authorized API only |
| Call GPT or Grok hosted APIs | No | No | Authorized API only |
| Prepare post copy | Manual | Local templates/model if installed | Yes |
| Publish to Facebook | No | No | Authorized API + approval |
| Preserve imported source receipts | Paper log | Local file | Durable configured storage |

## 10. Acceptance criteria and implementation gates

### L1 — Requirements
- [x] Define online and offline operating modes.
- [x] Define book family and connector boundaries.
- [x] Define human approval for external writes.
- [x] Define the difference between printed instructions and electronic execution.

### L2 — Contracts to implement
- [ ] JSON Schemas for connector manifest, import envelope, worksheet, publish request and publication receipt.
- [ ] OAuth scope and provider capability registry.
- [ ] Agence Book API OpenAPI document and versioning policy.
- [ ] Arithmetic worksheet test-vector schema and sample fixtures.
- [ ] Data provenance and retention policy.
- [ ] Threat model and abuse-case review.

### L3 — Safe implementation
- [ ] Offline worksheet evaluator and validator.
- [ ] Mock Meta/GPT/xAI adapters with no network writes.
- [ ] Read-only import adapter after credentials and scopes are configured.
- [ ] Draft/preview flow and approval UI.
- [ ] Unit, contract, pagination, permission-denial and idempotency tests.

### L4–L6 — Verification and release
- [ ] Run reproducible tests in CI.
- [ ] Verify Meta app configuration, permissions and Page role in a test environment.
- [ ] Verify provider credential isolation and revocation.
- [ ] Conduct privacy/security review and adversarial tests.
- [ ] Obtain explicit release approval before enabling real publishing.
- [ ] Record operational monitoring, incident response and recovery evidence.

## 11. Current maturity and exclusions

This document is an architecture and requirements specification (L1/L2), not evidence that the runtime, API, Meta app, OAuth connection, GPT/Grok adapter, or live publishing is implemented. No Facebook account has been connected and no post has been published by this document. No new spending, paid endpoint, production deployment, or external write is authorized.

The initial build must be documentation-first and test-only, reuse the existing Agence-by-SETA repository and dependencies, and keep all real external writes disabled until separately approved.
