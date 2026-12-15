# TRIKA-002 — Proposed Effect, Capability and Isolation Model

**Status:** PROPOSAL FOR REVIEW — not yet normative  
**Depends on:** TRIKA-001 and TRINE/TRIKA Shared Conformance Plan 001

This proposal translates the three TRIKA laws into checkable compiler and runtime obligations. An annotation alone never grants authority.

## 1. Three laws as enforceable properties

### − Totality

For every expression, the compiler must identify its result type and all modeled failure paths. A total function returns a value for every input in its declared domain or a value from an explicit result type such as `Result<T, E>`.

- Partial operations must return typed errors or require a proof-bearing precondition.
- External I/O, clocks, randomness, model calls and remote services are not mathematically total; they must expose bounded failure, timeout and cancellation.
- Unbounded recursion, unbounded allocation and unbounded loops are rejected in deterministic profiles or require explicit resource bounds.

### 0 Purity

Pure functions:
- Read only their explicit inputs and immutable values.
- Do not perform I/O, mutate shared state, read ambient environment, access clocks or randomness, or invoke models.
- Produce the same result for the same inputs under the same language version.

Effectful operations must declare effects in their type/signature and receive explicit capabilities.

### + Isolation

Isolation is enforced at module, task, tenant and host-resource boundaries.

- A module cannot access private symbols without an allowed visibility path.
- A task cannot access another tenant's data or capabilities.
- A capability is an unforgeable runtime reference issued by a trusted host authority, scoped to a principal, resource, operation, mode and expiry.
- The runtime rechecks capability validity at every privileged host boundary.
- Revocation, expiry, cancellation and tenant changes fail closed.
- Source annotations cannot manufacture capabilities or override host policy.

## 2. Visibility annotations

Proposed meaning:

| Annotation | Proposed visibility |
|---|---|
| `@pub` | Exported through the declared package/module API; still subject to caller authorization for effectful operations |
| `@int` | Visible only within the defining package or explicitly declared internal module group |
| `@sec` | Private to a security boundary; callable only through an explicit capability-checked interface |

`@sec` is not encryption, authentication or a sandbox by itself. It is a compiler-visible declaration that must be paired with host enforcement.

## 3. Effect vocabulary

Initial closed vocabulary proposal:

- `state.read`
- `state.write`
- `storage.read`
- `storage.write`
- `network.connect`
- `network.send`
- `clock.read`
- `random.read`
- `model.infer`
- `compute.allocate`
- `process.spawn`
- `secret.use`
- `identity.assert`

Unknown effects are compile-time errors. New effects require a language/runtime versioned registry entry, risk review and tests.

Effects compose: a function's declared effect set must include the transitive effects of every function it calls. A pure function cannot call an effectful function.

## 4. Capability contract

A capability grant should bind at minimum:

- principal and tenant identifiers;
- exact resource identifier and allowed operation set;
- execution mode (test/simulation/production);
- expiry and revocation reference;
- policy version and issuer;
- maximum payload, time, memory and concurrency limits where relevant;
- approval/evidence reference for privileged actions.

The compiler checks that a function requires a capability parameter. The runtime checks the actual grant. Neither check substitutes for the other.

No wildcard resource, ambient global authority, implicit credential discovery or user-controlled issuer is allowed in the first secure profile.

## 5. Ownership and borrowing proposal

- Values have one owning binding by default.
- Immutable borrows may be shared while the owner remains alive.
- Mutable borrows are exclusive for the duration of the borrow.
- A value cannot be moved while borrowed.
- References cannot outlive their owner or escape a declared isolation region.
- Resource release is deterministic on scope exit and explicit on cancellation/error paths.
- Shared mutable state requires an explicit synchronization primitive and effect.
- Unsafe/native interop is outside the initial profile and must be isolated behind a separately reviewed host boundary.

## 6. Runtime enforcement and failure behavior

- Validate types, effects, visibility and capability requirements before execution.
- Enforce resource quotas and wall-clock deadlines during execution.
- Check cancellation between bounded execution steps and before privileged effects.
- Revalidate capability expiry/revocation at the host boundary.
- Deny unknown operations and unknown effect labels.
- Never downgrade a denied request to a less restrictive identity or tenant.
- Record policy version, decision, effect, resource, outcome and correlation ID without logging secrets or protected payloads.

## 7. Required negative conformance cases

1. Pure function attempts network access.
2. Function omits a transitive effect from its signature.
3. Expired capability is used.
4. Revoked capability is used.
5. Capability for tenant A is used by tenant B.
6. Capability for resource X is used against resource Y.
7. `@int` symbol is imported outside its module group.
8. `@sec` symbol is accessed without its capability.
9. Mutable alias is duplicated.
10. Borrow escapes the owner's lifetime.
11. Resource cleanup is skipped after cancellation.
12. Unknown effect or wildcard resource is accepted.

## 8. Review decisions required

1. Approve the proposed visibility meanings.
2. Approve or amend the initial effect vocabulary.
3. Decide the package/module boundary for `@int`.
4. Decide whether `@sec` symbols may be directly imported at all.
5. Approve ownership/borrowing and resource cleanup rules.
6. Define bounded execution profile and host ABI.
7. Define capability issuer, revocation and policy-version contracts.

This document is not a claim that the compiler, type checker, sandbox or capability runtime already exists.
