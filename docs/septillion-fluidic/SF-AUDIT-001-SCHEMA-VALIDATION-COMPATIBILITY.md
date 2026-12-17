# SF-AUDIT-001 — Repository Schema and Validation Compatibility Audit

**Version:** 0.1.0  
**Status:** Draft for owner review  
**Maturity:** L2 — repository inspection documented; no new domain schemas implemented  
**Audited source:** `main` branch of `setaintelteam/Agence-by-SETA`  
**Related:** SF-DATA-001, SF-SCHEMA-001, SF-INT-001

## 1. Purpose and scope

This audit records the repository conventions and existing validation infrastructure that SEPTILLION FLUIDIC must reuse before adding its first domain schemas.

The inspection covered the schema directory inventory, representative schema files, validation scripts, package configuration, tests, and GitHub Actions workflows. This is a bounded inspection, not a formal audit of every source file or every runtime consumer.

## 2. Executive findings

1. The repository already has a substantial versioned JSON Schema catalogue. SEPTILLION FLUIDIC should add a domain namespace within that catalogue, not create a second schema system.
2. Inspected schemas declare JSON Schema Draft 2020-12.
3. The repository already pins Ajv 8.17.1 and ajv-formats 3.0.1 as development dependencies, and existing validators instantiate Ajv2020.
4. Existing validators use strict mode and collect all errors. Date-time format support is added through ajv-formats; the exact configuration varies by script.
5. Existing validation is implemented as Node.js ESM scripts and node:test suites, with package scripts coordinating validation.
6. Schema identifiers are inconsistent: some use `urn:seta:schemas:...`, while others use an HTTPS example identifier. A repository-wide canonical ID convention must be decided before new schema files are published.
7. Existing domain directories commonly use a versioned file named `1.0.0.schema.json`.
8. The existing SF Master Task Registry has a closed workstream enum and does not currently include SEPTILLION-FLUIDIC. Adding a value requires compatibility review of consumers and fixtures.
9. The inspected Task Envelope workflow has path filters that do not include `docs/septillion-fluidic/**`; a documentation-only change is therefore not guaranteed to trigger that workflow. Other inspected workflows also have branch/path scope constraints.
10. The repository's package-level `validate:all` command is the intended broad validation entry point, but its actual success has not been tested as part of this documentation audit.

## 3. Repository inventory observations

The `schemas/` directory on `main` contains established domains including:

- arithmetic-worksheet
- authorization
- book-interchange
- book-manifest
- computation-run
- developer-agent
- funding-opportunity-register
- model-catalog
- operation-registry
- partner-directory
- proof-record
- provider-adapter
- research-concept-note
- research-workload
- sf-master-task-registry
- skill-registry
- task-checkpoint
- task-envelope
- task-graph
- tik-red

There is no dedicated SEPTILLION FLUIDIC domain schema directory in the inspected inventory. Proposed location: `schemas/septillion-fluidic/<contract-name>/1.0.0.schema.json`.

This proposed location is consistent with domain grouping but must be checked against maintainers' preferred layout before implementation.

## 4. Schema conventions observed

### 4.1 Dialect

The inspected Task Envelope, Research Concept Note, Computation Run, Proof Record and SF Master Task Registry schemas declare:

`https://json-schema.org/draft/2020-12/schema`

Recommendation: use Draft 2020-12 for new domain schemas unless repository maintainers approve a deliberate migration.

### 4.2 File and version conventions

Inspected schema directories use versioned files such as `1.0.0.schema.json`. The Computation Run, Proof Record, Research Concept Note and Task Envelope examples use schema-version properties with a fixed `1.0.0` value, though field names are not fully uniform.

Recommendation: choose a consistent domain-record version field and document whether it describes the record contract version, the record's own revision, or both. Do not overload one field with two meanings.

### 4.3 Schema identifiers

Observed examples:

- Task Envelope: `urn:seta:schemas:task-envelope:1.0.0`
- Research Concept Note: `urn:seta:schemas:research-concept-note:1.0.0`
- SF Master Task Registry: `urn:seta:schemas:sf-master-task-registry:1.0.0`
- Computation Run: `https://seta.example/schemas/computation-run/1.0.0.schema.json`
- Proof Record: `https://seta.example/schemas/proof-record/1.0.0.schema.json`

Recommendation: use the existing `urn:seta:schemas:<domain>:<version>` pattern for new SEPTILLION FLUIDIC schemas as the least disruptive provisional choice, subject to explicit repository-owner approval. Do not mass-edit existing IDs in this milestone.

### 4.4 Object strictness and bounds

Inspected contracts frequently use `additionalProperties: false`, bounded strings and arrays, enums, conditional constraints, and local `$defs` references.

Recommendation: close objects by default, with explicitly designed extension points where forward-compatible metadata is needed. Bound arrays, strings, numeric values and payload references. Avoid arbitrary open-ended nested JSON for core scientific values.

### 4.5 Dates and formats

Scripts add `ajv-formats`. The Task Envelope and Operation Registry validators use full format mode; Computation Run and Proof Record validators call the package defaults.

Recommendation: select and document one date-time validation configuration for new SEPTILLION FLUIDIC validators. JSON Schema format declarations alone must not be represented as guaranteed runtime assertions without a configured validator.

## 5. Validation infrastructure observed

### 5.1 Runtime and dependencies

The root `package.json` declares:

