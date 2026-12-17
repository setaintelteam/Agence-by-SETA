# Sprint 020 — Execution Log

**Opened:** 2026-12-16  
**Planned effort:** 100 focused engineering hours  
**Status:** Started; initial documents and schema/fixture committed. Implementation and validation remain pending.

## Repository baseline

- Node.js ES module project; Node.js >=20.
- Ajv 8.17.1 is already a development dependency.
- Task Envelope 1.0.0 schema exists.
- Task Lifecycle 001 defines authoritative states/transitions.
- ADR-001 framework/runtime remains OPEN.
- No live client API endpoint or identity issuer established by inspected files.

## Kickoff deliverables

- [x] Sprint 020 plan created.
- [x] Client Domain and API Contract 001 created.
- [x] Workspace snapshot JSON Schema 1.0.0 created.
- [x] Synthetic workspace snapshot fixture created.
- [x] Added Ajv-based client workspace validation script and wired it into `validate:all`; execution evidence remains pending.
- [ ] Add negative fixtures and validator tests.
- [ ] Add API error schema and fixtures.
- [ ] Complete offline/sync contract and tests.
- [ ] Complete six-platform parity matrix.
- [ ] Run equivalent framework spike prototypes.
- [ ] Record ADR-001 decision or evidence-based defer.
- [ ] Implement read-only vertical slice.
- [ ] Complete accessibility/security review.
- [ ] Update README, docs index and maturity dashboard.

## Planned / verified-hours ledger

| Workstream | Planned | Actual verified | Status |
|---|---:|---:|---|
| A — Domain inventory | 8 | 0 | Initial inspection recorded |
| B — Client contracts | 18 | 0 | Draft committed |
| C — Schemas/fixtures | 14 | 0 | Initial artifacts committed; validation pending |
| D — Offline/sync | 12 | 0 | Planned |
| E — Navigation/parity | 10 | 0 | Planned |
| F — Framework spike | 16 | 0 | Planned |
| G — Vertical slice | 12 | 0 | Planned |
| H — Quality review | 6 | 0 | Planned |
| I — Handoff | 4 | 0 | In progress |
| **Total** | **100** | **0** | Plan and kickoff artifacts only |

## Evidence and limitations

Kickoff confirms repository structure and existing contracts by inspection. It does not claim the new schema has passed Ajv validation, a client SDK exists, framework prototypes have built, or an application is running. Record exact commit, workflow, test output, artifact hash, platform and OS version for each verified implementation.

## Blockers

- Framework selection remains open.
- Identity issuer, API host, server endpoints and durable sync backend are not established.
- Native Apple builds require supported macOS tooling; no platform build is claimed without execution.
- No new spending, account purchases, store uploads, production changes or live side effects authorized.

## Carryover

Do not begin production client implementation until the client contract is reviewed, offline/security boundaries are accepted and the framework spike has comparable evidence.
