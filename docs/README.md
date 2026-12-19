# Documentation Index

This directory contains the operating documentation for Agence by SETA.

## FRAS-001 / Sprint 027 — SAvGPU Verification
- [Sprint 027 verification plan](../specs/ralm/SPRINT-027-SAvGPU-VERIFICATION-PLAN.md)
- [Sprint 027 execution log](operations/SPRINT-027-EXECUTION-LOG.md)
- [GitHub Actions verification workflow](../.github/workflows/fras-savgpu-validation.yml). A green workflow run is required before claiming tests passed.

## FRAS-001 / Sprint 026 — SAvGPU Training Engine
- [Sprint 026 training engine plan](../specs/ralm/SPRINT-026-SAvGPU-TRAINING-ENGINE-PLAN.md)
- [Sprint 026 execution log](operations/SPRINT-026-EXECUTION-LOG.md)
- [SAvGPU training engine](../src/ralm/savgpu-training-engine.mjs), [tests](../tests/savgpu-training-engine.test.mjs), and [benchmark harness](../scripts/benchmark-savgpu-training.mjs). Run npm run test:savgpu and npm run benchmark:savgpu. Benchmark is a CPU-only microbenchmark, not an acceleration claim.

## FRAS-001 / Sprint 025 — RSU Native State Engine
- [FRAS-001 architecture](../specs/ralm/FRAS-001-ARCHITECTURE.md)
- [RSU state and resonance learning](../specs/ralm/RSU-STATE-AND-RESONANCE-LEARNING-001.md)
- [RSU state transition contract](../specs/ralm/RSU-STATE-TRANSITION-CONTRACT-001.md)
- [RSU state engine sprint plan](../specs/ralm/SPRINT-025-RSU-STATE-ENGINE-PLAN.md)
- [Sprint 025 execution log](operations/SPRINT-025-EXECUTION-LOG.md)
- [SAvGPU training architecture](../specs/ralm/SAvGPU-TRAINING-ARCHITECTURE-001.md)
- [Septillion-scale parameter-space accounting](../specs/ralm/SEPTILLION-SCALE-PARAMETER-SPACE-001.md)

## FRAS-001 — Fluidic Resonance Arithmetic Model
- [FRAS-001 architecture](../specs/ralm/FRAS-001-ARCHITECTURE.md)
- [RSU state and resonance learning](../specs/ralm/RSU-STATE-AND-RESONANCE-LEARNING-001.md)
- [SAvGPU training architecture](../specs/ralm/SAvGPU-TRAINING-ARCHITECTURE-001.md)
- [Septillion-scale parameter-space accounting](../specs/ralm/SEPTILLION-SCALE-PARAMETER-SPACE-001.md)
- [Sprint 024 FRAS foundation plan](../specs/ralm/SPRINT-024-FRAS-FOUNDATION-PLAN.md)
- [Sprint 024 FRAS execution log](operations/SPRINT-024-FRAS-EXECUTION-LOG.md)