- Node.js engine requirement: `>=20`
- ESM package mode.
- `ajv` development dependency pinned to `8.17.1`.
- `ajv-formats` development dependency pinned to `3.0.1`.
- `node --test` as the package test command.

The inspected Task Envelope GitHub workflow uses Node.js 22 and installs the same pinned Ajv packages without saving or writing a lockfile.

### 5.2 Existing validation scripts

Relevant examples:

- `scripts/validate-task-envelope-schema.mjs`
- `scripts/validate-computation-runs.mjs`
- `scripts/validate-proof-records.mjs`
- `scripts/validate-operation-registry-schema.mjs`
- `scripts/validate-sf-master-registry.mjs`

The scripts load JSON schemas and fixtures, compile with Ajv2020, and check valid and invalid cases. Some scripts also execute bounded domain-specific replay or semantic assertions.

### 5.3 Package entry points

The root package defines:

- `npm test`
- `npm run validate:schema`
- `npm run validate:computation-runs`
- `npm run validate:proof-records`
- `npm run validate:sf-master-registry`
- `npm run validate:all`

Recommendation: add a focused SEPTILLION FLUIDIC validator command only when the first domain schemas and fixtures exist. Integrate it into the broad validation command after its behavior is stable and its cost is understood.

### 5.4 Test layout

The existing repository uses both top-level `tests/*.test.mjs` files and domain-specific test directories. The project uses Node's built-in test runner.

Recommendation: follow the existing local pattern nearest to the first implementation rather than creating a parallel test framework.

## 6. Workflow coverage observations

The inspected `.github/workflows/task-envelope-tests.yml` workflow runs on pull requests, but its path filter enumerates specific task, console, schema, example, test, script and package paths. It does not list `docs/septillion-fluidic/**`.

The inspected `.github/workflows/sprint-004-ci.yml` workflow is constrained to specific branch and pull-request base branches. It is not a universal CI workflow for every branch and every documentation change.

Therefore:
- Do not assume this documentation PR automatically receives schema validation CI.
- When executable SEPTILLION FLUIDIC schemas are introduced, add or extend a workflow with explicit paths for the new schema, examples, tests, scripts and package configuration.
- Keep CI read-only with least-privilege permissions.
- Do not claim a workflow passed unless a run for the relevant commit is returned and its conclusion is inspected.

## 7. SF Master Task Registry compatibility

The inspected `schemas/sf-master-task-registry/1.0.0.schema.json` uses a closed enum for `workstream`. The current values include MAKE-MIGRATION, AGENCE-CORE, TRINE, TRIKA, ARITHMETIC-SF001, and other existing workstreams, but not SEPTILLION-FLUIDIC.

Recommendation:
1. Keep SEPTILLION FLUIDIC planning documented in its own program records for now.
2. Before adding a workstream enum value, search all registry producers, validators, consumers, fixtures and task definitions.
3. Decide whether a compatible schema minor release is sufficient or whether consumers require a migration.
4. Add a positive fixture and tests for the new value, plus regression fixtures for existing values.
5. Do not modify the shared registry schema as a side effect of the first World or Entity schema implementation.

## 8. Implementation decisions recommended

| Topic | Audit finding | Recommended decision |
|---|---|---|
| Dialect | Draft 2020-12 in inspected contracts | Reuse Draft 2020-12 |
| Validator | Ajv2020 already used | Reuse existing Ajv dependency |
| Formats | ajv-formats present; configuration varies | Set explicit consistent format policy |
| File version | Versioned `1.0.0.schema.json` pattern | Follow existing pattern |
| Schema ID | URN and example HTTPS IDs both exist | Provisional SETA URN for new schemas; owner approval |
| Object strictness | Closed objects common | Closed by default with explicit extensions |
| Tests | node:test and domain scripts | Reuse existing test runner |
| CI | Workflows have scoped triggers | Add explicit SEPTILLION FLUIDIC path coverage with implementation |
| Task workstream | Closed enum excludes this program | Defer until consumer audit |
| Runtime semantics | Ajv handles structural constraints | Separate semantic relationship validation |

## 9. Gaps and cautions

- This audit inspected representative files and directory inventories, not every schema or every runtime consumer.
- No tests or package scripts were executed during this documentation-only audit.
- Schema validity does not prove scientific validity, formal proof, provenance authenticity, authorization, or record-reference existence.
- A schema's `$id` is an identifier, not necessarily a resolvable network endpoint.
- Existing differences should be preserved until a documented migration is approved.
- Workflow path filters and branch filters can prevent expected CI from running.
- The audit does not authorize production execution, data ingestion, or publication.

## 10. Recommended next milestone

**SF-SCHEMA-002 — World and Entity Contract Design**

Before writing executable schemas:

1. Confirm the provisional schema ID convention.
2. Specify World Manifest fields and examples.
3. Specify Entity Manifest fields and typed references.
4. Define identity and revision semantics shared by both.
5. Define quantity, unit, coordinate-frame and provenance representations.
6. Prepare synthetic positive and negative fixtures.
7. Reuse the pinned Ajv2020 and ajv-formats toolchain.
8. Add focused tests and a CI path trigger.
9. Run the focused tests and record actual results.
10. Only then extend the design to State, Event, Field, Scene and Asset.

**Audit conclusion:** the repository already has the validation foundation needed for a careful SEPTILLION FLUIDIC schema implementation. The next step is to reuse that foundation, resolve the small number of explicit conventions, and implement a narrow World/Entity vertical slice without disturbing existing Agence contracts.
