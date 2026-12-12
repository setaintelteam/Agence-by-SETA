# AGENCE BOOK-OS-001
## Arithmetic-Native, Model-Independent Operating Environment
**Status:** L1 requirements / L2 initial architecture  
**Version:** 0.1.0-draft  
**Owner:** SETA / Agence by SETA  
**Canonical repository:** setaintelteam/Agence-by-SETA

## 1. Purpose

AGENCE BOOK-OS defines a book-native operating environment in which versioned books are the canonical, portable, human-readable and machine-readable specifications for Agence knowledge, skills, model adapters, workflows, governance and verification.

Books are not assumed to execute themselves. A conforming Book Runtime interprets validated book packages and invokes explicitly authorized tools, model adapters or deterministic functions. The book is the portable contract; the runtime is the implementation.

SETA VERA is the intended provenance and preservation foundation. Integration with a live SETA VERA ledger is not yet established by this specification.

## 2. Design goals

1. Preserve operating knowledge in durable, exportable book packages.
2. Support Hugging Face models through a provider-neutral adapter interface.
3. Discover, classify, evaluate and version skills without claiming that every skill in existence has been collected or validated.
4. Make arithmetic and typed contracts useful for validation, policy evaluation, provenance and reproducibility.
5. Support offline reading, local validation and reproducible simulation wherever feasible.
6. Make compromise difficult to achieve, visible when it occurs, limited in scope and recoverable.
7. Keep untrusted model output and third-party skills outside privileged execution boundaries.
8. Preserve human approval for consequential actions and external side effects.

## 3. Non-goals and honest guarantees

- No software can be guaranteed unhackable. The target is defense in depth, verifiability, least privilege, detection, containment and recovery.
- Arithmetic alone is not a substitute for modern cryptography, secure key management, operational security or independent review.
- A book package is not a running agent, model, database or physical storage device.
- A Hugging Face model listing is not proof of model quality, safety, licensing compatibility or availability.
- A simulation is not proof of physical hardware execution.
- “All skills known to existence” is an open-ended discovery objective, not a finite or presently provable inventory.

## 4. System architecture

### 4.1 Layers

1. **SETA VERA anchor:** signed provenance events, version references, authorship/authority claims, publication records and preservation receipts. Integration is pending.
2. **Arithmetic Registry:** canonical identifiers, versioned numeric conventions, policy predicates, deterministic checks and TRINE/TRIKA-compatible typed contracts.
3. **Book Package Registry:** immutable package versions, indexes, dependency declarations, language variants, checksums and signatures.
4. **Book Runtime:** parses and validates packages, resolves dependencies, builds execution plans and delegates only permitted operations.
5. **Skill Registry:** metadata, declared capabilities, inputs/outputs, permissions, provenance, license, tests and risk classification.
6. **Model Registry:** Hugging Face model metadata, provider endpoint or local-runtime configuration, modality, context limits, license, revision, evaluation and operational status.
7. **Agence Orchestrator:** task decomposition, routing, bounded delegation, result validation, audit and human approval.
8. **Storage and preservation:** Git repository for canonical source, exportable book bundles, and separately qualified durable storage / ARK preservation media.

### 4.2 Trust boundaries

- Model responses are untrusted data.
- Skill packages and external repositories are untrusted until reviewed.
- Book content cannot grant itself permissions.
- The runtime enforces permissions outside the model's control.
- Secrets are never embedded in books, model prompts, logs or repository files.
- Privileged actions require a separately authenticated authorization decision.

## 5. Book package format

A book package is a versioned directory or archive containing:

- book.yaml — identity, title, version, language, purpose, authorship claims, compatibility and dependencies.
- chapters/ — human-readable chapters and operating procedures.
- schemas/ — JSON Schema or other versioned interface contracts.
- arithmetic/ — formulas, invariants, test vectors and TRINE/TRIKA references.
- skills/ — skill manifests and references; executable code is separately signed and sandboxed.
- models/ — model capability records and adapter references, never embedded model weights by default.
- policies/ — permissions, risk levels, approval rules and safety constraints.
- tests/ — deterministic tests, fixtures, expected results and evaluation protocols.
- locales/ — translations linked to a canonical source revision.
- provenance/ — content digests, signatures, build metadata and SETA VERA receipt references.

Every package version must have a canonical content digest. A manifest must state the digest algorithm and signature format. Reproducible builds should produce identical package digests from identical source inputs.

## 6. Model interoperability: Hugging Face first

### 6.1 Adapter contract

Define a provider-neutral model adapter with:
- discover() — retrieve available model metadata.
- describe(model_revision) — return a normalized capability record.
- evaluate(model_revision, test_suite) — run approved evaluation cases.
- invoke(request, policy_context) — execute only within declared limits.
- health() — report availability without implying quality.
- record_provenance() — record provider, model ID, immutable revision, adapter version and request policy.

The initial Hugging Face integration should distinguish Hub metadata, hosted Inference Providers, dedicated endpoints and local inference. These are different deployment modes with different availability, privacy, cost and hardware properties.

### 6.2 Normalized model record

Required fields:
- stable internal model ID;
- source provider and source model ID;
- immutable revision/commit where available;
- modality and task capabilities;
- license identifier and review status;
- context/input/output limits when published;
- quantization/runtime requirements when relevant;
- endpoint or local-runtime mode;
- evaluation results with test-suite version;
- data-handling classification;
- status: discovered, reviewed, tested, approved, suspended or retired.

Never infer approval from popularity, downloads, likes or a model card alone.

### 6.3 Coverage strategy

Use paginated Hub discovery and task/modality taxonomies. Store discovery timestamps and cursors. Reconcile changed and deleted records. Prioritize models by capability and evaluated quality. Do not claim complete coverage of all models; the Hub changes continuously and not every model is executable through the same provider.

