# Capability Evaluation Reference 001

**Status:** Reference implementation; test evidence is local and limited to the listed cases.
**Module:** `src/authorization/evaluate-capabilities.mjs`

## Purpose and trust boundary

This module is a deterministic, side-effect-free policy evaluator. It evaluates already-resolved principal evidence, operation metadata, resource scope, mode, and grants. It does not authenticate users, verify cryptographic signatures, fetch authoritative grants, persist decisions, or execute operations.

The caller must obtain principal and grant records from an authoritative trust boundary and provide the configured trusted issuer list. A caller-supplied `evidence_status: verified` value is not itself proof of identity. Do not wire this function directly to untrusted Make webhook fields or client payloads.

## Machine-readable grant contract

- Grant schema: `schemas/authorization/capability-grant/1.0.0.schema.json`.
- Non-authoritative fixture: `examples/authorization/capability-grant-test.json`.
- A grant is scoped to one principal, capability, resource type/ID, and mode; wildcard resource IDs are rejected.
- Revoked grants require a revocation evidence reference. Schema validation checks shape only; it does not establish issuer trust, signature validity, or that the referenced evidence is genuine.

## Input contract

- `principal`: principal ID, active status, verified evidence status, and issuer.
- `operation`: enabled operation ID, required capabilities, and allowed modes.
- `resource`: exact resource type and resource ID.
- `mode`: exact execution mode.
- `now`: evaluation timestamp.
- `grants`: time-bounded allow/deny records scoped to principal, capability, resource type, resource ID, and mode.
- `trustedIssuers`: configured list of issuers trusted by the upstream evidence resolver.

## Decision rules

1. Invalid request shapes deny.
2. Principal evidence must be active, marked verified by the upstream resolver, and issued by a configured trusted issuer.
3. The operation must be enabled and the requested mode must be explicitly allowed.
4. Every required capability must have a matching active grant with exact principal, resource, and mode scope.
5. Grants outside their validity interval, revoked grants, and grants from untrusted issuers do not satisfy a requirement.
6. A matching explicit deny overrides any matching allow.
7. Missing or out-of-scope capability evidence denies.
8. The function returns a decision record only; it performs no external side effect.

## Test coverage

`tests/authorization/evaluate-capabilities.test.mjs` covers exact-scope allow, deny-overrides-allow, missing capability, resource mismatch, mode mismatch, expiry, revocation, untrusted grant issuer, unverified principal evidence, disabled operation, malformed input, multiple required capabilities, impossible calendar dates, and malformed evaluation timestamps. The registry/grant Ajv validator adds positive and negative schema cases for reviewed legacy mappings and capability grants.

## Known limitations

- No signature verification, issuer discovery, key rotation, revocation feed, or authoritative grant store.
- No policy version resolution, separation-of-duties rule, approval evidence, or live-mode authorization.
- No persistence, audit append, concurrency protection, or replay protection.
- Timestamp parsing enforces RFC 3339 date-time shape, calendar validity, and timezone bounds; full conformance fuzzing remains open.
- This module is not a production security boundary and must not be treated as an authorization service.

## Acceptance before integration

Require trusted evidence resolution, cryptographic verification, policy versioning, approval binding to payload/resource, revocation propagation, durable audit records, replay protection, and independent security review before any live execution integration.
