# Provider Adapter Conformance 001

**Status:** L3 validator and synthetic conformance tests; no external provider is certified.

## Scope
This implementation operationalizes the existing Provider Adapter Contract 001. It validates adapter descriptors, performs deterministic invocation preflight, and checks normalized result consistency. It does not call provider APIs or execute adapter code.

## Conformance checks
- Shared JSON Schema validation for descriptor, invocation and result records.
- Exact adapter ID/version binding.
- Operation allowlisting and declared execution-mode enforcement.
- Required capability subset check.
- Required idempotency-key check.
- Deadline rejection before dispatch.
- Result task/adapter/version/mode binding and timestamp ordering.
- Successful results require an output object and no error.
- An ambiguous outcome must not be automatically retryable; reconcile before retry.

## Safety boundary
The committed fixture is synthetic and read-only, with simulation/test modes only. No credentials, network access, provider SDK, live mode, or external side effect is present. A passing contract test certifies only the fixture and validator behavior, not a real provider, identity system, authorization issuer, timeout enforcement, cancellation delivery, rate limiting, or downstream completion.

## Remaining adapter certification work
A real adapter requires separate source review and provider-specific conformance tests for input/output schemas, health checks, timeout/cancellation behavior, rate-limit handling, duplicate invocation, outcome reconciliation, secret redaction, licensing and operational monitoring. Live write adapters require the maturity and approval gates in the base contract.
