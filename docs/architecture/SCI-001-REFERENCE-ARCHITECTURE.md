# SCI-001 — Reference Architecture

**Status:** Proposed architecture — L2 target after review  
**Implementation location:** Agence by SETA  
**Initial execution mode:** Offline simulation and test only

## 1. Architecture objective

Provide a modular, evidence-first workflow for turning authorized information into reviewable intelligence assessments, forecasts, research questions, and preparedness recommendations. SCI is an analytical and advisory system; it is not an autonomous command system.

## 2. Logical architecture

1. **Intake Gateway:** accepts public-source references, licensed/consented datasets, partner submissions, and synthetic test records.
2. **Source & Rights Registry:** records provenance, source type, authorization basis, terms, sensitivity, and retention.
3. **Normalization & Validation:** validates timestamps, identifiers, schema versions, source metadata, and bounded payloads.
4. **Evidence Store Interface:** references immutable or versioned evidence records; stores no secrets in repository fixtures.
5. **Analytic Workbench:** supports trend analysis, change detection, anomaly triage, competing hypotheses, and uncertainty recording.
6. **Forecast Registry:** stores time-bounded predictions, probability ranges, confidence, assumptions, and resolution criteria.
7. **Scenario & Simulation Workbench:** executes synthetic or validated models with versioned assumptions, input data, calibration, and limitations.
8. **Assessment Composer:** generates structured drafts with traceable evidence and explicit analyst review.
9. **Review & Authorization Gate:** routes sensitive, high-impact, or external-action requests to qualified human reviewers.
10. **Publication & Partner Interface:** releases approved public assessments or shares restricted partner deliverables within agreed rights.
11. **Audit & Evaluation:** records access, decisions, corrections, forecast outcomes, model performance, and incident history.

## 3. Three-environment domain model

| Environment | Initial domains | Guardrail |
|---|---|---|
| Earth | Public health, environment, infrastructure, resources, economics, science, technology, community resilience | No unauthorized personal surveillance; no operational emergency command |
| Digital reality | AI reliability, software supply chain, authorized system security, digital infrastructure, synthetic worlds | Defensive and authorized testing only; no intrusion or exploitation of third-party systems |
| Beyond Earth | Public space-weather data, orbital/planetary hazard research, mission safety, environmental modeling | Research and advisory only; no control of spacecraft or mission systems |

Domain breadth does not imply equal maturity. Each domain requires its own validated sources, subject-matter review, model evaluation, and authorization.

## 4. Data and control planes

**Control plane:** identity, roles, policy versions, source permissions, schema registry, model registry, review routing, retention rules, and release configuration.

**Data plane:** source metadata, evidence references, analytic features, forecast records, simulation inputs/outputs, assessments, and audit events.

The control plane must be default-deny. Agents and models receive only task-scoped, least-privilege access. A source record cannot grant its own access rights. Sensitive records must be segregated from public repository fixtures.

## 5. Core record lifecycle

**Intake → Rights check → Validate → Analyze → Corroborate → Assess → Human review → Publish/share → Evaluate → Correct/archive**

A record that fails source-rights or integrity checks is quarantined from analytic use. An anomaly is a triage signal, not proof of deception, hostile intent, or concealed coordination.

## 6. Assessment model

Each assessment should contain:
- unique identifier, version, owner, created/updated timestamps;
- question, intended audience, and decision context;
- environment/domain and time horizon;
- source list with provenance and authorization basis;
- key judgments and linked evidence;
- confidence rating and probability estimate as separate fields;
- alternative hypotheses and disconfirming evidence;
- known gaps, assumptions, and limitations;
- risk/severity rationale and potential impacts;
- review status, reviewer, publication status, and correction history.

## 7. Agence integration

Agence may provide bounded workflows for:
- source metadata validation;
- document extraction and summarization with citations;
- entity and event normalization from authorized records;
- competing-hypothesis generation;
- forecasting record preparation;
- simulation job orchestration in isolated test environments;
- report drafting and consistency checks;
- audit-event creation and review routing.

Agents must not autonomously collect restricted data, contact targets, impersonate people, execute cyber actions, publish high-impact warnings, or initiate real-world interventions. Tool calls that create external side effects remain disabled in the SCI foundation phase.

## 8. Partner boundaries

- **SREEK Forces:** receives approved preparedness recommendations; retains its own command and lawful operational authority.
- **SREEK Forces SCI:** reviews scientific questions and research methods; regulated research requires independent approvals.
- **ATLAS:** may host simulation and digital-twin research interfaces; simulations remain labeled as models.
- **SETA Health & Longevity:** may support evidence-based research; clinical decisions and regulated studies remain with qualified institutions.
- **Agence:** provides software infrastructure; it does not confer institutional authority.

## 9. Security and reliability

Minimum controls include least privilege, strong authentication when implemented, versioned policies, encryption in transit and at rest where applicable, tamper-evident audit records, backup/recovery testing, data minimization, rate/resource limits, dependency review, and incident response.

## 10. Non-goals for this phase

No production collection service, covert collection capability, classified-data access, identity provider selection, autonomous agent deployment, live monitoring, real-world response, sensitive-data ingestion, or paid infrastructure activation is included. Architecture maturity must not be described as operational capability.
