# Provider Adapter Conformance 001

**Status:** L3 validator and synthetic conformance tests; no external provider is certified.

## Scope
Operationalizes Provider Adapter Contract 1.0.0. The package validates adapter descriptors, performs deterministic invocation preflight, classifies replay/idempotency outcomes, redacts explicitly supplied secret values from diagnostic structures, and checks normalized result consistency. It does not call provider APIs or execute provider SDK code.

## Payload schemas
The synthetic read-only reference adapter points to explicit, versioned input and output schemas: `schemas/provider-adapter/reference-lookup-input/1.0.0.schema.json` and `schemas/provider-adapter/reference-lookup-output/1.0.0.schema.json`. The input identifies a source family and source identifier. Each returned output record must carry its source identifier, URL, retrieval timestamp, license declaration and SHA-256 content hash. A not-found result must contain no records.

## Conformance checks
- Shared JSON Schema validation for descriptor, invocation and result records.
- Adapter ID/version binding and operation allowlisting.
- Declared mode enforcement; simulation support is mandatory.
- Required capability subset check.
- Required idempotency-key check; write-capable descriptors must declare scoped idempotency.
- Deadline rejection before dispatch.
- Result task/adapter/version/mode binding and timestamp ordering.
- Successful results require an output object and no error.
- An ambiguous result cannot be automatically retried.
- Duplicate invocation with a matching known prior result reuses that result; mismatched keys are rejected; ambiguous prior outcomes require reconciliation.
- Explicitly supplied secret strings are redacted recursively from diagnostic values before logging.

## Idempotency boundary
The replay classifier is a pure decision helper. It does not persist keys, coordinate concurrent workers, reserve a key atomically, or prove that a provider honored idempotency. Those guarantees require a durable, concurrency-safe idempotency store and provider-specific verification.

## Diagnostics boundary
Redaction only replaces exact secret strings supplied to the function. It cannot discover unknown credentials, protect secrets encoded or transformed in other ways, or replace structured logging allowlists and secret-manager controls. Do not put secrets in task envelopes or diagnostics in the first place.

## Safety boundary
The committed descriptor is synthetic and read-only, with simulation/test modes only. No credentials, network access, provider SDK, live mode, or external side effect is present. Passing tests certify only validator behavior and synthetic contract fixtures—not a real provider, identity system, authorization issuer, timeout enforcement, cancellation delivery, rate limiting, or downstream completion.

## Remaining adapter certification work
A real adapter requires source review and provider-specific tests for input/output schemas, health checks, timeout/cancellation delivery, rate-limit handling, duplicate invocation, outcome reconciliation, log minimization, licensing and monitoring. Live write adapters require the maturity and approval gates in the base contract.


## Resilience and compatibility extension (Sprint 020)
The adjacent module src/provider-adapter/resilience.mjs defines stable provider error normalization, conservative retry classification, and deterministic adapter version compatibility checks. It does not perform retries or sleep. An unknown side-effect state defaults to effect_possible; retry decisions require known_no_effect. Transient retries additionally require an explicit guarantee of idempotency. Rate-limit delays are bounded to five minutes. Semantic-version compatibility supports same-major minimums or explicit inclusive ranges. The normalized-error schema and synthetic fixture are versioned independently. These are reference rules only and do not certify a live provider.
