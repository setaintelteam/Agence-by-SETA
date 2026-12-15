# SETA Research and Development Mission Portfolio 001

**Status:** L2 portfolio plan; individual missions require separate task manifests and reviews.  
**Revision:** 0.1.0-draft  
**Mode:** documentation, local simulation and TEST_ONLY by default.  
**Budget posture:** no new spending is implied or authorized.  
**Purpose:** organize platform R&D and applied scientific research as traceable missions with measurable questions, deliverables, verification and safety gates.

## 1. Mission principles

Every R&D mission must:
- start with a question, hypothesis or engineering objective that can be evaluated;
- identify its dependencies, owner, reviewer, scope and non-goals;
- use versioned code, dataset, model and runtime references;
- set resource, time, task-count and cost ceilings before scheduling;
- define acceptance and stop criteria before execution;
- distinguish simulation, prediction, computation, experiment and real-world evidence;
- retain negative, failed, null and inconclusive results;
- use independent verification for high-impact claims;
- never let an LLM approve its own work or change the mission's authority;
- produce a reproducible evidence package before declaring completion.

## 2. Mission lifecycle

```text
IDEA
  -> research question / engineering objective
  -> scope + risk + evidence plan
  -> data / license / privacy review
  -> design review + resource estimate
  -> TEST_ONLY simulation or local prototype
  -> validation against baseline
  -> independent review
  -> accepted / inconclusive / rejected / blocked
  -> archived methods, outputs and lessons
```

A mission that fails an acceptance criterion is not necessarily wasted: it can produce a valuable negative result if the inputs and method are preserved.

## 3. Platform-enabling missions (priority order)

### M-001 — TRINE formal language and arithmetic semantics
**Question:** Can the proposed balanced-ternary arithmetic model be specified precisely enough for independent implementations to agree?

**Work:**
- complete normative grammar and lexical conventions;
- specify K3 tables, evaluation behavior and unknown propagation;
- formalize 27-trit TAM word encoding, range and overflow;
- specify integer, rational, fixed-point and dimensional types;
- settle `fix<18,9>` range, scale, rounding, parsing and serialization;
- add reference vectors, negative cases and conversion boundaries;
- compile and execute the existing Haskell tests in a reproducible GHC/Cabal environment.

**Deliverables:** TRINE-002 language specification, arithmetic semantics table, canonical test vectors, Haskell CI evidence and conformance report.

**Success:** two independently written reference implementations produce the same results across published vectors; malformed/overflow inputs are rejected as specified.

**Stop conditions:** unresolved numeric semantics, unreviewed change to word range, or mismatch between normative spec and reference implementation.

### M-002 — TRIKA type, effect and isolation model
**Question:** Can Totality, Purity and Isolation be converted into rules that a compiler and runtime can test?

**Work:**
- define grammar, module system and ownership/lifetime rules;
- define effect vocabulary for read/write/network/clock/random/model/compute/storage/privileged actions;
- formalize `@pub`, `@int`, `@sec` and their access rules;
- bind effects to typed capabilities and tenant/resource scope;
- design static checking plus runtime enforcement;
- create counterexamples proving that annotations alone do not authorize access.

**Deliverables:** TRIKA-002 semantics, type/effect rule set, capability IR mapping and positive/negative conformance suite.

**Success:** forbidden effects fail static checks and are also denied at the host boundary; all tests demonstrate fail-closed behavior.

**Stop conditions:** any policy that relies only on comments, naming, UI hiding or caller-supplied labels.

### M-003 — Shared IR and conformance toolchain
**Question:** Can TRINE and TRIKA use one versioned representation that preserves numeric semantics, effects and provenance?

**Work:** define typed IR schema, source maps, operation allowlist, canonical serialization, deterministic evaluator and compiler-pass invariants.

**Deliverables:** IR contract, parser/checker prototype, conformance runner, differential test corpus and diagnostic format.

