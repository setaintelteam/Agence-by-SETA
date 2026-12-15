# Sprint 021 — SETA Mathematical Language Family and Arithmetic Registry

**Branch:** sprint/021-seta-mathematics-language-family  
**Base:** Sprint 020 Hugging Face/model-evaluation branch  
**Planning ceiling:** 40 hours; not elapsed time.  
**Cost:** $0 new spending.  
**Mode:** documentation-first, offline, synthetic fixtures, TEST_ONLY.

## Objective

Unify TRINE/TRIKA, exact integer and balanced-ternary reference work, rational arithmetic, dimensional units, fixed-point concepts, proof pilot, arithmetic benchmark and SAIP-001 into one governed language/engine family. Add a machine-readable registry and validation path, then prepare implementation sprints without duplicating existing parallel PR work.

## Work packages

### S21-A — Repository and branch reconciliation
- Inspect main, active branches and draft PRs.
- Record separate unmerged work lines and avoid assuming their artifacts are present in this branch.
- Identify canonical source paths and merge dependencies.

### S21-B — Language family architecture
- Define TRINE, TRIKA, BINARA profile and proposed DSL family.
- Define typed Mathematical Intermediate Representation (MIR).
- Specify conversions, effects, capability isolation, precision, provenance and resource bounds.

### S21-C — Arithmetic system catalog
- Inventory exact integer, balanced ternary, rational, decimal, fixed-point, floating-point, interval, units, tensor, symbolic, probability/statistics, calculus, optimization, modular, geometry and proof engines.
- Declare exact/approximate semantics and maturity.

### S21-D — Machine-readable registry
- Add Draft 2020-12 schema, synthetic registry fixture, dependency/duplicate validator and tests.
- Keep proposal/prototype/verified/production states distinct.

### S21-E — Integration roadmap
- Define LLM tool contract, arithmetic verification envelope, benchmark coverage, ATLAS scheduler boundary and SF-001 provenance handoff.
- Do not claim physical GPU, production ledger or model training.

### S21-F — Documentation and CI
- Index architecture, update master checklist, add package validation command and tests.
- Obtain hosted CI on exact branch head before marking tests passed.

## Dependency order

1. Registry and vocabulary.
2. Shared MIR and type/precision semantics.
3. Exact integer and balanced-ternary conformance.
4. Rational, decimal, fixed-point and dimensional engines.
5. Interval and independent verification.
6. Vector/tensor and probability/statistics.
7. Symbolic, calculus and optimization.
8. Modular and geometry.
9. Formal proof adapter and LLM orchestration.
10. ATLAS execution qualification.

## Acceptance

- Registry schema and validator accept the fixture and reject duplicate IDs/unresolved dependencies.
- Every component has accurate maturity labels and evidence pointers.
- PRs #27, #29, #43, #49 and #50 are referenced as separate work lines, not misrepresented as merged.
- Architecture defines MIR, explicit conversions, numerical semantics, capability/effect boundaries and verification envelope.
- Package and CI commands are wired.
- Hosted CI validates exact final head before any pass claim.
- No new spending, production deployment, model inference, model weight download, external write or physical GPU claim.

## Deferred work

Full compiler implementations, model inference comparisons, hardware benchmarks, external provider execution, production SF-001 storage, financial settlement and live vGPU scheduling are separate gated work.
