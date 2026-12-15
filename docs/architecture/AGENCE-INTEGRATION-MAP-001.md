# Agence Integration Map 001

**Status:** Sprint 026 architecture inventory  
**Scope:** Existing repository interfaces and verified gaps  
**Repository:** `setaintelteam/Agence-by-SETA`

## 1. Runtime entry points

| Area | Existing source | Current behavior | Gap |
|---|---|---|---|
| Local operator console | `src/console/server.mjs`, `src/console/start.mjs`, `console/app.js` | Local HTTP UI/API; health, static service catalogue, in-memory task intake/list/lookup | No authenticated multi-user session, durable Console task store, remote service health, or external adapter |
| Task envelope | `src/task-envelope/validate.mjs`, `src/task-envelope/lifecycle.mjs` | Schema and state-transition validation | No trusted identity provider or production authorization pipeline |
| Operation catalogue | `src/console/registry.mjs`, `docs/governance/OPERATION-AND-CAPABILITY-REGISTRY-001.md` | Static declared operation/service metadata | Not a live service discovery plane |
| Authorization | `src/authorization/evaluate-capabilities.mjs`, `src/authorization/validate-decision-record.mjs` | Pure policy evaluation over supplied trust evidence; semantic decision-record checks | Caller must supply authoritative resolved evidence; no issuer/signature/grant resolver |
| Decision record | `schemas/authorization/decision-record/1.0.0.schema.json` | Versioned test/proposed record; execution authorization is always false | Not a bearer credential or dispatch permission |
| Task graph | `src/books/task-engine.mjs` | Bounded deterministic single-process DAG; max 256 tasks; idempotency, retry allowlist, cooperative cancellation | No parallel workers, remote queue, distributed scheduler, or agent delegation |
| Checkpoint persistence | `src/books/task-engine-persistence.mjs` | Local single-writer JSON checkpoint with digest checks and atomic rename | Not transactional database, multi-writer ledger, backup service, or power-loss guarantee |
| Replay/proof records | `src/books/computation-replay.mjs`, `schemas/computation-run/1.0.0.schema.json` | Deterministic worksheet replay and content digests | Not formal proof, signed provenance, or empirical validation |
| SF master registry | `src/governance/sf-master-registry.mjs`, `schemas/sf-master-task-registry/1.0.0.schema.json` | Versioned committed JSON task register and receipt consistency checks | Not SF-001 transactional runtime storage |
| Book OS | `docs/architecture/BOOK-OS-001.md`, `src/book-runtime/`, `schemas/book-manifest/` | Book package/runtime foundations and validators | SETA VERA live ledger and broad model/skill runtime integration remain unestablished |
| Agent operating model | `docs/operations/AGENCE-MULTI-AGENT-OPERATING-MODEL-001.md`, `schemas/developer-agent-role-registry/` | Proposed multi-agent workflow and role metadata | No deployed autonomous orchestrator, worker fleet, or external-action authority |

## 2. Data and trust flow (target boundary)

1. Human or trusted upstream creates a versioned task envelope.
2. Envelope validator checks structure and allowed task type.
3. Trusted identity resolver authenticates issuer, signature, audience, expiry and revocation; no such provider is currently selected.
4. Policy evaluator receives resolved principal, operation, resource, mode and grants; it defaults to deny on missing or invalid evidence.
5. Orchestrator creates bounded subtasks with declared capabilities, limits, idempotency and cancellation.
6. Deterministic task engine or explicitly approved worker processes tasks; current implementation is local worksheet DAG only.
7. Storage adapter records task, event, idempotency and evidence records; current checkpoint implementation is local file only.
8. Independent validation and human review determine acceptance.
9. Any consequential side effect remains disabled until a separately reviewed production authorization and adapter system exists.

## 3. Existing local persistence boundary

`src/books/task-engine-persistence.mjs` provides a useful local checkpoint implementation:
- checkpoint schema version 1.0.0;
- graph digest and checkpoint payload SHA-256;
- 8 MiB file ceiling;
- completed task and idempotency entry validation;
- temporary file creation with mode 0600 and exclusive creation;
- atomic rename;
- resume without re-executing completed matching tasks.

Known limitations include one writer, local filesystem, no cross-process locking, no database transaction, no replicated durability, no fsync power-loss guarantee, no independent backup, and no cryptographic authorship authentication. Treat SHA-256 as integrity detection, not identity.

## 4. Integration priorities

1. Preserve Console's existing TEST_ONLY boundary.
2. Define a storage port that can be implemented by the current local checkpoint adapter and a future SF-001 service adapter.
3. Keep identity resolution separate from pure authorization evaluation.
4. Keep orchestration separate from execution adapters and enforce human approval outside model control.
5. Standardize audit events and provenance references across task, policy, worker, and storage boundaries.
6. Add contract tests before adding external providers or services.

## 5. Maturity labels

- **Specified:** documented contract, not necessarily implemented.
- **Prototype:** local implementation with bounded scope.
- **Tested:** passing automated tests on a named commit.
- **Integrated:** components connected and verified end-to-end.
- **Production-qualified:** security, operational, recovery, privacy, legal, and human governance gates independently passed.

No component should be described as production-ready solely because its schema or unit tests pass.
