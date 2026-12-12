# Sprint 005 — Arithmetic Books and Research Automation

**Sprint ID:** SPRINT-005  
**Opened:** 2026-12-12 (America/New_York)  
**Posture:** documentation-first, local/test-only, no new spending  
**Status:** Planned; completion requires committed artifacts and observed test evidence.

## Goal

Extend Agence Book-OS into an interoperable arithmetic book system with typed PULL/PUSH/SYNC interfaces and bounded research simulation workloads. Establish the twelve-book research series, with longevity, cancer, peptide and quantum simulation as computational research domains.

## Workstreams

### S5-A — Book series and taxonomy (P0)
- [x] Define twelve AAR book IDs and scopes.
- [x] Define package requirements and evidence classifications.
- [x] Add twelve machine-readable manifests and dependency links.
- [x] Add manifest/catalogue/content-root validator and graph checks; hosted aggregate validation passed.
- [x] Add manifest/catalogue/content-root validator with duplicate, unknown-reference and cycle checks.
- [ ] Add canonical book index and broader catalogue tests.

### S5-B — Book interchange (P0)
- [x] Specify PULL/PUSH/SYNC/EXECUTE.
- [ ] Define JSON Schemas for requests, responses, pull queries, push intake and sync conflicts.
- [ ] Add fixtures and policy-denial tests.
- [x] Implement offline read-only local package resolver with path-containment checks; remote PULL/PUSH/SYNC remains open.

### S5-C — Workload scheduler (P0)
- [x] Specify bounded lifecycle and manifest fields.
- [ ] Define task, DAG, checkpoint, retry, cancellation and result schemas.
- [ ] Add test vectors for cycles, idempotency, limits and partial failures.
- [ ] Implement local deterministic scheduler without external services.

### S5-D — Quantum arithmetic (P1)
- [x] Define classical/quantum execution classes and provenance.
- [ ] Add resource-estimator requirements and small simulator fixtures.
- [ ] Compare selected results with conventional references.
- [ ] Keep hardware execution disabled unless separately verified and authorized.

### S5-E — Longevity and cancer models (P1)
- [x] Define research scope and evidence boundaries.
- [ ] Create model cards for senescence, repair, clonal evolution and healthspan.
- [ ] Record datasets, calibration, limitations and validation status.
- [ ] Add synthetic fixtures labelled synthetic.

### S5-F — Peptide and protein research (P1)
- [x] Define computational scope and evidence boundaries.
- [ ] Create sequence/structure/interaction schemas.
- [ ] Add public-data licensing and provenance requirements.
- [ ] Add synthetic fixtures; no dosing, synthesis or administration outputs.

### S5-G — Verification, privacy and governance (P0)
- [x] Define evidence states and privacy boundary.
- [ ] Define uncertainty/calibration report schema.
- [ ] Add threat cases for prompt injection, model poisoning, leakage and resource exhaustion.
- [ ] Add signed-package release and restore test plan.

### S5-I — Exact arithmetic reference engine (P0)
- [x] Implement bounded exact integer add/subtract/multiply/divide using BigInt and canonical decimal strings.
- [x] Define explicit division semantics, operand/result size ceilings and failure behavior.
- [x] Add balanced-ternary encode/decode reference vectors with large positive/negative round trips.
- [ ] Define exact 27-trit TAM range, fixed-point scale, overflow and serialization against the canonical TRINE specification.

### S5-I — Exact arithmetic reference engine (P0)
- [x] Implement bounded exact integer add/subtract/multiply/divide using BigInt and canonical decimal strings.
- [x] Define explicit division semantics, operand/result size ceilings and failure behavior.
- [ ] Extend reference vectors to balanced-ternary conversion and TRINE/TAM interoperability.

### S5-H — Integration and operations (P1)
- [ ] Link deliverables from docs index and completion checklist.
- [ ] Run offline validation from clean checkout.
- [ ] Observe hosted CI and record exact run identifiers/status.
- [ ] Carry unresolved work into Sprint 006.

## Execution sequence

1. Finish schemas before implementation.
2. Create valid, malformed, unauthorized, oversized and conflicting fixtures.
3. Implement offline validation and deterministic reference tests.
4. Build a local scheduler prototype with hard ceilings and no network execution.
5. Add research model cards and synthetic-only fixtures.
6. Run security and regression tests.
7. Record maturity evidence and unresolved risks.

## Guardrails

No new spending, paid endpoints, rented compute or subscriptions. No production deployment, public write automation, unbounded fan-out, hidden retries, autonomous quota increases or unsandboxed skills. No real patient data in fixtures. No treatment, dosing, synthesis or administration instructions. No unsupported claims of lifespan extension, cancer prevention, peptide efficacy or quantum hardware execution. External, paid, production or physical actions require explicit approval.

## Definition of done

- [ ] Twelve book manifests validate and dependencies resolve.
- [ ] Interchange schemas and fixtures validate.
- [ ] Workload schemas reject cycles and unbounded resource requests.
- [ ] Local scheduler passes retry, checkpoint, cancellation and idempotency tests.
- [x] Exact integer and balanced-ternary engine plus Book Runtime tests pass in hosted CI (127 Node tests; Book-OS aggregate workflow run 64).
- [ ] Quantum classification and resource-estimator tests pass.
- [ ] Longevity/cancer and peptide model cards distinguish hypothesis, simulation and empirical evidence.
- [ ] Security/privacy tests pass.
- [x] Hosted CI evidence is recorded for commit `94e8296237af42a46760f15310d0730bd8f9725a`; a separate clean-checkout outside GitHub Actions remains open.
- [ ] Documentation index, checklist and execution log are updated.

This plan is not a background job and does not run between conversations. Safe documentation/schema/test work may continue in sequence. External side effects require explicit authorization.
