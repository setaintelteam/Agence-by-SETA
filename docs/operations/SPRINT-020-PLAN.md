# Sprint 020 — Funding and Partner Intelligence

**Status:** Active implementation sprint; draft only.  
**Branch:** `sprint-020/funding-partner-intelligence`  
**Planning ceiling:** 40 focused engineering hours; no elapsed hours are claimed.  
**Execution posture:** documentation-first, offline validation, no new spending, no outreach or grant submission.

## Objective

Turn the funding opportunity register into a safer, evidence-oriented funding intelligence foundation by adding organization-level partner records, permission provenance, and reproducible validation. Repair the existing funding-register test source defect before expanding it.

## Workstreams

1. **Baseline repair:** fix malformed escaped newlines in the funding opportunity test file; add regression coverage for expired-deadline GO rejection.
2. **Partner directory contract:** versioned JSON Schema 2020-12, organization-only fields, unique IDs, relationship state, contact-permission state, and evidence provenance.
3. **Permission invariants:** require written-permission evidence for AUTHORIZED contact; prevent ACTIVE relationships without authorization; prevent outreach states after DECLINED/WITHDRAWN.
4. **Validation integration:** focused validator, CLI, tests, package script, and aggregate CI through existing validation workflows.
5. **Documentation:** architecture contract, execution log, index and completion checklist.
6. **Next wave:** concept-note schema and official notice snapshot/change history only after the directory and current CI are verified.

## Acceptance criteria

- Funding opportunity tests parse as valid JavaScript and include an explicit expired-deadline denial case.
- Partner records contain organization-level information only; no personal email, phone, home address, or private contact fields.
- Every partner has provenance and a next action.
- AUTHORIZED requires written-permission evidence; ACTIVE requires AUTHORIZED.
- DECLINED/WITHDRAWN cannot coexist with active outreach states.
- Duplicate partner IDs and malformed URLs are rejected.
- Focused and aggregate CI pass on the exact final commit before any L4 claim.
- No live outreach, grant submission, applicant eligibility assertion, or external partner commitment is made.

## Explicit non-goals

No solicitation eligibility research, applications, external outreach, partner introductions, personal contact collection, paid services, production integrations, or grant revenue assumptions.
