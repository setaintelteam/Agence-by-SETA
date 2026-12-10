# Task Envelope 1.0.0 — Validation Cases

**Status:** Test plan (L1–L2). A full JSON Schema validator has not yet been run.

## Positive cases

1. A complete envelope with `mode=simulation` and `decision=TEST_ONLY` is accepted.
2. A complete envelope with `mode=test` and `decision=TEST_ONLY` is accepted.
3. A complete envelope with `mode=live` and `decision=APPROVED` is structurally valid, subject to separate policy and approval checks.
4. Optional correlation, parent-task, policy, deadline, evidence, and capability fields are accepted when correctly typed.

## Negative cases

1. Missing any required top-level field is rejected.
2. Unknown top-level fields are rejected.
3. Unsupported envelope version is rejected.
4. Invalid task type (uppercase, spaces, or unsupported punctuation) is rejected.
5. Invalid timestamp is rejected by a format-aware validator.
6. Unknown principal type is rejected.
7. Unknown execution mode or authorization decision is rejected.
8. `DENY` with `mode=live` is rejected.
9. `TEST_ONLY` with `mode=live` is rejected.
10. Non-string scope/capability/evidence items are rejected.
11. Duplicate idempotency key behavior is tested at the dispatcher/storage layer, not by JSON Schema alone.

## Cross-field and runtime checks

- Authorization expiry must be evaluated against the execution time.
- Live mode must require current approval, actor permissions, and policy checks.
- An approval must be bound to the requested operation and resource scope.
- Authorization scope must contain at least one item.
- An `APPROVED` decision requires an approver, approval timestamp, and expiry timestamp.
- A duplicate idempotency key with the same request returns the prior result or a safe duplicate response.
- Reuse of an idempotency key with a different request is rejected.
- Simulation/test mode must not invoke live side-effect adapters.

## Current implementation and test evidence

A dependency-free Node.js validator is implemented in `src/task-envelope/validate.mjs`. Fourteen Node built-in tests cover the positive fixture and negative authorization, shape, enum, type, and additional-property cases. All 14 passed in a local Node.js v22.16.0 harness reconstructed from the committed source and fixture. The local container could not clone the GitHub repository due unavailable network DNS; the GitHub Actions workflow is configured for manual dispatch and pull requests but has not yet been run on GitHub. This is not equivalent to a full JSON Schema Draft 2020-12 conformance run.

## Exit criteria for L4

- Run the complete schema against all positive and negative fixtures with a Draft 2020-12-compatible validator.
- Add automated runtime tests for authorization, idempotency, mode enforcement, and adapter side-effect isolation.
- Record exact command, validator version, commit SHA, and test output.
