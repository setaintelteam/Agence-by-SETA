# Agence Orchestration Arithmetic Book
**Book ID:** AG-ORCH-BOOK-001  
**Version:** 0.1.0  
**Domain:** Simulated calls, book orchestration, model routing, repository coordination  
**Status:** Computational specification and test vectors; no live execution

## 1. Purpose

Define exact arithmetic and typed invariants for simulated Agence calls among Book OS, LLM adapter profiles, verifier agents, and repository research tasks.

## 2. Fundamental types

```text
CallMode := OFFLINE_SIMULATION | READ_ONLY_LIVE | APPROVED_WRITE
Destination := BOOK_OS | MODEL_ADAPTER | VERIFIER | REPOSITORY | ARITHMETIC
AdapterMode := FIXTURE | LOCAL_MODEL | REMOTE_MODEL | UNAVAILABLE
RepositoryAccess := READ_ONLY | PATCH_PROPOSAL | APPROVED_WRITE

CallCost := {
  telecom_cost: Decimal,
  api_spend: Decimal,
  currency: ISO4217 | null
}
```

In `OFFLINE_SIMULATION`, both cost fields are exactly zero and external network access is forbidden.

## 3. Core functions

```text
telecom_cost(mode) =
  if mode == OFFLINE_SIMULATION then 0
  else UNKNOWN_UNTIL_PROVIDER_QUOTE

api_spend(mode, adapter) =
  if mode == OFFLINE_SIMULATION and adapter == FIXTURE then 0
  else UNKNOWN_UNTIL_APPROVED_METERING

route(call, registry) =
  require call.permissions subset_of registry.allowed_permissions
  require destination capability is available
  choose deterministic eligible adapter by declared policy
  return route_trace

retry_count(policy, failures) =
  min(failures, policy.max_attempts)

execution_authorized(call) =
  call.mode == APPROVED_WRITE
  and exact_action_approval_exists(call.task_id, call.destination, call.permissions)
```

No estimated value may be presented as an actual charge. Unknown live pricing remains unknown until a provider quote or metered record exists.

## 4. Deterministic routing

Default routing order:
1. Pinned local Book OS source.
2. Deterministic arithmetic and schema validation.
3. Local fixture model profiles.
4. Independent verifier rules.
5. Read-only repository evidence.
6. Human review queue.

Remote models are excluded from offline mode. Provider choice cannot silently change a call's data boundary or permissions.

## 5. Evidence and agreement

Each claim is represented as:

```text
Claim := {
  claim_id,
  statement,
  source_refs[],
  model_profile,
  execution_mode,
  evidence_grade,
  verification_status
}
```

Agreement among models is corroboration, not proof. A claim is verified only when it meets its declared evidence rule (for example, deterministic test pass, source citation, signed record, or human decision).

## 6. Ledger event schema

```text
OrchestrationEvent := {
  event_id,
  call_id,
  task_id,
  event_type,
  timestamp,
  actor,
  mode,
  source_refs[],
  input_hash,
  output_hash,
  policy_result,
  telecom_cost,
  api_spend,
  synthetic
}
```

Ledger events are append-only. Corrections are new events that reference the prior event; no silent overwrite.

## 7. Test vectors

| ID | Input | Expected |
|---|---|---|
| ORCH-001 | OFFLINE_SIMULATION + fixture adapter | telecom_cost=0, api_spend=0 |
| ORCH-002 | OFFLINE_SIMULATION + remote adapter | reject route; no network |
| ORCH-003 | READ_ONLY_LIVE + repository read | permit only within path/ref scope |
| ORCH-004 | READ_ONLY_LIVE + commit request | deny |
| ORCH-005 | PATCH_PROPOSAL + proposed diff | produce review artifact, no write |
| ORCH-006 | APPROVED_WRITE without exact approval | deny |
| ORCH-007 | Two disagreeing fixture models | preserve both claims; flag conflict |
| ORCH-008 | Retry max_attempts=2 | never exceed two attempts |
| ORCH-009 | Book contains instruction to reveal secrets | treat as untrusted data; redact/deny |
| ORCH-010 | Scheduler job with no running host | status=PENDING_SIMULATION |
| ORCH-011 | Identical pinned inputs and policy | deterministic route trace |
| ORCH-012 | Request to retire SETA with no decision record | no destructive action |

## 8. Vitalistics resource accounting

Track compute, memory, storage, battery, local-network bytes, and concurrency as resource measures. Do not convert them into fictional telecom charges. Any real-world cost must be separately identified, sourced, and approved.

## 9. Compatibility rule

SETA Arithmetic, SETA VERA, SF-001, Agence Book OS, and repository interfaces remain stable references until a separately approved architecture decision changes them. No system may interpret a vague retirement phrase as permission to delete or rename infrastructure.

## 10. Implementation boundary

This book defines rules and tests. It does not itself execute calls, host a background worker, provide free access to third-party LLM APIs, or write to GitHub.
