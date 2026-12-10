# SETA-TASK-LIFECYCLE-001 — Task State Machine

**Status:** Draft contract (L2).

## States

- `RECEIVED`
- `VALIDATED`
- `REJECTED`
- `QUEUED`
- `RUNNING`
- `SUCCEEDED`
- `FAILED`
- `CANCELLED`
- `EXPIRED`
- `REQUIRES_APPROVAL`

## Permitted transitions

| Current state | Permitted next states |
|---|---|
| RECEIVED | VALIDATED, REJECTED, EXPIRED |
| VALIDATED | QUEUED, REJECTED, REQUIRES_APPROVAL, EXPIRED |
| REQUIRES_APPROVAL | VALIDATED, REJECTED, EXPIRED |
| QUEUED | RUNNING, CANCELLED, EXPIRED |
| RUNNING | SUCCEEDED, FAILED, CANCELLED, REQUIRES_APPROVAL |
| REJECTED | none |
| SUCCEEDED | none |
| FAILED | none |
| CANCELLED | none |
| EXPIRED | none |

A task that needs to be retried after a terminal state should be represented by a new task with a new task identifier and an optional parent/correlation reference.

## Event record

Each accepted transition appends an event containing:
- monotonically increasing sequence number within the task;
- previous state;
- next state;
- RFC 3339 event timestamp;
- actor identifier;
- non-empty reason.

The state machine helper returns a new task object and must not mutate the caller's original object.

## Invariants

1. Terminal states are immutable.
2. No state may be skipped.
3. Every accepted transition has an actor, timestamp, and reason.
4. Rejected transitions do not append events or mutate state.
5. The state machine does not itself grant authorization, execute tasks, or persist events.
6. Durable append-only history requires a separately qualified persistence backend.

## Scope boundary

This state machine is a deterministic local helper. It is not a distributed lock, queue, event store, or proof of task execution.