## Delivery control
- [Sprint 023 XXXXXL resonance intelligence and sparse arithmetic runtime plan](../specs/ralm/SPRINT-023-IMPLEMENTATION-PLAN.md)
- [Sprint 023 execution log](operations/SPRINT-023-EXECUTION-LOG.md)
- [Semantic Representation Unit Packet 001](../specs/ralm/SEMANTIC-PACKET-001.md)
- [Sparse Virtual Parameter Bank 001](../specs/ralm/SPARSE-VIRTUAL-PARAMETER-BANK-001.md)
- [Resonance Comparison Reference 001](../specs/ralm/RESONANCE-COMPARISON-001.md)
- [Semantic packet schema](../schemas/ralm/semantic-packet/1.0.0.schema.json), [synthetic fixture](../examples/ralm/semantic-packet-synthetic-1.0.0.json), [runtime](../src/ralm/semantic-runtime.mjs), [validator](../scripts/validate-ralm-semantic-packet.mjs) and [tests](../tests/ralm-semantic-runtime.test.mjs). Run `npm run validate:ralm-semantic`; included in `validate:all`.
- [Sprint 022 XXXXXL store release automation and signing readiness plan](operations/SPRINT-022-PLAN.md)
- [Sprint 022 execution log](operations/SPRINT-022-EXECUTION-LOG.md)
- [Store Distribution Automation 001](architecture/AGENCE-STORE-DISTRIBUTION-AUTOMATION-001.md)
- [Release Manifest 1.0.0 schema](../schemas/release-manifest/1.0.0.schema.json), [synthetic candidate](../examples/release-manifest/release-candidate-synthetic-1.0.0.json), [validator](../scripts/validate-release-manifest.mjs), and [tests](../tests/release-manifest.test.mjs); run npm run validate:release-manifest; included in validate:all.
- [Sprint 021 XXXXXL client contract hardening and offline safety plan](operations/SPRINT-021-PLAN.md)
- [Sprint 021 execution log](operations/SPRINT-021-EXECUTION-LOG.md)
- [Client API Error 1.0.0 schema](../schemas/client-api-error/1.0.0.schema.json), [synthetic fixture](../examples/client-api-error/api-error-synthetic-1.0.0.json), and [regression tests](../tests/client-api-error.test.mjs); run npm run validate:client-api-error; included in validate:all.
- [Offline sync and cache safety 001](architecture/AGENCE-OFFLINE-SYNC-AND-CACHE-SAFETY-001.md)
- [Six-platform acceptance matrix 001](architecture/AGENCE-SIX-PLATFORM-ACCEPTANCE-MATRIX-001.md)
- [Sprint 020 XXXXXL shared cross-platform client foundation plan](operations/SPRINT-020-PLAN.md)
- [Sprint 020 execution log](operations/SPRINT-020-EXECUTION-LOG.md)
- [Sprint 019 XXXXXL cross-platform client and store distribution plan](operations/SPRINT-019-PLAN.md)
- [Sprint 019 execution log](operations/SPRINT-019-EXECUTION-LOG.md)
- [Sprint 014 plan — evidence-backed task lifecycle and reproducible engineering](operations/SPRINT-014-PLAN.md)
- [Sprint 014 execution log](operations/SPRINT-014-EXECUTION-LOG.md)
- [Sprint 017 funding intelligence execution log](operations/SPRINT-017-EXECUTION-LOG.md)
- [Sprint 018 partner and concept registry execution log](operations/SPRINT-018-EXECUTION-LOG.md)
- [Sprint 013 plan — reproducible recovery, Console and Vitalistics](operations/SPRINT-013-PLAN.md)
- [Sprint 013 execution log](operations/SPRINT-013-EXECUTION-LOG.md)
- [Sprint 009 plan — deterministic replay and bounded task graphs](operations/SPRINT-009-PLAN.md)
- [Sprint 009 execution log](operations/SPRINT-009-EXECUTION-LOG.md)
- [Documentation completion checklist](operations/DOCUMENTATION-CHECKLIST.md)
- [Sprint 007 plan — proof records and continuous discovery](operations/SPRINT-007-PLAN.md)
- [Sprint 007 execution log](operations/SPRINT-007-EXECUTION-LOG.md)
- [Sprint 008 plan — computation replay and proof execution](operations/SPRINT-008-PLAN.md)
- [Sprint 008 execution log](operations/SPRINT-008-EXECUTION-LOG.md)
- [Sprint 006 plan — arithmetic worksheet and book runtime integration](operations/SPRINT-006-PLAN.md)
- [Sprint 006 execution log — offline arithmetic worksheet and book runtime](operations/SPRINT-006-EXECUTION-LOG.md)
- [Sprint 001 plan](operations/SPRINT-001-PLAN.md)
- [Sprint 001 execution log](operations/SPRINT-001-EXECUTION-LOG.md)
- [Sprint 002 plan](operations/SPRINT-002-PLAN.md)
- [Sprint 002 execution log](operations/SPRINT-002-EXECUTION-LOG.md)
- [Sprint 004 plan](operations/SPRINT-004-PLAN.md)
- [Sprint 004 execution log](operations/SPRINT-004-EXECUTION-LOG.md)
- [Sprint 005 plan](operations/SPRINT-005-PLAN.md)

