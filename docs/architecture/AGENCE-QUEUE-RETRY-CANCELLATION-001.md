# Agence Queue, Retry and Cancellation Contract 001

**Status:** L2 design contract; no distributed queue or worker fleet is certified.

## 1. Scope and invariants

The queue accepts only validated, authorized task envelopes. A queue entry is not proof of execution. The design must preserve:
- at-least-once delivery as the default assumption;
- idempotent effect handling at each side-effect boundary;
- bounded admission, concurrency, payload size, runtime and retry count;
- cancellation as a request with an observable outcome, not a guarantee that an already committed external effect can be undone;
- append-only lifecycle evidence, with corrections represented as compensating events;
- tenant fairness and isolation;
- explicit UNKNOWN outcomes whenever a side effect may have occurred but cannot be confirmed.

## 2. Logical task states

```mermaid
stateDiagram-v2
  [*] --> RECEIVED
  RECEIVED --> VALIDATED
  RECEIVED --> REJECTED
  VALIDATED --> QUEUED
  VALIDATED --> CANCELLED
  QUEUED --> DISPATCHED
  QUEUED --> CANCELLED
  DISPATCHED --> RUNNING
  DISPATCHED --> OUTCOME_UNKNOWN
  RUNNING --> SUCCEEDED
  RUNNING --> FAILED
  RUNNING --> CANCEL_REQUESTED
  RUNNING --> OUTCOME_UNKNOWN
  CANCEL_REQUESTED --> CANCELLED
  CANCEL_REQUESTED --> SUCCEEDED
  CANCEL_REQUESTED --> OUTCOME_UNKNOWN
  OUTCOME_UNKNOWN --> RECONCILING
  RECONCILING --> SUCCEEDED
  RECONCILING --> FAILED
  RECONCILING --> MANUAL_REVIEW
```

Terminal states are SUCCEEDED, FAILED, REJECTED, CANCELLED and MANUAL_REVIEW. OUTCOME_UNKNOWN is not terminal until reconciled or explicitly escalated.

## 3. Admission and scheduling

Every task declares or derives:
- tenant/principal scope;
- task type and adapter operation;
- execution mode;
- deadline and maximum runtime;
- maximum input/output bytes;
- resource request and quota class;
- idempotency key and canonical request digest;
- required capability and approval references.

Admission rejects missing, negative, non-finite, contradictory or unbounded limits. Scheduler fairness must prevent one tenant or task class from monopolizing all workers. Priority cannot bypass authorization or quota ceilings. A reserved capacity pool, if later adopted, must have explicit limits and starvation protection.

## 4. Idempotency

The idempotency record is bound to (tenant, adapter, operation, key, canonical request digest). Rules:
- Same key + same digest returns the prior known outcome or current state.
- Same key + different digest returns IDEMPOTENCY_CONFLICT.
- Key scope and retention must outlive the maximum retry/reconciliation window.
- Claiming a key and recording the dispatch intent must be atomic in the eventual durable backend.
- A local in-memory Map is not a durable idempotency guarantee.

## 5. Retry policy

Retries are allowed only when all conditions hold:
1. error is explicitly classified retryable;
2. operation is idempotent or provider outcome is authoritatively reconciled;
3. task deadline and retry budget remain;
4. current identity, grant and approval remain valid;
5. cancellation has not won the state transition;
6. retry delay respects provider backoff and tenant quota.

Do not automatically retry invalid input, policy denial, unsupported operation/mode, authentication failure, scope failure, cancellation, or OUTCOME_UNKNOWN. Use bounded exponential backoff with jitter in a future implementation; persist attempt count and next-attempt time. Retry ceilings must be configurable but never unbounded.

## 6. Cancellation

Cancellation request handling:
- Before dispatch: atomically transition QUEUED to CANCELLED.
- During execution: transition to CANCEL_REQUESTED and propagate cooperative cancellation to the adapter.
- After provider side effect may have committed: reconcile; do not label CANCELLED merely because the local worker stopped.
- After confirmed completion: return current SUCCEEDED state and record that cancellation was too late.
- Every cancellation request is idempotent and has an attributable actor and timestamp.

Cancellation does not reverse external effects. Compensation is a separate authorized task with its own policy and audit.

## 7. Timeout and ambiguous outcomes

A timeout before dispatch is safe to reject or reschedule according to policy. A timeout after a provider call begins may represent success, failure or partial execution. Record OUTCOME_UNKNOWN, preserve the provider request/reference ID where safe, and query/reconcile using the idempotency key. Never issue a second non-idempotent write merely because the first response was lost.

## 8. Dead-letter and manual review

Dead-letter eligibility requires exhausted retry budget or a non-retryable operational failure. Preserve original request digest, attempt history, normalized errors and evidence references. Manual replay must create an attributable replay event, re-evaluate current authorization, and use the original idempotency scope or a reviewed compensation flow. Never edit the original event to conceal an attempt.

## 9. Test matrix

| Case | Expected result |
|---|---|
| Same key and same digest | Return same task/outcome; no duplicate dispatch |
| Same key, changed digest | IDEMPOTENCY_CONFLICT |
| Retryable provider 503, idempotent operation | Bounded retry within deadline |
| Non-idempotent timeout after request sent | OUTCOME_UNKNOWN; reconcile, no blind retry |
| Approval expires while queued | Dispatch denied; reauthorization required |
| Cancel before dispatch | CANCELLED; adapter not invoked |
| Cancel during execution | CANCEL_REQUESTED; wait for adapter outcome |
| Cancel after confirmed success | SUCCEEDED remains; cancellation marked too late |
| Tenant exceeds concurrency quota | Admission throttled/rejected without cross-tenant impact |
| Worker crashes after provider commit | Reconcile by durable idempotency evidence |
| Retry budget exhausted | Dead-letter/manual review with complete attempt history |

## 10. Implementation boundary

This document specifies behavior only. Existing local task-graph execution and Console memory state do not implement distributed queue fairness, durable idempotency, hard timeouts, remote cancellation or multi-worker recovery.
