# Sprint 001 — Documentation Baseline and Verification

**Sprint ID:** SPRINT-001  
**Window:** 2026-12-09 through 2026-12-16 (America/New_York)  
**Status:** In progress / evidence-led  
**Primary objective:** Turn the existing Agence by SETA repository baseline into an organized, reviewable documentation and validation program without activating production systems or making unsupported implementation claims.

## Sprint goal

By the end of the sprint, a contributor should be able to understand the product boundaries, find the authoritative specifications, run the existing validation suite, identify unresolved architecture/security decisions, and know exactly what blocks the next safe integration step.

## Guardrails

- No production workflow activation or external side effects.
- No new spending, paid-plan changes, rented VPS, or physical-GPU claims.
- Keep Make scenarios inactive.
- Do not treat caller assertions as verified identity or approval.
- Do not describe SF-001 as durable persistence until backend qualification passes.
- Keep TRINE and TRIKA specifications intact; mark Haskell compilation as pending until GHC/Cabal evidence exists.
- Use L0–L6 maturity levels and link evidence for every completion claim.

## Work packages

### S1-01 — Documentation navigation and checklist
**Priority:** P0  
**Deliverables:** `docs/README.md`, `docs/operations/DOCUMENTATION-CHECKLIST.md`  
**Acceptance criteria:**
- Every authoritative current document is linked from the documentation index.
- Checklist identifies existing artifacts separately from open work.
- Each checklist section has an objective closure/acceptance condition.
- No item is marked complete without a source artifact or verification evidence.

### S1-02 — Architecture and decision register
**Priority:** P0  
**Deliverables:** Review/update architecture documentation; create an architecture decision register for unresolved choices.  
**Acceptance criteria:**
- Component responsibilities and trust boundaries are documented.
- Runtime, identity issuer, durable store, queue, adapter registry, and signing decisions are explicitly open or supported by a decision record.
- Make numeric mappings and identity/approval blockers remain explicit.
- No scenario is patched or activated as part of this work package.

### S1-03 — Contract and schema verification
**Priority:** P0  
**Deliverables:** Task Envelope/Lifecycle review, schema conformance test, positive/negative examples.  
**Acceptance criteria:**
- JSON Schema Draft 2020-12 validation is run with a named validator.
- Valid and invalid fixtures cover required fields, enums, authorization, and mode boundaries.
- Contract documentation and machine schema agree.
- CI test result is linked from the sprint record.

### S1-04 — Identity, authorization, and threat model
**Priority:** P1  
**Deliverables:** identity/permission decision record, threat model, approval lifecycle specification.  
**Acceptance criteria:**
- Identity verification and revocation sources are distinguished from untrusted caller claims.
- Permissions are scoped to operation and resource.
- Human approvals are attributable, time-bounded, and revocable.
- Simulation/test/live distinctions are unambiguous.

### S1-05 — Integration and provider adapter contracts
**Priority:** P1  
**Deliverables:** provider-neutral adapter interface and Make mapping decision register.  
**Acceptance criteria:**
- Adapter contract includes schemas, capability requirements, supported modes, idempotency, timeout, cancellation, health, and error taxonomy.
- Model and tool providers are replaceable behind the interface.
- Numeric Make mappings are versioned before scenario changes.
- At least one read-only adapter is scoped for a later sprint; no live write adapter is introduced here.

### S1-06 — Persistence and SF-001 qualification plan
**Priority:** P1  
**Deliverables:** persistence decision record and backend qualification test plan.  
**Acceptance criteria:**
- Consistency, durability, retention, backup, restore, and recovery requirements are documented.
- Virtual storage is not conflated with durable storage.
- Backend selection remains open until evidence supports it.

### S1-07 — Test, release, and operator readiness
**Priority:** P1  
**Deliverables:** CI evidence, release checklist, contributor setup, initial runbooks.  
**Acceptance criteria:**
- GitHub Actions workflow has a recorded successful run or a specific blocker.
- Clean-checkout test instructions are documented.
- Release gates include tests, security review, authorization, rollback, and explicit approval.
- Known limitations and support ownership are recorded.

## Suggested execution cadence

| Date | Focus | Exit evidence |
|---|---|---|
| Dec 9 | Baseline audit and scope lock | Repository inventory and sprint plan |
| Dec 10 | Docs index and checklist | Committed navigation/checklist |
| Dec 11 | Architecture and decision register | Reviewed component map and open decisions |
| Dec 12 | Contracts and schema validation | Validator output and CI run |
| Dec 13 | Identity, approval, and threat model | Reviewed policy specifications |
| Dec 14 | Adapter and persistence contracts | Make/provider and SF-001 decision records |
| Dec 15 | Contributor, release, and operator docs | Setup and runbook review |
| Dec 16 | Sprint review and next-sprint backlog | Acceptance review, evidence links, Sprint 002 scope |

Dates are planning targets, not claims that work has occurred.

## Sprint completion criteria

- [ ] All P0 work packages accepted or explicitly blocked with evidence.
- [ ] Documentation index and checklist are committed and linked from the repository README.
- [ ] Architecture decision register records all unresolved decisions and owners/workstreams.
- [ ] Schema conformance and CI status are recorded.
- [ ] Identity/approval trust boundary is documented.
- [ ] Make scenario changes remain blocked until numeric mappings and trusted identity/approval sources are resolved.
- [ ] SF-001 persistence and TRINE compilation claims remain evidence-qualified.
- [ ] Sprint review records completed work, deferred work, risks, and Sprint 002 candidates.

## Risks and blockers

| Risk / blocker | Impact | Mitigation |
|---|---|---|
| Identity and membership sources are not verified | Live authorization cannot be trusted | Keep test-only; specify trusted issuer and revocation contract |
| Make numeric operation/mode/permission mappings are unresolved | Unsafe or incorrect task translation | Publish registries and test mappings before patching scenarios |
| SF-001 backend durability is unverified | Cannot promise persistence/recovery | Define qualification suite and select backend only after review |
| Hosted CI has not yet been evidenced | Reproducibility not proven | Run workflow and link result |
| GHC/Cabal unavailable in current environment | Haskell package remains uncompiled | Run in a supported toolchain environment and capture exact versions/output |

## Sprint review template

At close, record:
1. Accepted deliverables and their repository paths.
2. Test commands, environment, results, and run URLs.
3. Items not accepted and exact reasons.
4. Decisions made and decisions still open.
5. Risks requiring owner attention.
6. Proposed Sprint 002 objective and backlog.

## Related records

- [Documentation checklist](DOCUMENTATION-CHECKLIST.md)
- [Sprint 001 execution log](SPRINT-001-EXECUTION-LOG.md)
- [Architecture baseline](../architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md)
- [Safe execution policy](../governance/SAFE-EXECUTION-AND-MATURITY.md)
- [Make adapter mapping](../architecture/MAKE-TASK-ENVELOPE-ADAPTER-MAPPING.md)


## GitHub issue tracking

- [#4 — Verify Task Envelope schema conformance and hosted CI](https://github.com/setaintelteam/Agence-by-SETA/issues/4)
- [#5 — Complete Agence architecture decision register](https://github.com/setaintelteam/Agence-by-SETA/issues/5)
- [#6 — Specify identity, authorization, approval, and threat model](https://github.com/setaintelteam/Agence-by-SETA/issues/6)
- [#7 — Define provider adapter and SF-001 persistence qualification contracts](https://github.com/setaintelteam/Agence-by-SETA/issues/7)

Issues are open work items; their creation is not evidence that the work is complete.