## SETA institutional growth and funding
- [Institutional Growth & Research Master Plan 001](strategy/SETA-INSTITUTIONAL-GROWTH-MASTER-PLAN-001.md)
- [Agence Multi-Agent Operating Model 001](operations/AGENCE-MULTI-AGENT-OPERATING-MODEL-001.md)
- [GPT Business, API Budget & Revenue Incentive Plan 001](finance/SETA-GPT-BUSINESS-AND-REVENUE-INCENTIVE-PLAN-001.md)
- [Funding Opportunity Watchlist — 2026-12-14](funding/SETA-OPPORTUNITY-WATCHLIST-2026-12-14.md)
- [SETA Grants Readiness Plan 001](funding/SETA-GRANTS-READINESS-001.md)
- [Partner directory schema 1.0.0](../schemas/partner-directory/1.0.0.schema.json), [synthetic partner register](../examples/partners/partner-directory-synthetic-1.0.0.json)
- [Research concept-note schema 1.0.0](../schemas/research-concept-note/1.0.0.schema.json), [three proposed concept records](../examples/research-concepts/concept-notes-synthetic-1.0.0.json)
- Validate both registers with npm run validate:partner-concepts; included in npm run validate:all. Partner and concept records are not evidence of a committed relationship, funded project, or permission to conduct regulated research.

## Architecture
- [Agence Client Domain and API Contract 001](architecture/AGENCE-CLIENT-DOMAIN-API-CONTRACT-001.md)
- [Agence cross-platform client and distribution architecture 001](architecture/AGENCE-CLIENT-PLATFORM-ARCHITECTURE-001.md)
- [Architecture decision register](architecture/DECISION-REGISTER-001.md)
- [Provider adapter contract](architecture/PROVIDER-ADAPTER-CONTRACT-001.md)
- [Free and on-device model integration 001](architecture/FREE-AND-ON-DEVICE-MODEL-INTEGRATION-001.md)
- [Agence reference architecture 001](architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md)
- [Agence Book-OS 001](architecture/BOOK-OS-001.md)
- [AGENCE by SETA — iSH Edition 001](architecture/ISH-EDITION-001.md)
- [iSH Edition installation and commands](../../ish/README.md)
- [Book catalogue and expansion roadmap 001](architecture/BOOK-CATALOG-ROADMAP-001.md)
- [AAR-001–AAR-012 detailed development plan 001](architecture/AAR-DEVELOPMENT-PLAN-001.md)
- [AAR-013 Balanced Ternary Mathematics package](../books/aar-013/README.md)
- [Balanced-ternary reference engine, vectors and tests](../examples/balanced-ternary/README.md)
- [Tik.red live webcam intelligence 001](architecture/TIK-RED-001.md)
- [Arithmetic Social Book API 001](architecture/ARITHMETIC-SOCIAL-BOOK-API-001.md)
- [Book Calculator Internet Runtime 001](architecture/BOOK-CALCULATOR-INTERNET-RUNTIME-001.md)
- [Book Runtime Contract 001](architecture/BOOK-RUNTIME-CONTRACT-001.md)
- [Integer Reference Engine 001](architecture/INTEGER-REFERENCE-ENGINE-001.md)
- [Book Runtime Implementation 001](architecture/BOOK-RUNTIME-IMPLEMENTATION-001.md)
- [Deterministic Replay and Task Graph Runtime 001](architecture/DETERMINISTIC-REPLAY-TASK-GRAPH-001.md)
- [Arithmetic Verification Contract 001](architecture/ARITHMETIC-VERIFICATION-CONTRACT-001.md)
- [Independent Proof Verifier Adapter 001](architecture/PROOF-VERIFIER-ADAPTER-001.md)
- [Conjecture Discovery Lifecycle 001](architecture/CONJECTURE-DISCOVERY-LIFECYCLE-001.md)
- [Arithmetic Book Series 001](architecture/ARITHMETIC-BOOK-SERIES-001.md)
- [Book Interchange Protocol 001](architecture/BOOK-INTERCHANGE-PROTOCOL-001.md)
- [Research Simulation Workloads 001](architecture/RESEARCH-SIMULATION-WORKLOADS-001.md)
- [Hugging Face Model Catalog Contract 001](architecture/HUGGING-FACE-MODEL-CATALOG-001.md)
- [SETA ARK-001 Agence integration](architecture/ARK-AGENCE-INTEGRATION-001.md)
- [Developer-agent workforce 001](architecture/DEVELOPER-AGENT-WORKFORCE-001.md)
- [Make task-envelope adapter mapping](architecture/MAKE-TASK-ENVELOPE-ADAPTER-MAPPING.md)