## 7. Skills: open-world registry

A skill manifest declares:
- stable skill ID and version;
- purpose and supported tasks;
- input/output schemas;
- tools and network permissions requested;
- data classes it may read or write;
- side effects and approval requirements;
- source, author and license;
- dependencies and runtime;
- test suite, provenance and security review;
- known limitations and risk rating.

Skills are discovered from approved sources, normalized, deduplicated and reviewed. Skill instructions are treated as untrusted input. A skill cannot expand its own permissions or bypass runtime policy. Execution uses least-privilege sandboxes, resource limits, egress controls and audit records.

## 8. Arithmetic and verification

Arithmetic is used for deterministic and inspectable operations:
- identity and version references;
- canonical serialization and content-digest inputs;
- resource quotas, counters and rate limits;
- deterministic state transitions;
- policy predicates and permission matrices;
- provenance-chain consistency checks;
- test-vector evaluation and reproducible scoring.

TRINE and TRIKA may define language-level types, balanced-ternary representations and isolation concepts. Their implementation must be tested against conventional reference implementations. Do not invent cryptographic strength from ternary notation or mathematical complexity.

Cryptographic integrity uses established, reviewed algorithms and libraries. Use authenticated encryption for confidentiality, digital signatures for authenticity, secure random key generation, key rotation, protected key storage and revocation procedures. Select concrete algorithms in a separate security design after threat-model review.

## 9. Threat model and security controls

Threats include prompt injection, malicious skills, compromised model endpoints, dependency confusion, poisoned model artifacts, credential leakage, replay, tampering, privilege escalation, denial of service, insider misuse and supply-chain compromise.

Minimum controls:
1. Signed release manifests and verified package digests.
2. Immutable version references and dependency pinning.
3. Least-privilege capability tokens with narrow scope and expiry.
4. Sandboxed skill execution with resource and network restrictions.
5. Strict schema validation on all inputs and outputs.
6. Separation of model planning from authorization and execution.
7. Human approval for financial, destructive, public, identity, health or other consequential side effects.
8. Secret manager integration; no secrets in Git.
9. Audit logs with tamper-evident chaining and independent backup.
10. Dependency, artifact and model provenance checks.
11. Rate limits, quotas, circuit breakers and denial-of-service controls.
12. Incident response, credential revocation, rollback and restore drills.
13. Independent security review and penetration testing before production.

## 10. SETA VERA preservation

Each published book release should produce:
- canonical source revision;
- package digest;
- signature and signer key identifier;
- build toolchain and dependency lock;
- test and evaluation report;
- release timestamp;
- prior-version reference;
- optional SETA VERA receipt identifier.

The SETA VERA integration must define authority, consensus or attestation model, key custody, retention, correction/revocation semantics and recovery. A Git commit or hash alone does not establish a SETA VERA transaction.

## 11. Initial book collection

1. BOOK-001: Agence Book-OS Core Architecture.
2. BOOK-002: Arithmetic Registry, TRINE and TRIKA Contracts.
3. BOOK-003: Hugging Face Model Atlas and Adapter Specification.
4. BOOK-004: Universal Skills Registry and Skill Safety.
5. BOOK-005: Agence Orchestration, Agents and Task Execution.
6. BOOK-006: Arithmetic Security, Cryptographic Integrity and Recovery.
7. BOOK-007: SETA VERA Provenance and Preservation.
8. BOOK-008: Book Runtime, Package Format and Reproducible Builds.
9. BOOK-009: Multilingual Knowledge Publishing and Translation.
10. BOOK-010: Testing, Evaluation, Governance and Operations.

## 12. Delivery plan and maturity gates

- **Phase 0 — L1/L2:** requirements, threat model, package schema, model/skill manifests and authority model.
- **Phase 1 — L3:** implement book parser, validator, package index, digest/signature verification and local CLI/API.
- **Phase 2 — L3:** implement read-only Hugging Face discovery and normalized catalog; no model execution by default.
- **Phase 3 — L3/L4:** add one approved inference adapter and one sandboxed skill runner with deterministic tests.
- **Phase 4 — L4/L5:** signed release pipeline, security tests, audit evidence, rollback and restore.
- **Phase 5 — L5/L6:** SETA VERA integration and production operation only after independent review and explicit authorization.

Each phase requires evidence. A design document is L1/L2, source code is L3, reproducible passing tests are L4, integrated verification is L5, and monitored release is L6.

## 13. First acceptance criteria

- A book package can be parsed and validated offline.
- Invalid schema, missing dependency, digest mismatch and invalid signature are rejected.
- Package versions are immutable and reproducibly indexed.
- A model record is pinned to a source revision and license metadata.
- Model output cannot directly invoke privileged actions.
- A skill with undeclared permissions is denied.
- Sandboxed execution has bounded time, memory and network access.
- Audit records identify book, skill, model revision, policy and authorization context.
- Recovery restores a previously signed package and verifies its digest.
- Documentation clearly distinguishes implemented, tested, integrated and deployed capabilities.

## 14. Immediate next work

1. Add machine-readable book.yaml, model manifest, skill manifest and policy schemas.
2. Add sample books and validation fixtures.
3. Implement a dependency-free package validator and digest verifier.
4. Add Hugging Face catalog discovery as a read-only adapter.
5. Add tests for malicious instructions, permission escalation, malformed output and tampered packages.
6. Publish a SETA VERA integration contract only after its ledger and authority requirements are specified.

**Current status:** This document establishes the initial architecture only. No Book Runtime, Hugging Face integration, universal skills catalog, unhackable security guarantee or SETA VERA live integration is claimed by this document.
