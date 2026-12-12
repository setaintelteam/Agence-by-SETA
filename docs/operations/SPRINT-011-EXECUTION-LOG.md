# Sprint 011 — Execution Log

**Date:** 2026-12-12  
**Status:** Complete for the defined CI-recovery scope.  
**No new spending:** Confirmed.

## Changes committed

- `scripts/validate-package-manifest.mjs` — package metadata, engine, module mode, script-target and exact direct dependency pin checks.
- `package.json` — added `validate:package` and made it the first stage of `validate:all`.
- `.github/workflows/book-os-validation.yml`, `.github/workflows/registry-authorization-tests.yml`, `.github/workflows/task-envelope-tests.yml` — all run the package preflight before dependency installation.
- `src/books/task-engine-persistence.mjs` — rejects duplicate/unknown/non-matching completed task records and malformed or duplicate idempotency entries.
- `tests/task-engine-persistence.test.mjs` — separately exercises checksum tampering and a validly checksummed checkpoint bound to another graph.
- Sprint 010 execution log updated with hosted verification.

## Hosted verification

Code commit: `b42c5dcf4568c902d7572f0ae7fa421d94f08969`

| Workflow | Run ID | Result |
|---|---:|---|
| Task Envelope Tests | 49013302244 | PASS |
| Agence Book-OS Validation | 49013302239 | PASS |
| Registry and Authorization Tests | 49013302236 | PASS |

The package preflight passed in all three workflows. The aggregate Book-OS validation, including the task graph and persistence test suite, passed.

## Corrections made during verification

- A first checkpoint-validation change referenced the task list without passing it into the validator. Hosted CI exposed this immediately; the validator signature and call site were corrected.
- The first graph-mismatch test accidentally re-opened a tampered file and therefore re-tested integrity failure. The test now removes and recreates a clean checkpoint before constructing a validly checksummed alternate-graph envelope.
- Earlier failing workflow runs remain historical evidence; the passing runs above are the final verification for the corrected code commit.

## Remaining limitations

- No `package-lock.json` was present, and no genuine lockfile was fabricated. CI currently installs exact-pinned direct Ajv packages without a lockfile; transitive dependency resolution is not yet fully locked.
- Checkpoints remain local single-writer JSON files. SHA-256 is not an authenticity signature; there is no cross-process lock, replication, database durability, backup, fsync power-loss guarantee, remote worker, or hard timeout.
- The scheduler remains sequential and test-only. No production dispatch or distributed compute is claimed.

## Next sprint entry criteria

Create a genuine npm lockfile using a real Node/npm environment, switch supported CI installs to `npm ci`, and add focused checkpoint schema/concurrency tests before any broader execution capabilities.