**Success:** the same valid program can be parsed, checked, replayed and compared without losing types, effects or source provenance.

### M-004 — LLM language-model integration
**Question:** Can an LLM propose useful TRINE/TRIKA programs and task graphs without becoming a trusted execution authority?

**Work:**
- begin with a local mock model adapter and synthetic examples;
- define structured generation request/result envelopes;
- curate training/evaluation examples with provenance and rights review;
- evaluate arithmetic, type correctness, diagnostics, bounded planning and refusal of forbidden effects;
- test prompt injection through manuals, code comments, model cards and datasets;
- require parsing, type/effect checking, deterministic verification and authorization before any execution;
- evaluate model revision drift and fallback behavior.

**Deliverables:** model gateway contract, synthetic evaluation set, evaluation harness, prompt/tool policy, model card and safety report.

**Success:** model proposals are normalized, reproducible and independently checked; no unauthorized tool action is accepted.

**Non-goals:** no consumer chat scraping, no assumption of free API access, no training on private data without authority, and no automatic production tool use.

### M-005 — Arithmetic reference engine and accelerator comparison
**Question:** Which computations benefit from exact arithmetic and which can use accelerated numerical kernels within a declared tolerance?

**Work:** extend reference vectors, differential testing, benchmark design, unit-aware types, deterministic replay, fixed-point and rational operations; compare CPU and any later GPU backend without conflating exactness and speed.

**Deliverables:** benchmark workload suite, numeric profile, precision matrix, correctness report and reproducibility record.

**Success:** each backend reports its numeric domain, precision, tolerance, runtime and resource use; discrepancies are detected and retained.

### M-006 — SETA-VH virtual scheduler simulator
**Question:** Can virtual resource requests be safely admitted, queued, reserved, released and reconciled under concurrency and failure?

**Work:** explicit virtual versus provider-backed values; pool capacities; tenant quotas; fair share; priority; reservation expiry; idempotency; concurrency control; retry reconciliation; cancellation and checkpoint semantics.

**Deliverables:** scheduler specification, synthetic workload fixtures, lifecycle tests, capacity reconciliation and failure-injection report.

**Success:** no over-allocation beyond policy, duplicate requests reconcile safely, release happens once, isolation is enforced and all resources are clearly labelled virtual.

**Non-goals:** no physical GPU or cloud service claim until a provider-specific adapter is separately qualified.

### M-007 — ATLAS workload and research coordination
**Question:** Can ATLAS organize research questions, datasets, task graphs, resources, runs and evidence without creating a conflicting authority?

**Work:** define project/workload/run/artifact contracts; connect to Agence planning; use SF-001 for accepted persistent records after qualification; use Book-OS/SETA VERA for source/evidence provenance; surface resource plans and statuses in Console.

**Deliverables:** ATLAS conceptual data model, integration contracts, dependency graph, synthetic project fixture and end-to-end trace.

**Success:** a synthetic research mission can be traced from question to validated output and archived evidence while identity, approval and task lifecycle remain owned by their authoritative services.

### M-008 — SF-001 persistence and ledger qualification
**Question:** Can a selected backend meet the durability, integrity, idempotency and isolation requirements for accepted task, compute and audit records?

**Work:** compare candidate backends; specify transactions and event identity; test write/read, concurrency, restore, corruption detection, tenant isolation, retention and deletion; reconcile virtual resource accounting against ledger events.

**Deliverables:** backend ADR, reproducible qualification suite, recovery report, threat review and operational ownership plan.

**Success:** a named backend earns the qualification level supported by evidence; otherwise it remains unqualified and the application must say so.

### M-009 — Console operational and security UX
**Question:** Can authorized operators distinguish pending, simulated, verified, blocked and live states and safely review consequential actions?

**Work:** read-only dashboards first; scoped approvals; audit browsing; workload/run status; resource usage; incident status; warnings for simulated versus actual capacity; accessibility and tablet layout.

