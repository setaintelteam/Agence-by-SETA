# Authorization Decision Record 001

**Status:** Draft contract; non-authoritative test fixture only.  
**Schema:** `schemas/authorization/decision-record/1.0.0.schema.json`

## Purpose

The decision record is an immutable-shaped, versioned account of a policy evaluation. It binds the evaluated principal and its evidence reference to one operation, exact resource, execution mode, registry version, policy version, grant identifiers, approval evidence references, and a digest of the canonical request. It is an audit-oriented record format, not a bearer token, credential, approval, or execution command.

## Required binding

- `principal_id` and `principal_evidence_ref`: identify the subject and the evidence resolver's source reference.
- `operation_id`, `registry_version`, `policy_version`: pin the evaluated operation and policy definitions.
- `resource_type`, `resource_id`, `mode`: bind the outcome to exact scope; wildcard resources are rejected.
- `grant_ids`: identify the grants considered by the evaluator.
- `approval_evidence_refs`: point to separately verified approval evidence, if any.
- `request_digest`: SHA-256 digest of the canonical request bytes, including operation, resource, mode, and material parameters. The canonicalization algorithm and digest must be agreed and versioned before relying on this field.
- `evaluated_at`, `expires_at`, `audit_correlation_id`: bound the decision in time and support audit correlation.

## Safety constraints

- `execution_authorized` is fixed to `false` in version 1.0.0. A schema-valid record cannot authorize dispatch.
- Decision status is limited to `proposed`, `test`, or `superseded`; no production/active status exists.
- A `live` mode record is constrained to a deny decision with reason `live_mode_blocked`.
- A positive `allow` value is descriptive test evidence only. It does not permit an adapter, Make scenario, or runtime to execute.
- Missing or untrusted evidence must be denied upstream. The schema cannot verify evidence authenticity or authority.

## Validation boundaries

JSON Schema validates field shape, required values, identifiers, formats, and the live-mode deny invariant. It does not prove that a URI resolves, that an issuer is trusted, that signatures are valid, that approval is independent, that a grant is current, or that the request digest was correctly computed. It also cannot compare `expires_at` with `evaluated_at`; semantic validation must reject non-positive validity windows and expired decisions.

The upstream verifier must canonicalize the complete request, compute and verify the digest, resolve principal/grant/approval evidence from authoritative sources, verify signatures and issuer trust, check revocation and policy versions, and append the resulting record to durable tamper-evident audit storage. Do not trust caller-supplied fields as proof.

## Fixture

`examples/authorization/decision-record-test.json` is intentionally non-authoritative and uses `example.invalid` evidence references. It demonstrates a deny result for missing approval evidence.

## Integration gate

Do not connect this contract to Make or any execution adapter until identity verification, authoritative grant retrieval, approval binding to the exact request digest, revocation propagation, semantic time checks, durable audit integrity, replay protection, and independent security review are implemented and tested.
