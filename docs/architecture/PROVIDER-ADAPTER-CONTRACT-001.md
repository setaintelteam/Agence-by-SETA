# Provider Adapter Contract 001

**Status:** Interface requirements (L2); no provider adapter is certified by this document.

## Purpose

Provide a stable Agence boundary around model providers, tool providers, and downstream workflow systems so provider-specific behavior cannot silently alter task semantics or permissions.

## Required adapter descriptor

Each adapter must publish:
- `adapter_id` and semantic `adapter_version`;
- provider and integration identity;
- supported task types and operation identifiers;
- required capabilities and resource scopes;
- supported modes: simulation, test, live;
- input and output schema identifiers/versions;
- side-effect classification: read-only, reversible-write, irreversible-write;
- idempotency behavior and key scope;
- timeout, cancellation, retry, and rate-limit behavior;
- health/verification method;
- error taxonomy and retryability;
- secret references/configuration requirements (never secret values).

## Invocation contract

A normalized invocation should contain:
- task ID and correlation ID;
- adapter ID and required version/range;
- task type and operation;
- execution mode;
- validated input payload;
- resolved capability grant;
- idempotency key;
- deadline and cancellation signal;
- trace/evidence context.

The adapter must reject unknown operations, unsupported modes, missing scopes, invalid payloads, and expired deadlines before calling the provider.

## Normalized result

Return:
- task ID and adapter identity/version;
- outcome: succeeded, failed, partial, cancelled, rejected, or timed out;
- execution mode actually used;
- provider request/reference ID where safe;
- normalized output or structured error;
- started/completed timestamps;
- retryability and idempotency disposition;
- evidence references.

A provider's HTTP success response is not proof that a downstream action completed. Results must distinguish accepted, queued, executed, and externally confirmed outcomes.

## Error taxonomy

| Code | Meaning | Default retry posture |
|---|---|---|
| ADAPTER_NOT_FOUND | No registered adapter | No |
| ADAPTER_VERSION_UNSUPPORTED | Version mismatch | No |
| OPERATION_UNSUPPORTED | Operation not declared | No |
| MODE_UNSUPPORTED | Requested mode not supported | No |
| CAPABILITY_DENIED | Required scope absent | No |
| INPUT_INVALID | Payload schema failure | No |
| AUTHENTICATION_FAILED | Provider credential invalid | No until repaired |
| RATE_LIMITED | Provider throttling | Bounded retry with backoff |
| PROVIDER_UNAVAILABLE | Provider unavailable | Bounded retry if idempotent |
| DEADLINE_EXCEEDED | Deadline passed | No automatic retry unless safe |
| CANCELLED | Cancellation accepted | No |
| OUTCOME_UNKNOWN | Side effect may have occurred but confirmation missing | Reconcile before retry |
| PROVIDER_ERROR | Provider-specific failure normalized | Policy-dependent |

## Safety rules

- Default mode is simulation for new or unverified adapters.
- Read-only adapters are preferred for initial end-to-end integration.
- Live write capability requires L5 evidence, verified identity, policy approval, idempotency, audit, and rollback/compensation review.
- Never widen provider credentials to bypass caller scope.
- Do not place secrets in task envelopes, logs, fixtures, or source.
- Retries must not duplicate side effects; ambiguous outcomes require reconciliation.

## Conformance tests

Every adapter must test descriptor validation, operation allowlisting, mode enforcement, scope enforcement, input/output schema validation, timeout, cancellation, rate-limit handling, duplicate invocation, ambiguous outcomes, and secret redaction.

## Provider-neutrality rule

Core Agence code must depend on this contract, not on provider-specific SDK objects. Provider SDKs belong inside adapter implementations.
