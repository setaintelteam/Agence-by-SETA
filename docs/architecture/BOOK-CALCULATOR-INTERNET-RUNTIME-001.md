# BOOK CALCULATOR INTERNET RUNTIME 001
## Network-capable arithmetic books, worksheets and calculator interfaces

**Status:** L1 requirements / L2 architecture proposal  
**Version:** 0.1.0-draft  
**Owner:** SETA / Agence by SETA  
**Repository:** setaintelteam/Agence-by-SETA  
**Related:** BOOK-OS-001; Book Runtime Contract 001; Arithmetic Verification Contract 001; Arithmetic Social Book API 001

## 1. Mission

Make the arithmetic book and worksheet the primary user-facing interface for both offline calculations and online work. A user should be able to open a book, choose a calculator/worksheet, enter a command or values, and have the runtime either:

- calculate locally/offline using documented arithmetic; or
- request an authorized online operation through a connected service, receive source data or a response, calculate with it, and optionally send an approved result back to the internet.

The book is the portable interface, specification, instructions and audit record. The calculator is the interaction and computation interface. The runtime and authorized network connectors perform electronic computation and communication.

**Physical limitation:** a printed book or unpowered calculator cannot independently connect to the internet. Offline paper books can be fully used by hand. Online use requires an existing internet-capable device (for example, a phone, tablet, computer or network-connected calculator) running the Book Runtime. The project does not require dedicated custom hardware; the software should run on ordinary supported devices. A book may be printed, saved as PDF, or packaged digitally.

## 2. User experience

### 2.1 Book-first interaction

Every book includes:
- a table of contents and book/version identity;
- a calculator index with named tools and worksheet IDs;
- human-readable steps and worked examples;
- machine-readable formulas, schemas and execution plans;
- online/offline availability labels;
- input fields, validation rules, units and result formats;
- source/provenance requirements;
- explicit permissions and confirmation steps for external actions;
- test vectors so results can be checked manually.

The user should not need to write code. The ordinary flow is: open book → select calculator → enter request or values → choose Offline or Online → inspect result → approve any external write.

### 2.2 Calculator modes

| Mode | Operation | Network |
|---|---|---|
| Paper calculator worksheet | Hand calculation using printed formulas/tables | None |
| Offline book calculator | Local deterministic computation and cached reference data | None required |
| Online read calculator | Calls authorized read/search APIs and computes on returned data | Required |
| Online write calculator | Prepares a change/post/file update and publishes after confirmation | Required |
| Hybrid calculator | Uses cached/offline data first, then synchronizes when online | Optional until sync |

A mode must show when it is offline, online, using cached data, waiting for authorization, or unable to reach a provider. Never silently present stale cached values as live data.

## 3. Runtime architecture

```text
Book (print / PDF / digital package)
  | chapters, formulas, worksheets, calculator cards
  v
Book Reader + Calculator Interface
  | select book, calculator, mode and inputs
  v
Book Runtime
  | manifest validation, formula engine, policy checks
  +-----------------------------+
  |                             |
Offline Arithmetic Engine       Online Connector Gateway
  |                             |
local results / paper vectors   OAuth / scoped tokens / provider APIs
                                |
                  +-------------+--------------+
                  |             |              |
                Google        GitHub          Meta
                  |             |              |
                  +-------------+--------------+
                                |
                    normalized source/result
                                |
                    Arithmetic worksheet engine
                                |
                   result, citations, audit receipt
                                |
                   preview + human approval gate
                                |
                    authorized external write
```

The Book Runtime is a software component, not a claim that a paper book itself has a processor or radio. A browser-based or local application can render the same book package and calculator definitions. The core package must remain exportable and usable without the runtime.

## 4. Calculator execution contract

Each calculator declares:
- stable calculator ID and semantic version;
- supported book/runtime versions;
- description, inputs, types, units, bounds and defaults;
- formula or operation references;
- output schema and error codes;
- precision, rounding, overflow and missing-data rules;
- offline support and required cached data;
- online providers and exact scopes required;
- read/write classification and risk tier;
- confirmation requirements;
- test vectors and independent reference calculations.

