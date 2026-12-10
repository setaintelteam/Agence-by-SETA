# SETA Provider Idempotency Contract 001

Version: 1.0.0

Providers must declare one of three semantics:

- `none`: no safe retry is supported.
- `idempotency_key`: the same stable task key is honored for deduplication by the provider.
- `read_only`: operation is demonstrably read-only.

A retry is eligible only for a transient failure proven to have occurred before provider acceptance, with a valid attempt count and matching semantics. A timeout after acceptance is ambiguous and is not retryable by this policy. The policy caps attempts and never invents provider guarantees.

This contract does not itself prove a provider's behavior. Each adapter needs provider-specific documentation and integration tests before its declaration can be trusted.
