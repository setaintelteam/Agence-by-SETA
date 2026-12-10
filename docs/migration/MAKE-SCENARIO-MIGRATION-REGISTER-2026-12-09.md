# Make Scenario Migration Register — 2026-12-09

## Purpose

This register starts the controlled migration from Make scenarios into native Agence by SETA repository components. The target state is a repository-owned runtime, tests, schemas, adapters, deployment definitions, and operational documentation. Make is not considered retired until each scenario has a verified native replacement and the cutover criteria below are met.

## Inventory scope and confidence

A live, read-only Make account inventory was taken on 2026-12-09.

- Organization: `My Organization` (ID `9701971`), Make zone `us2.make.com`.
- Team `My Team` (ID `3490114`): the most-recently-edited query returned 25 records and `hasMore=true`; the oldest-first query also returned 25 records and `hasMore=true`.
- Private space `Seta's space` (ID `3490115`): the most-recently-edited query returned 25 records and `hasMore=true`; the oldest-first query also returned 25 records and `hasMore=true`.

These are two partial windows, not a complete account export. The lists overlap in places. The register must not be treated as a final scenario count. Search by project prefix/folder and continue inventory until all scenarios are accounted for. The scenario list showed zero stored incomplete executions for the returned records. Most returned scenarios were inactive; a small number were active. This is not a run-history health audit.

## First-pass scenario register

