# Sprint 003 — Architecture and Product Traceability Crosswalk

**Workstream:** S3-E  
**Status:** Initial traceability baseline; review required  
**Branch:** `sprint-003-next-wave`  
**Evidence rule:** a repository path proves that an artifact exists, not that its described capability is complete or deployed.

## Maturity scale

- **L0** — idea / unvalidated concept
- **L1** — written requirements and scope
- **L2** — architecture and interface contracts specified
- **L3** — source implementation exists
- **L4** — automated tests pass in a reproducible environment
- **L5** — integrated and verified against dependent systems
- **L6** — released, monitored, and operationally supported

Maturity below is a conservative snapshot based on the repository's root README and currently recorded evidence. Reassess each row when new test or integration evidence is available.

## Crosswalk

| Domain | Canonical repository evidence | Recorded maturity | Dependencies / boundary | Next evidence |
|---|---|---:|---|---|
| Agence by SETA / Agence Core | `README.md`; `docs/architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md`; `specs/agence/SETA-TASK-ENVELOPE-001.md`; `specs/agence/SETA-TASK-LIFECYCLE-001.md` | L1–L3 by component | Task envelope, lifecycle, authorization, adapter contracts, result and audit model | Clean-checkout tests; integrated contract review; no production dispatch implied |
| SREEK OS | `specs/sreek-os/SETA-VH-001.md`; `seta-vh/README.md` | L1–L3 by component; runtime unverified | Session gateway, virtual resource ledger, identity and authorization boundaries | Compile and test evidence for relevant Haskell package; distinguish simulated desktop/resource state from physical infrastructure |
| TRINE | `trine/README.md` | L1–L2 baseline; package compilation unverified | Balanced-ternary arithmetic, TAM word model, explicit numeric semantics | Confirm source/spec alignment; compiler/toolchain and test evidence; preserve `−`, `0`, `+` semantics |
| TRIKA | Language baseline referenced in repository architecture; exact canonical file path requires inventory confirmation | L1–L2 baseline; implementation unverified | Threefold language model, isolation and ownership rules; relationship to TRINE must remain explicit | Identify and link canonical specification; verify `@pub`, `@int`, `@sec` and law definitions against the source |
| SF-001 | `specs/sf-001/SF-001-PERSISTENCE-QUALIFICATION-PLAN.md` | L2; in-memory harness source exists on this branch | Ledger invariants, backend contract, integrity, recovery, idempotency | Named backend and failure-model tests; process restart, crash, concurrency, backup/restore and tamper-evidence tests before durability claims |
| ATLAS | `README.md` system-domain summary; dedicated canonical spec path requires inventory confirmation | L0–L2 by feature; simulation scope only | Agence coordination, evidence provenance, scientific model validity, virtual resources | Create or identify canonical specification; separate visual simulation from validated physical-world prediction or control |
| FVGPU-001 | `README.md` system-domain summary; dedicated canonical spec path requires inventory confirmation | L1–L2 concept/contract; physical execution unverified | Virtual allocation requests, device/resource descriptors, workload policy, simulation | Record simulation fixtures and acceptance tests; physical GPU claims require independently verified hardware evidence |
| SETA task / authorization governance | `docs/governance/IDENTITY-AUTHORIZATION-TRUST-MODEL-001.md`; `docs/governance/AUTHORIZATION-DECISION-RECORD-001.md`; `docs/governance/THREAT-MODEL-001.md` | L2–L3 source; authority verification incomplete | Identity issuer, authoritative grants, approval provenance, revocation, decision integrity | Independent issuer/signature/approval validation and revocation design; semantic checks alone are not a security boundary |

## Shared dependency map

1. **Contracts:** task envelope, lifecycle, operation registry, provider adapter, authorization decision record.
2. **Trust:** identity issuer, capability grants, approval provenance, revocation and audit evidence.
3. **Execution:** deterministic local adapters first; external providers and Make remain separately gated.
4. **Persistence:** SF-001 interfaces and qualification plan before backend selection or durability claims.
5. **Runtime:** TRINE/TRIKA semantics and SETA-VH simulation must remain versioned and independently testable.
6. **Experience and simulation:** SREEK OS, ATLAS and FVGPU-001 must label virtual/simulated state separately from physical execution.

## Open decisions

- Which exact repository file is the authoritative TRIKA language baseline?
- Which exact files are the authoritative ATLAS and FVGPU-001 specifications?
- What versioned interface joins TRINE numeric values to SETA-VH resource accounting?
- Which identity issuer and authoritative grant/approval source, if any, will be adopted?
- Which persistent SF-001 backend will be evaluated, and against what explicit failure model?
- Which hosted CI run will serve as the reproducible validation baseline?

No answer is inferred for these decisions. Record an owner, alternatives, decision date, and evidence before closing any item.

## Safety and status rules

- A specification is not an implementation; an implementation is not a passing test; a passing test is not an integration or release.
- Simulation, virtual resource allocation, and physical execution are distinct states.
- In-memory SF-001 tests do not prove persistence or durability.
- Local fixture adapters do not prove provider conformance.
- Semantic decision validation does not prove identity, signatures, grant authority, or approval authenticity.
- No Make scenario, paid service, production workflow, rented VPS, or physical GPU resource is activated by this crosswalk.