The runtime validates every input before calculation. Deterministic arithmetic must be reproducible for the same version and normalized inputs. External data calculations must record provider, resource ID, retrieval timestamp, pagination, source URL where available, and the exact calculator/book version. Results must distinguish measured source values, calculated values, model-generated suggestions and assumptions.

## 5. Online connector catalogue

The initial connector set is a design target, not a claim that accounts are already connected.

### 5.1 Google

Support only official Google APIs and user-authorized OAuth scopes. Connector modules are separate for each Google product, for example:
- Google Drive: list/read permitted files; create/update files only after approval.
- Google Sheets: read ranges and calculate on imported values; write cells/ranges after preview and approval.
- Google Docs: retrieve or create/edit documents within granted access.
- Google Calendar: read or modify calendar events only when requested and authorized.
- Google Search: use an approved search API/provider where available; do not imply unrestricted access to Google's internal search systems.

The user selects the Google service and scopes. Do not request broad access when narrower scopes suffice. Never assume a Google login grants every API permission.

### 5.2 GitHub

Support official GitHub APIs and authorized repository permissions:
- search/list accessible repositories and files;
- retrieve issues, pull requests, commits and file content within granted access;
- calculate repository metrics, test results and change summaries from retrieved data;
- prepare file/issue/PR changes as previews;
- commit, push, create issues or modify repository content only after explicit user approval and permission recheck.

For Agence-by-SETA, keep the canonical book specifications, schemas, worksheets, tests and release evidence in the existing repository. Do not store tokens or private repository content in public book packages.

### 5.3 Facebook / Meta

Support official Meta Graph API endpoints and approved OAuth permissions. Start with Pages the user is authorized to manage. Read only permitted Page content/metrics. Prepare post drafts, show the exact Page and content, then publish only after explicit approval. Personal profile, private group, Messenger and other restricted content are not assumed to be accessible. App review, Page tasks, granted scopes, platform policy and endpoint availability apply.

### 5.4 Additional providers

The connector registry should be extensible for OpenAI GPT, xAI Grok, Dropbox and other services through provider-neutral adapters. Each adapter declares API version, capabilities, scopes, rate limits, data handling, pricing/usage characteristics, supported operations and current health. A provider being listed in a book does not mean credentials, access, service availability or payment are configured.

## 6. Book API and calculator command model

Proposed logical operations (wire routes and OpenAPI definitions are a later implementation task):

- `book.open(book_id, version)`
- `calculator.list(book_id)`
- `calculator.validate(calculator_id, inputs)`
- `calculator.run_offline(calculator_id, inputs)`
- `connector.status(provider)`
- `connector.authorize(provider, requested_scopes)`
- `connector.read(provider, resource, query)`
- `calculator.run_online(calculator_id, inputs, source_refs)`
- `connector.preview_write(provider, operation, payload)`
- `connector.commit_write(preview_id, explicit_approval, idempotency_key)`
- `receipt.get(operation_id)`
- `book.export(book_id, version, format)`

The book API must not let a worksheet self-authorize. Authorization is managed by the runtime and connector gateway. A book may request a permission but cannot grant it. A model may suggest an operation but cannot approve or execute it.

## 7. Worked workflow: Google Sheets → arithmetic → Facebook draft

1. User opens the Social Publishing Book and selects the engagement calculator.
2. User selects Google Sheets and chooses an authorized spreadsheet/range.
3. Runtime checks the Google connection and requested read scope.
4. Connector retrieves the selected values and returns provenance metadata.
5. Worksheet validates columns, units and missing values.
6. Calculator computes totals, rates and comparisons with documented formulas.
7. GPT/Grok/Agence may draft explanatory text from the computed result; generated language is labeled as a draft and linked to its source data.
8. Publishing worksheet previews exact text, destination Facebook Page and attached references.
9. User explicitly approves publication.
10. Runtime rechecks the Meta authorization and submits the write once with an idempotency key.
11. Receipt stores result status, provider post ID, timestamp, book version, calculator version and source references.