| Make scenario ID | Scenario | Observed team | Observed state | Native Agence destination / migration treatment |
|---:|---|---|---|---|
| 7255807 | SREEK CHAT-001 — Conversational Interface Gateway | My Team | Active, on-demand | Conversation API + policy-controlled agent orchestration; map GOBOS GB-024/025/026 interfaces and preserve source provenance. |
| 7222651 | SREEK OS — Desktop Session Controller v2 | My Team | Active, on-demand | Desktop session domain service; model virtual sessions explicitly and keep physical execution claims disabled unless separately verified. |
| 7222646 | SREEK OS — Desktop Session Gateway v1 | My Team | Inactive, instant | HTTP/API ingress adapter for desktop session commands; replace with native API route and schema validation. |
| 7222644 | SREEK OS — Desktop Session Controller v1 (Gateway Team) | My Team | Inactive, on-demand | Historical/alternate controller; compare behavior with v2 before classifying as superseded. |
| 7160706 | SF-MOD-001 — SREEK Command Gateway v1 | My Team | Inactive, instant | Native command intake, audit receipt, approval workflow; align with task envelope and dispatcher. |
| 7160784 | SREEK OS — Approval Intake | My Team | Inactive, instant | Native approval/authorization service; never treat intake as execution authorization by itself. |
| 7209136 | SREEK vLLM — VPS Event Intake | My Team | Inactive, instant | Retire VPS-specific assumptions; replace only with provider-neutral model-runtime event contract. |
| 7209156 | SETA — Arithmetic Resource Allocation Engine (Simulation) | My Team | Inactive, on-demand | Virtual resource accounting and deterministic simulation; no claim of physical compute allocation. |
| 7209176 | SETA — Resource Capacity Decision Engine v1 | My Team | Inactive, on-demand | Resource policy and capacity estimator. |
| 7209179 | SETA — Approval & Instance Lifecycle Gate v1 | My Team | Inactive, on-demand | Instance lifecycle state machine plus authorization checks. |
| 7209185 | SETA — VPS & vGPU Provisioning Adapter v1 | My Team | Inactive, on-demand | Replace with simulation adapter first; physical provisioning requires a separately approved provider integration. |
| 7209189 | SETA — Workload Resource Scheduler v1 | My Team | Inactive, on-demand | Native queue/scheduler with explicit resource constraints and retry policy. |
| 7209193 | SETA — Workload Dispatcher & Provisioning Router v1 | My Team | Inactive, on-demand | Native dispatcher and adapter router; build on `src/agence/dispatcher.mjs`. |
| 7209207 | SETA — Instance Registry Intake & Validation v1 | Seta's space | Inactive, on-demand | Native instance registry schema and validation. |
| 7209214 | SETA — Allocation Ledger Transaction Gate v1 | Seta's space | Inactive, on-demand | SF-001 ledger transaction boundary; append-only records and idempotency required. |
| 7209221 | SETA — Compute Runtime Job Interface v1 | Seta's space | Inactive, on-demand | Runtime job contract; distinguish simulation from external execution. |
| 7209225 | SETA — Arithmetic Operation Engine Interface v1 | Seta's space | Inactive, on-demand | Arithmetic engine interface and typed operation contract. |
| 7209235–7209241 | SETA — Arithmetic Primitive ADD/SUB/MUL/DIV Engines | Seta's space | Inactive, on-demand | Implement and test arithmetic primitives as native deterministic modules. |
| 7209248 | SETA — Arithmetic Instruction Dispatcher v1 | Seta's space | Inactive, on-demand | Native instruction dispatch integrated with TRINE runtime. |
| 7209252 | SETA — Numeric Representation Profile Registry v1 | Seta's space | Inactive, on-demand | Typed numeric profile registry. |
| 7209254 | SETA — Balanced Ternary Trit Primitive Engine v1 | Seta's space | Inactive, on-demand | TRINE balanced-ternary primitive module; preserve digits `-`, `0`, `+`. |
| 7209256 | SETA — Balanced Ternary Encoder & Decoder v1 | Seta's space | Inactive, on-demand | TRINE codec module with round-trip/property tests. |
| 7209261 | SETA — Balanced Ternary Full Adder Cell v1 | Seta's space | Inactive, on-demand | TRINE arithmetic circuit model and truth-table tests. |
| 7209267 | SETA — Three-Trit Arithmetic Unit v1 | Seta's space | Inactive, on-demand | TRINE arithmetic unit; preserve reference semantics. |
| 7209279 | SETA — Arithmetic Logic Unit ALU v1 | Seta's space | Inactive, on-demand | TRINE ALU module and instruction-level tests. |
| 7209284 | SETA — ISA Instruction Registry & Validator v1 | Seta's space | Inactive, on-demand | Instruction registry/schema validation. |
| 7209295 | SETA — TRINE Instruction Set Architecture Registry & Validator v1 | Seta's space | Inactive, on-demand | TRINE ISA specification, validator and conformance suite. |
| 7209307–7209319 | SETA — TRINE 27-Trit Register / State / Addressing Models | Seta's space | Inactive, on-demand | TRINE TAM register model; preserve 27-trit word semantics. |
| 7209324–7209344 | SETA — TRINE Memory Bus / Queue / RAM / Protection / MMU | Seta's space | Inactive, on-demand | Virtual memory subsystem specification and deterministic simulator; do not imply physical RAM/MMU control. |
| 7295817 | Workforce Registry by SREEK Forces — TRIKA / TRINE v1 | My Team | Inactive, instant | Workforce registry API with TRIKA access labels and TRINE typed values; human attestation remains explicit. |
| 7297703 | SETA Workforce by Agence — Worker Intake Gateway v1 | My Team | Inactive, instant | Native worker intake endpoint and validation workflow. |
| 7297820 | SREEK Forces Workforce Board — Registry Gateway v1 | My Team | Inactive, instant | Workforce registry API; reconcile with worker intake and registry contracts to avoid duplicate systems. |
| 7267428 | SLYIOSUITE-001 — Research Task Generator Fallback v1 | My Team | Inactive, on-demand | Native research task generation; replace Make-native GPT-5 nano dependency with provider-neutral model interface. |
| 7268648 | SLYBOY TrackPad — Gesture & Settings Blueprint v1 | My Team | Inactive, on-demand | Device profile and gesture schema package. |
| 7269546 | SLYBOY Automation Board — Recipe Builder v1 | My Team | Inactive, on-demand | Native workflow/recipe definition and validator; no opaque third-party execution. |
| 7271785 | SLYBOY Gesture Library & Conflict Checker v1 | My Team | Inactive, on-demand | Gesture registry and conflict detection tests. |
| 7271788 | SLYBOY Settings & Device Profile Manager v1 | My Team | Inactive, on-demand | Device capability/profile registry. |
| 7271798 | SLYBOY Profile Registry & Version Control v1 | My Team | Inactive, on-demand | Versioned profile storage and migration rules. |
| 7266890 | SF-RESEARCH-005 — Dimensional Unit Conversion & Consistency Gateway v1 | My Team | Inactive, on-demand | Native units library and dimensional-analysis tests. |
| 7266899 | SF-RESEARCH-006 — Physical Constants & Measurement Uncertainty Validator v1 | My Team | Inactive, on-demand | Versioned constants dataset, units and uncertainty validation. |
| 7266912 | SF-RESEARCH-007 — Scientific Standards & Reference Compliance Engine v1 | My Team | Inactive, on-demand | Standards registry with source/version provenance. |
| 7266932 | SF-RESEARCH-008 — Independent Test Evidence & Reproducibility Engine v1 | My Team | Inactive, on-demand | Test-evidence manifest and reproducibility harness. |
| 7266948 | SF-RESEARCH-009 — Adversarial Research & Rule-Boundary Testing Engine v1 | My Team | Inactive, on-demand | Adversarial test suite and policy boundary tests. |
| 7267043 | SF-RESEARCH-010 — Research Result Classification & Scientific Claim Boundary Engine v1 | My Team | Inactive, on-demand | Evidence classification and claim-strength policy. |
| 7267047 / 7267057 | SF-RESEARCH-011 — Research Gap & Experiment Design Engine v1 | My Team | Inactive, on-demand | Consolidate duplicate scenarios into one versioned native research-planning module. |
| 7281716 / 7283472 | SETA-VISION-001/002 — Picture Quality Measurement / Image Comparison | My Team | Inactive, on-demand | Native image-quality metrics and comparison harness; preserve measurement provenance. |
| 7281938 | SETA-RADIO-001 — Radio Link & Picture Quality Measurement Gateway v1 | My Team | Inactive, on-demand | Radio-link measurement data model and test harness; no radio transmission until separately authorized. |
| 7367202 | SETA MEDIA & SIMULATION LAB 001 — Experiment Orchestrator | Seta's space | Inactive, on-demand | Native experiment registry/orchestrator; simulation-only until a physical lab interface is verified. |
| 7302469 | SETA FVGPU-001 — Fluid Virtual GPU Gateway | Seta's space (prior project record) | Previously documented as inactive/test-only; verify live state | Native virtual-resource simulation adapter; explicitly preserve `physical_gpu_claim: false` for simulation. |

