# Sprint 036 — Integrated Task Audit Trail & Console Operator History

**Tracking:** [Issue #88](https://github.com/setaintelteam/Agence-by-SETA/issues/88)  
**Branch:** `sprint-036/task-audit-operator-history`  
**Parent:** `feat/agence-platform-expansion-002` (the open unified-platform expansion candidate)  
**Status:** Implementation added; exact-head CI pending.

## Mission

Connect the existing task lifecycle records to an operator-visible, read-only audit feed in the Agence web Console. This sprint deliberately builds on the unified web-platform candidate rather than creating another disconnected application shell.

## Architecture path

`Console task intake → lifecycle transition record → bounded audit API → loopback web gateway → contract-checked browser client → Console audit history`

The feed is derived from task lifecycle records held by the current Console process. It is not a durable audit ledger, not an SF-001 implementation, and not a cryptographically tamper-evident record store.

## Work packages

1. **Audit projection:** expose `GET /v1/audit/events` as a read-only projection of task lifecycle events.
2. **Bounded response:** cap the feed at 1,000 records; disclose truncation, source, ephemeral storage and `durable: false`.
3. **Stable event identity:** derive an event ID from task ID and lifecycle sequence; expose task ID, sequence, transition, timestamp, actor and reason.
4. **Runtime contracts:** validate the audit response and each event item before browser use.
5. **API client:** add the endpoint to the strict same-origin GET allowlist; no browser mutation methods.
6. **Gateway:** proxy the new endpoint only through the existing loopback development gateway.
7. **Operator UI:** render task lifecycle history in the Console workspace, with a clear empty state and explicit durability caveat.
8. **Regression and qualification:** add Console, client-contract and gateway tests; run aggregate validation on Node.js 20 and 22 against the exact PR head.

## Acceptance criteria

- [ ] Audit endpoint returns only recorded task lifecycle transitions.
- [ ] Every event has deterministic `event_id`, task ID and sequence.
- [ ] Response is capped at 1,000 entries and exposes `truncated`.
- [ ] Response explicitly declares ephemeral storage and `durable: false`.
- [ ] Browser client accepts only the allowlisted GET endpoint and validates its payload.
- [ ] Gateway proxies the endpoint without exposing arbitrary paths or write methods.
- [ ] Console UI displays lifecycle history and does not imply live execution or durable audit.
- [ ] All new regression tests and full repository validation pass on the exact candidate SHA.
- [ ] No dispatch, identity, persistence, or production-readiness claims are introduced.

## Out of scope

No task-engine dispatch wiring, worker execution, live provider calls, remote exposure, authentication, durable SF-001 storage, tamper-evident ledger, production deployment, merge, release or tags. These require separate designs and evidence.

## Cost and data constraints

$0 new spend. Local synthetic/test data only. Preserve the existing loopback-only gateway and TEST_ONLY / NOT_DISPATCHED boundary.
