# Documentation Index

This directory contains the operating documentation for Agence by SETA.

## Delivery control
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

## Architecture
- [Architecture decision register](architecture/DECISION-REGISTER-001.md)
- [Provider adapter contract](architecture/PROVIDER-ADAPTER-CONTRACT-001.md)
- [Free and on-device model integration 001](architecture/FREE-AND-ON-DEVICE-MODEL-INTEGRATION-001.md)
- [Agence reference architecture 001](architecture/AGENCE-REFERENCE-ARCHITECTURE-001.md)
- [Agence Book-OS 001](architecture/BOOK-OS-001.md)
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

## Vitalistics perception and human-inspired visual intelligence
- [SVPE offline grayscale prototype](../specs/vitalistics-perception/SVPE-PROTOTYPE-001.md)
- [PNG image intake and provenance](../specs/vitalistics-perception/SVPE-IMAGE-INTAKE-001.md)
- [PNG decoder](../src/vitalistics/perception/decode-png.mjs) and [artifact-file analyzer](../src/vitalistics/perception/analyze-artifact-file.mjs); run `node src/vitalistics/perception/analyze-artifact-file.mjs image.png`.
- [Executable grayscale analyzer](../src/vitalistics/perception/analyze-grayscale-image.mjs) and [tests](../tests/vitalistics-perception.test.mjs); run `npm run validate:svpe`, included in `validate:book-os` and `validate:all`.
- [SVPE-001 programme](../specs/vitalistics-perception/SVPE-001-README.md)
- [Human-inspired perception architecture](../specs/vitalistics-perception/SVPE-ARCH-001.md)
- [Vitalistics perception arithmetic](../specs/vitalistics-perception/SVPE-ARITHMETIC-001.md)
- [Human-inspired learning protocol](../specs/vitalistics-perception/SVPE-LEARNING-001.md)
- [Research references](../specs/vitalistics-perception/SVPE-REFERENCES-001.md)

## Artifact intelligence and reconstruction
- [SETA Artifact Intelligence 001 index](../specs/artifact-intelligence/README.md)
- [Artifact reading and reconstruction architecture](../specs/artifact-intelligence/SAI-ARCH-001.md)
- [Arithmetic and Vitalistics artifact book catalogue](../specs/artifact-intelligence/SAI-BOOKS-001.md)
- [Initial burned-wood photograph case](../specs/artifact-intelligence/cases/SAI-CASE-0001-burned-wood-photo.md)
- [Artifact observation JSON Schema](../schemas/artifact-intelligence/artifact-observation.schema.json)
- [Valid observation fixture](../examples/artifact-intelligence/observation-0001.json)
- [Schema validator](../scripts/validate-artifact-observations.mjs) and [tests](../tests/artifact-observation.test.mjs); run `npm run validate:artifact-observations`, included in `validate:book-os` and `validate:all`.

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