## Governance
- [SF-MASTER machine-readable task registry contract 1.0.0](governance/SF-MASTER-REGISTRY-CONTRACT-001.md)
- [SF-MASTER task registry schema](../schemas/sf-master-task-registry/1.0.0.schema.json), [synthetic fixture](../examples/sf-master/registry-synthetic-1.0.0.json), [validator](../scripts/validate-sf-master-registry.mjs) and [tests](../tests/sf-master-registry.test.mjs); run npm run validate:sf-master-registry; included in validate:all.
- [SF-MASTER-001 canonical task registry and acceptance standard](governance/SF-MASTER-001-TASK-REGISTRY-AND-ACCEPTANCE.md)
- [Identity and authorization trust model](governance/IDENTITY-AUTHORIZATION-TRUST-MODEL-001.md)
- [Operation and capability registry contract](governance/OPERATION-AND-CAPABILITY-REGISTRY-001.md)
- [Capability evaluation reference](governance/CAPABILITY-EVALUATION-REFERENCE-001.md)
- [Authorization decision record 001](governance/AUTHORIZATION-DECISION-RECORD-001.md)
- [Safe execution and maturity gates](governance/SAFE-EXECUTION-AND-MATURITY.md)
- [Skills Registry Contract 001](governance/SKILLS-REGISTRY-CONTRACT-001.md)
- [SETA VERA Provenance and Preservation Contract 001](governance/SETA-VERA-PROVENANCE-CONTRACT-001.md)
- [Agence Threat Model 001](governance/THREAT-MODEL-001.md)

## Developer-agent workforce
- [Workforce architecture 001](architecture/DEVELOPER-AGENT-WORKFORCE-001.md)
- [Role registry schema 1.0.0](../schemas/developer-agent/role-registry/1.0.0.schema.json)
- [Role registry fixture](../examples/developer-agent/role-registry-1.0.0.json)
- Validate with npm run validate:agent-registry; included in npm run validate:all.
- Validate with npm run validate:agent-registry; included in npm run validate:all.
- [Funding opportunity register schema 1.0.0](../schemas/funding-opportunity-register/1.0.0.schema.json), [synthetic starter register](../examples/funding/opportunity-register-synthetic-1.0.0.json), [validator](../scripts/validate-funding-opportunity-register.mjs), and [tests](../tests/funding-opportunity-register.test.mjs); run npm run validate:funding-opportunities; included in validate:all. Starter opportunities are leads, not eligibility determinations.

## Specifications
- [Task Envelope 001](../specs/agence/SETA-TASK-ENVELOPE-001.md)
- [Task Lifecycle 001](../specs/agence/SETA-TASK-LIFECYCLE-001.md)
- [SF-001 persistence qualification plan](../specs/sf-001/SF-001-PERSISTENCE-QUALIFICATION-PLAN.md)
- [SETA-VH-001 virtual allocation engine](../specs/sreek-os/SETA-VH-001.md)
- [SETA ARK-001 preservation tablet package](../specs/ark/README.md)
- TRINE and TRIKA language baselines are maintained under specs/.

