# Sprint 032 — Checkpoint Ownership Protocol and Reference State Model

**Status:** Implementation head passed hosted validation; documentation evidence update pending  
**Branch:** `sprint-032/checkpoint-ownership-protocol`  
**Base:** `sprint-031/checkpoint-temp-inventory`  
**Tracking:** [Issue #76](https://github.com/setaintelteam/Agence-by-SETA/issues/76)

## Objective

Define fail-closed single-writer ownership before filesystem locking or orphan cleanup. Deliver a versioned owner-record schema, a pure reference state model, transition tests and aggregate validation.

## Decision

No TTL lease or automatic stale-lock takeover. A paused writer may outlive a TTL, and PID reuse makes PID-only liveness checks unsafe. Since checkpoint writes do not enforce fencing tokens, an expired lease could create concurrent writers. Version 1 therefore uses a non-expiring claim and requires separately reviewed human recovery after a crash.

## Deliverables

1. Checkpoint Ownership Protocol 001 architecture decision.
2. Draft 2020-12 owner-record schema and synthetic fixture.
3. Pure deterministic acquire/inspect/release reference model.
4. Tests for exclusive acquisition, contention, owner-only release, invalid token, repeat release, no expiry, validation and defensive copies.
5. Ajv schema validator and `validate:checkpoint-ownership` aggregate target.
6. Recovery matrix, master checklist, execution log and PR workflow updates.

## Explicit exclusions

No filesystem lock, process inspection, heartbeat, TTL, stale takeover, deletion, cleanup, distributed lock, NFS/SMB, fsync, power-loss, backup/restore, SF-001 durability or production execution.

## Acceptance

Hosted Node.js 22 clean install and `npm run validate:all` pass on exact final PR head. The state model must remain clearly identified as a reference model, not a production lock.

## Constraints

TEST_ONLY, synthetic data, $0 new spending, no deployment or external dispatch. No fabricated elapsed hours; cumulative 40-hour baseline remains unverified.
