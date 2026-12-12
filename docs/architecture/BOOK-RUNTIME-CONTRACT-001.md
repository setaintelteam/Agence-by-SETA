# Agence Book Runtime Contract 001

**Status:** L2 interface contract; no runtime implementation is claimed.  
**Related:** BOOK-OS-001; Sprint 004.

## Purpose

Define how Agence loads and reasons over book packages without treating book text, model output or skill instructions as authority to execute privileged actions.

## Runtime stages

1. **Locate:** resolve a package by stable book ID and exact version.
2. **Acquire:** read package files from an approved source; enforce size and path limits.
3. **Parse:** parse the manifest and supported content formats without executing embedded code.
4. **Validate:** validate schema, version, required files, dependency declarations and path containment.
5. **Verify integrity:** recompute the canonical package digest using the declared digest scope.
6. **Verify authenticity:** verify a detached signature against a trusted key and revocation policy. If trust material is unavailable, mark the package unverified and keep it read-only.
7. **Resolve dependencies:** use pinned compatible versions; reject missing, ambiguous or cyclic dependencies unless a future version explicitly defines safe cycle semantics.
8. **Index:** build searchable chapter, concept, skill-reference and model-reference indexes.
9. **Plan:** create a typed execution plan. Planning does not grant capabilities.
10. **Authorize:** a separate policy service evaluates principal, operation, resource, mode, scope, expiry and approval evidence.
11. **Execute:** delegate only allowlisted operations through sandboxed adapters. Default is read-only.
12. **Verify result:** validate output schema, provenance, resource limits and expected invariants.
13. **Record:** append a tamper-evident audit event to a separately qualified store.
14. **Publish:** create a new immutable package version; never mutate a released package in place.

## Runtime interface proposal

- `loadPackage(reference, sourcePolicy)`
- `validatePackage(packageBytes, supportedManifestVersions)`
- `verifyDigest(packageBytes, digestDescriptor)`
- `verifySignature(packageBytes, signatureDescriptor, trustStore)`
- `resolveDependencies(manifest, registrySnapshot)`
- `indexPackage(validatedPackage)`
- `planTask(taskEnvelope, bookReferences)`
- `authorizePlan(plan, principal, policyContext)`
- `executePlan(authorizedPlan, adapterRegistry)`
- `validateResult(result, expectedSchema, policyContext)`
- `recordAuditEvent(event, auditStore)`

These are conceptual contracts, not existing exported functions.

## Fail-closed rules

- Unknown manifest versions are rejected.
- Invalid schema, digest mismatch or invalid signature prevents trusted use.
- Unverified packages may be inspected as inert text but cannot supply executable skills.
- A book cannot grant its own permissions or override runtime policy.
- Model output is untrusted data and must be parsed against a declared schema.
- Skill code is never executed by a parser or indexer.
- Missing authorization, expired grants, revoked keys and ambiguous side-effect outcomes deny execution.
- No automatic retry after an ambiguous external side effect without reconciliation.

## Determinism and reproducibility

Package indexing and manifest validation should be deterministic for identical bytes, registry snapshots and runtime versions. Search ranking may be nondeterministic only when explicitly labeled and must not affect authorization. Store runtime version, package digest, dependency lock and policy version in execution evidence.

## Resource boundaries

Apply maximum package size, file count, nesting depth, chapter size, dependency count, parse time, memory, recursion and output size. Reject path traversal, symlinks escaping package roots, archive bombs and unsupported executable file types.

## Minimum conformance tests

- valid package loads in read-only mode;
- unknown manifest version rejected;
- malformed manifest rejected;
- path traversal and symlink escape rejected;
- missing dependency and dependency cycle rejected;
- digest mismatch rejected;
- signature mismatch and revoked signer rejected;
- package text containing prompt injection remains inert data;
- embedded script is not executed;
- book cannot self-authorize a capability;
- model output schema mismatch rejected;
- oversized package rejected;
- deterministic index output for fixed inputs;
- audit event records package digest and runtime version.

## Implementation gates

Implement parser/indexer before execution support. Add cryptographic verification using established libraries and a reviewed trust-store design. Add sandboxed skill execution only after capability enforcement, egress controls, resource limits, revocation and audit are independently tested. Production remains out of scope until L5 evidence and explicit release approval.
