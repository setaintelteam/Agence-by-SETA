# Sprint 020 — XXXXXL Shared Cross-Platform Client Foundation

**Opened:** 2026-12-16  
**Planned effort:** 100 focused engineering hours  
**Posture:** no new spending; contracts, documentation, local prototypes and private validation only.  
**Status:** Started; kickoff artifacts are being committed. No client implementation or test pass is claimed.

## Mission

Establish a common product/API foundation for iOS, iPadOS, macOS, Windows, Linux and Android before choosing a UI framework or building separate clients. This sprint extends Sprint 019 and deliberately avoids assuming that documented endpoints or services already exist.

## Verified repository baseline

- Node.js ES modules; package engine declares Node.js 20 or later.
- Ajv 8.17.1 is already a development dependency.
- Task Envelope 1.0.0 schema and Task Lifecycle 001 already exist.
- The task envelope is a command contract, not a complete client-facing workspace API.
- Framework/runtime ADR-001 remains open.
- No live client API host, identity issuer, or durable client sync service is established by the inspected files.

## Outcomes

1. Platform-neutral Client Domain and API Contract 001.
2. Workspace snapshot, task summary and API error schemas with synthetic fixtures.
3. Offline cache and synchronization contract.
4. Six-platform feature and navigation parity matrix.
5. Comparable framework spike and evidence-backed ADR or explicit defer.
6. Read-only vertical-slice prototype specification and acceptance tests.
7. Accessibility/security review and evidence-backed maturity update.

## Work allocation — 100 hours

| Workstream | Hours |
|---|---:|
| A — Repository/domain inventory | 8 |
| B — Client domain/API contracts | 18 |
| C — Schemas and fixtures | 14 |
| D — Offline cache and sync | 12 |
| E — Navigation and parity matrix | 10 |
| F — Framework comparison spike | 16 |
| G — Read-only vertical slice | 12 |
| H — Tests, accessibility, security | 6 |
| I — Documentation and handoff | 4 |
| **Total** | **100** |

## Work packages and acceptance

### S20-A — Domain inventory (8h)
Map existing Task Envelope, Task Lifecycle, Console, Book-OS, identity and capability contracts. Mark canonical, derived, presentation-only and unknown fields. Identify duplication and endpoint assumptions. Acceptance: evidence-linked domain map and unresolved questions.

### S20-B — Shared client contracts (18h)
Define WorkspaceSnapshot, TaskSummary, ApiError, PageCursor, SyncState and ClientCapabilities. Separate read models from command submission. Specify version negotiation, bounded pagination, stable sorting, request correlation, timeout, retries, idempotency and safe errors. Acceptance: reviewed versioned contract with compatibility rules.

### S20-C — Schemas and fixtures (14h)
Add JSON Schema Draft 2020-12 contracts, synthetic positive and negative fixtures, strict bounds and duplicate-ID checks. Integrate validation into validate:all only after local/CI execution proves it works. Acceptance: positive fixtures pass and negative fixtures fail with reproducible output.

### S20-D — Offline and synchronization (12h)
Define cache freshness, revision/ETag, stale/offline indicators, pending/synced/conflict/rejected/expired/retryable states, bounded queues and backoff. Never replay approvals, privilege changes, account deletion, destructive or other high-impact actions offline. Revalidate server authorization on every operation. Acceptance: deterministic state table and network-loss/conflict/logout tests.

### S20-E — Navigation and parity (10h)
Define Home, Assistant, Tasks, Console, ATLAS, Book-OS, Notifications and Settings. Map phone/tablet/desktop, touch, keyboard, pointer and screen-reader behavior. Distinguish unsupported from not-yet-implemented. Acceptance: six-platform parity matrix.

### S20-F — Framework spike (16h)
Compare Flutter with a shared-domain/native-shell approach using equivalent screens and behavior. Evaluate accessibility, OS integration, secure storage, notifications, files, offline behavior, performance, package size, licensing, maintainability and CI. Use existing tools only. Record unavailable hardware/toolchains as blockers, not successful builds. Keep ADR-001 open unless evidence meets the decision threshold. Acceptance: reproducible comparison and recommendation or explicit defer.

### S20-G — Vertical slice (12h)
Prototype Home, read-only task list/detail and cached synthetic fixture. Include loading, empty, stale, offline, error and retry states; accessible labels and focus. No live identity, dispatch, external writes or privileged action. Acceptance: source, run steps and actual test evidence.

### S20-H — Quality review (6h)
Validate schemas and negative fixtures; review compatibility, accessibility, local cache, deep links and diagnostics. Confirm no secrets or personal data in source. Acceptance: test output and review findings.

### S20-I — Handoff (4h)
Update indexes, maturity, execution log and carryover. Acceptance: links, blockers, evidence and next sprint recorded.

## Planned roles

Product/domain architect; API contract engineer; offline/sync engineer; UI framework researcher; accessibility reviewer; security reviewer; QA/evidence recorder. These are planned work roles, not agents currently running.

## Definition of done

- [ ] Existing task and Console contracts reconciled.
- [ ] Client Domain/API Contract 001 reviewed.
- [ ] Workspace, task and error schemas committed.
- [ ] Positive and negative synthetic fixtures validated.
- [ ] Offline/sync states and tests specified.
- [ ] Six-platform parity matrix complete.
- [ ] Comparable framework prototypes evaluated.
- [ ] ADR-001 decided from evidence or explicitly deferred.
- [ ] Read-only vertical slice demonstrates all required UI states.
- [ ] Accessibility/security findings recorded.
- [ ] Validation added to validate:all only after verified.
- [ ] README, docs index and execution log updated.

## Guardrails

No new spending, paid APIs, rented compute, developer account purchase, production deployment, store upload, live task dispatch, real member data or privileged automation. No credentials, tokens, certificates, private media or personal records in Git. No framework selection without evidence. No endpoint or maturity claim without implementation and reproducible verification.

## Deliverables

- Client Domain and API Contract 001
- Workspace snapshot schema and synthetic fixture
- Sprint 020 execution log
- Updated root README and documentation index
