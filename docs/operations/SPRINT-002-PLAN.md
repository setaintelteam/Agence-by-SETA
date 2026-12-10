# Sprint 002 — Core Engineering and Trust Foundations

**Sprint ID:** SPRINT-002  
**Preparation opened:** 2026-12-09  
**Execution window:** 2026-12-09 through 2026-12-16 (America/New_York)  
**Status:** Preparation underway; implementation evidence tracked per work item  
**Primary objective:** Move Agence from its initial documentation baseline toward a reproducible, testable core with explicit trust, adapter, and persistence contracts.

## Sprint goal

At sprint close, the repository should contain reviewable engineering contracts and reproducible verification evidence for the Task Envelope, identity/authorization boundaries, provider adapters, and SF-001 persistence qualification. No production execution is required or implied.

## Carryover from Sprint 001

The following Sprint 001 items remain open and are carried into this sprint where they directly block the goal:

- [#4 — Task Envelope schema conformance and hosted CI](https://github.com/setaintelteam/Agence-by-SETA/issues/4)
- [#5 — Architecture decision register](https://github.com/setaintelteam/Agence-by-SETA/issues/5)
- [#6 — Identity, authorization, approval, and threat model](https://github.com/setaintelteam/Agence-by-SETA/issues/6)
- [#7 — Provider adapter and SF-001 persistence qualification contracts](https://github.com/setaintelteam/Agence-by-SETA/issues/7)

Sprint 001 is not declared complete by opening Sprint 002. Carryover work must be reconciled at sprint review.

## Work packages

### S2-01 — Reproducible contract validation
**Priority:** P0  
**Deliverables:** standards-based JSON Schema validation, positive/negative fixtures, CI evidence, clean-checkout developer instructions.  
**Acceptance criteria:**
- JSON Schema Draft 2020-12 is validated with a named conforming validator.
- Positive and negative fixtures exercise required fields, enums, timestamp formats, authorization, and mode restrictions.
- The existing Node test suite passes from a clean checkout.
- A hosted GitHub Actions run is recorded with a link and commit SHA.
- The schema, prose specification, and fixtures are checked for drift.

### S2-02 — Architecture decision register
**Priority:** P0  
**Deliverables:** decision register covering runtime, deployment, identity issuer, event store, queue/retry, adapter registration, and signing/provenance.  
**Acceptance criteria:**
- Each decision has a status, context, alternatives, consequences, and evidence required.
- Unselected options remain explicitly undecided.
- Architecture diagrams show trust boundaries and failure paths.
- No service or platform is described as selected merely because it is familiar or available.

### S2-03 — Identity, authorization, and threat model
**Priority:** P0  
**Deliverables:** identity trust model, permission/capability contract, approval lifecycle, threat model.  
**Acceptance criteria:**
- Untrusted caller claims are distinguished from verified identity and approval evidence.
- Identity issuer, token validation, expiry, revocation, and membership status requirements are explicit.
- Permissions are scoped to operations and resources.
- Approval records are attributable, time-bounded, and revocable.
- Live execution remains blocked until trusted sources and policy enforcement are verified.

### S2-04 — Provider-neutral adapter contract
**Priority:** P1  
**Deliverables:** adapter interface, error taxonomy, conformance test plan, model-provider and tool-provider boundaries.  
**Acceptance criteria:**
- Adapters declare identifier/version, task types, capabilities, modes, schemas, idempotency, timeouts, cancellation, health, and errors.
- Provider-specific details remain behind adapters.
- Read-only and write-capable operations are separately classified.
- No write adapter is enabled by this sprint's documentation alone.

### S2-05 — SF-001 persistence qualification
**Priority:** P1  
**Deliverables:** persistence qualification plan covering integrity, consistency, durability, recovery, retention, backup, restore, concurrency, and audit history.  
**Acceptance criteria:**
- Virtual storage concepts are distinguished from an actual durable backend.
- Backend choice remains open until documented requirements and evidence support it.
- Tests define measurable pass/fail conditions.
- No durability claim is made before read/write/recovery evidence exists.

## Sprint guardrails

- No production workflow activation or external side effects.
- No new spending, paid-plan changes, rented VPS, or physical-GPU claims.
- Keep Make scenarios inactive.
- Do not infer identity or approval from caller-supplied booleans or assertions.
- No SF-001 durability claim without backend qualification.
- Preserve TRINE and TRIKA specifications; no license or toolchain decision is made without review.
- Use evidence-backed L0–L6 maturity reporting.

## Cadence

| Date | Focus | Exit evidence |
|---|---|---|
| Dec 9 | Kickoff and contract validation implementation | Ajv validator, schema tests, CI install step committed |
| Dec 10 | Run and diagnose hosted CI | Workflow result and fixes recorded |
| Dec 11–12 | Architecture and identity trust model review | Reviewed decisions and threat boundaries |
| Dec 13–14 | Adapter and persistence contract implementation | Interface fixtures and qualification matrix |
| Dec 15 | Documentation and CI evidence integration | Linked checks and clean-checkout instructions |
| Dec 16 | Sprint review | Accepted work, carryovers, risks, Sprint 003 proposal |
| Dec 16 | Sprint kickoff and contract validation | Baseline test run and validator selected |
| Dec 17–18 | Architecture and identity trust model | Reviewed decisions and threat boundaries |
| Dec 19–20 | Adapter and persistence contracts | Interface and qualification matrices |
| Dec 21–22 | Integration of documentation and CI evidence | Linked checks and clean-checkout instructions |
| Dec 23 | Sprint review | Accepted work, carryovers, risks, Sprint 003 proposal |

Dates are targets, not claims that work or tests have occurred.

## Definition of done

- [ ] P0 work packages accepted or explicitly blocked with evidence.
- [ ] Hosted CI evidence and clean-checkout instructions recorded.
- [ ] Architecture decisions are documented without invented selections.
- [ ] Identity and approval trust boundaries are explicit.
- [ ] Adapter contract and error taxonomy are reviewable.
- [ ] SF-001 qualification tests have objective pass/fail criteria.
- [ ] Documentation checklist and execution log are updated.
- [ ] Sprint review identifies accepted, deferred, and blocked work.

## Risks

| Risk | Consequence | Response |
|---|---|---|
| No verified identity source | No trustworthy live authorization | Keep live execution blocked |
| Schema/toolchain validation unavailable | Contract correctness not established | Record tool and environment blocker |
| Make mapping codes unresolved | Unsafe task translation | Keep scenarios inactive |
| No qualified persistence backend | No durability guarantee | Keep backend choice open |
| Existing Sprint 001 issues remain open | Scope dilution | Carry over explicitly and prioritize P0 blockers |

## Sprint review record

At close, record commit SHAs, CI run URLs, test commands, observed outcomes, limitations, accepted issues, carryovers, and Sprint 003 recommendation.

## Related documents

- [Documentation checklist](DOCUMENTATION-CHECKLIST.md)
- [Sprint 001 plan](SPRINT-001-PLAN.md)
- [Sprint 001 execution log](SPRINT-001-EXECUTION-LOG.md)
- [Architecture decision register](../architecture/DECISION-REGISTER-001.md)
- [Identity and authorization trust model](../governance/IDENTITY-AUTHORIZATION-TRUST-MODEL-001.md)
- [Provider adapter contract](../architecture/PROVIDER-ADAPTER-CONTRACT-001.md)
- [SF-001 persistence qualification plan](../../specs/sf-001/SF-001-PERSISTENCE-QUALIFICATION-PLAN.md)
- [SF-001 qualification harness](../../specs/sf-001/SF-001-QUALIFICATION-HARNESS-001.md)


## GitHub tracking issues

- [#10 — Standards-based Task Envelope validation and hosted CI](https://github.com/setaintelteam/Agence-by-SETA/issues/10)
- [#11 — Identity and authorization trust-model review](https://github.com/setaintelteam/Agence-by-SETA/issues/11)
- [#12 — Provider adapter conformance fixtures and read-only adapter scope](https://github.com/setaintelteam/Agence-by-SETA/issues/12)
- [#13 — SF-001 persistence qualification harness](https://github.com/setaintelteam/Agence-by-SETA/issues/13)

Sprint 001 carryovers remain separately tracked in issues #4–#7. Sprint 002 does not close them automatically.