If any authorization is absent, data is malformed, provider is unavailable, or a check fails, the operation stops safely and explains what is missing. It must not invent values or retry a write blindly.

## 8. Offline and synchronization model

- Book package, formulas, schemas, sample data and test vectors are downloadable/exportable.
- Offline calculations use local data or clearly labeled cached snapshots.
- Every cache entry includes provider, source ID, retrieved_at, expiry/refresh policy and content digest where feasible.
- When reconnecting, the runtime checks changes and conflicts before synchronization.
- Writes are queued only when the user explicitly chooses queueing; they remain pending and are never auto-published without the required approval.
- Conflicts are shown as a comparison; no silent overwrite.
- The user can export worksheets and results as Markdown, PDF, CSV or JSON.
- Offline results must remain inspectable and reproducible without cloud access.

## 9. Security and user control

- OAuth with least-privilege scopes; token storage outside book files.
- Clear account/provider identity and permissions before every sensitive operation.
- Separate read from write scopes and preview from commit.
- Explicit confirmation for posting, sending, deleting, committing, or changing external data.
- No hidden background publishing or bulk posting by default.
- Rate limits, payload limits, idempotency keys, duplicate detection and safe error handling.
- Protect against prompt injection in imported documents, issues, posts, spreadsheets and model outputs.
- Treat books and worksheets as data, not as authority-bearing code.
- Audit events with secrets and unnecessary personal data redacted.
- Disconnect/revoke flows and retention/deletion policies.
- Security claims require independent testing; no system is guaranteed unhackable.

## 10. Implementation plan and acceptance criteria

### Phase A — Contract and book package
- [ ] Add calculator manifest and worksheet schemas.
- [ ] Add provider capability/scope registry schema.
- [ ] Add normalized source record and operation receipt schemas.
- [ ] Add sample book package with offline and online calculator cards.
- [ ] Add API/OpenAPI contract and error model.

### Phase B — Offline engine
- [ ] Build manifest/worksheet validator using existing repository tooling.
- [ ] Implement deterministic arithmetic evaluator with bounded operations.
- [ ] Add paper-equivalent worked examples and test vectors.
- [ ] Add PDF/Markdown/CSV/JSON export.
- [ ] Verify offline use without network calls.

### Phase C — Online read-only
- [ ] Implement connector gateway interface and mock adapters.
- [ ] Implement OAuth status and scope display.
- [ ] Add one Google read-only integration.
- [ ] Add GitHub read-only integration.
- [ ] Add Meta Page read-only integration.
- [ ] Normalize provenance and pagination; test revocation and permission denial.

### Phase D — Draft and approved writes
- [ ] Add provider write previews and diff/confirmation screens.
- [ ] Add Google file/sheet write behind approval.
- [ ] Add GitHub commit/issue write behind approval.
- [ ] Add Meta Page post publishing behind approval.
- [ ] Add idempotency, duplicate prevention and receipts.
- [ ] Keep production writes disabled until security review and explicit release approval.

### Phase E — Agence integration
- [ ] Register books/calculators as versioned Agence capabilities.
- [ ] Route tasks to deterministic calculators before model calls when appropriate.
- [ ] Use GPT/Grok as optional drafting/analysis adapters.
- [ ] Add book-to-book references and reproducible execution traces.
- [ ] Add monitoring, support, recovery and release evidence.

## 11. Maturity and non-claims

This is a specification (L1/L2). It does not establish that any online connector, OAuth application, calculator runtime, API endpoint or publishing capability is already implemented. The existing Agence repository is the canonical documentation target. The first implementation should be documentation-first and test-only, use existing dependencies and infrastructure, and incur no new spending. No provider account has been connected and no external write is authorized by this document.
