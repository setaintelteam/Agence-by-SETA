# SETA BUILD SPRINT 003 — Native Agence Core

**Status:** Initial implementation committed for review.  
**Maturity target:** L3 source implementation; L4 only after CI evidence.  
**Execution posture:** Simulation/test modes only; live mode is rejected.

## Objective

Establish the first repository-native Agence runtime path without depending on Make for task validation, policy checks, adapter selection, or simulated dispatch.

## Delivered in this increment

- `src/agence/dispatcher.mjs`: in-memory adapter registry and task dispatcher.
- `src/policy/evaluate.mjs`: fail-closed capability and mode policy evaluation.
- `src/agence/index.mjs`: public module exports.
- `tests/agence/dispatcher.test.mjs`: adapter registration, valid simulation, identity mismatch, live-mode rejection, missing adapter, missing and over-requested capability, idempotency, handler failure, and duplicate registration tests.

## Security and scope boundaries

- The caller must supply an authenticated principal from a trusted identity boundary. Comparing the supplied principal ID to the envelope actor is a consistency check, not authentication.
- Live execution is rejected regardless of envelope approval.
- Only explicitly registered adapters can receive tasks.
- Adapter-required and task-requested capabilities must be present in the envelope authorization scope.
- The adapter hook is named `simulate` and receives a frozen payload copy. **This runtime does not sandbox JavaScript callbacks.** Adapter implementations are trusted code and must be reviewed to ensure they do not perform external side effects. The result marks side effects as `not_verified`; the runtime does not claim to have independently prevented them.
- The idempotency registry is process-local memory. It is not durable and does not protect against duplicates after restart or across multiple processes.
- No queue, network listener, identity provider, secrets manager, or production persistence is implemented in this increment.

## Verification

Run:

```sh
npm test
```

The repository CI workflow must pass before claiming L4 verification. The GitHub Actions run for this branch has not yet been observed; report CI status only after checking the actual run.

## Next increments

1. Add explicit task lifecycle transition validation and structured event records.
2. Add a trusted identity-provider interface; do not treat envelope identity as authentication.
3. Add durable idempotency and audit persistence behind a tested storage interface.
4. Add a task-specific schema registry and payload validation.
5. Add a bounded queue with timeout, cancellation, and retry contracts.
6. Add a read-only adapter only after its permission and test boundary is documented.

## Acceptance criteria for this increment

- All test cases pass in CI.
- Live mode cannot invoke an adapter.
- No unregistered task can invoke an adapter.
- Missing required or requested capabilities fail closed.
- Repeated idempotency keys do not repeat the handler within the same dispatcher process.
- Results distinguish the requested execution mode and do not claim side-effect absence without evidence.