## Arithmetic book series
- [Book interchange envelope schema 1.0.0](../schemas/book-interchange/1.0.0.schema.json)
- [Research workload schema 1.0.0](../schemas/research-workload/1.0.0.schema.json)
- [Twelve-book catalogue fixture](../examples/arithmetic-books/catalogue-1.0.0.json)
- [Arithmetic book contract validator](../scripts/validate-arithmetic-book-contracts.mjs) — run with npm run validate:arithmetic-books; included in npm run validate:book-os and validate:all.
- [Arithmetic worksheet schema 1.0.0](../schemas/arithmetic-worksheet/1.0.0.schema.json)
- [Offline arithmetic worksheet runtime](../src/books/arithmetic-runtime.mjs), [engagement-rate example](../examples/arithmetic-worksheets/engagement-rate-1.0.0.json), and [printable worksheet page](../books/arithmetic-worksheets/SOCIAL-ENGAGEMENT-RATE-001.md)
- [Worksheet runtime tests](../tests/arithmetic-runtime.test.mjs) and [validator](../scripts/validate-arithmetic-worksheets.mjs); included in validate:book-os and validate:all.
- [Offline computation replay engine](../src/books/computation-replay.mjs) and [replay execution tests](../tests/computation-replay.test.mjs).
- [Task graph schema 1.0.0](../schemas/task-graph/1.0.0.schema.json), [two-step example](../examples/task-graph/engagement-workflow-1.0.0.json), [runtime](../src/books/task-engine.mjs) and [validator](../scripts/validate-task-graph.mjs); run npm run validate:task-graph; included in validate:book-os and validate:all.
- [Deterministic computation replay runtime](../src/books/computation-replay.mjs) and [tests](../tests/computation-replay.test.mjs); replay execution is included in npm run validate:computation-runs.
- [Computation replay schema 1.0.0](../schemas/computation-run/1.0.0.schema.json), [illustrative fixture](../examples/computation-run/worksheet-percent-replay-001.json), [validator](../scripts/validate-computation-runs.mjs) and [tests](../tests/computation-run.test.mjs). Run npm run validate:computation-runs; included in validate:book-os and validate:all. Replay records document computations; they do not prove broader claims.
- [Proof record schema 1.0.0](../schemas/proof-record/1.0.0.schema.json), [conjecture fixture](../examples/proof-record/claim-prime-conjecture-1.0.0.json), [validator](../scripts/validate-proof-records.mjs) and [tests](../tests/proof-record.test.mjs). Run npm run validate:proof-records; included in validate:book-os and validate:all. Schema validation is not mathematical proof.
- Twelve-book scope and evidence model: [Arithmetic Book Series 001](architecture/ARITHMETIC-BOOK-SERIES-001.md)
- Reader exchange contract: [Book Interchange Protocol 001](architecture/BOOK-INTERCHANGE-PROTOCOL-001.md)
- Workload and scientific reproducibility: [Research Simulation Workloads 001](architecture/RESEARCH-SIMULATION-WORKLOADS-001.md)
- The local read-only book registry and offline worksheet evaluator have source implementations. PUSH/SYNC, remote execution and provider integrations remain unimplemented.

## Vitalistics and continuity books
- [VITALISTICS-001 — Arithmetic Book of Living Systems](../books/vitalistics/VITALISTICS-001.md)
- [CONTINUITY-001 — Arithmetic Book of Persistence and Renewal](../books/continuity/CONTINUITY-001.md)
- Both are L1/L2 documentation baselines. Machine-readable manifests, worksheet fixtures, validators, runtime integration and scientific/operational validation remain open.

## Tik.red live intelligence foundation
- [Tik.red architecture](architecture/TIK-RED-001.md)
- [Tik.red Sprint 001 plan](operations/TIK-RED-SPRINT-001.md)
- [Tik.red Sprint 001 execution log](operations/TIK-RED-SPRINT-001-EXECUTION-LOG.md)
- [Source authorization schema](../schemas/tik-red/source-authorization/1.0.0.schema.json)
- [Non-identifying observation schema](../schemas/tik-red/observation/1.0.0.schema.json)
- [Nonsexual task schema](../schemas/tik-red/task/1.0.0.schema.json)
- [Offline policy and compensation runtime](../src/tik-red/offline-runtime.mjs)
- [Offline runtime tests](../tests/tik-red-offline-runtime.test.mjs)
- [Synthetic source fixture](../examples/tik-red/source-authorization-synthetic-1.0.0.json)
- [Synthetic observation fixture](../examples/tik-red/observation-synthetic-1.0.0.json)

## Haskell packages
- [TRINE arithmetic package](../trine/README.md)
- [SETA-VH-001 package](../seta-vh/README.md)

## Status convention

Use L0–L6 maturity levels from the repository README and attach evidence to every implementation, test, integration or release claim. A document existing does not mean the described capability is implemented.

- [Provider Adapter Schema 1.0.0](../schemas/provider-adapter/1.0.0.schema.json)
- [Book Manifest Schema 1.0.0](../schemas/book-manifest/1.0.0.schema.json)
- [Book Manifest Fixture](../examples/book-manifest/agence-book-os-core-1.0.0.json)
- [Model Catalog Schema 1.0.0](../schemas/model-catalog/1.0.0.schema.json)
- [Skill Registry Schema 1.0.0](../schemas/skill-registry/1.0.0.schema.json)
- [Model Catalog Fixture](../examples/model-catalog/huggingface-metadata-only.json)
- [Skill Registry Fixture](../examples/skill-registry/sample-reader.json)
- Validate with npm run validate:model-skill-catalog; included in npm run validate:all.
