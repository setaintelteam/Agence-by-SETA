# Sprint 005 — Agence Book Runtime

**Status:** In progress  
**Branch:** sprint-005-book-runtime  
**Base:** Sprint 004 draft branch head  
**Mode:** offline, read-only, test-only  
**Spending / production side effects:** none authorized

## Objective

Build a first local runtime that loads a verified book package, validates its manifest, parses Markdown into passages, and supports bounded lexical search with source references.

## Deliverables

- Book Runtime API: `loadBookPackage`, `searchBook`.
- Manifest validation using existing schema 1.0.0.
- Reuse Sprint 004 integrity verifier; reject tampered packages before parsing.
- Safe content-root path resolution and Markdown-only reading.
- Stable passage source references and bounded search.
- Unit tests and npm commands.
- Architecture specification and execution log.

## Acceptance criteria

- Valid sample package loads.
- Search returns correct excerpt, book identity, version and source reference.
- Invalid, tampered, or path-escaping package is rejected.
- Query size and result limit are bounded.
- No network, model inference, skill execution, shell invocation, or package code execution.

## Exclusions

No semantic/vector search, Hugging Face calls, model/skill execution, signed release implementation, database, permissions service, web UI, or console.seta integration.

## Verification gate

Run clean install and all repository validation commands. Record exact results and hosted CI evidence. Do not claim L4 until tests pass from a clean checkout.
