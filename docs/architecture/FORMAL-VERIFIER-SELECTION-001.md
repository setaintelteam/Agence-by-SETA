# Formal Verifier Selection 001

**Status:** L2 decision record; Lean pilot proposed and CI-configured on a dedicated branch.  
**Decision:** Use Lean 4 as Agence's first formal proof adapter pilot.  
**Scope:** Offline, dependency-light arithmetic theorems; no Mathlib dependency in the first pilot.

## Why a formal proof assistant is required

The arithmetic worksheet runtime can reproduce bounded calculations, but cannot establish universal mathematical propositions. A proof assistant checks a formal derivation against a declared logic and kernel. The Agence claim record must preserve the exact theorem, assumptions, toolchain, proof source and checker result.

## Candidate review

| Candidate | Strengths | Costs/risks | Decision |
|---|---|---|---|
| Lean 4 | General-purpose theorem prover; Apache-2.0 project license; documented small core kernel and independently implemented kernel options; official GitHub CI action supports build, nanoda and axiom audit. | Toolchain and imported library versions must be pinned; binary distributions bundle third-party components with separate notices/licenses. | First pilot. Use core Lean only; no Mathlib at kickoff. |
| Rocq Prover | Mature interactive proof assistant with machine-checked proof development and extraction facilities. | Core project is LGPL-2.1; each library and extracted component requires license review. | Keep as second adapter candidate. |
| Isabelle | Generic proof assistant supporting multiple logical calculi and large theory libraries. | Broader runtime footprint and different integration model; hardware needs grow with project size. | Keep as later comparison candidate. |

## Evidence and references

- Lean 4 source and project license: https://github.com/leanprover/lean4
- Lean's small core and independent kernel implementations: https://lean-lang.org/doc/reference/latest/External-Kernels/
- Official Lean GitHub Action: https://github.com/leanprover/lean-action
- Rocq source and license: https://github.com/rocq-prover/rocq
- Isabelle project: https://isabelle.in.tum.de/

The Lean repository identifies Apache-2.0 as its project license, but its distribution bundles third-party components under additional licenses. A complete dependency notice audit is still required before redistribution. Rocq's core repository is marked LGPL-2.1. Isabelle remains a valid alternative, but its current hardware guidance ranges from 4 GB RAM for small experiments to 16–32 GB for large projects.

## Pilot architecture

1. Pin Lean toolchain in `proofs/lean/lean-toolchain`.
2. Keep proofs as source files, not model-generated claims embedded in metadata.
3. Run Lean's build in GitHub Actions with a pinned action commit.
4. Enable independent `nanoda` checking and axiom audit; disallow `sorry`.
5. Record exact commit, toolchain, action revision, proof file digest and CI result.
6. Promote a claim to PROVEN only after a separate proof-record adapter binds the exact proposition and assumptions to the successful checker evidence.

## Security and trust rules

- The language model proposes Lean source; the pinned checker determines whether it type-checks.
- Never trust model explanations, successful code generation or test examples as proof.
- Do not permit unreviewed custom axioms, `sorry`, `admit` or unchecked native proof shortcuts.
- Record the standard axiom allowlist and audit result.
- Keep builds offline where practical; do not fetch unpinned dependencies during proof verification.
- A proof is valid only relative to Lean's formal system, imported definitions and admitted axioms.

## Current maturity

The selection is L2. The pilot source and CI workflow are proposed in the Sprint 008 branch. No Lean proof run is claimed until GitHub Actions completes successfully.
