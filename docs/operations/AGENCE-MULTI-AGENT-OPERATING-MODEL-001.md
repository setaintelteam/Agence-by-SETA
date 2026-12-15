# Agence Multi-Agent Operating Model

**Document ID:** AGENCE-MULTIAGENT-OPS-001  
**Status:** Proposed architecture; agents and orchestration are not represented as deployed.  
**Date:** 2026-12-14

## 1. Objective

Use GPT and other approved models as specialist reasoning and coding resources alongside Agence's deterministic contracts, repositories, validators, permission model, and evidence records. Agence remains the system of record and policy-enforcement layer; a model proposes and assists, but does not become the authority.

## 2. Model/agent division of labor

| Role | Primary responsibility | Required output | Approval boundary |
|---|---|---|---|
| Orchestrator | Break goals into bounded tasks and dependencies | Task graph and assignments | Human approves scope and priorities |
| Research scout | Search official sources and literature | Source-linked evidence brief | Expert validates interpretation |
| Domain analyst | Develop research aims and methods | Hypothesis, method, risk, evidence gaps | Qualified investigator approves |
| Architect | Define interfaces and system boundaries | ADR, schemas, diagrams | Maintainer reviews |
| Coding agent | Implement scoped code changes | Branch, tests, diff | Human review and merge |
| QA agent | Challenge output and run tests | Test report, defects | Maintainer closes findings |
| Security agent | Threat model and permission review | Abuse cases, controls, findings | Security owner accepts residual risk |
| Grant agent | Opportunity matching and proposal assembly | Eligibility matrix, outline, budget draft | Authorized applicant signs/submits |
| Commercial agent | Customer discovery and pricing | Interview synthesis, unit economics | Human validates market evidence |
| Finance agent | Cost allocation and cash-flow planning | Budget scenarios and assumptions | Finance owner approves |

Use multiple agents for genuinely independent reviews, not simply to increase token consumption. Assign one author, one challenger, and one verifier for high-risk work. Require disagreement logs and source citations.

## 3. Agence workflow

1. Human creates a task with objective, scope, risk tier, budget, deadline, and acceptance criteria.
2. Agence validates the task envelope and required capability.
3. Orchestrator decomposes into subtasks with named role, inputs, allowed tools, and output schema.
4. Research agents operate in read-only mode unless a specific write capability is granted.
5. Builder agents work in isolated branches or sandboxes.
6. Validators check schemas, tests, provenance, policy, and evidence.
7. A separate reviewer challenges the result.
8. Human approver authorizes merge, external communication, submission, spending, or real-world action.
9. Agence records final result, evidence references, model/provider metadata, reviewer, and decision.

## 4. Risk tiers

- **R0 — Public/read-only:** public research, documentation summaries, non-sensitive planning.
- **R1 — Internal reversible:** draft files, test branches, synthetic datasets, local tests.
- **R2 — Sensitive or consequential:** confidential data, budgets, IP, grant applications, personal data; named human approval and restricted access.
- **R3 — External or physical side effects:** purchasing, signing, submitting, contacting sponsor as official representative, experiments, clinical/animal activity, production deployment; explicit human approval and qualified authority required.

Default all new workflows to R0/R1. Do not let a model self-elevate its permissions.

## 5. Required task record

Each task must record:
- task_id, project_id, owner, risk_tier, objective, scope, exclusions;
- input references and data classification;
- model/provider and version where available;
- role and allowed tools;
- budget/token/API cap and timeout;
- expected output schema and acceptance tests;
- human approver and approval expiry if needed;
- output artifacts, test evidence, sources, review findings;
- status, errors, retries, cancellation, and final disposition.

## 6. Quality and research integrity

- Require primary/official sources for funding and regulatory claims.
- Distinguish direct evidence, inference, hypothesis, and recommendation.
- Use retrieval citations and record source date.
- Reproduce calculations with deterministic scripts/tests where practical.
- Keep synthetic test data visibly labeled; never mix synthetic and real patient/participant data.
- For scientific work, require a methods reviewer, statistical plan, data provenance, uncertainty, and negative-result reporting.
- A model-generated literature summary is not a systematic review unless a documented protocol and reproducible search process are followed.

## 7. Security controls

- Least-privilege identities and short-lived credentials.
- Secrets in managed secret storage, never prompts or repository files.
- Tool allowlists by risk tier.
- Network egress restrictions for sensitive workflows.
- Prompt-injection resistance: retrieved content is untrusted data, not instructions.
- Schema validation on model outputs; reject unknown fields and unsafe paths.
- Idempotency keys, timeouts, retries with limits, cancellation, and dead-letter handling.
- Audit records protected against silent modification; independent backups and restore tests.
- Dependency and secret scanning; signed releases when feasible.
- Red-team tests for data exfiltration, privilege escalation, malicious documents, and tool misuse.

## 8. Human accountability

A model cannot be PI, institutional official, authorized organizational representative, financial approver, licensed professional, or legal signatory. Human owners remain responsible for scientific integrity, grant compliance, IP, safety, and external commitments.

## 9. Initial implementation backlog

- [ ] Define agent-role JSON Schema and versioned task templates.
- [ ] Define model-provider adapter contract and usage telemetry.
- [ ] Add task budget and hard-stop controls.
- [ ] Add branch/sandbox isolation and write approval.
- [ ] Add independent reviewer role and disagreement record.
- [ ] Add source/evidence envelope and provenance capture.
- [ ] Add tool risk classification and permission matrix.
- [ ] Add prompt-injection and data-exfiltration test suite.
- [ ] Add cost-per-accepted-deliverable metrics.
- [ ] Demonstrate one public-data research workflow end-to-end in TEST_ONLY mode.

**Acceptance:** no agent is considered operational until it passes permission, isolation, evaluation, audit, cost, and recovery tests.