**Deliverables:** role/permission map, user journeys, API contract, threat review and tested read-only prototype.

**Success:** no privileged operation is authorized solely by client state; users can see the evidence and limitations behind status labels.

## 4. Applied scientific mission portfolio

Applied scientific missions depend on M-001 through M-008. They should not outrun the data, computation and validation capabilities that support them.

### M-101 — Vitalistics and living-systems models
**Question:** Which measurable system properties distinguish living, non-living, dormant and degrading systems under a clearly defined operational model?

**Work:** literature review, state/energy/matter exchange models, feedback/control, homeostasis, adaptation, reproduction/continuity and uncertainty. Compare biological, ecological and computational analogies without assuming they are equivalent.

**Deliverables:** model definitions, glossary, cited evidence map, synthetic datasets and explicit counterexamples.

**Success:** concepts can be explained and tested against empirical examples; unresolved boundary cases are retained.

### M-102 — Cancer and cellular-system simulation
**Question:** How well can bounded computational models reproduce specific, published features of tumor growth, heterogeneity, resistance or cell-state transitions?

**Work:** literature and public-data review; provenance and license checks; establish baseline models; parameter sensitivity; held-out evaluation; model comparison; uncertainty and external-validation assessment.

**Deliverables:** workload manifest, evidence registry entries, simulation code, reproducibility record and limitations report.

**Success:** a model meets a pre-registered computational criterion on a defined dataset. This is not a cure, clinical prediction or treatment recommendation.

### M-103 — Peptide and protein intelligence
**Question:** Can public, appropriately licensed data and validated computational tools prioritize candidate hypotheses for further qualified scientific study?

**Work:** sequence/structure metadata intake, descriptor calculation, versioned model evaluation, data leakage checks, uncertainty, baseline comparison and independent review.

**Deliverables:** candidate ranking methodology, source/licensing record, evaluation suite and uncertainty report.

**Success:** prioritization performance is measured against a defined held-out benchmark and clearly labelled as computational prediction.

**Boundaries:** no human/animal administration, dose recommendations, synthesis protocol, clinical claims or unsupervised wet-lab work. Any experimental work requires qualified laboratories, applicable biosafety and ethics review, regulatory compliance and separately approved protocols.

### M-104 — Longevity and ageing mechanisms
**Question:** What does published evidence support about specific mechanisms associated with ageing, healthspan, cellular senescence, DNA repair, metabolism and resilience?

**Work:** mechanism-level literature synthesis, cohort/data review, causal versus associative distinctions, model calibration, sensitivity and replication.

**Deliverables:** evidence map, model assumptions, reproducible simulation tasks and negative-result archive.

**Success:** each claim states evidence class and limitations. Extreme lifespan targets remain aspirational hypotheses, not established achievable outcomes.

### M-105 — Animal and ecological longevity
**Question:** What comparative biology and longitudinal evidence can explain variation in lifespan and resilience across species and environments?

**Work:** public datasets and literature; species and cohort context; environmental confounders; life-history variables; survival analysis and uncertainty.

**Deliverables:** harmonized dataset definitions, analysis scripts, model validation and species-specific caveats.

**Success:** findings are reproducible and do not translate animal findings into human treatment claims.

### M-106 — Arithmetic and scientific reliability
**Question:** Can the same numerical result be reproduced across reference implementations, runtime versions and qualified compute backends?

**Work:** exact arithmetic tests, floating-point tolerance tests, dimensional analysis, numerical stability, seeds, deterministic replay and independent verification.

**Deliverables:** arithmetic verification suite, benchmark collection, backend comparison report and verifier references.

**Success:** numerical behavior and uncertainty are explicit; discrepancies trigger investigation rather than silent acceptance.

## 5. Mission admission scorecard

Before a mission is admitted, record:

