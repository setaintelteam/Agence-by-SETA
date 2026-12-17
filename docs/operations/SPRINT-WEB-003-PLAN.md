# Sprint WEB-003 — XXL Agence Platform Expansion

## Mission

Advance the unified Agence web application with the first bounded ATLAS domain implementation and an explicit security/persistence boundary. This sprint stacks on the WEB-002 draft branch and does not silently merge or deploy it.

## Work packages

| WP | Scope | Deliverable | Acceptance |
|---|---|---|---|
| 0 | Baseline and dependency audit | Branch/PR relationship and scope record | WEB-002 preserved as draft |
| 1 | ATLAS project domain | In-memory project registry reference model | Strict validation, bounded list, deterministic lifecycle |
| 2 | Concurrency semantics | Optimistic revision checks | Stale updates/transitions rejected |
| 3 | Trust boundary | Identity/workspace architecture decision | Server-side default-deny requirements documented |
| 4 | Persistence boundary | Storage maturity and adapter sequence | No durability or SF-001 claims |
| 5 | Verification | Automated domain tests | Exact-head CI required for L4 claim |
| 6 | Integration roadmap | API/UI/service integration gates | No unauthenticated public route |
| 7 | Operations | Plan, execution log and architecture index | Evidence and blockers visible |

## Technical acceptance

- Project IDs and user-facing fields are strictly bounded.
- Unknown fields are rejected; secret-like fields cannot be smuggled into project records.
- Duplicate IDs and capacity overflow fail deterministically.
- List limits are bounded and filters are deterministic.
- Returned records are defensive snapshots.
- Updates require an expected revision; stale writes fail.
- Lifecycle transitions follow the declared transition graph; archived is terminal.
- Automated tests cover normal, invalid, conflict and boundary cases.
- No new production dependency is required.
- Existing Console loopback and read-only behavior remains unchanged.

## Deferred work

- Production login, provider integration, account recovery and session management.
- Multi-tenant database, durable SF-001 adapter, migrations, backup/restore and replication.
- Public API gateway, browser writes, GitHub repository writes or cloning.
- Agent execution, external dispatch, billing and paid infrastructure.
- Production hosting, deployment, custom domains and iPad remote access.

## Operating constraints

- No new spend.
- Synthetic/test data only.
- Preserve main and all existing history.
- No force push, merge, release, tag or deployment.
- Do not claim hosted availability or production security.
- Keep PR draft pending owner review and exact-head CI.

## Next milestone after WEB-003

WEB-004 should connect the project reference model to a server-side API only after principal/workspace authorization and persistence adapter contracts are agreed. Then implement the first authenticated read-only project view and test the complete request path. Avoid adding write controls before authorization and audit gates exist.
