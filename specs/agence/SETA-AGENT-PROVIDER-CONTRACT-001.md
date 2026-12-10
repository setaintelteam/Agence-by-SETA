# SETA Agent Provider Contract 001

**Version:** 1.0.0  
**Status:** Runtime interface specification  
**Related:** Sprint 009

## Provider interface

A provider implements `run(taskEnvelope, options)` and returns a normalized result:
- `provider`, `provider_run_id`, `task_id`, `status`;
- `output_text`, `usage`, `evidence_refs`;
- `error_code` when failed or refused.

The provider is not an authority source. It cannot expand task scope, authorize tools, approve external actions, or mark its own output independently verified.

## Implementations

- Fake provider: deterministic, offline, default for tests.
- OpenAI Responses provider: uses `POST /v1/responses`; model and secret are injected at runtime; disabled by default; paid usage requires explicit opt-in.
- Future providers must implement the same normalized result contract and pass the same coordinator/checker tests.

## OpenAI adapter security

- No credential literals in source, fixtures, logs, or repository settings.
- No default model; deployment must provide an approved model identifier.
- No request until both `enabled` and `paidUsageApproved` are true.
- No tool definitions are exposed by this adapter in Sprint 009.
- Only minimized task fields are sent to the provider.
- Network errors and provider refusals are normalized, not silently retried.
- Usage metadata is recorded when returned by the API.

## Verification

The checker must be distinct from the worker role. Completion requires evidence and a checker pass. The provider's own success status is insufficient.
