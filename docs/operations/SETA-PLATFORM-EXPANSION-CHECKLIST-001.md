# SETA Platform Expansion Checklist 001

**Status:** Open planning backlog; linked to the master [Documentation Completion Checklist](DOCUMENTATION-CHECKLIST.md).  
**Baseline:** 2026-12-14  
**Scope:** TRINE, TRIKA, LLM integration, arithmetic compute, vGPU, ATLAS, Console, Agence, SF-001, security and applied R&D.

This is an additive crosswalk, not a replacement for the master checklist. A checked item below means the planning artifact exists; it does not mean the capability has been implemented.

## A. Planning artifacts added in this branch

- [x] Unified SETA platform integration roadmap — [SETA-PLATFORM-INTEGRATION-ROADMAP-001](../architecture/SETA-PLATFORM-INTEGRATION-ROADMAP-001.md).
- [x] TRINE/TRIKA, LLM and vGPU execution plan — [TRINE-TRIKA-LLM-AND-VGPU-EXECUTION-PLAN-001](../architecture/TRINE-TRIKA-LLM-AND-VGPU-EXECUTION-PLAN-001.md).
- [x] Platform security and trust plan — [SETA-PLATFORM-SECURITY-AND-TRUST-PLAN-001](../governance/SETA-PLATFORM-SECURITY-AND-TRUST-PLAN-001.md).
- [x] Dependency-ordered research mission portfolio — [SETA-RESEARCH-MISSION-PORTFOLIO-001](SETA-RESEARCH-MISSION-PORTFOLIO-001.md).
- [x] Existing implementation limitations and L0–L6 status boundaries retained in the new plans.

## B. TRINE language and runtime

- [ ] Decide whether the first release is a restricted arithmetic/workload DSL or a general-purpose language; publish non-goals.
- [ ] Complete lexical grammar, parser grammar and normative syntax examples.
- [ ] Define canonical trit source literals, internal encoding and external serialization.
- [ ] Specify 27-trit TAM word range, register set, instruction format, memory model, traps and execution bounds.
- [ ] Define K3 truth tables, evaluation order, short-circuiting and unknown propagation.
- [ ] Define division/remainder, zero division, overflow and conversion semantics.
- [ ] Normatively define `fix<18,9>`: range, scale, rounding, overflow, negative zero, parse/format and currency representation.
- [ ] Add rational and dimensional-unit types, if accepted into the language scope.
- [ ] Run Haskell/Cabal tests in a reproducible environment and preserve logs.
- [ ] Build parser, type checker and reference evaluator; do not claim a compiler before its conformance suite passes.
- [ ] Add independent implementation or oracle comparisons and differential/property tests.
- [ ] Define versioning, ABI, FFI, package and license decisions.

## C. TRIKA language and enforcement

- [ ] Define grammar, module visibility and normative examples for `@pub`, `@int`, `@sec`.
- [ ] Formalize Totality, Purity and Isolation as type/effect/ownership rules.
- [ ] Define ownership, borrowing, aliasing, lifetimes, mutation and cleanup semantics.
- [ ] Define effect vocabulary: read, write, network, clock, random, model, compute, storage and privileged actions.
- [ ] Map required effects to narrowly scoped, runtime-checked capabilities.
- [ ] Require both static checks and host-boundary enforcement for security-sensitive effects.
- [ ] Add negative tests proving annotations cannot grant permissions or cross a tenant boundary.
- [ ] Define error, timeout, cancellation and resource-exhaustion behavior.
- [ ] Review the runtime sandbox and unsafe/native escape policy.

## D. LLM and model intelligence

- [ ] Define model-neutral request/result envelopes and provenance fields.
- [ ] Define the model's allowed role: proposal, explanation, search, test generation and bounded transformation.
- [ ] Create an allowlisted tool schema; no direct arbitrary shell or host execution.
- [ ] Require schema validation, parsing, type/effect checks and independent authorization before execution.
- [ ] Add prompt-injection, retrieval poisoning, data-exfiltration and capability-escalation evaluations.
- [ ] Pin model, provider, prompt template, tool schema and evaluation suite versions.
- [ ] Build local/mock evaluation first; metered model calls remain disabled without explicit budget approval.
- [ ] Separate training/evaluation data; record provenance, rights, licensing and leakage controls.
- [ ] Define uncertainty, calibrated scoring and independent review rules.

## E. Arithmetic and vGPU compute

