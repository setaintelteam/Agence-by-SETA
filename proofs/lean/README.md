# Agence Lean Proof Pilot

This directory contains the first formal proof-assistant pilot for Agence.

- Toolchain: Lean 4.36.0, pinned in `lean-toolchain`.
- Dependencies: Lean core only; no Mathlib package is imported.
- Entry point: `AgenceProofs.lean`.
- CI: `.github/workflows/lean-proof-check.yml`.

The examples prove only the exact propositions written in the file. They do not prove arbitrary claims, scientific hypotheses or human-longevity outcomes.

The CI job must compile the project, run the independent nanoda checker, and audit axioms with `sorry` disallowed before the pilot can be considered verified. A successful Lean build is evidence about the included declarations only.
