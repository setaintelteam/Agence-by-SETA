# Agence by SETA

Repository-controlled specifications, source code, tests, and release evidence for Agence by SETA.

## Current status

The repository contains versioned architecture and task contracts plus an initial Node.js validation and simulation runtime. It is not yet a production service.

- Task Envelope v1 validation: implemented.
- Native in-memory simulation dispatcher: initial implementation.
- Adapter registry and capability checks: initial implementation.
- Live execution: deliberately disabled.
- Durable queue, identity provider, event ledger, and production storage: not yet implemented.
- Make migration: inventory and parity work in progress; Make has not been retired.

## Requirements

- Node.js 20 or later.

## Run tests

```sh
npm test
```

## Native runtime entry point

Import `createDispatcher` from `src/agence/index.mjs`. Register explicit adapters that provide a `taskType` and a side-effect-free `simulate` function. Supply an authenticated principal from a trusted caller boundary when dispatching. The current dispatcher is process-local and simulation-only.

See [Sprint 003](docs/operations/SPRINT-003-NATIVE-AGENCE-CORE.md) and [the migration register](docs/migration/MAKE-TO-REPOSITORY-MIGRATION-AND-RETIREMENT.md).

## Governing constraints

- Never infer live authorization from a test or simulation result.
- Never store secrets in the repository.
- Never claim simulated compute is physical hardware.
- Do not retire Make artifacts until their dependencies are migrated and parity is verified.