- [ ] Publish the numeric domain matrix and prohibit implicit conversions.
- [ ] Add reference vectors for exact integer, balanced ternary, rational, fixed point and units.
- [ ] Compare accelerated CPU/GPU outputs against appropriate reference baselines and declared tolerances.
- [ ] Define the packed-trit encoding only after correctness and benchmark comparison.
- [ ] Extend SETA-VH with quota, fair-share, priority, reservation expiry and atomic capacity accounting.
- [ ] Add concurrent reservation, duplicate request, exact-once release, crash, timeout and provider-loss tests.
- [ ] Define scheduler placement, checkpoint, cancellation, retry and backpressure behavior.
- [ ] Keep virtual units, provider-reported allocation and measured device metrics in separate fields.
- [ ] Specify provider identity, hardware/runtime evidence, device isolation, cleanup and cost reconciliation.
- [ ] Do not claim physical GPU availability or execution without provider-specific proof.

## F. ATLAS, Agence, Console and SF-001

- [ ] Define ATLAS project, workload, dataset, run, artifact and dependency contracts.
- [ ] Establish Agence as task lifecycle/policy authority; ATLAS must not create parallel identity or approval truth.
- [ ] Define Agence-to-ATLAS, ATLAS-to-SETA-VH and Console-to-service API boundaries.
- [ ] Connect Console read-only monitoring before administrative write operations.
- [ ] Qualify SF-001 backend for durability, idempotency, concurrency, isolation, backup, restore and corruption detection.
- [ ] Persist accepted task/resource/audit events only after SF-001 qualification.
- [ ] Integrate Book-OS / SETA VERA provenance for model, dataset, compiler and result artifacts.
- [ ] Maintain contract version compatibility and migration tests across clients.

## G. Platform security and operations

- [ ] Select identity issuer and authoritative membership source through an ADR.
- [ ] Implement session revocation, MFA, least-privilege roles and step-up approval.
- [ ] Implement server-side policy, exact-digest approvals and revocation checks.
- [ ] Implement and review execution sandbox isolation and escape-resistance controls.
- [ ] Establish secret manager, key lifecycle, redaction, dependency and artifact scanning.
- [ ] Verify tenant isolation in API, database, cache, artifacts, runtime and GPU/device pathways.
- [ ] Establish audit integrity, retention, backup and restore.
- [ ] Implement quota enforcement, workload admission, cancellation and incident response.
- [ ] Add security monitoring, SLOs, support ownership, rollback and patch processes.
- [ ] Obtain independent security review before hosted multi-tenant or public production use.

## H. Applied R&D missions

- [ ] M-001 TRINE formal semantics and arithmetic.
- [ ] M-002 TRIKA type/effect/ownership/isolation.
- [ ] M-003 shared IR and conformance toolchain.
- [ ] M-004 safe LLM integration and evaluation.
- [ ] M-005 arithmetic reference and accelerator comparison.
- [ ] M-006 SETA-VH scheduler simulation.
- [ ] M-007 ATLAS workload/research coordination.
- [ ] M-008 SF-001 backend qualification.
- [ ] M-009 Console operational/security UX.
- [ ] M-101 Vitalistics and living-systems models.
- [ ] M-102 cancer/cellular-system simulation using published, appropriately licensed data.
- [ ] M-103 peptide/protein computational intelligence with non-clinical claim boundaries.
- [ ] M-104 longevity/ageing mechanism evidence synthesis.
- [ ] M-105 comparative animal/ecological longevity research.
- [ ] M-106 arithmetic/scientific reproducibility across backends.

## I. First execution wave and closure rule

1. Reconcile the existing SF-MASTER task registry and open pull requests before creating duplicate tasks.
2. Resolve TRINE and TRIKA semantic decisions before starting a full compiler.
3. Obtain actual Cabal execution evidence for the Haskell reference packages.
4. Define fixed-point and numeric conversion behavior.
5. Specify the TRIKA effect/capability model and safe LLM proposal format.
6. Define shared IR and the first conformance fixtures.
7. Extend SETA-VH simulation with concurrency, quotas and reconciliation.
8. Define ATLAS integration and SF-001 qualification dependencies.
9. Demonstrate one synthetic end-to-end workload with no live side effects or paid compute.
10. Admit applied research missions only after data, provenance, resource and ethics reviews.

**Closure rule:** every item is closed only with a repository path and relevant test, run, independent review or operational evidence. A planning document, issue, branch, commit or planned number of work hours is not proof of implementation or completion. No production/live gate is waived by this checklist.
