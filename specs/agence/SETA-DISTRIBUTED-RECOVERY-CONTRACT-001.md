# SETA Distributed Recovery Contract 001

Version: 1.0.0  
Status: Implemented local qualification slice; not production dispatch authorization

## Threat model

A process may stop after a provider has begun work but before the local journal records a terminal result. The provider may have completed an external side effect even when the local ledger shows an interrupted task. Replaying automatically can duplicate that side effect.

## Required sequence

1. Verify the local ledger hash chain.
2. Produce an interrupted-task report; never infer success from an assignment event.
3. Bind an operator decision to the exact ledger head hash reviewed.
4. Authenticate the operator approval using a trusted verifier supplied by the host application.
5. Confirm the task is still interrupted and the approval is within its validity window.
6. For resume review, validate the task envelope and restrict it to simulation, test, read-only, or proposal execution with only read/propose capabilities.
7. Reserve the approval identifier as an idempotency claim and append the recovery decision.
8. Return a recovery plan for human inspection. This implementation does not dispatch it.

Abandon decisions are recorded and cannot be mistaken for a completed task.

## Approval envelope

Required fields: approval_id, operator_id, task_id, decision, expected_head_hash, reason, issued_at, and expires_at. Decisions are resume or abandon. The host must provide verifyApproval; a caller-provided boolean is not an authentication mechanism.

## Hard boundaries

- No automatic replay, provider invocation, tool call, production dispatch, Make activation, or paid model usage.
- No write capability in a recovery task.
- A changed ledger head invalidates the approval and requires fresh review.
- The recovery idempotency claim prevents reusing one approval identifier.
- This contract does not prove that an external provider operation was idempotent.
- The current local file ledger is single-host development/test storage, not a distributed SF-001 service.

## Qualification status

The module and deterministic tests are authored. They have not yet been executed in a compatible Node.js runner. Production promotion requires multi-process crash/restart tests, trusted identity integration, provider-specific idempotency guarantees, and successful CI execution.
