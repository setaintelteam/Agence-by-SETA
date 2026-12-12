# Sprint 011 — CI Recovery and Reproducible Validation

**Status:** Implemented; hosted validation green on the recorded code commit.  
**Posture:** no new spending; repository-only; offline/test-only; no production deployment.

## Objective

Make the Sprint 010 persistence work verifiable through the repository's ordinary validation path. Repair the verification chain before adding execution features.

## Scope

1. Add a package-manifest preflight that parses package metadata, verifies the private ES-module package posture, checks the declared Node.js engine, validates local `.mjs` script targets, and requires exact direct dependency pins.
2. Wire the preflight into `npm run validate:all` and all three GitHub Actions workflows.
3. Strengthen checkpoint recovery validation: completed records must be unique, belong to the current graph, and have a successful replay status; idempotency entries must have valid unique keys, SHA-256 fingerprints, and replay objects.
4. Correct the persistence tests so graph mismatch is tested using a validly checksummed checkpoint for a different graph, separately from payload tampering.
5. Record exact hosted workflow evidence and preserve limitations.

## Acceptance criteria

- Package preflight succeeds in all three workflows.
- The persistence tests distinguish integrity failure from graph mismatch.
- Task Envelope, Registry/Authorization, and Book-OS workflows pass on the same code commit.
- Documentation states what the checkpoint adapter does not guarantee.

## Explicit non-goals

No package-lock generation without a real npm-generated lockfile; no claim of fully reproducible transitive dependency resolution. No database, multi-process locking, remote workers, hard timeouts, authenticated checkpoint signatures, production deployment, paid services, or distributed execution.

## Next work

Generate and review a genuine npm lockfile in a supported Node/npm environment, then move CI to `npm ci`. Separately consider checkpoint schema versioning and cross-process concurrency only with dedicated tests.
