# Sprint 004 — Adapter Contract 1.0.0

## Purpose

This contract makes adapter metadata, invocations, and normalized results explicit and versioned. It is a validation boundary for registered test/simulation adapters, not a sandbox or proof that a handler is harmless.

## Descriptor

Schema: `schemas/adapters/adapter-contract-1.0.0.schema.json`, definition `$defs.descriptor`.

Required fields:
- `contract_version`: exactly `1.0.0`.
- `adapter_id`, `task_type`, and semantic `version`.
- `supported_modes`: one or both of `test` and `simulation`; live is forbidden.
- `required_capabilities`: unique capability identifiers.
- `payload_schema`: object schema declaration.
- `timeout_ms`: bounded from 1 to 30,000 ms.
- `cancellation`: `cooperative`.
- `idempotency`: `process-local`.

## Invocation

A normalized invocation binds task ID, adapter ID, idempotency key, mode, payload, and deadline. The dispatcher passes an in-process AbortSignal as a runtime-only field; it is not a serializable credential or persisted task field. Only test/simulation modes are accepted.

## Result and errors

Results use `SUCCEEDED`, `FAILED`, `CANCELLED`, or `TIMED_OUT`. Success requires an output field. Failed and timed-out results require a structured error with nonempty code and message. Optional duration must be nonnegative. The result must state `side_effects: "not_claimed"`; the contract never lets a handler self-certify external side effects.

## Runtime semantics and limitations

- The descriptor declares a maximum timeout, but this contract validator does not enforce a timer or terminate arbitrary JavaScript.
- Cancellation is cooperative: a future runner must pass an AbortSignal and the adapter must observe it. No hard interruption guarantee is made.
- Idempotency is process-local only; no cross-process or durable guarantee exists.
- A handler can still perform side effects if it has ambient authority. This contract does not sandbox code, grant credentials, or enable write-capable adapters.
- The current dispatcher registry has not yet been migrated to require these descriptors. This increment defines and tests the contract independently before that integration.
- The JSON Schema and executable validators cover contract shape. They do not validate arbitrary adapter payloads against every possible JSON Schema keyword.

## Conformance fixtures

Under `examples/adapters/`:
- valid and live-mode-invalid descriptors;
- valid and live-mode-invalid invocations;
- valid success and timeout results.

Run with Node.js 20+ using `npm test`. Automated test execution remains unverified in the current environment; do not infer test success from committed files.