| Field | Required content |
|---|---|
| Mission ID and owner | Stable ID, responsible workstream and accountable owner |
| Question / hypothesis | One answerable research or engineering question |
| Evidence class | Specification, synthetic, observational, experimental, clinical or operational |
| Prior art | Related docs, literature, code, datasets and previous negative results |
| Scope / non-goals | What is and is not being investigated |
| Dependencies | Required contracts, services, tools and prior missions |
| Data / rights | Source, license, privacy classification, allowed use and retention |
| Method | Model, algorithm, design, comparison and validation plan |
| Reproducibility | Code commit, version pins, seed, parameters, units and artifact digest |
| Resources | CPU/RAM/GPU/storage, runtime, concurrency, task count and cost ceiling |
| Safety / ethics | Risk review, human/animal/biological boundaries and review authority |
| Acceptance | Predefined metrics, threshold, independent reviewer and stop condition |
| Outcome | Accepted, inconclusive, rejected, blocked or superseded; no deletion of negative evidence |

## 6. Shared mission controls

- No mission can expand its own quota, task fan-out, budget, data access or permission scope.
- Each workload has a maximum wall time, task count, depth, retries, memory, output size and spend.
- Data are not sent to a model or third-party provider without the required data-handling approval.
- Models and datasets are pinned to immutable revisions where possible.
- A simulation result is not experimental evidence; an experimental result is not automatically clinical evidence.
- A predicted molecular interaction is not proof of biological activity or safety.
- Human-subject research requires lawful authority, ethics oversight, privacy safeguards and qualified study leadership.
- Animal research requires applicable animal-welfare review and qualified facilities.
- Any high-impact medical or biological claim needs independent domain review before publication.
- Failed and negative runs remain in the record with an explanation of their evidential limits.

## 7. Portfolio dependency order

```text
M-001 TRINE semantics ----+
                          +--> M-003 shared IR / toolchain
M-002 TRIKA policy -------+              |
                                         +--> M-004 safe LLM integration
                                         |
M-005 arithmetic engine -----------------+--> M-006 vGPU scheduler simulation
                                                  |
M-008 SF-001 qualification -----------------------+
                                                  |
M-007 ATLAS coordination -------------------------+
                                                  |
M-009 Console operational review -----------------+
                                                  |
                           M-101 ... M-106 applied research missions
```

M-008 and M-006 can develop in parallel as specifications and synthetic tests, but durable execution state and provider compute remain blocked until their respective gates pass.

## 8. Recommended first execution wave

1. Reconcile the existing documentation checklist, SF-MASTER registry and open pull requests to avoid duplicate work.
2. Review TRINE and TRIKA language questions and publish a decision log before writing a compiler.
3. Add test vectors for the current Haskell TRINE arithmetic package and obtain real Cabal evidence.
4. Define `fix<18,9>` and the common numeric type table.
5. Define the TRIKA effect vocabulary and the first safe language subset for model proposals.
6. Specify the shared IR and mock LLM output contract.
7. Extend SETA-VH simulation with concurrency, quota and reconciliation tests.
8. Draft ATLAS workload/data-model contracts and SF-001 dependencies.
9. Build one end-to-end synthetic research workload with no network, live provider or paid compute.
10. Only then admit applied scientific missions into the controlled simulation queue.

## 9. Portfolio reporting

Each report should distinguish:
- **planned:** scope and resources proposed;
- **started:** an actual task is in progress with an execution record;
- **implemented:** source is committed;
- **tested:** exact test command and result exist;
- **integrated:** dependent service contracts pass together;
- **verified:** independent evidence supports the claim;
- **released:** approved version is available;
- **operational:** monitored service has support and recovery.

A sprint plan, issue, branch or number of hours does not count as completed research. A model output does not count as an experiment. A repository commit does not count as a passing test unless the test was run and its evidence is recorded.

## 10. Status

This portfolio defines a dependency-aware research programme. It creates no compute capacity and does not start any biological, clinical, animal or physical experiment. Mission admission and execution require separate approved task records and evidence.
