# AAR-001 — Universal Arithmetic Engine

**Book ID:** `aar-001`  
**Version:** 0.1.0  
**Maturity:** L1–L2 package baseline; not an executable research engine.

## Purpose

Numeric conventions, units, precision and reference vectors.

## Contents

0. [Chapter 01 — The Arithmetic Engine: Purpose, Scope and Contract](01-arithmetic-engine-purpose.md) — draft.
1. [Chapter 02 — Integers, Natural Numbers and Signed Representations](02-integers-and-signed-representations.md) — draft.

1. Number systems
2. Units and dimensional analysis
3. Precision, rounding and overflow
4. Reference vectors

## Operating principles

- Preserve source identifiers, versions, licenses and provenance for every imported dataset.
- Declare units, precision, assumptions, solver settings and uncertainty for every quantitative result.
- Distinguish hypotheses, computational results, independently reproduced results, experiments and clinical evidence.
- Keep all operations read-only unless a separately authorized runtime capability is explicitly granted.
- Reject missing, malformed, stale or unauthorized inputs rather than silently guessing.
- Record negative, inconclusive and failed results alongside successful results.

## Research limitations

This book is a structured research and learning package. Its presence does not establish scientific validation, clinical utility, hardware access or operational service availability. Simulation outputs are not proof of real-world outcomes.

For longevity, cancer, peptide and protein research, this package supports computational analysis of appropriately licensed data only. It does not provide treatment, dosing, synthesis or administration instructions, and it does not establish safety or efficacy.

## Provenance

- Evidence class at package creation: HYPOTHESIS / DOCUMENTATION.
- Dataset references: none bundled.
- Model references: none bundled.
- Validation status: manifest and package structure require automated validation.
- Signature status: unsigned; read-only inspection only.

## Version history

- 0.1.0 — initial arithmetic book package scaffold.
