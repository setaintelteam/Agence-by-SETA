# Make-to-Repository Migration and Retirement Register

**Status:** Initial inventory; incomplete pending a fresh read-only audit of the Make workspace.  
**Target:** Make no longer hosts canonical business logic or required production execution.  
**Canonical authority:** `setaintelteam/Agence-by-SETA`.  
**Branch:** `migration/make-retirement-inventory`.

## 1. Decision and migration rule

Agence by SETA is to become repository-native. GitHub holds the canonical source, schemas, policy, adapter definitions, tests, release records, and operational documentation. The eventual runtime must be independently deployable and must not require Make to execute core Agence workflows.

This is a migration, not a blind deletion:
- Inventory each Make scenario, webhook, data structure, selector, registry, and dependency.
- Preserve its behavior as a versioned contract and implementation in this repository.
- Reproduce it with tests, including negative and failure-path tests.
- Verify functional parity before disabling or deleting the Make artifact.
- Keep a read-only export/reference record of configuration where permitted; never copy secrets, tokens, personal data, or live credentials into Git.
- Do not activate production workflows or incur paid usage as part of the migration without explicit approval.

## 2. What is already in the repository

The inspected `main` baseline already contains:
- SETA Task Envelope v1 specification and JSON Schema Draft 2020-12.
- Dependency-free Node.js task-envelope validator and test suite.
- Agence reference architecture and Make-envelope mapping notes.
- Safe-execution and maturity gates.
- SF-001 ledger/persistence contract.
- TRINE and TRIKA language baselines.
- Test-only task-envelope example and validation workflow.

These are specifications and limited validation code, not a complete Agence runtime. The repository's own maturity record says durable SF-001 persistence, production orchestration, and end-to-end integrations are not established.

## 3. Historical Make inventory — verify before migration

The following IDs were recorded in prior project work. This is a working inventory, not proof that every scenario still exists, is enabled, or has the same configuration. Re-read each artifact in Make before changing or retiring it.

| Domain | Known scenario / structure IDs | Migration target |
|---|---|---|
| Universal Agence dispatcher | Scenario `7286323` (AG-001); validator `7286329`; toolbox registries `7286275`, `7286291`–`7286300` | `src/agence/dispatcher`, `src/agence/registry`, schemas and adapter contracts |
| Orchestration engines | `7250474`, `7209855`, `7210188`, `7210192`, `7209558`, `7229507`, `7229940`, `7229953`, `7229799`, `7356086` | `src/agence/orchestration`; one module and test suite per engine |
| Command / console intake | Console intake records include `7327306`, `7327311`, `7327316` (test-only API Gateway Intake) | `src/ingress`, `src/api`, `schemas/commands`, `tests/ingress` |
| Task safety and build gates | `7382549` (Universal Task Safety Gate), `7382557` (Task Intake & Safety Orchestrator), `7382563` (Deliverable Maturity Evaluator), `7382575` (Release Readiness Gate) | `src/policy`, `src/lifecycle`, `src/release-gates`, policy fixtures and tests |
| SREEK OS desktop | Session Gateway `7222646`; webhook `3120957`; Desktop Session Controller `7222618`; SAND-037 structure `602740`; SAND-038 command structure `602742` | `specs/sreek-os`, `src/sreek-os/sessions`, `src/command-gateway`, schemas and security tests |
| FVGPU-001 | Scenario `7302469` | `specs/fvgpu`, `src/fvgpu/simulation`, allocation policy and simulation tests |
| SF-001 | Kernel `7252320`; engine `7252327`; ledger `7250495`; persistence `7229376`; storage gate `7229378` | `specs/sf-001`, `src/sf001`, storage adapter interface, ledger and recovery tests |
| TRIKA storage / envelope | `7278239`, `7280078` | `specs/trika`, `src/trika`, versioned storage/envelope contracts |
| Identity and delegated authority | SAND-039 structure `602759` | `specs/identity`, `src/identity`, authorization policy and audit tests |
| Policy engine | SAND-040 structure `602762` | `specs/policy`, `src/policy`, capability/scope evaluation tests |
| Task-build batch | `7382549`, `7382557`, `7382563`, `7382575` | Included in task safety/build-gate migration above; deduplicate by scenario ID |

Historical notes indicate that several task-build scenarios were inactive and not runtime-tested. SAND-037/039/040 and SAND-038 were described as schema/data structures rather than functioning authentication, remote desktop, or policy services. The Desktop Session Gateway and FVGPU entries were explicitly test/simulation-oriented. Reconfirm all statuses in a current Make audit.

## 4. Migration sequence and acceptance evidence

### M0 — Freeze and inventory
- Read every scenario and data structure, including nested subscenarios and stored selectors.
- Record scenario ID, name, status, webhook ID, trigger, modules, connections by name only, input/output shape, data stores, schedules, error handlers, retries, and dependencies.
- Record whether the artifact is design-only, inactive, test-only, active, or production-used.
- Export sanitized blueprints/configuration where available and permitted.
- Build a dependency graph; identify orphaned scenarios and duplicate IDs.
- Do not change or activate any Make artifact during inventory.

