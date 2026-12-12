# Sprint 007 — Proof Records and Continuous Discovery

**Sprint ID:** SPRINT-007  
**Opened:** 2026-12-12 (America/New_York)  
**Posture:** no new spending; offline/test-only; no production execution  
**Status:** Active — planning and first contract artifacts

## Objective

Extend the existing twelve-book series, local Book Runtime, worksheet evaluator and BigInt reference engine into a disciplined proof-and-discovery workflow. Establish machine-readable claim/evidence records, a controlled conjecture lifecycle, reproducible computation requirements and a staged path toward independent proof checking.

This sprint does not claim that AI can prove every proposition, that simulation establishes truth, or that the repository contains a complete universal proof assistant.

## Existing assets to extend

- Twelve canonical arithmetic book packages under `books/aar-001` through `books/aar-012`.
- Local read-only package registry and policy-gated PULL.
- Declarative offline worksheet evaluator with bounded expression trees.
- Exact-integer BigInt reference engine with balanced-ternary conversion.
- Arithmetic Verification Contract 001 and Research Simulation Workloads 001.
- Book manifest, model catalog and skill registry schemas.

Do not create parallel registries or duplicate these contracts.

## Workstreams and acceptance gates

### S7-A — Claim and proof-record contract (P0)
Deliver a strict JSON Schema and representative records for conjectures, counterexamples, formal proofs, computational evidence and empirical evidence.

**Acceptance:** stable identity, proposition, domain, assumptions, method, status, provenance and limitations are required. Status vocabulary distinguishes PROVEN, DISPROVEN, CONJECTURE, COMPUTED, SIMULATED, EMPIRICAL, CONDITIONAL, UNDECIDABLE and UNRESOLVED. PROVEN requires a formal artifact, named formal system, verifier identity/version and accepted verification evidence. DISPROVEN requires a counterexample or formal contradiction. Simulation and empirical evidence cannot be promoted to PROVEN by confidence or repetition.

### S7-B — Arithmetic operation registry and deterministic replay (P0)
Map existing worksheet and integer engines to versioned operations with input/output domains, bounds, overflow behavior, rounding rules, invariants and test vectors.

**Acceptance:** preserve existing implementations until replacements pass compatibility tests. Distinguish floating-point, exact integer and future exact-decimal domains. Record engine/version, normalized inputs, outputs, resource bounds and replay instructions. No arbitrary code evaluation.

### S7-C — Independent verification boundary (P0)
Specify a verifier adapter independent of the model that proposed a proof. Candidate proof assistants or SMT solvers require license, version, sandbox and trust review.

**Acceptance:** model assertion is never its own verification. Verifier input is bounded and untrusted. Output includes tool/version, formal system, exit status, artifact digest and reproducibility data. Unsupported, timed-out or failed verification returns UNRESOLVED/REJECTED, never PROVEN.

### S7-D — Conjecture and counterexample discovery (P1)
Specify discovery queue, generation strategies, bounded search, counterexample minimization, deduplication and human review.

**Acceptance:** conjectures remain unproven. Search records state finite bounds; finite search never proves an unbounded theorem. Retain failed conjectures and counterexamples. Apply quotas, cancellation, checkpoints and duplicate suppression.

### S7-E — Research workload reproducibility (P1)
Extend research records with datasets, licenses, source citations, environment, random seeds, uncertainty, calibration, external validation and limitations.

**Acceptance:** synthetic data is labeled SYNTHETIC. Simulation is not clinical, physical or scientific proof. Biological hypotheses require domain review and independent empirical validation.

### S7-F — Book publishing and provenance (P1)
Define review-gated publication of claim records into canonical book packages.

**Acceptance:** discoveries enter a review queue, not direct publication. Published versions are immutable. Corrections supersede prior records without erasing history. Signature verification remains pending until trusted key lifecycle exists.

### S7-G — Test and CI integration (P0)
Add schema validation, positive/negative fixtures and deterministic tests to existing aggregate validation.

**Acceptance:** valid records pass; malformed or inconsistent records fail. Cover status/evidence mismatch, missing assumptions, unbounded workloads, invalid references and unsafe payloads. Observe clean-install and hosted CI before claiming L4.

## Initial execution sequence

| Block | Work | Exit evidence |
|---|---|---|
| 1 | Reconcile arithmetic and research contracts | Traceability/gap matrix |
| 2 | Define proof-record schema | Schema and fixtures |
| 3 | Define verifier interface | Versioned verifier contract |
| 4 | Define conjecture lifecycle | Discovery queue and state transitions |
| 5 | Define replay and evidence requirements | Reproducibility checklist and vectors |
| 6 | Integrate docs and CI plan | Updated index, log and carryovers |

## Auto-continue order

1. Complete claim/evidence schema and negative fixtures.
2. Add schema validator and tests using existing dependencies.
3. Define deterministic computation record and replay interface.
4. Define independent verifier adapter without paid services by default.
5. Implement a bounded local proof-checking demonstration for a small, specified logic fragment only after semantics and tests are reviewed.
6. Add bounded conjecture generation and counterexample search with explicit finite limits.
7. Connect discovery queue to book review/publishing; keep external writes disabled.
8. Run aggregate validation and hosted CI; capture exact evidence.
9. Carry unresolved work into Sprint 008.

Continuation between sessions requires the user to return or an explicitly configured automation. This plan does not represent a background process.

## Stop conditions and exclusions

Stop on schema ambiguity, failed verification, missing provenance, unbounded resource use, license uncertainty, dependency compromise or any action that incurs cost or creates external side effects.

No universal proof guarantee; no claim to have indexed all knowledge, LLMs or skills; no model self-certification; no simulation-as-proof; no custom cryptography; no paid inference, new subscriptions, external publishing or production deployment; no unreviewed changes to TRINE/TRIKA semantics.

## Definition of done

- [ ] Claim/proof schema and valid/invalid fixtures committed.
- [ ] Evidence-to-status promotion rules documented.
- [ ] Independent verifier contract committed.
- [ ] Conjecture/counterexample lifecycle documented.
- [ ] Computation replay and research provenance requirements documented.
- [ ] Validator and tests pass locally and in hosted CI.
- [ ] Documentation index and checklist updated.
- [ ] Execution log contains commit and workflow evidence.
- [ ] Unresolved items carried forward.

## Related records

- [BOOK-OS-001](../architecture/BOOK-OS-001.md)
- [Arithmetic Verification Contract 001](../architecture/ARITHMETIC-VERIFICATION-CONTRACT-001.md)
- [Integer Reference Engine 001](../architecture/INTEGER-REFERENCE-ENGINE-001.md)
- [Research Simulation Workloads 001](../architecture/RESEARCH-SIMULATION-WORKLOADS-001.md)
- [Sprint 006 plan](SPRINT-006-PLAN.md)
