# Sprint 037 — Agence Operator Workbench & Audit Pagination

**Tracking:** [Issue #91](https://github.com/setaintelteam/Agence-by-SETA/issues/91)  
**Branch:** `sprint-037/operator-workbench-audit-pagination`  
**Parent:** `sprint-036/task-audit-operator-history`  
**Status:** Implementation committed; exact-head qualification pending.

## Mission

Turn the Sprint 036 audit panel into a practical, safe, read-only operator workbench. Operators should be able to find tasks, inspect their non-secret metadata, review lifecycle transitions, and page through a bounded event feed without creating new task side effects.

## Work packages

1. **Bounded audit pagination:** `GET /v1/audit/events?limit=50&cursor=0`; maximum page size 100; numeric offset cursor; response includes total, page count, next cursor and truncation state.
2. **Strict query validation:** reject unknown query keys, malformed limits/cursors, excessive page sizes and cursors beyond the available feed with `INVALID_AUDIT_QUERY`.
3. **Bounded page materialization:** return at most the requested page in the response array while counting the feed; do not construct a second unbounded event array.
4. **Runtime contract:** validate page count, total, limit, next cursor, truncation, source, ephemeral storage and `durable: false`.
5. **Browser API:** retain same-origin GET-only behavior; allow only the audit endpoint's `limit` and `cursor` parameters.
6. **Gateway:** forward audit query parameters only for the audit route; keep the route allowlist and loopback target.
7. **Task workbench:** searchable task IDs/types/status, status filter, safe task detail projection, lifecycle events, and explicit `NOT_DISPATCHED` state.
8. **Audit workbench:** search current page by task, actor, transition, timestamp and reason; next/previous page navigation.
9. **Test coverage:** Console pagination and invalid query tests, browser contract/client tests, gateway forwarding tests, and pure workbench selector tests.
10. **Qualification:** focused web tests and full repository tests on the exact PR head.

## Acceptance criteria

- [ ] Server returns no more than 100 audit events per page.
- [ ] Cursor paging is deterministic for a stable in-process task set.
- [ ] Malformed and unsupported query parameters return HTTP 400 with a stable code.
- [ ] Browser contract rejects invalid pagination metadata.
- [ ] API client cannot use arbitrary paths or query keys.
- [ ] Gateway forwards query only to the audit endpoint.
- [ ] Task search/status filter and safe detail projection work.
- [ ] Audit search and previous/next page navigation work.
- [ ] UI never renders raw task envelopes or secrets.
- [ ] Full Node 20/22 validation passes on exact PR head.

## Boundaries

Read-only browser UI. No task mutation, cancellation, dispatch, worker execution, external provider calls, authentication, tenant isolation, remote binding, durable ledger, SF-001 persistence claim, deployment, merge, release or tags. Local memory remains ephemeral. A numeric offset cursor is suitable only for this process-local development feed; a future durable service will require a versioned opaque cursor and stable ordering contract.

## Cost and data constraints

$0 new spend. Local synthetic/test data only. No new paid infrastructure.
