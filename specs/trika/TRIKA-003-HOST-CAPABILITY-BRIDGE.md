# TRIKA-003 — Host Capability Bridge and Enforcement Boundary

**Status:** Integration contract proposal; review required  
**Depends on:** TRIKA-002 proposed effect model, Agence authorization evaluator, capability registry and decision-record contract

## 1. Purpose

TRIKA's effect checker and Agence's authorization evaluator solve different problems and must remain separate:

- The TRIKA checker determines which effects a program may attempt and which capabilities its call graph requires.
- Agence evaluates whether an authenticated principal has an active grant for an exact operation, resource and execution mode.
- The host runtime enforces the resulting decision at the actual side-effect boundary.

A static effect declaration is not permission. An ALLOW decision is not proof that a host operation has safely executed. All three layers are required.

## 2. Existing repository components to reuse

| Component | Existing location | Responsibility |
|---|---|---|
| Static effect analysis | `src/trika/effect-checker.mjs` | Infer effects across a declared call graph; reject undeclared transitive effects, pure/effectful mismatch, unknown effects and missing capability declarations |
| Capability policy evaluation | `src/authorization/evaluate-capabilities.mjs` | Evaluate exact principal, operation, resource, mode, issuer, validity interval and grant scope; explicit deny wins |
| Decision record semantics | `src/authorization/validate-decision-record.mjs` | Bind decision metadata to a canonical request digest and time window; preserve execution-disabled status |
| Operation/capability registry | `schemas/operation-registry/` and `docs/governance/OPERATION-AND-CAPABILITY-REGISTRY-001.md` | Version operation identifiers, required capabilities, allowed modes and effect/side-effect metadata |

These are distinct components. The static checker does not authenticate. The evaluator does not verify cryptographic signatures or fetch trusted grants. The decision-record validator does not provide durable audit or authorize execution.

## 3. Proposed request path

1. Parse and type-check the TRIKA program.
2. Infer direct and transitive effects over the call graph.
3. Reject undeclared effects, pure functions with effects, unknown effects and missing capability parameters.
4. Compile the effect set into a versioned operation request. The request includes exact operation ID, resource type/ID, tenant/principal context, mode and bounded parameters.
5. Agence obtains principal, operation definition, grants and trusted issuer configuration from authoritative services. Never accept these trust records from model output or caller-supplied source code.
6. Call `evaluateCapabilityRequest` with the resolved evidence. Explicit deny overrides allow; all required capabilities must match exact principal, resource, operation and mode within the validity window.
7. Bind the decision to the canonical request digest and record its policy version and correlation ID.
8. The host execution adapter independently checks the decision and capability at the side-effect boundary, including revocation/expiry and tenant scope.
9. Record the outcome and audit evidence. If any trust source is unavailable, stale or inconsistent, fail closed.

## 4. Effect-to-capability registry

The initial mapping must be data-driven and versioned. Candidate identifiers include:

| TRIKA effect | Candidate operation capability | Notes |
|---|---|---|
| `state.read` | `state.read` | Exact state object and tenant |
| `state.write` | `state.write` | Requires write approval policy |
| `storage.read` | `storage.read` | Exact namespace/object |
| `storage.write` | `storage.write` | Idempotency and integrity evidence |
| `network.connect` | `network.connect` | Destination allowlist and egress policy |
| `network.send` | `network.send` | Explicit data classification and recipient |
| `clock.read` | `clock.read` | Bounded host clock access |
| `random.read` | `random.read` | Explicit source and reproducibility metadata |
| `model.infer` | `model.infer` | Model/provider allowlist, data class and budget |
| `compute.allocate` | `compute.allocate` | ATLAS resource envelope and quota |
| `process.spawn` | `process.spawn` | Disabled by default; isolated runtime only |
| `secret.use` | `secret.use` | Secret reference, never secret value in source/log |
| `identity.assert` | `identity.assert` | Host-owned identity assertion only |

These are candidate names, not approved registry entries. No capability is granted merely because it appears in this table.

## 5. Security invariants

- Model-generated code cannot choose its principal, issuer, grant list, policy version or trusted issuer set.
- A capability is scoped to a specific operation, resource, tenant, mode and validity interval.
- Wildcard resources and ambient credentials are not accepted by the initial secure profile.
- Static effect analysis cannot grant permissions.
- Authorization ALLOW cannot bypass runtime quotas, sandbox policy, cancellation or output validation.
- A denied or unavailable authorization decision cannot be retried under a broader principal or mode.
- Secret values and protected request payloads are excluded from diagnostic logs.
- A policy decision must be rechecked if the request digest, resource, operation, mode or execution context changes.
- No external side effect is enabled by this proposal; current execution gates remain unchanged.

## 6. Required integration tests

1. A pure TRIKA function cannot call an effectful function without declaring its transitive effect.
2. An effect with no registry mapping is rejected before authorization.
3. A correctly declared effect without a capability grant is denied.
4. A grant for another tenant, resource, operation or mode is denied.
5. Explicit deny overrides a matching allow.
6. Expired or revoked grants are denied.
7. A model-supplied principal or issuer is ignored/rejected.
8. A changed request digest invalidates the decision.
9. Authorization service unavailability fails closed.
10. Runtime capability revocation prevents a subsequent privileged call.
11. A TEST_ONLY grant cannot be reused in live mode.
12. The audit record contains the decision and outcome but no secret payload.

## 7. Open implementation decisions

- Define the authoritative identity and grant storage providers.
- Define signature verification and trusted issuer key rotation.
- Define capability revocation propagation and maximum cache age.
- Define operation-registry version negotiation.
- Define the host ABI that carries capabilities without exposing forgeable tokens to model text.
- Define the audit backend and retention/restore evidence.
- Implement and test the runtime side-effect gate before any hosted execution.

**Acceptance boundary:** this document specifies the bridge. It does not claim that TRIKA compilation, identity verification, signed capabilities, runtime sandboxing or production side-effect enforcement exists.
