# Sprint 038 — ATLAS Project Service Integration

**Branch:** `sprint-038/atlas-project-service-integration`  
**Parent:** Sprint 037 — Agence Operator Workbench & Audit Pagination  
**Mission:** Connect the ATLAS workspace to a bounded, read-only project API and deliver a searchable project catalogue inside Agence.

## Work packages

1. ATLAS project domain model with strict IDs, allowlisted metadata and bounded collections.
2. Read-only Console API routes for list/filter and detail lookup.
3. Same-origin browser API client and runtime response contracts.
4. Loopback gateway allowlist and query validation for ATLAS routes.
5. ATLAS UI with project search, status filtering and metadata inspection.
6. Synthetic fixture and versioned project record schema.
7. Domain, API, client and gateway regression tests.
8. Architecture, operations and documentation index.
9. Exact-head CI qualification and known-limitations record.

## Acceptance criteria

- [ ] API lists and filters projects with bounded result count.
- [ ] API returns one project by validated identifier and stable 404 for missing IDs.
- [ ] Unsupported query keys and malformed values fail with stable 400 errors.
- [ ] Browser client only makes same-origin GET requests to allowlisted ATLAS endpoints.
- [ ] Gateway exposes only list and validated detail routes; no project writes.
- [ ] UI provides searchable list and metadata inspection with safe text rendering.
- [ ] Demo data is explicitly synthetic; API mode never silently falls back.
- [ ] Project records disclose ephemeral storage and `durable: false`.
- [ ] Automated tests cover valid, invalid, boundary and unsupported-method cases.
- [ ] Exact-head CI passes focused web tests and complete repository tests.

**Qualification evidence:** implementation commit `1141be1` passed the Node.js 20/22 workflow matrix, including 220/220 full-suite tests on each runtime. Later commits changed documentation and workflow path filters only; the runtime source and tests are verified by the recorded matrix run. The last regression-test addition will trigger another source/test qualification.

## Maturity and constraints

The registry is in-memory and loses records on restart. It is not SF-001 or production persistence. No authentication, tenant isolation, remote exposure, repository clone, build, deployment, agent execution, dispatch or paid infrastructure is introduced. $0 new spend; synthetic/local data only. No merge, release, tag or deployment without owner approval.
