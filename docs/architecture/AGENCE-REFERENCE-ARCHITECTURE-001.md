# Agence Reference Architecture 001

**Status:** Draft architecture (L2). This is a target design, not a claim of a deployed service.

## Logical components

1. **Ingress:** accepts a versioned SETA Task Envelope from an authorized caller.
2. **Identity and policy:** authenticates the principal and evaluates capabilities, scope, and approval requirements.
3. **Validator:** checks envelope and task-specific payload schemas.
4. **Planner:** decomposes an approved task into bounded steps and records dependencies.
5. **Dispatcher:** routes a validated task to an explicitly registered adapter.
6. **Execution adapters:** invoke connected services only within declared permissions and mode.
7. **Result normalizer:** records success, failure, partial completion, or cancellation without overstating downstream effects.
8. **Evidence ledger:** stores append-only task lifecycle events and evidence references.
9. **Observability:** reports queue depth, latency, failures, retries, and adapter health.

## Control plane and data plane

- **Control plane:** identity, policy, task definitions, adapter registry, schema versions, and release configuration.
- **Data plane:** task payloads, execution events, results, and evidence.
- Secrets must be stored in an approved secret manager, never in source files or task payload logs.
- Adapters must declare supported operations, required permissions, idempotency behavior, and whether they support simulation/test/live.

## Integration boundary

GitHub is the canonical version-control and review location for code, schemas, tests, and release evidence. Make is a downstream workflow orchestrator. Make scenarios must consume published contract versions and must not become the only place where business logic or task semantics exist.

## Minimum adapter interface

Each adapter must expose:
- adapter identifier and version;
- supported task types;
- required capabilities;
- supported execution modes;
- input and output schema references;
- timeout and cancellation behavior;
- idempotency strategy;
- health/verification method;
- error taxonomy.

## Initial implementation order

1. Validate Task Envelope locally or in CI.
2. Implement deterministic policy and schema validation.
3. Implement a no-side-effect simulation dispatcher.
4. Add one read-only integration adapter.
5. Add audit/event persistence and idempotency.
6. Add controlled write adapter only after L4 evidence and explicit approval.

## Open architecture decisions

- Runtime language and deployment target.
- Canonical identity provider and token format.
- Durable event store and retention strategy.
- Queue and retry semantics.
- Adapter discovery/registration format.
- Signing and provenance for task envelopes and results.

No runtime, queue, identity provider, or durable storage choice is implied until it is selected and tested.
