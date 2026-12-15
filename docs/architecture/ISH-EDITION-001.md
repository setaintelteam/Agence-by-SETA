# AGENCE by SETA — iSH Edition 001

**Institutional presentation:** SREEK FORCES  
**Target:** iSH Shell on iOS/iPadOS  
**Status:** L2 architecture + initial L3 shell source; device validation pending

## 1. Purpose

Provide a portable iPad/iPhone command-line surface for Agence by SETA and Book OS. The iSH edition reuses the canonical repository rather than creating a second source of truth. It offers local navigation, capability discovery, documentation access, and a controlled entry point to existing runtimes.

## 2. System composition

| Domain | iSH role | Current evidence boundary |
|---|---|---|
| Agence Core | Local command entry point and task-contract discovery | Existing task envelope and lifecycle source; full agent orchestration is not implied |
| Book OS | Catalogue, book manifests, worksheets and arithmetic references | Local read-only Book OS slice documented in root README |
| LLMs | Provider/model inventory and adapter discovery | A registry entry is not a connected or executing model |
| Intelligence engines | Skills, wisdom, retrieval and research-domain inventory | Each engine requires its own implementation and evidence |
| ATLAS | Architecture and simulation entry point | No physical GPU or cloud compute implied |
| SETA Console | Local Console documentation and development launcher | No public endpoint or production control plane assumed |
| SETA Arithmetic | TRINE/TRIKA and deterministic arithmetic references | Only the referenced source/tests establish implemented behavior |
| SF-001 | Ledger contract and storage qualification docs | Durable backend remains unverified |

## 3. Portability strategy

1. Use POSIX `sh` for the iSH launcher.
2. Avoid Bash-only syntax, external UI frameworks, and mandatory network calls.
3. Keep the shell interface useful without Node.js.
4. Treat Node.js 20+ as an optional requirement for the repository's full validation suite.
5. Prefer local documentation and deterministic reference tools when offline.
6. Keep the canonical source, schemas, and tests in this repository.

## 4. Command contract

The `seta` command exposes `help`, `status`, `books`, `engines`, `atlas`, `console`, `arithmetic`, and `validate`. The initial command set is read-only except for running the existing validation scripts. It must not silently invoke remote providers or mutate external systems.

## 5. Model and intelligence integration

The iSH engine registry inventories intended domains: Agence Core, LLM providers, skills/wisdom, Book OS, ATLAS, SETA Console, SETA Arithmetic, SF-001, SREEK OS and Vitalistics. Actual invocation requires a versioned adapter with explicit input/output schemas, timeout and error behavior, authentication handling, permission scopes, provenance, and tests.

Do not embed provider keys in scripts or JSON. Do not execute model-generated shell commands automatically. Require human review and explicit approval for consequential actions.

## 6. User interface identity

```text
╔══════════════════════════════════════════════╗
║                                              ║
║          A G E N C E   by   S E T A          ║
║                                              ║
║              S R E E K   F O R C E S         ║
║                                              ║
║   BOOK OS · ATLAS · CONSOLE · INTELLIGENCE   ║
║                                              ║
╚══════════════════════════════════════════════╝
```

## 7. Acceptance criteria

- [ ] Clone and install successfully in a current iSH release.
- [ ] `seta` and every documented command work from an iSH shell.
- [ ] Launcher remains functional without Node.js.
- [ ] Registry JSON parses and validates.
- [ ] Optional Node/npm validation reports compatibility honestly.
- [ ] No secrets are stored in the repository.
- [ ] No remote model, GPU, hosted Console, or production ATLAS capability is claimed without integration evidence.
- [ ] iPad/iPhone screenshots and test transcript are recorded before L4 portability status.

## 8. Known limitations

iSH is an Alpine Linux userspace with platform-specific package and performance constraints. It is not a full Linux server or a substitute for hosted compute. Some native packages and Node.js versions may be unavailable or impractical. In that case, retain iSH as the portable command/documentation client and run heavyweight tests or services in supported infrastructure.

## 9. Next work

1. Test installation and POSIX behavior on the target iSH app.
2. Add a schema and validator for the iSH engine registry.
3. Add a read-only Book OS command that lists the existing local catalogue.
4. Add a typed, permission-gated provider adapter CLI without exposing secrets.
5. Add explicit ATLAS and Console health checks only after their endpoints/contracts are defined.
6. Add CI coverage for shell syntax and registry validation.
