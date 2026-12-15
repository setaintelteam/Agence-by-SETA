# TRIKA-001 — Threefold Language Baseline

**Status:** Preserved design baseline (L1–L2); implementation and conformance tests not yet established by this document.

## Core model

- Language name: **TRIKA** (“Threefold Language”).
- Numeric model: balanced ternary.
- Logic model: Kleene three-valued logic.
- Three governing laws:
  - **− Totality**
  - **0 Purity**
  - **+ Isolation**
- Visibility annotations: `@pub`, `@int`, `@sec`.
- Ownership direction: Rust-safe ownership and borrowing concepts, adapted to the language's own formal semantics.

## Required design work

1. Define the grammar and meaning of each visibility annotation.
2. Formalize Totality, Purity, and Isolation as checkable language rules.
3. Define ownership, borrowing, aliasing, lifetime, and resource-release behavior.
4. Specify module boundaries and capability boundaries.
5. Define error handling and deterministic evaluation.
6. Publish a normative standard library subset and conformance tests.
7. Build a reference parser/type checker before claiming implementation.

## Security and compatibility

- `@sec` must not be treated as a cosmetic label; its enforcement model must be specified and tested.
- Isolation boundaries must be explicit and fail closed.
- Purity rules must state which effects are forbidden, permitted, or capability-mediated.
- Totality claims must define their domain and treatment of partial operations.

## Status boundary

This document preserves the agreed baseline. It does not claim that a TRIKA compiler, runtime, or secure isolation mechanism exists.


## K3 reference implementation update

TRIKA shares the Strong Kleene K3 operator semantics documented in ../trine/TRINE-TRIKA-KLEENE-K3-CONFORMANCE-001.md. This does not yet implement TRIKA visibility enforcement, ownership, type checking, or isolation.
