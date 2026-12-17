# Sprint 034 — Integration and Beta Evidence Matrix

**Status:** Initial baseline; no Sprint 034 CI result is claimed.

| Area | Current implementation evidence | Gap / next proof | Beta treatment |
|---|---|---|---|
| Package/toolchain | Node >=20, npm scripts, lockfile | Node 20/22 clean install on candidate | Required |
| Aggregate validation | `validate:all` script | Run exact-SHA CI | Required |
| Console | Local HTTP server, static UI, health/services/tasks routes | End-to-end and security negative tests | Required |
| Task intake | Schema validation, simulation/test mode, TEST_ONLY, idempotency | Full API integration tests; acceptance not execution | Required |
| Task graph | Deterministic bounded DAG, 256-task ceiling | Explicit supported Console path and full edge-case proof | Bounded local simulation only |
| Persistence | Local JSON checkpoint with digest and atomic rename | Integrate later checkpoint PRs only after ancestry/review; single writer | Limited local checkpoint |
| Audit | Schema and tests in candidate; later runtime PRs separate | Reconcile Sprints 027–033 and semantic end-to-end tests | Required minimum audit evidence |
| Authorization | Pure evaluator on pre-resolved evidence | Negative tests and trusted identity boundary | TEST_ONLY only |
| Provider adapters | Contracts/fixtures | Mock-only conformance; no live credentials | Optional/test-only |
| Book-OS/arithmetic | Runtime and validators | One reproducible entry point per included module | Selected subset |
| TRINE/TRIKA | Specifications/reference modules | Compiler/conformance maturity proof | Experimental unless verified |
| SF-001 | Architecture and local persistence contracts | Durable backend and operational qualification absent | Not production-ready |
| ATLAS/FVGPU | Research/simulation contracts | Runtime/physical resource evidence absent | Outside beta core |
| Health & Longevity | Research architecture | Evidence governance and safe synthetic scope | Outside beta core |
| Security/distribution | Local-only posture and repository license | Secret/media/dependency/license review | Release gate |

## CI workflow introduced
`.github/workflows/agence-sprint-034-beta.yml`
- Node.js 20 and 22 matrix.
- `npm ci --ignore-scripts --no-audit --no-fund`.
- `npm run validate:package`.
- `npm run validate:all`.
- Read-only repository permissions.
- Push, pull request to Sprint 033 parent, and manual dispatch.

Workflow creation is not evidence of a passing run. The exact run and commit SHA must be recorded after GitHub Actions executes it.