**Exit:** complete, timestamped inventory with evidence references and unresolved items.

### M1 — Contracts and compatibility
- Define canonical task, command, identity, approval, policy, adapter, result, and audit-event schemas.
- Resolve the existing numeric operation-code registry, execution-mode mapping, identity verification source, permission-level scale, approval semantics, and task-specific payload allowlists.
- Define lifecycle states, idempotency keys, retry policy, timeout, cancellation, and error taxonomy.
- Keep TEST_ONLY, simulation, and live modes distinct; no test approval may authorize live execution.

**Exit:** versioned schemas, compatibility mappings, and contract tests.

### M2 — Native runtime foundations
- Implement ingress and command gateway.
- Implement identity and delegated-authority interfaces with deny-by-default policy.
- Implement schema validation and task safety policy.
- Implement task registry, planner, dispatcher, and adapter interface.
- Implement simulation-only execution first.
- Implement append-only audit/event interface and durable persistence only after backend qualification.

**Exit:** reproducible L4 tests; no external side effects.

### M3 — Domain parity
Migrate each domain separately: desktop/session control, FVGPU simulation, SF-001 ledger/storage, TRIKA storage/envelopes, maturity evaluator, release gate, toolbox registry, and orchestration engines.

Each migrated unit must include:
- Behavior specification and source-to-target mapping.
- Versioned inputs and outputs.
- Positive, negative, boundary, timeout, duplicate, and failure tests.
- Security/permission tests.
- Evidence of parity against sanitized reference cases.

**Exit:** domain-specific parity report and L4 evidence.

### M4 — Cutover
- Run shadow comparisons using safe test data only.
- Verify logs, audit events, idempotency, retries, failure handling, and rollback.
- Obtain explicit approval for any live integration or external side effect.
- Move callers to the native Agence endpoint only after the replacement meets its acceptance criteria.
- Keep a defined rollback window.

**Exit:** signed cutover record, operational owner, monitoring, rollback proof.

### M5 — Make retirement
- Disable schedules and webhooks only after all dependent callers have moved.
- Confirm no active executions, pending queues, or unresolved downstream dependencies.
- Preserve sanitized exports and a final inventory in the repository.
- Remove paid Make dependencies/subscriptions only after confirming they are no longer required by any other project.
- Record retirement date, final state, data-retention decision, and any artifacts intentionally retained.

**Exit:** Make is no longer required for Agence operation; no core business logic or required data remains solely in Make.

## 5. Required repository implementation map

| Repository area | Responsibility |
|---|---|
| `src/ingress` | Authenticated API and webhook-compatible task intake |
| `src/identity` | Principal resolution, delegated authority, session and token interfaces |
| `src/policy` | Capability, scope, approval, and deny-by-default decisions |
| `src/agence` | Planner, task lifecycle, dispatcher, registries, orchestration |
| `src/adapters` | Explicitly registered integrations with declared permissions and modes |
| `src/sreek-os` | Virtual desktop/session and command-gateway services |
| `src/fvgpu` | Virtual resource allocation simulation; no physical GPU claim |
| `src/sf001` | Ledger, persistence abstraction, recovery and isolation |
| `src/trine`, `src/trika` | Language tooling and runtime work, separate from their written baselines |
| `src/observability` | Health, metrics, trace and audit reporting |
| `tests` | Unit, contract, integration, security, recovery and parity suites |
| `docs/migration` | Sanitized Make inventory, mapping, parity and retirement records |

The exact implementation language/runtime remains an explicit architecture decision. Do not silently introduce a hosted VPS, physical GPU dependency, paid service, or new platform requirement.

## 6. Global definition of done

Make can be retired for Agence only when:
1. Every discovered Make artifact has a disposition: migrated, intentionally retired, duplicate, or retained temporarily with an owner and reason.
2. All required behavior is implemented in repository-controlled code or a documented non-Make service.
3. Schemas and mappings are versioned and backward-compatibility behavior is tested.
4. Core flows pass reproducible CI tests and end-to-end parity checks.
5. Identity, permissions, approvals, idempotency, audit, secrets, and failure handling are verified.
6. SF-001 persistence and recovery are proven with a qualified backend before any data-store replacement is claimed.
7. SREEK OS and FVGPU remain accurately labeled simulation/test until real integrations are independently verified.
8. Cutover and rollback are documented and approved.
9. No required credentials, data, or business logic are stranded in Make.

## 7. Open blockers

- The historical Make inventory is not yet complete or freshly revalidated.
- Current Make scenario/module blueprints and data structures must be read before implementation parity can be asserted.
- Operation-code, mode-code, identity, permission, and approval mappings remain unresolved in the existing adapter mapping.
- The canonical runtime/deployment target, identity provider, queue, secret manager, and durable SF-001 backend remain undecided or unverified.
- No production cutover is authorized by this register.

## 8. Change log

- Initial migration register created from repository inspection and historical project records.
- All Make IDs and statuses are provisional until confirmed by a fresh read-only Make inventory.