## Migration priority

### Wave 1 — Runtime foundations
1. Identity and authorization contract (real authentication must be provided by a real identity provider; a caller-supplied principal string is not authentication).
2. Durable SF-001 event/ledger interface and recovery semantics.
3. Native task queue, scheduling, retry and dead-letter contracts.
4. Native API ingress and command/approval workflow.
5. Adapter lifecycle, observability, secrets boundary and deployment configuration.

### Wave 2 — Existing system families
- SREEK OS session gateway/controller and virtual resource simulation.
- TRINE arithmetic, register, memory and instruction components.
- TRIKA-governed workforce registry and worker intake.
- SLYBOY/SLYIOSUITE device, gesture and research-task services.
- SF-RESEARCH evidence, units, standards and experiment tooling.
- SETA Vision/Radio/Media measurement and simulation services.
- SREEK CHAT/GOBOS agent orchestration and knowledge interfaces.

### Wave 3 — Remaining scenario families
Continue inventorying the unreturned scenarios, inspect each scenario's module graph and connections, identify duplicated or superseded versions, and map every unique behavior to a native package, API route, job, scheduled task, or explicit retirement record.

## Required per-scenario audit

Before marking any scenario migrated, capture:
- exact scenario ID, team, status, trigger and schedule;
- ordered module graph, routers/branches, filters and error handlers;
- connection names and health status (never copy secrets);
- input/output schemas and webhook contracts;
- module configuration and field mappings where required;
- execution history, failure patterns, and any external side effects;
- duplicate/superseded relationships and data ownership;
- native replacement path, tests, parity evidence and rollback plan.

## Make retirement gate

Do not deactivate, delete, or disconnect Make scenarios as part of this documentation pass. A scenario may be retired only after:
1. its complete behavior and dependencies are audited;
2. its native replacement is merged and deployed in the intended environment;
3. contract, integration, failure, idempotency and recovery tests pass;
4. data and secrets have been migrated safely;
5. a controlled cutover and rollback are documented;
6. the owner confirms the replacement is operating correctly.

The repository migration is the source of truth for the target implementation. Make remains a legacy execution dependency until each applicable retirement gate is met.
