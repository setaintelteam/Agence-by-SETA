# Book Runtime Implementation 001

**Status:** L3 source implementation; hosted verification pending.  
**Scope:** Local package registry and read-only PULL.  
**Related:** BOOK-RUNTIME-CONTRACT-001, Arithmetic Book Series 001, Sprint 006.

## Package layout

The canonical package root is books/<book-id>/ and contains:
- manifest.json — versioned Book Manifest 1.0.0.
- chapters/README.md — inert human-readable chapter entrypoint.

The canonical catalogue is examples/arithmetic-books/catalogue-1.0.0.json. IDs use lowercase package-safe forms such as aar-001; editorial series labels remain AAR-001 through AAR-012.

## Implemented API

Source: src/book-runtime/registry.mjs.

- loadBookPackage(booksRoot, bookId) loads a single manifest and content root after stable-ID and filesystem-root containment checks.
- createBookRegistry(booksRoot) discovers packages, rejects missing dependencies and cycles, and returns deterministic list/get/search functions.
- registry.pull({ bookId, relativePath, authorize, maxBytes }) requires an explicit policy callback to return true, constrains the requested path to the book content root and enforces a maximum byte count.

PULL returns text and package metadata only. It never executes book content or grants runtime capabilities. A missing policy callback is a denial.

## Trust posture

All initial packages are unsigned, read-only and non-executable. A manifest schema is not a cryptographic signature. The current runtime does not verify package digests or signatures and must not be described as tamper-proof or unhackable. The next trust milestone requires canonical digest computation, detached-signature verification, trusted key distribution, key rotation/revocation and audit evidence.

## Test coverage

Source: tests/book-runtime/registry.test.mjs.

Tests cover temporary valid packages, invalid IDs, package discovery, dependency lookup, missing dependencies, cycles, the committed twelve-book series, search, deny-by-default PULL, path traversal and byte ceilings.

Hosted CI is the acceptance source for repository-level verification. Source code being committed does not itself establish passing tests.

## Not implemented

- PUSH intake/review queue.
- SYNC and conflict resolution.
- Durable index/storage.
- Remote or distributed workers.
- Arithmetic task execution engine (a separate offline worksheet evaluator exists under src/books/).
- Model/skill execution, Hugging Face inference or internet connectivity.
- Quantum hardware or large-scale simulation.
- Clinical, experimental or treatment capabilities.

## Local verification

Run npm install, then npm run validate:arithmetic-books, npm test and npm run validate:all.

No secrets or live provider credentials are required for these checks.
