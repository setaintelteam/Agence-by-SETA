# SCI-001 — Foundation Implementation Plan

**Status:** Approved for documentation and test-only planning  
**Baseline:** 2026-12-14  
**Repository:** `setaintelteam/Agence-by-SETA`  
**Working branch:** `sci-001-independent-foundation`  
**Constraints:** Preserve existing infrastructure; no new spending; no production activation; documentation-first; simulation/test-only.

## 1. Decisions

| Decision | Selected value |
|---|---|
| Institution | Independent private institution (proposed; legal formation not implied) |
| First priority | Institutional foundation |
| Scope | Earth, digital reality, and beyond Earth |
| Technical home | Existing Agence-by-SETA repository |
| Operating mode | Offline, synthetic, simulation, and test |
| Spending | No new spending or paid-plan changes |
| Change control | Separate branch and review; do not modify main directly |

## 2. Delivery strategy

Build the institution's rules and evidence contracts before implementing services. Reuse Agence's existing task envelope, identity/authorization model, safe-execution gates, provenance standards, test conventions, and documentation index. Do not duplicate the BEON civilization-recovery work; define the SCI relationship to it.

## 3. Work packages

### WP-001 — Charter and institutional identity
- Founding charter and mission scope.
- Independent governance and oversight.
- Divine Stewardship Doctrine as ethical inspiration, not authority.
- Public/discreet operating principles and lawful boundaries.
- Institutional maturity and legal-formation caveats.

**Acceptance:** charter reviewed; roles and limits explicit; no governmental powers or unverified capabilities claimed.

### WP-002 — Intelligence methods and evidence standard
- Source authorization and provenance.
- Fact/inference/hypothesis/forecast separation.
- Confidence vs probability.
- Alternative hypotheses and disconfirming evidence.
- Correction and forecast evaluation process.

**Acceptance:** assessment record schema and synthetic fixture validate; invalid and unauthorized source types are rejected.

### WP-003 — Reference architecture
- Intake, rights registry, validation, analytic workbench, forecast registry, simulation workbench, review gate, publication, audit.
- Agence, SREEK Forces, SREEK Forces SCI, ATLAS, and SETA Health & Longevity boundaries.
- No-side-effect default.

**Acceptance:** component contracts and data/control-plane separation documented; all live integrations explicitly out of scope.

### WP-004 — Test-only contract package
- Versioned JSON Schema for an SCI assessment record.
- Synthetic example containing no real person, organization allegation, or sensitive data.
- Automated positive and negative schema tests.
- Reproducible local test command using existing Node test tooling.

**Acceptance:** tests pass in CI/local environment; test output and commit are recorded; no production service is implied.

### WP-005 — Integration and review readiness
- Map SCI task types to existing SETA Task Envelope only after contract review.
- Prepare threat model, privacy impact checklist, and source-rights checklist.
- Establish independent reviewer requirements.
- Draft transparency and correction-report templates.

**Acceptance:** review checklist complete; no live collection or external action authorized by completion of this package.

## 4. Proposed milestone sequence

| Milestone | Deliverables | Exit criteria |
|---|---|---|
| M0 — Baseline audit | Repo inventory, existing standards map, branch | Existing systems preserved; branch based on main |
| M1 — Institution | Charter, governance, mission and scope | L1 documentation complete |
| M2 — Methods | Evidence and assessment standard | Reviewable evidence and uncertainty rules |
| M3 — Architecture | Component/data flow and partner boundaries | L2 design review |
| M4 — Contracts | JSON Schema, synthetic fixture, automated tests | Positive/negative tests pass |
| M5 — Foundation review | Traceability, risk/rights checklist, execution log | Independent review requested; unresolved items listed |

Milestones are deliverable-based, not promises of elapsed-time completion. No milestone implies operational readiness.

## 5. Initial repository layout

```text
docs/
  intelligence/
    SCI-001-FOUNDING-CHARTER.md
    SCI-001-INTELLIGENCE-EVIDENCE-STANDARD.md
  governance/
    SCI-001-INDEPENDENCE-OVERSIGHT-AND-AUTHORIZATION.md
  architecture/
    SCI-001-REFERENCE-ARCHITECTURE.md
  operations/
    SCI-001-FOUNDATION-IMPLEMENTATION-PLAN.md
schemas/
  sci-assessment/
    1.0.0.schema.json
examples/
  sci/
    assessment-synthetic-1.0.0.json
tests/
  sci-assessment-contract.test.mjs
```

## 6. Validation and execution policy

- Run the SCI contract tests with `node --test tests/sci-assessment-contract.test.mjs`.
- Run the repository's existing test suite only in an available local/CI environment; do not claim it passed without output.
- Do not add paid dependencies or services.
- Do not activate workflows, external adapters, monitoring, or production data feeds.
- Use synthetic fixtures only.
- Record environment, command, commit, expected result, observed result, and limitations.

## 7. Risks and open decisions

1. **Legal identity:** jurisdiction, entity form, tax status, insurance, and fiduciary structure require qualified legal/accounting review.
2. **Oversight appointments:** independence criteria and actual reviewers remain unassigned.
3. **Data rights:** source-by-source rights and retention rules must be established before ingestion.
4. **Domain expertise:** qualified reviewers are required for public health, biology, cybersecurity, infrastructure, environment, and space.
5. **Forecast calibration:** probability scoring and evaluation periods need a transparent method and sufficient historical records.
6. **Simulation validity:** model outputs are not real-world equivalence; calibration and external validation are mandatory.
7. **Sensitive information:** a public repository cannot hold confidential source identities or personal data.
8. **Institutional conflicts:** SETA partner relationships require disclosure and independent review.

## 8. Definition of foundation complete

Foundation is complete only when the charter, governance, methods, architecture, assessment schema, synthetic fixture, automated tests, review checklist, and execution record are present and reviewed. This means L1/L2 foundation evidence only; it does not mean SCI is staffed, legally formed, connected to live data, operational, or capable of preventing crises.
