# SETA BUILD SPRINT 003 — Native Agence Core

**Status:** Initial source implementation committed for review.  
**Maturity target:** L3; L4 only after automated test evidence.  
**Execution posture:** Simulation/test modes only; live mode is rejected.

## Delivered

- `src/agence/dispatcher.mjs`: in-memory adapter registry and task dispatcher.
- `src/policy/evaluate.mjs`: fail-closed capability and mode policy.
- Integration with the existing `src/task-envelope/lifecycle.mjs` state machine.
- `src/agence/index.mjs`: public exports.
- `tests/agence/dispatcher.test.mjs`: adapter registration, valid simulation, lifecycle history, identity mismatch, live-mode rejection, missing adapter, capability enforcement, idempotency, handler failure, and duplicate registration.

## Security and scope boundaries

- `authenticatedPrincipalId` must come from a trusted identity boundary. Matching it to the envelope actor is a consistency check, not authentication.
- Live execution is rejected regardless of envelope approval.
- Only explicitly registered adapters receive tasks.
- Adapter-required and task-requested capabilities must be present in authorization scope.
- Adapter callbacks are trusted JavaScript code and are not sandboxed. The `simulate` contract must be reviewed to ensure no external side effects occur. Results say `side_effects_performed: "not_verified"`; the runtime does not claim to independently prevent side effects.
- Idempotency is process-local memory only. It is not durable and does not protect across restarts or multiple processes.
- No queue, network listener, identity provider, secrets manager, or production persistence is implemented.

## Verification

Run `npm test`. GitHub Actions evidence is required before claiming L4. The dispatcher is an L3 implementation until CI and further security review pass.

## Next increments

1. Add concurrency-safe idempotency and durable audit/event persistence behind a tested storage interface.
2. Add a trusted identity-provider interface.
3. Add task-specific payload schemas and adapter contract validation.
4. Add a bounded queue with timeout, cancellation, and retry contracts.
5. Add a read-only adapter only after its permission and test boundary is documented.
